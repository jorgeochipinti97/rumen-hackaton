import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * El Campo 3D de Rumen360 (campo real, potreros y rodeo), servido tal cual desde su carpeta.
 * Se le suma una capa que marca en vivo los animales con caravana. Sus datos no viven en este repo.
 */
const CAPA = `
;(() => {
  const marcas = [];
  const estilo = document.createElement('style');
  estilo.textContent = 'body>*:not(canvas):not(script):not(.tac){display:none!important}.tac{position:fixed;transform:translate(-50%,-100%);pointer-events:none;white-space:nowrap;font:500 12px ui-monospace,monospace;color:#fff;background:rgba(6,20,15,.88);border:1px solid #4ee3a2;border-radius:9px;padding:6px 11px;text-align:center;line-height:1.35}';
  document.head.appendChild(estilo);
  const color = (a) => (a.estado === 'fiebre' || a.temp_c >= 39.5 ? 0xff6b5e : a.estado === 'en movimiento' ? 0xf2b84b : 0x4ee3a2);
  const nueva = () => {
    const aro = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.6, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x4ee3a2, transparent: true, opacity: 0.95, depthTest: false }));
    const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 14, 6).translate(0, 8.5, 0), new THREE.MeshBasicMaterial({ color: 0x4ee3a2, transparent: true, opacity: 0.6 }));
    aro.renderOrder = 9; scene.add(aro, haz);
    const rotulo = document.createElement('div'); rotulo.className = 'tac'; document.body.appendChild(rotulo);
    return { aro, haz, rotulo, an: null, estado: '' };
  };
  addEventListener('message', (e) => {
    const lista = e.data && e.data.animales; if (!lista || !window.__listo) return;
    lista.forEach((a, k) => {
      const m = marcas[k] || (marcas[k] = nueva());
      if (!m.an) { m.an = estado.A[k * 7 % estado.A.length]; volar(m.an.x, m.an.y, 30); }
      if (m.estado !== a.estado) {
        if (a.estado === 'en movimiento') { m.an.tx = m.an.x + 18; m.an.ty = m.an.y + 12; m.an.vel = Math.max(m.an.vel || 0, 1.1); }
        if (m.estado) volar(m.an.x, m.an.y, 26);
        m.estado = a.estado;
      }
      const c = color(a); m.aro.material.color.set(c); m.haz.material.color.set(c); m.rotulo.style.borderColor = '#' + c.toString(16).padStart(6, '0');
      m.rotulo.innerHTML = '<b>' + a.numero + '</b><br>' + String(a.temp_c).replace('.', ',') + ' °C · ' + a.estado;
      m.fiebre = a.estado === 'fiebre' || a.temp_c >= 39.5;
    });
    marcas.slice(lista.length).forEach((m) => { m.aro.visible = m.haz.visible = false; m.rotulo.style.display = 'none'; });
  });
  const p = new THREE.Vector3();
  (function cuadro(t) {
    requestAnimationFrame(cuadro);
    if (!window.__listo) { try { if (estado && estado.A && estado.A.length) { window.__listo = true; parent.postMessage({ campo3d: 'listo' }, '*'); } } catch (e) {} return; }
    for (const m of marcas) {
      if (!m.an || !m.aro.visible) continue;
      m.aro.position.set(m.an.x, 0.15, -m.an.y); m.haz.position.set(m.an.x, 0, -m.an.y);
      m.aro.scale.setScalar(1 + Math.sin(t / (m.fiebre ? 110 : 330)) * (m.fiebre ? 0.25 : 0.08));
      p.set(m.an.x, 3.4, -m.an.y).project(camera);
      m.rotulo.style.display = p.z < 1 ? 'block' : 'none';
      m.rotulo.style.left = ((p.x + 1) / 2) * innerWidth + 'px'; m.rotulo.style.top = ((1 - p.y) / 2) * innerHeight + 'px';
    }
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
