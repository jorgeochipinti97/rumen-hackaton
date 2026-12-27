import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const CAPA = `
;(() => {
  let marcas = [], bolsas = [], ultimo = null, campoActual = null, pedido = null, meta = null, meta0 = 0, foco = 0;
  let lejos = true;
  const ir = (x, z, dx, dy, dz) => {
    const m = { t: new THREE.Vector3(x, 0, z), p: new THREE.Vector3(x + dx, dy, z + dz) };
    const falta = (window.__desde || performance.now()) + 3200 - performance.now();
    if (falta > 0) { lejos = true; setTimeout(() => { meta = m; lejos = false; }, falta); } else { meta = m; lejos = false; }
  };
  const estilo = document.createElement('style');
  estilo.textContent = 'body>*:not(canvas):not(script):not(.tac){display:none!important}.tac{position:fixed;transform:translate(-50%,-100%);pointer-events:none;white-space:nowrap;font:500 12px ui-monospace,monospace;color:#fff;background:rgba(6,20,15,.88);border:1px solid #4ee3a2;border-radius:9px;padding:6px 11px;text-align:center;line-height:1.35}';
  document.head.appendChild(estilo);
  const hex = (c) => '#' + c.toString(16).padStart(6, '0');
  const color = (a) => (a.estado === 'fiebre' || a.temp_c >= 39.5 || a.estado === 'insegura' ? 0xff6b5e : a.estado === 'en movimiento' || a.estado === 'riesgosa' ? 0xf2b84b : 0x4ee3a2);
  const rotulo = () => { const d = document.createElement('div'); d.className = 'tac'; document.body.appendChild(d); return d; };
  const nueva = () => {
    const aro = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.6, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4ee3a2, transparent: true, opacity: 0.95, depthTest: false }));
    const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 14, 6).translate(0, 8.5, 0), new THREE.MeshBasicMaterial({ color: 0x4ee3a2, transparent: true, opacity: 0.6 }));
    aro.renderOrder = 9; scene.add(aro, haz);
    return { aro, haz, rotulo: rotulo(), an: null, estado: '' };
  };
  const nuevaBolsa = (p, k) => {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(1.37, 1.37, 60, 40, 140).rotateZ(Math.PI / 2);
    const pos = geo.attributes.position;
    for (let n = 0; n < pos.count; n++) {
      const x = pos.getX(n), y = pos.getY(n), z = pos.getZ(n);
      const a = 1 + 0.035 * Math.sin(x * 1.9) + 0.02 * Math.sin(x * 5.3 + z * 2);
      const punta = 30 - Math.abs(x);
      const c = punta < 3.2 ? 0.22 + 0.78 * Math.sin((Math.max(punta, 0) / 3.2) * 1.5708) : 1;
      pos.setXYZ(n, x, Math.max(y * 0.8 * a * c, -0.85), z * 1.08 * a * c);
    }
    geo.computeVertexNormals();
    const cuerpo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf3f2ec, roughness: 0.45 }));
    cuerpo.position.y = 0.85; cuerpo.castShadow = true; g.add(cuerpo);
    const sonda = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.6), new THREE.MeshStandardMaterial({ color: 0xececE6, roughness: 0.35 }));
    sonda.position.y = 2.5; g.add(sonda);
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.75), new THREE.MeshStandardMaterial({ color: 0x122450, roughness: 0.2, metalness: 0.5 }));
    panel.position.y = 2.95; panel.rotation.z = 0.42; g.add(panel);
    const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 22, 6).translate(0, 14, 0), new THREE.MeshBasicMaterial({ color: 0x4ee3a2, transparent: true, opacity: 0.6 }));
    g.add(haz);
    g.position.set(p.cx, 0, -p.cy - k * 9); g.rotation.y = 0.5;
    scene.add(g);
    return { g, haz, rotulo: rotulo(), p };
  };
  const enCampo = (lat, lon) => {
    if (lat == null || lon == null) return null;
    const x = (lon - estado.lon0) * estado.kx, y = (lat - estado.lat0) * estado.ky;
    return Math.hypot(x, y) < estado.radio * 1.3 ? { x, y } : null;
  };
  const meter = (s) => {
    if (!s) return null;
    const todos = [...estado.potreros.values()];
    const q = todos.find((c) => adentro(s.x, s.y, c.rings)) || todos.sort((u, v) => Math.hypot(u.cx - s.x, u.cy - s.y) - Math.hypot(v.cx - s.x, v.cy - s.y))[0];
    if (!q) return null;
    for (let n = 0; n <= 40; n++) {
      const x = s.x + ((q.cx - s.x) * n) / 40, y = s.y + ((q.cy - s.y) * n) / 40;
      if ([[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7], [5, 5], [-5, 5], [5, -5], [-5, -5]].every(([dx, dy]) => adentro(x + dx, y + dy, q.rings))) return { q, x, y };
    }
    return { q, x: q.cx, y: q.cy };
  };
  const cabe = (q, x, y, t) => [-36, -24, -12, 0, 12, 24, 36].every((d) => [-4, 0, 4].every((w) => adentro(x + Math.cos(t) * d - Math.sin(t) * w, y + Math.sin(t) * d + Math.cos(t) * w, q.rings)));
  const lugar = (q, x0, y0, k) => {
    for (let s = 0; s <= 12; s++) {
      const x = x0 + ((q.cx - x0) * s) / 12, y = y0 + ((q.cy - y0) * s) / 12 + k * 9;
      for (let n = 0; n < 12; n++) { const t = (n * Math.PI) / 12; if (cabe(q, x, y, t)) return { x, y, t }; }
    }
    return { x: q.cx, y: q.cy + k * 9, t: 0.5 };
  };
  const limpiar = () => {
    marcas.forEach((m) => { scene.remove(m.aro, m.haz); m.rotulo.remove(); });
    bolsas.forEach((b) => { scene.remove(b.g); b.rotulo.remove(); });
    marcas = []; bolsas = []; meta = null; armado = false;
  };
  let armado = false;
  const contexto = () => {
    if (armado) return;
    armado = true;
    const mias = new Set(marcas.map((m) => m.an).filter(Boolean));
    const libres = estado.A.filter((a) => !mias.has(a));
    let n = 0;
    for (const an of mias) {
      const q = an.p;
      for (let c = 0; c < 14 && n < libres.length; c++) {
        const v = libres[n++];
        let x = an.x, y = an.y;
        for (let i = 0; i < 40; i++) {
          const r = 7 + Math.random() * 42, t = Math.random() * Math.PI * 2, nx = an.x + Math.cos(t) * r, ny = an.y + Math.sin(t) * r;
          if (adentro(nx, ny, q.rings)) { x = nx; y = ny; break; }
        }
        v.p = q; v.x = x; v.y = y; v.tx = x; v.ty = y; v.vel = 0; v.espera = 2 + Math.random() * 20; v.rumbo = Math.random() * Math.PI * 2;
      }
    }
    for (; n < libres.length; n++) { const v = libres[n]; v.tam = 0; v.x = v.tx = 9e5; v.y = v.ty = 9e5; v.vel = 0; v.espera = 1e9; }
    for (const q of estado.potreros.values()) {
      if (!q.sprite || !q.total) continue;
      const limpio = etiqueta(q.name, '');
      q.sprite.material.map = limpio.material.map; q.sprite.material.needsUpdate = true; q.sprite.scale.copy(limpio.scale);
    }
    try { pintar(0, true); } catch (e) {}
  };
  const aplicar = () => {
    if (!ultimo || !window.__listo) return;
    if (ultimo.campoId && estado.campo.id !== ultimo.campoId) {
      if (pedido !== ultimo.campoId) { pedido = ultimo.campoId; $('campo').value = ultimo.campoId; $('campo').dispatchEvent(new Event('change')); }
      return;
    }
    (ultimo.animales || []).forEach((a, k) => {
      const m = marcas[k] || (marcas[k] = nueva());
      const sitio = meter(enCampo(a.lat, a.lon));
      if (!m.an) { m.an = estado.A[k * 7 % estado.A.length]; if (sitio) { m.an.p = sitio.q; m.an.x = sitio.x; m.an.y = sitio.y; m.an.tx = sitio.x; m.an.ty = sitio.y; } ir(m.an.x, -m.an.y, 16, 13, 24); }
      else if (sitio && m.an.p !== sitio.q) { m.an.p = sitio.q; m.an.x = sitio.x; m.an.y = sitio.y; m.an.tx = sitio.x; m.an.ty = sitio.y; }
      m.sitio = sitio;
      if (m.estado !== a.estado) {
        if (a.estado === 'en movimiento' && !sitio) { m.an.tx = m.an.x + 18; m.an.ty = m.an.y + 12; m.an.vel = Math.max(m.an.vel || 0, 1.1); }
        m.estado = a.estado;
      }
      const c = color(a); m.aro.material.color.set(c); m.haz.material.color.set(c); m.rotulo.style.borderColor = hex(c);
      m.rotulo.innerHTML = '<b>' + a.numero + '</b><br>' + String(a.temp_c).replace('.', ',') + ' °C · ' + a.estado;
      m.fiebre = a.estado === 'fiebre' || a.temp_c >= 39.5;
    });
    (ultimo.bolsas || []).forEach((x, k) => {
      if (!bolsas[k]) {
        const ps = [...estado.potreros.values()].sort((u, v) => u.total - v.total || v.areaM2 - u.areaM2);
        const sitio = enCampo(x.lat, x.lon);
        const pot = (sitio && [...estado.potreros.values()].find((q) => adentro(sitio.x, sitio.y, q.rings))) || ps[0];
        const l = lugar(pot, sitio ? sitio.x : pot.cx, sitio ? sitio.y : pot.cy, k);
        bolsas[k] = nuevaBolsa(pot, k);
        bolsas[k].g.position.set(l.x, 0, -l.y); bolsas[k].g.rotation.y = l.t;
        const donde = bolsas[k].g.position;
        if (k === 0) ir(donde.x, donde.z, 46, 30, 62);
      }
      const b = bolsas[k], c = x.senal ? color(x) : 0x9aa5a0;
      b.haz.material.color.set(c); b.rotulo.style.borderColor = hex(c);
      b.rotulo.innerHTML = '<b>Silobolsa · potrero ' + b.p.name + '</b><br>' + (x.senal ? 'CO2 ' + String(x.co2).replace('.', ',') + ' % · ' + x.estado : 'Sonda sin señal');
    });
    contexto();
  };
  addEventListener('message', (e) => {
    if (e.data && typeof e.data.seguir === 'number') {
      foco = e.data.seguir;
      const m = marcas[foco], b = bolsas[foco];
      if (m && m.an) ir(m.an.x, -m.an.y, 16, 13, 24); else if (b) ir(b.g.position.x, b.g.position.z, 46, 30, 62);
      return;
    }
    if (e.data && (e.data.animales || e.data.bolsas)) { ultimo = e.data; aplicar(); }
  });
  const p = new THREE.Vector3();
  const ubicar = (el, x, y, z) => {
    p.set(x, y, z).project(camera);
    el.style.display = p.z < 1 ? 'block' : 'none';
    el.style.left = ((p.x + 1) / 2) * innerWidth + 'px'; el.style.top = ((1 - p.y) / 2) * innerHeight + 'px';
  };
  (function cuadro(t) {
    requestAnimationFrame(cuadro);
    if (!window.__listo) { try { if (estado && estado.A && estado.A.length) { window.__listo = true; window.__desde = performance.now(); campoActual = estado.campo.id; parent.postMessage({ campo3d: 'listo' }, '*'); aplicar(); } } catch (e) {} return; }
    if (estado.campo.id !== campoActual) { campoActual = estado.campo.id; window.__desde = performance.now(); limpiar(); aplicar(); }
    if (estado.capa && !estado.capa.visible) estado.capa.visible = true;
    controls.enablePan = false; controls.minDistance = 10; controls.maxDistance = Math.max(600, estado.radio * 6);
    const dt = Math.min((t - (meta0 || t)) / 1000, 0.5); meta0 = t;
    const f = 1 - Math.exp(-dt * 1.5), g = 1 - Math.exp(-dt * 5);
    if (meta) { vuelo = null; controls.target.lerp(meta.t, f); camera.position.lerp(meta.p, f); if (camera.position.distanceTo(meta.p) < 0.8) meta = null; }
    const s = marcas[foco] && marcas[foco].an, sb = bolsas[foco];
    if (s && !vuelo && !meta && !lejos) {
      const dx = (s.x - controls.target.x) * g, dz = (-s.y - controls.target.z) * g;
      controls.target.x += dx; controls.target.z += dz; camera.position.x += dx; camera.position.z += dz;
    }
    if (!s && sb && !vuelo && !meta && !lejos) {
      const dx = (sb.g.position.x - controls.target.x) * g, dz = (sb.g.position.z - controls.target.z) * g;
      controls.target.x += dx; controls.target.z += dz; camera.position.x += dx; camera.position.z += dz;
    }
    for (const m of marcas) {
      if (!m.an) continue;
      if (m.sitio && Math.hypot(m.an.tx - m.sitio.x, m.an.ty - m.sitio.y) > 0.4) { m.an.tx = m.sitio.x; m.an.ty = m.sitio.y; m.an.espera = 0; m.an.vel = Math.hypot(m.an.x - m.sitio.x, m.an.y - m.sitio.y) > 6 ? 1.1 : 0.35; }
      m.aro.position.set(m.an.x, 0.15, -m.an.y); m.haz.position.set(m.an.x, 0, -m.an.y);
      m.aro.scale.setScalar(1 + Math.sin(t / (m.fiebre ? 110 : 330)) * (m.fiebre ? 0.25 : 0.08));
      ubicar(m.rotulo, m.an.x, 3.4, -m.an.y);
    }
    for (const b of bolsas) ubicar(b.rotulo, b.g.position.x, 9, b.g.position.z);
  })(0);
})();
`;

@Controller('campo3d')
export class Campo3dController {
  private dir = process.env.CAMPO3D_DIR ?? '';

  @Get('estado') estado() {
    return { disponible: !!this.dir && existsSync(join(this.dir, 'index.html')) };
  }

  @Get(':archivo') archivo(@Param('archivo') archivo: string, @Res() res: Response) {
    if (!this.dir || !/^[\w.-]+\.(html|js)$/.test(archivo)) throw new NotFoundException();
    const ruta = join(this.dir, archivo);
    if (!existsSync(ruta)) throw new NotFoundException();
    if (archivo !== 'index.html') return res.sendFile(ruta);
    const html = readFileSync(ruta, 'utf8');
    const corte = html.lastIndexOf('</script>');
    res.type('html').send(html.slice(0, corte) + CAPA + html.slice(corte));
  }
}
