import { createHash, sign } from 'crypto';

const OID = {
  data: '1.2.840.113549.1.7.1',
  signedData: '1.2.840.113549.1.7.2',
  sha256: '2.16.840.1.101.3.4.2.1',
  rsaEncryption: '1.2.840.113549.1.1.1',
  contentType: '1.2.840.113549.1.9.3',
  messageDigest: '1.2.840.113549.1.9.4',
  signingTime: '1.2.840.113549.1.9.5',
};

function encodeLength(n: number): Buffer {
  if (n < 0x80) return Buffer.from([n]);
  const bytes: number[] = [];
  while (n > 0) {
    bytes.unshift(n & 0xff);
    n >>= 8;
  }
  return Buffer.from([0x80 | bytes.length, ...bytes]);
}

function tlv(tag: number, ...children: Buffer[]): Buffer {
  const body = Buffer.concat(children);
  return Buffer.concat([Buffer.from([tag]), encodeLength(body.length), body]);
}

const seq = (...c: Buffer[]) => tlv(0x30, ...c);
const set = (...c: Buffer[]) => tlv(0x31, ...c);
const ctx0 = (...c: Buffer[]) => tlv(0xa0, ...c);
const octet = (b: Buffer) => tlv(0x04, b);
const int = (n: number) => tlv(0x02, Buffer.from([n]));
const nul = () => Buffer.from([0x05, 0x00]);

function oid(dotted: string): Buffer {
  const parts = dotted.split('.').map(Number);
  const bytes: number[] = [40 * parts[0] + parts[1]];
  for (const p of parts.slice(2)) {
    const chunk: number[] = [p & 0x7f];
    let v = p >> 7;
    while (v > 0) {
      chunk.unshift((v & 0x7f) | 0x80);
      v >>= 7;
    }
    bytes.push(...chunk);
  }
  return tlv(0x06, Buffer.from(bytes));
}

function utcTime(d: Date): Buffer {
  const p = (n: number) => String(n).padStart(2, '0');
  const s =
    p(d.getUTCFullYear() % 100) +
    p(d.getUTCMonth() + 1) +
    p(d.getUTCDate()) +
    p(d.getUTCHours()) +
    p(d.getUTCMinutes()) +
    p(d.getUTCSeconds()) +
    'Z';
  return tlv(0x17, Buffer.from(s, 'ascii'));
}

const algId = (o: string) => seq(oid(o), nul());

function readTlv(buf: Buffer, offset: number) {
  const tag = buf[offset];
  let len = buf[offset + 1];
  let header = 2;
  if (len & 0x80) {
    const n = len & 0x7f;
    len = 0;
    for (let i = 0; i < n; i++) len = (len << 8) | buf[offset + 2 + i];
    header += n;
  }
  return { tag, start: offset, bodyStart: offset + header, end: offset + header + len };
}

function issuerAndSerial(certDer: Buffer): Buffer {
  const cert = readTlv(certDer, 0);
  const tbs = readTlv(certDer, cert.bodyStart);
  let cursor = tbs.bodyStart;
  let field = readTlv(certDer, cursor);
  if (field.tag === 0xa0) {
    cursor = field.end;
    field = readTlv(certDer, cursor);
  }
  const serial = certDer.subarray(field.start, field.end);
  const sigAlg = readTlv(certDer, field.end);
  const issuerTlv = readTlv(certDer, sigAlg.end);
  const issuer = certDer.subarray(issuerTlv.start, issuerTlv.end);
  return seq(issuer, serial);
}

function pemToDer(pem: string): Buffer {
  const b64 = pem
    .replace(/-----BEGIN [^-]+-----/, '')
    .replace(/-----END [^-]+-----/, '')
    .replace(/\s+/g, '');
  return Buffer.from(b64, 'base64');
}

export function signCms(content: Buffer, certPem: string, keyPem: string, now = new Date()): Buffer {
  const certDer = pemToDer(certPem);

  const attrs = [
    seq(oid(OID.contentType), set(oid(OID.data))),
    seq(oid(OID.signingTime), set(utcTime(now))),
    seq(oid(OID.messageDigest), set(octet(createHash('sha256').update(content).digest()))),
  ].sort(Buffer.compare);

  const signature = sign('sha256', set(...attrs), keyPem);

  const signerInfo = seq(
    int(1),
    issuerAndSerial(certDer),
    algId(OID.sha256),
    ctx0(...attrs),
    algId(OID.rsaEncryption),
    octet(signature),
  );

  const signedData = seq(
    int(1),
    set(algId(OID.sha256)),
    seq(oid(OID.data), ctx0(octet(content))),
    ctx0(certDer),
    set(signerInfo),
  );

  return seq(oid(OID.signedData), ctx0(signedData));
}
