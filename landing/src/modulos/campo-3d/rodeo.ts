import * as THREE from 'three';
import { estaAdentro, type Punto } from './geo';
import { crearCuerpos, MODELO, ZANCADA, type CuerpoListo, type Marca } from './ganado';
import { cargarVacunos } from './vacunos';

export interface AnimalEscena {
  id: number;
  potreroId: number;
  modelo: number;
  color: string;
  tam: number;
  marca: Marca;
  rotulo: string;
  madreId?: number | null;
}

export interface Lugar { cx: number; cy: number; anillos: Punto[][]; caja: [number, number, number, number] }

export const TOPE_CUERPOS = 2500;
const DIST_CUERPOS = 420;
const DIST_NUMEROS = 170, TOPE_NUMEROS = 36;

interface Tropa { x: number; y: number; sigma: number }
interface Vivo extends AnimalEscena {
  lugar: Lugar; tropa: Tropa; azar: () => number; madre: Vivo | null;
  x: number; y: number; tx: number; ty: number;
  rumbo: number; espera: number; vel: number; fase: number; amp: number; pasta: number; pastaObj: number;
  malla: THREE.InstancedMesh | null; i: number; k: number;
}

function sembrar(semilla: number) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const campana = (r: () => number) => Math.sqrt(-2 * Math.log(1 - r() * 0.999)) * Math.cos(2 * Math.PI * r());

export function crearRodeo(escena: THREE.Scene, lugares: Map<number, Lugar>, sol: THREE.Vector3, radio: number, modelos?: string) {
  const reloj = { value: 0 };
  let cuerpos: CuerpoListo[] | null = null, muerto = false;
  const aux = new THREE.Object3D(), color = new THREE.Color();
  let vivos: Vivo[] = [], porId = new Map<number, Vivo>();
  let mallas: THREE.InstancedMesh[] = [], puntos: THREE.Points | null = null;
  let elegido: Vivo | null = null, tiempo = 0, quietos = false;
  let conNumeros = true, proximaVuelta = 0, cercanos: Vivo[] = [];
  const numeros = new THREE.Group();
  const carteles = Array.from({ length: TOPE_NUMEROS }, () => {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true, sizeAttenuation: false, toneMapped: false }));
    sp.scale.set(0.062, 0.031, 1);
    sp.renderOrder = 21;
    sp.visible = false;
    numeros.add(sp);
    return sp;
  });
  const pintados = new Map<string, THREE.CanvasTexture>();
  const pintarNumero = (texto: string) => {
    let t = pintados.get(texto);
    if (t) return t;
    const lienzo = document.createElement('canvas');
    lienzo.width = 192;
    lienzo.height = 96;
    const g = lienzo.getContext('2d')!;
    g.fillStyle = 'rgba(15,24,19,.82)';
    g.beginPath();
    g.arc(40, 48, 36, Math.PI / 2, (Math.PI * 3) / 2);
    g.arc(152, 48, 36, (Math.PI * 3) / 2, Math.PI / 2);
    g.closePath();
    g.fill();
    g.font = '700 46px system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#eef3ea';
    g.fillText(texto, 96, 50, 160);
    t = new THREE.CanvasTexture(lienzo);
    t.colorSpace = THREE.SRGBColorSpace;
    if (pintados.size > 400) {
      pintados.forEach((vieja) => vieja.dispose());
      pintados.clear();
    }
    pintados.set(texto, t);
    return t;
  };
  const aux3 = new THREE.Vector3();
  let tropasDe = new Map<number, Tropa[]>();

  const cielo = new THREE.HemisphereLight(0xffe3c4, 0x9a8c74, 2.4);
  const luz = new THREE.DirectionalLight(0xffe0b8, 3);
  luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048);
  luz.shadow.bias = -0.00012;
  luz.shadow.normalBias = 0.04;
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(radio * 5, radio * 5).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ opacity: 0.42, depthWrite: false }),
  );
  sombra.position.y = 0.02;
  sombra.receiveShadow = true;
  sombra.renderOrder = 5;
  const amarillo = { color: '#ffd24a', toneMapped: false } as const;
  const marca = new THREE.Mesh(
    new THREE.RingGeometry(1.45, 1.8, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ ...amarillo, transparent: true, opacity: 0.95, depthWrite: false }),
  );
  const flecha = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.95, 4).rotateX(Math.PI), new THREE.MeshBasicMaterial(amarillo));
  marca.add(flecha);
  marca.renderOrder = 7;
  marca.visible = false;
  escena.add(cielo, luz, luz.target, sombra, marca, numeros);

  const cerca = (v: Vivo, cx: number, cy: number, sigma: number): [number, number] | null => {
    for (let i = 0; i < 14; i++) {
      const x = cx + campana(v.azar) * sigma, y = cy + campana(v.azar) * sigma;
      if (estaAdentro(x, y, v.lugar.anillos)) return [x, y];
    }
    return null;
  };
  const colocar = (v: Vivo) => {
    aux.position.set(v.x, 0, -v.y);
    aux.rotation.set(0, v.rumbo, 0);
    aux.scale.setScalar(v.tam);
    aux.updateMatrix();
    v.malla?.setMatrixAt(v.i, aux.matrix);
    (v.malla?.geometry.attributes.iAnim as THREE.InstancedBufferAttribute | undefined)?.setXYZ(v.i, v.fase, v.amp, v.pasta);
    puntos?.geometry.attributes.position.setXYZ(v.k, v.x, 1, -v.y);
  };
  const subir = () => {
    for (const m of mallas) {
      m.instanceMatrix.needsUpdate = true;
      m.geometry.attributes.iAnim.needsUpdate = true;
    }
    if (puntos) puntos.geometry.attributes.position.needsUpdate = true;
  };
  const vaciar = () => {
    for (const m of mallas) {
      escena.remove(m);
      m.geometry.dispose();
      m.dispose();
    }
    if (puntos) {
      escena.remove(puntos);
      puntos.geometry.dispose();
      (puntos.material as THREE.Material).dispose();
    }
    mallas = [];
    puntos = null;
  };

  const armarCuerpos = () => {
    for (const m of mallas) {
      escena.remove(m);
      m.geometry.dispose();
      m.dispose();
    }
    mallas = [];
    for (const v of vivos) v.malla = null;
    if (!cuerpos || vivos.length > TOPE_CUERPOS) return;
    cuerpos.forEach(({ geo, cuero, sombra }, modelo) => {
      const lista = vivos.filter((v) => v.modelo === modelo);
      if (!lista.length) return;
      const g = geo.clone();
      g.setAttribute('iAnim', new THREE.InstancedBufferAttribute(new Float32Array(lista.length * 3), 3));
      const marcas = new Float32Array(lista.length * 4);
      lista.forEach((v, i) => marcas.set([v.marca[0], v.marca[1], v.marca[2], v.marca[3] + 2 * v.marca[4]], i * 4));
      g.setAttribute('iMarca', new THREE.InstancedBufferAttribute(marcas, 4));
      const malla = new THREE.InstancedMesh(g, cuero, lista.length);
      malla.customDepthMaterial = sombra;
      malla.frustumCulled = false;
      malla.userData.lista = lista;
      lista.forEach((v, i) => {
        v.malla = malla;
        v.i = i;
        malla.setColorAt(i, color.set(v.color).offsetHSL((v.azar() - 0.5) * 0.015, 0, (v.azar() - 0.5) * 0.05));
      });
      if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
      escena.add(malla);
      mallas.push(malla);
    });
  };
  const listo = cargarVacunos(modelos).then((vacunos) => {
    if (muerto) return;
    cuerpos = crearCuerpos(vacunos, reloj);
    armarCuerpos();
    vivos.forEach(colocar);
    subir();
  });

  const radioDe = (v: Vivo) => (v.modelo === MODELO.ternero ? 0.55 : v.modelo === MODELO.toro ? 1.05 : 0.9) * v.tam;
  const CELDA = 3;
  const separar = () => {
    const grilla = new Map<number, Vivo[]>();
    const clave = (cx: number, cy: number) => cx * 73856093 ^ cy * 19349663;
    for (const v of vivos) {
      const k = clave(Math.floor(v.x / CELDA), Math.floor(v.y / CELDA));
      const l = grilla.get(k);
      if (l) l.push(v); else grilla.set(k, [v]);
    }
    for (const v of vivos) {
      const cx = Math.floor(v.x / CELDA), cy = Math.floor(v.y / CELDA);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          for (const o of grilla.get(clave(cx + dx, cy + dy)) ?? []) {
            if (o.id <= v.id) continue;
            const ex = o.x - v.x, ey = o.y - v.y, d = Math.hypot(ex, ey) || 0.001, min = radioDe(v) + radioDe(o);
            if (d >= min) continue;
            const falta = min - d, ux = ex / d, uy = ey / d;
            const mv = v.vel ? 1 : 0.15, mo = o.vel ? 1 : 0.15, total = mv + mo;
            const corrida = (w: Vivo, k: number, sx: number, sy: number) => {
              const nx = w.x + sx * falta * k, ny = w.y + sy * falta * k;
              if (estaAdentro(nx, ny, w.lugar.anillos)) { w.x = nx; w.y = ny; }
            };
            corrida(v, mv / total, -ux, -uy);
            corrida(o, mo / total, ux, uy);
          }
        }
      }
    }
  };

  const AL_PIE = 7;
  const paso = (v: Vivo, dt: number) => {
    const m = v.madre;
    if (m && v.espera > 0 && Math.hypot(m.x - v.x, m.y - v.y) > AL_PIE) v.espera = 0;
    if (v.espera > 0) {
      v.espera -= dt;
      v.amp += (0 - v.amp) * Math.min(1, dt * 4);
    } else {
      const dx = v.tx - v.x, dy = v.ty - v.y, d = Math.hypot(dx, dy), avance = v.vel * dt;
      if (d <= avance || !v.vel) {
        if (v.vel) {
          v.espera = 5 + v.azar() * 28;
          v.pastaObj = v.azar() < 0.85 ? 1 : 0;
          v.vel = 0;
        } else {
          const lejos = m ? Math.hypot(m.tx - v.x, m.ty - v.y) > AL_PIE : false, largo = m ? lejos : v.azar() < 0.22;
          [v.tx, v.ty] = (m ? cerca(v, lejos ? m.tx : m.x, lejos ? m.ty : m.y, 2.2) : largo ? cerca(v, v.tropa.x, v.tropa.y, v.tropa.sigma) : cerca(v, v.x, v.y, 4)) ?? [v.x, v.y];
          v.vel = (largo ? 0.75 : 0.3) * (v.modelo === 2 ? 1.25 : 1);
          v.pastaObj = largo ? 0 : 1;
        }
      } else {
        const nx = v.x + (dx / d) * avance, ny = v.y + (dy / d) * avance;
        if (estaAdentro(nx, ny, v.lugar.anillos)) {
          v.x = nx;
          v.y = ny;
          const giro = Math.atan2(Math.sin(Math.atan2(dy, dx) - v.rumbo), Math.cos(Math.atan2(dy, dx) - v.rumbo));
          v.rumbo += giro * Math.min(1, dt * 2.5);
          v.fase += (avance / (ZANCADA[v.modelo] * v.tam)) * Math.PI * 2;
          v.amp += (1 - v.amp) * Math.min(1, dt * 4);
        } else {
          v.tx = v.x;
          v.ty = v.y;
        }
      }
    }
    v.pasta += (v.pastaObj - v.pasta) * Math.min(1, dt * 1.6);
  };

  return {
    poblar(animales: AnimalEscena[]) {
      vaciar();
      vivos = [];
      for (const a of animales) {
        const lugar = lugares.get(a.potreroId);
        if (!lugar) continue;
        const azar = sembrar(a.id * 2654435761);
        vivos.push({
          ...a, lugar, azar, madre: null, tropa: { x: 0, y: 0, sigma: 1 }, x: 0, y: 0, tx: 0, ty: 0,
          rumbo: azar() * Math.PI * 2, espera: azar() * 20, vel: 0, fase: azar() * 6.28, amp: 0,
          pasta: azar() < 0.8 ? 1 : 0, pastaObj: 1, malla: null, i: 0, k: vivos.length,
        });
      }
      porId = new Map(vivos.map((v) => [v.id, v]));
      elegido = elegido ? porId.get(elegido.id) ?? null : null;

      const tropas = new Map<Lugar, Tropa[]>();
      const cuantos = new Map<Lugar, number>();
      for (const v of vivos) cuantos.set(v.lugar, (cuantos.get(v.lugar) ?? 0) + 1);
      cuantos.forEach((total, lugar) => {
        const r = sembrar(Math.round(lugar.cx * 7919 + lugar.cy * 13)), n = Math.min(7, Math.max(1, Math.round(total / 140)));
        const lista: Tropa[] = [];
        for (let i = 0; i < n; i++) {
          let x = lugar.cx, y = lugar.cy;
          for (let t = 0; t < 60; t++) {
            const px = lugar.caja[0] + r() * (lugar.caja[2] - lugar.caja[0]), py = lugar.caja[1] + r() * (lugar.caja[3] - lugar.caja[1]);
            if (estaAdentro(px, py, lugar.anillos)) { x = px; y = py; break; }
          }
          lista.push({ x, y, sigma: 14 + Math.sqrt(total / n) * 3.2 });
        }
        tropas.set(lugar, lista);
      });
      tropasDe = new Map();
      lugares.forEach((lugar, id) => { if (tropas.has(lugar)) tropasDe.set(id, tropas.get(lugar)!); });
      for (const v of vivos) {
        const m = v.modelo === MODELO.ternero && v.madreId != null ? porId.get(v.madreId) : undefined;
        v.madre = m && m !== v && m.lugar === v.lugar ? m : null;
      }
      for (const v of [...vivos.filter((x) => !x.madre), ...vivos.filter((x) => x.madre)]) {
        const lista = tropas.get(v.lugar)!;
        v.tropa = v.madre ? v.madre.tropa : lista[Math.floor(v.azar() * lista.length)];
        [v.x, v.y] = (v.madre ? cerca(v, v.madre.x, v.madre.y, 2.2) : cerca(v, v.tropa.x, v.tropa.y, v.tropa.sigma)) ?? [v.tropa.x, v.tropa.y];
        v.tx = v.x;
        v.ty = v.y;
      }

      if (vivos.length) {
        const gp = new THREE.BufferGeometry();
        gp.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vivos.length * 3), 3));
        gp.setAttribute('color', new THREE.BufferAttribute(new Float32Array(vivos.flatMap((v) => {
          color.set(v.color).offsetHSL(0, 0.05, 0.1);
          return [color.r, color.g, color.b];
        })), 3));
        puntos = new THREE.Points(gp, new THREE.PointsMaterial({
          size: 3.5, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false,
        }));
        puntos.frustumCulled = false;
        puntos.renderOrder = 8;
        escena.add(puntos);
      }
      armarCuerpos();
      vivos.forEach(colocar);
      subir();
    },

    avanzar(dt: number, dist: number, mira: THREE.Vector3): boolean {
      tiempo += dt;
      reloj.value = tiempo;
      const conCuerpos = mallas.length > 0 && dist < DIST_CUERPOS;
      for (const m of mallas) {
        m.visible = conCuerpos;
        m.castShadow = dist < 450;
      }
      let cambio = false;
      if (puntos) {
        const mat = puntos.material as THREE.PointsMaterial;
        const opacidad = mallas.length ? THREE.MathUtils.clamp((dist - 140) / 260, 0, 1) : 1;
        if (Math.abs(mat.opacity - opacidad) > 0.01) cambio = true;
        mat.opacity = opacidad;
        puntos.visible = opacidad > 0.02;
      }
      if (conCuerpos) {
        const semi = THREE.MathUtils.clamp(dist * 0.75, 35, 1600), lejos = semi * 2.5 + 120, cam = luz.shadow.camera;
        luz.target.position.copy(mira);
        luz.position.copy(mira).addScaledVector(sol, lejos);
        if (cam.right !== semi) {
          cam.left = -semi; cam.right = semi; cam.top = semi; cam.bottom = -semi; cam.near = 1; cam.far = lejos * 2;
          cam.updateProjectionMatrix();
        }
        if (!quietos) {
          for (const v of vivos) paso(v, dt);
          separar();
          for (const v of vivos) colocar(v);
          subir();
          cambio = true;
        }
      }
      const verNumeros = conNumeros && conCuerpos && dist < DIST_NUMEROS;
      if (verNumeros) {
        if ((proximaVuelta -= dt) <= 0) {
          proximaVuelta = 0.3;
          const radio2 = Math.max(30, dist * 1.1) ** 2;
          cercanos = vivos
            .filter((v) => v.rotulo && (v.x - mira.x) ** 2 + (v.y + mira.z) ** 2 < radio2)
            .sort((a, b) => (a.x - mira.x) ** 2 + (a.y + mira.z) ** 2 - ((b.x - mira.x) ** 2 + (b.y + mira.z) ** 2))
            .slice(0, TOPE_NUMEROS);
        }
        carteles.forEach((sp, i) => {
          const v = cercanos[i];
          sp.visible = !!v;
          if (!v) return;
          sp.material.map = pintarNumero(v.rotulo);
          sp.position.set(v.x, 1.95 * v.tam, -v.y);
        });
      }
      if (numeros.visible !== verNumeros) cambio = true;
      numeros.visible = verNumeros;
      marca.visible = !!elegido;
      if (elegido) {
        marca.position.set(elegido.x, 0.08, -elegido.y);
        marca.scale.setScalar(Math.max(elegido.tam, dist / 55) * (1 + 0.07 * Math.sin(tiempo * 3.2)));
        flecha.position.y = 2.7 + 0.18 * Math.sin(tiempo * 3.2);
        flecha.rotation.y = tiempo * 1.2;
      }
      return cambio;
    },

    cercaDe(camara: THREE.Camera, px: number, py: number, ancho: number, alto: number, margen: number): number | null {
      if (!mallas.some((m) => m.visible)) return null;
      let mejor: Vivo | null = null, menor = margen * margen;
      for (const v of vivos) {
        aux3.set(v.x, 0.7 * v.tam, -v.y).project(camara);
        if (aux3.z > 1 || aux3.z < -1) continue;
        const dx = ((aux3.x + 1) / 2) * ancho - px, dy = ((1 - aux3.y) / 2) * alto - py, d = dx * dx + dy * dy;
        if (d < menor) { menor = d; mejor = v; }
      }
      return mejor ? mejor.id : null;
    },
    numerar(si: boolean) { conNumeros = si; },
    iluminar(deSol: number, deCielo: number, color: THREE.ColorRepresentation, deSombra: number) {
      luz.intensity = 3 * deSol;
      luz.color.set(color);
      cielo.intensity = 2.4 * deCielo;
      (sombra.material as THREE.ShadowMaterial).opacity = 0.42 * deSombra;
    },
    marcar(id: number | null) { elegido = id === null ? null : porId.get(id) ?? null; },
    lugarDe(id: number): { x: number; y: number } | null {
      const v = porId.get(id);
      return v ? { x: v.x, y: v.y } : null;
    },
    enElMapa: () => vivos.length,
    listo: listo.catch(() => {}),
    aquietar(v: boolean) { quietos = v; },
    tropaDe(potreroId: number): { x: number; y: number } | null {
      const t = tropasDe.get(potreroId)?.[0];
      return t ? { x: t.x, y: t.y } : null;
    },
    destruir() {
      vaciar();
      pintados.forEach((t) => t.dispose());
      muerto = true;
      for (const c of cuerpos ?? []) { c.geo.dispose(); c.cuero.dispose(); c.sombra.dispose(); }
    },
  };
}
