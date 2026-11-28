"""Demo server for silobolsa.* and caravana.* (one process, stdlib HTTP).

  POST /uplink        signed frame, ChirpStack-like JSON {"deviceInfo":{"devEui"},"data":"<b64>"} -> verify -> DB -> live
  GET  /events        SSE: readings (+ caravana Zephyr console lines)
  GET  /api/latest    last readings from DB
  POST /cmd           caravana only: {"action": "mover"|"fiebre"|"normal"} -> Renode monitor
  GET  /proyecto      Velxio project (.zip) for this kind, with a freshly provisioned device (new key, pubkey -> DB)
  GET  /              page; kind from Host (silobolsa.* / caravana.*) or ?k=sonda|caravana

Caravana link: Renode uart0 (tcp 3456) lines "UP <eui> <hex>" are uplinks; uart1 (tcp 3457) gets 1 Hz NMEA.

env: DATABASE_URL (required), SONDA_PORT/CARAVANA_PORT (or PORT=8080), RENODE=<host> to attach to Renode (e.g. 127.0.0.1), LAT/LON, VELXIO_URL, HIDE_TRY=1 (hide the Velxio download block)
     python server.py selftest
"""
import base64
import io
import json
import math
import os
import queue
import re
import socket
import struct
import sys
import threading
import time
import zipfile
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives import serialization as ser
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.asymmetric.utils import encode_dss_signature

# ---------------------------------------------------------------- frames (../firmware/payload.md)
KINDS = {
    1: ("sonda", "<HhH", ("co2_pct", "temp_c", "rh_pct"), (100, 100, 100)),
    2: ("caravana", "<iihHB", ("lat", "lon", "temp_c", "motion_mg", "flags"), (1e7, 1e7, 100, 1, 1)),
}
HDR = "<BBI"  # ver, kind, seq


def decode(raw: bytes):
    """-> (kind, seq, data, signed bytes, sig). ValueError on junk."""
    if len(raw) < 6:
        raise ValueError("short frame")
    ver, kind, seq = struct.unpack_from(HDR, raw)
    if ver != 1 or kind not in KINDS:
        raise ValueError(f"unknown ver/kind {ver}/{kind}")
    name, fmt, fields, divs = KINDS[kind]
    n = 6 + struct.calcsize(fmt)
    if len(raw) != n + 64:
        raise ValueError(f"{name}: len {len(raw)} != {n + 64}")
    data = {f: v / d if d != 1 else v for f, v, d in zip(fields, struct.unpack_from(fmt, raw, 6), divs)}
    if kind == 2:
        data["motion_event"] = bool(data.pop("flags") & 1)
    data["estado"] = estado(name, data)
    return name, seq, data, raw[:n], raw[n:]


def estado(kind: str, d: dict) -> str:
    if kind == "sonda":  # INTA: Bartosik et al. PRECOP II 2009 (CO2 soja), INTA Balcarce (RH 70 %)
        if d["co2_pct"] >= 12:
            return "insegura"
        return "riesgosa" if d["co2_pct"] >= 4 or d["rh_pct"] >= 70 else "segura"
    if d["temp_c"] <= -327:
        return "falla de sensor"
    if d["temp_c"] >= 39.5:  # bovine normal 38.0-39.3
        return "fiebre"
    return "en movimiento" if d["motion_event"] else "tranquila"


def verify(pub: bytes, msg: bytes, sig: bytes) -> bool:
    key = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), b"\x04" + pub)
    der = encode_dss_signature(int.from_bytes(sig[:32], "big"), int.from_bytes(sig[32:], "big"))
    try:
        key.verify(der, msg, ec.ECDSA(hashes.SHA256()))
        return True
    except InvalidSignature:
        return False


# ---------------------------------------------------------------- live fan-out (SSE)
subscribers: list[queue.Queue] = []
sub_lock = threading.Lock()


def publish(event: str, payload: dict):
    msg = f"event: {event}\ndata: {json.dumps(payload)}\n\n".encode()
    with sub_lock:
        for q in subscribers:
            try:
                q.put_nowait(msg)
            except queue.Full:
                pass  # slow client drops events, never blocks the rest


# ---------------------------------------------------------------- ingest
db = None
db_lock = threading.Lock()  # ponytail: one connection + global lock, pool if traffic ever matters


def ingest(eui: str, raw: bytes) -> dict:
    eui = eui.lower()
    try:
        kind, seq, data, msg, sig = decode(raw)
    except ValueError as e:
        return {"status": "junk", "error": str(e)}
    with db_lock:
        row = db.execute("select kind, pubkey from device where id = %s", (eui,)).fetchone()
        if not row:
            return {"status": "unknown device"}
        if row[0] != kind:
            return {"status": "wrong kind"}
        ok = verify(bytes(row[1]), msg, sig)
        cur = db.execute(
            "insert into reading (device_id, seq, data, raw, sig, verified) values (%s, %s, %s, %s, %s, %s) "
            "on conflict (device_id, seq) where verified do nothing returning ts",
            (eui, seq, json.dumps(data), msg, sig, ok),
        )
        r = cur.fetchone()
    if not r:
        return {"status": "replay", "seq": seq}
    out = {"device": eui, "kind": kind, "seq": seq, "ts": r[0].isoformat(), "data": data, "verified": ok,
           "frame": raw.hex()}
    publish("reading", out)
    print(f"{eui} {kind} seq={seq} {'OK ' if ok else 'BAD SIG'} {data}", flush=True)
    return {"status": "ok" if ok else "bad signature", **out}


def latest(kind: str, n: int) -> list:
    with db_lock:
        rows = db.execute(
            "select r.device_id, d.kind, r.seq, r.ts, r.data, r.verified, r.raw || r.sig from reading r "
            "join device d on d.id = r.device_id where d.kind = %s order by r.id desc limit %s",
            (kind, n),
        ).fetchall()
    return [{"device": a, "kind": b, "seq": c, "ts": d.isoformat(), "data": e, "verified": f, "frame": bytes(g).hex()}
            for a, b, c, d, e, f, g in rows]


# ---------------------------------------------------------------- Renode link (caravana)
UP = re.compile(r"UP ([0-9a-fA-F]{16}) ([0-9a-f]+)")
ANSI = re.compile(r"\x1b\[[0-9;]*m")


def connect(port: int) -> socket.socket:
    while True:  # Renode may start later or restart
        try:
            return socket.create_connection((os.environ["RENODE"], port))
        except OSError:
            time.sleep(2)


def nmea(body: str) -> str:
    cs = 0
    for b in body.encode():
        cs ^= b
    return f"${body}*{cs:02X}\r\n"


def dm(v: float, width: int) -> str:
    v = abs(v)
    d = int(v)
    return f"{d:0{width}d}{(v - d) * 60:07.4f}"


def fix_sentences(lat: float, lon: float, t: datetime) -> str:
    hms, dmy = t.strftime("%H%M%S.00"), t.strftime("%d%m%y")
    la, ns = dm(lat, 2), "N" if lat >= 0 else "S"
    lo, ew = dm(lon, 3), "E" if lon >= 0 else "W"
    return nmea(f"GPGGA,{hms},{la},{ns},{lo},{ew},1,08,0.9,40.0,M,14.0,M,,") + nmea(
        f"GPRMC,{hms},A,{la},{ns},{lo},{ew},0.0,0.0,{dmy},,,A")


def gnss_feed(lat: float, lon: float):
    while True:
        s = connect(3457)
        try:
            while True:
                k = time.time() / 600  # slow ~200 m loop: a cow grazing
                burst = fix_sentences(lat + 0.0009 * math.sin(k), lon + 0.0009 * math.cos(k),
                                      datetime.now(timezone.utc)).encode()
                for i in range(0, len(burst), 8):  # ~9600 baud pacing, like the real module; a raw dump overruns the UART
                    s.sendall(burst[i:i + 8])
                    time.sleep(0.008)
                time.sleep(max(0.0, 1 - len(burst) / 1000))
        except OSError:
            s.close()


def renode_console():
    global last_renode_uplink
    while True:
        try:
            for line in connect(3456).makefile("r", errors="replace"):
                line = ANSI.sub("", line).rstrip()
                m = UP.search(line)
                if m:
                    last_renode_uplink = time.time()
                    ingest(m[1], bytes.fromhex(m[2]))
                elif line:
                    publish("console", {"line": line})
        except OSError:
            pass
        time.sleep(2)


CMDS = {  # whitelisted: the page can only do these
    "mover": ["sysbus.twi0.accel AccelerationX 1.2", "sysbus.twi0.accel DefaultAccelerationX 1.2"],
    "quieta": ["sysbus.twi0.accel AccelerationX 0", "sysbus.twi0.accel DefaultAccelerationX 0"],
    "fiebre": ["sysbus.twi0.temp Temperature 40.6"],
    "normal": ["sysbus.twi0.temp Temperature 38.5"],
}
last_cmd = 0.0
mon_sock = None
mon_lock = threading.Lock()
last_renode_uplink = 0.0  # /api/health: is the always-on cow still talking?


def monitor_drain(s: socket.socket):
    """Read and discard everything the monitor says, so Renode never blocks writing to us."""
    try:
        while (d := s.recv(4096)):
            txt = ANSI.sub("", d.decode(errors="replace")).strip()
            if "rror" in txt or "xception" in txt:
                print("[monitor]", txt.replace("\n", " | ")[:300], flush=True)
    except OSError:
        pass


def monitor_send(lines: list[str]):
    """One long-lived monitor connection. Opening and closing one per command left Renode's
    writer thread on broken pipes until the emulator wedged (100 % CPU, no output)."""
    global mon_sock
    with mon_lock:
        for _ in range(2):
            try:
                if mon_sock is None:
                    mon_sock = socket.create_connection((os.environ["RENODE"], 1234), timeout=3)
                    mon_sock.settimeout(None)
                    threading.Thread(target=monitor_drain, args=(mon_sock,), daemon=True).start()
                    mon_sock.sendall(b'mach set "caravana"\n')
                mon_sock.sendall(("\n".join(lines) + "\n").encode())
                return
            except OSError as e:
                print(f"[cmd] monitor reconnect ({e})", flush=True)
                if mon_sock:
                    mon_sock.close()
                mon_sock = None
        raise OSError("Renode monitor unreachable")


def renode_cmd(action: str) -> bool:
    global last_cmd
    if action not in CMDS or time.time() - last_cmd < 1:
        return False
    last_cmd = time.time()
    monitor_send(CMDS[action])
    print(f"[cmd] {action}", flush=True)
    if action == "mover":  # a burst of movement, then the cow settles
        threading.Timer(4, renode_cmd_unthrottled, ("quieta",)).start()
    publish("console", {"line": f"[monitor] {action}"})
    return True


def renode_cmd_unthrottled(action):
    global last_cmd
    last_cmd = 0
    renode_cmd(action)


# ---------------------------------------------------------------- Velxio projects
FIRMWARE = Path(__file__).resolve().parent.parent / "firmware"
PROJECT_DIR = {"sonda": FIRMWARE / "sonda", "caravana": FIRMWARE / "caravana-velxio"}
last_zip = 0.0


def provision(kind: str) -> tuple[str, bytes]:
    """New device identity: random DevEUI + P-256 key; pubkey registered. -> (eui, private key)."""
    key = ec.generate_private_key(ec.SECP256R1())
    priv = key.private_numbers().private_value.to_bytes(32, "big")
    pub = key.public_key().public_bytes(ser.Encoding.X962, ser.PublicFormat.UncompressedPoint)[1:]
    eui = "70b3d57ed1" + os.urandom(3).hex()  # 70b3d57ed1xxxxxx: devices handed out by the demo
    with db_lock:
        db.execute("insert into device (id, kind, pubkey) values (%s, %s, %s)", (eui, kind, pub))
    return eui, priv


def project_zip(kind: str) -> tuple[str, bytes]:
    eui, priv = provision(kind)
    key_h = ("#pragma once\n// Identidad de este equipo, generada al descargar el proyecto. No compartir.\n"
             "// En la placa vive en el ATECC608B y nunca sale del chip.\n"
             f'#define DEV_EUI "{eui}"\n'
             f"static const uint8_t DEV_KEY[32] = {{{', '.join(f'0x{b:02x}' for b in priv)}}};\n")
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(PROJECT_DIR[kind].iterdir()):
            z.write(f, f.name)
        z.write(FIRMWARE / "firma.h", "firma.h")
        z.writestr("device_key.h", key_h)
    return eui, buf.getvalue()


# ---------------------------------------------------------------- HTTP
PAGE = (Path(__file__).parent / "web" / "index.html").read_text()


def kind_of(handler) -> str:
    """?k= override, else the port it came in on (one tunnel hostname per port), else Host."""
    k = parse_qs(urlparse(handler.path).query).get("k", [""])[0]
    if k in ("sonda", "caravana"):
        return k
    if handler.server.kind:
        return handler.server.kind
    return "caravana" if handler.headers.get("Host", "").startswith("caravana") else "sonda"


class H(BaseHTTPRequestHandler):
    def send(self, code: int, body, ctype="application/json"):
        b = body if isinstance(body, bytes) else (body if isinstance(body, str) else json.dumps(body)).encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def body(self) -> bytes:
        n = int(self.headers.get("Content-Length") or 0)
        if n > 4096:
            raise ValueError("too big")
        return self.rfile.read(n)

    def do_GET(self):
        path, q = urlparse(self.path).path, parse_qs(urlparse(self.path).query)
        if path == "/":
            page = (PAGE.replace("{{KIND}}", kind_of(self)).replace("{{VELXIO_URL}}", os.environ.get("VELXIO_URL", ""))
                    .replace("{{TRY_CSS}}", ".try { display: none !important; }" if os.environ.get("HIDE_TRY") else ".notry { display: none !important; }"))
            return self.send(200, page, "text/html; charset=utf-8")
        if path == "/api/latest":
            return self.send(200, latest(kind_of(self), min(int(q.get("n", ["50"])[0]), 500)))
        if path == "/events":
            return self.sse()
        if path == "/api/health":  # host cron restarts Renode when this goes 503
            age = time.time() - last_renode_uplink
            ok = not os.environ.get("RENODE") or age < 240
            return self.send(200 if ok else 503, {"renode_last_uplink_s": round(age)})
        if path == "/proyecto" and os.environ.get("HIDE_TRY"):
            return self.send(404, {"error": "not found"})
        if path == "/proyecto":  # no extension: CDNs cache *.zip by default, and every download must be a new key
            global last_zip
            if time.time() - last_zip < 3:  # each download is a new device row: keep it human-paced
                return self.send(429, {"error": "esperá unos segundos"})
            last_zip = time.time()
            kind = kind_of(self)
            eui, z = project_zip(kind)
            print(f"provisioned {kind} {eui} (Velxio project)", flush=True)
            self.send_response(200)
            self.send_header("Content-Type", "application/zip")
            self.send_header("Cache-Control", "no-store")
            self.send_header("Content-Disposition", f'attachment; filename="{kind}-{eui[-6:]}.zip"')
            self.send_header("Content-Length", str(len(z)))
            self.end_headers()
            self.wfile.write(z)
            return
        self.send(404, {"error": "not found"})

    def do_POST(self):
        path = urlparse(self.path).path
        try:
            if path == "/uplink":
                up = json.loads(self.body())
                res = ingest(up["deviceInfo"]["devEui"], base64.b64decode(up["data"]))
                return self.send(200 if res["status"] in ("ok", "bad signature", "replay") else 400, res)
            if path == "/cmd" and kind_of(self) == "caravana" and os.environ.get("RENODE"):
                ok = renode_cmd(json.loads(self.body()).get("action", ""))
                return self.send(200 if ok else 429, {"ok": ok})
        except (ValueError, KeyError, TypeError) as e:
            return self.send(400, {"error": str(e)})
        except OSError:
            return self.send(503, {"error": "simulator offline"})
        self.send(404, {"error": "not found"})

    def sse(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Accel-Buffering", "no")
        self.end_headers()
        q: queue.Queue = queue.Queue(maxsize=200)
        with sub_lock:
            subscribers.append(q)
        try:
            while True:
                try:
                    self.wfile.write(q.get(timeout=15))
                except queue.Empty:
                    self.wfile.write(b": ping\n\n")  # keeps Cloudflare from closing idle stream
                self.wfile.flush()
        except OSError:
            pass
        finally:
            with sub_lock:
                subscribers.remove(q)

    def log_message(self, *a):
        pass


def main():
    global db
    import psycopg

    db = psycopg.connect(os.environ["DATABASE_URL"], autocommit=True)
    if os.environ.get("RENODE"):
        global last_renode_uplink
        last_renode_uplink = time.time()  # grace period for the first uplink after start
        lat, lon = float(os.environ.get("LAT", -29.2360)), float(os.environ.get("LON", -56.9380))
        threading.Thread(target=gnss_feed, args=(lat, lon), daemon=True).start()
        threading.Thread(target=renode_console, daemon=True).start()
    # SONDA_PORT / CARAVANA_PORT: one listener per tunnel hostname; PORT: single listener, kind from Host
    ports = {"sonda": os.environ.get("SONDA_PORT"), "caravana": os.environ.get("CARAVANA_PORT")}
    listeners = [(int(p), k) for k, p in ports.items() if p] or [(int(os.environ.get("PORT", 8080)), None)]
    for port, kind in listeners:
        srv = ThreadingHTTPServer(("0.0.0.0", port), H)
        srv.kind = kind
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        print(f"listening :{port} {kind or 'by Host'}", flush=True)
    threading.Event().wait()


def selftest():
    from cryptography.hazmat.primitives import serialization as ser
    from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature

    k = ec.generate_private_key(ec.SECP256R1())
    pub = k.public_key().public_bytes(ser.Encoding.X962, ser.PublicFormat.UncompressedPoint)[1:]

    def frame(kind, seq, fmt, *vals):
        msg = struct.pack(HDR, 1, kind, seq) + struct.pack(fmt, *vals)
        r, s = decode_dss_signature(k.sign(msg, ec.ECDSA(hashes.SHA256())))
        return msg + r.to_bytes(32, "big") + s.to_bytes(32, "big")

    raw = frame(1, 7, "<HhH", 150, -250, 6500)
    assert len(raw) == 76
    name, seq, data, msg, sig = decode(raw)
    assert (name, seq) == ("sonda", 7) and data == {"co2_pct": 1.5, "temp_c": -2.5, "rh_pct": 65.0, "estado": "segura"}
    assert verify(pub, msg, sig)
    assert not verify(pub, msg[:-1] + bytes([msg[-1] ^ 1]), sig), "tamper must fail"
    assert decode(frame(1, 8, "<HhH", 450, 2000, 5000))[2]["estado"] == "riesgosa"
    assert decode(frame(1, 9, "<HhH", 100, 2000, 7200))[2]["estado"] == "riesgosa"
    assert decode(frame(1, 9, "<HhH", 1300, 2000, 5000))[2]["estado"] == "insegura"

    raw = frame(2, 1764300000, "<iihHB", -292360000, -569380000, 3850, 1200, 1)
    assert len(raw) == 83
    name, seq, data, msg, sig = decode(raw)
    assert name == "caravana" and data["lat"] == -29.236 and data["estado"] == "en movimiento", data
    assert decode(frame(2, 1, "<iihHB", 0, 0, 4060, 0, 0))[2]["estado"] == "fiebre"
    assert decode(frame(2, 1, "<iihHB", 0, 0, -32768, 0, 0))[2]["estado"] == "falla de sensor"
    for bad in (b"", raw[:-1], b"\x02" + raw[1:]):
        try:
            decode(bad)
            raise AssertionError("junk accepted")
        except ValueError:
            pass

    assert nmea("GPGGA,123519,4807.038,N,01131.000,E,1,08,0.9,545.4,M,46.9,M,,").endswith("*47\r\n")
    s = fix_sentences(-29.236, -56.938, datetime(2026, 11, 28, 12, 0, 5, tzinfo=timezone.utc))
    assert ",2914.1600,S,05656.2800,W," in s and ",281126," in s, s
    m = UP.search(ANSI.sub("", "\x1b[0mUP 70B3D57ED0000001 0102abcd"))
    assert m and m[1] == "70B3D57ED0000001" and bytes.fromhex(m[2]) == b"\x01\x02\xab\xcd"
    print("selftest ok")


if __name__ == "__main__":
    selftest() if sys.argv[1:] == ["selftest"] else main()
