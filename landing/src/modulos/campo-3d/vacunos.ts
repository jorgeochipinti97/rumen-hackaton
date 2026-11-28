import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CLIPS = { quieto: { nombre: 'Idle', cuadros: 24 }, camina: { nombre: 'Walk', cuadros: 20 }, come: { nombre: 'Eating', cuadros: 48 } } as const;
export type Clip = keyof typeof CLIPS;
export const ANCHO_POSES = 1024;

export interface Horneado {
  reposo: Float32Array;
  caras: Uint32Array;
  partes: string;
  cabeza: Float32Array;
  cuello: [number, number];
  poses: THREE.DataTexture;
  filasPorCuadro: number;
  filas: Record<Clip, [number, number]>;
  duracion: Record<Clip, number>;
}

const PARTE: Record<string, string> = { Main: 'c', Main_Light: 'l', Muzzle: 'h', Hooves: 'p', Eye_Black: 'n', Eye_White: 'o', Horns: 'k' };
const CABEZA: Record<string, number> = { Neck1: 0.35, Neck2: 0.65, Neck3: 0.85, Head: 1 };
const respirar = () => new Promise((ok) => setTimeout(ok, 0));

async function hornear(url: string): Promise<Horneado> {
  const g = await new GLTFLoader().loadAsync(url);
  const mallas: THREE.SkinnedMesh[] = [];
  g.scene.traverse((o) => { if ((o as THREE.SkinnedMesh).isSkinnedMesh) mallas.push(o as THREE.SkinnedMesh); });
  const huesos = mallas[0].skeleton.bones;
  mallas[0].skeleton.pose();
  g.scene.updateMatrixWorld(true);
  const caras: number[] = [];
  let partes = '', n = 0;
  for (const m of mallas) {
    const idx = m.geometry.index!;
    for (let i = 0; i < idx.count; i++) caras.push(n + idx.getX(i));
    partes += (PARTE[(m.material as THREE.Material).name] ?? 'c').repeat(idx.count / 3);
    n += m.geometry.attributes.position.count;
  }
  const cabeza = new Float32Array(n);
  let k = 0;
  for (const m of mallas) {
    const J = m.geometry.attributes.skinIndex, W = m.geometry.attributes.skinWeight;
    for (let i = 0; i < J.count; i++, k++) {
      for (let j = 0; j < 4; j++) cabeza[k] += (CABEZA[huesos[J.getComponent(i, j)]?.name] ?? 0) * W.getComponent(i, j);
    }
  }
  const p = new THREE.Vector3();
  const pose = (destino: Float32Array, desde: number) => {
    g.scene.updateMatrixWorld(true);
    let o = desde;
    for (const m of mallas) {
      const pos = m.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++, o += 3) {
        p.fromBufferAttribute(pos, i);
        m.applyBoneTransform(i, p);
        p.applyMatrix4(m.matrixWorld);
        destino[o] = p.z; destino[o + 1] = p.y; destino[o + 2] = -p.x;
      }
    }
  };
  const reposo = new Float32Array(n * 3);
  pose(reposo, 0);
  let piso = Infinity, lomo = -Infinity;
  for (let i = 0; i < n; i++) {
    piso = Math.min(piso, reposo[i * 3 + 1]);
    if (cabeza[i] < 0.05 && Math.abs(reposo[i * 3]) < 1.6) lomo = Math.max(lomo, reposo[i * 3 + 1]);
  }
  const alto = lomo - piso;
  const normalizar = (a: Float32Array) => { for (let i = 0; i < a.length; i += 3) { a[i] /= alto; a[i + 1] = (a[i + 1] - piso) / alto; a[i + 2] /= alto; } };
  normalizar(reposo);
  const cuelloHueso = huesos.find((b) => b.name === 'Neck1')!;
  cuelloHueso.getWorldPosition(p);
  const cuello: [number, number] = [p.z / alto, (p.y - piso) / alto];

  const filasPorCuadro = Math.ceil(n / ANCHO_POSES);
  const total = Object.values(CLIPS).reduce((s, c) => s + c.cuadros, 0);
  const datos = new Uint16Array(ANCHO_POSES * filasPorCuadro * total * 4);
  const mixer = new THREE.AnimationMixer(g.scene);
  const cuadro = new Float32Array(n * 3);
  const filas = {} as Record<Clip, [number, number]>, duracion = {} as Record<Clip, number>;
  let fila = 0;
  for (const [clave, c] of Object.entries(CLIPS) as [Clip, (typeof CLIPS)[Clip]][]) {
    const clip = g.animations.find((a) => a.name === c.nombre)!;
    mixer.stopAllAction();
    mixer.clipAction(clip).play();
    filas[clave] = [fila / filasPorCuadro, c.cuadros];
    duracion[clave] = clip.duration;
    for (let f = 0; f < c.cuadros; f++, fila += filasPorCuadro) {
      mixer.setTime((f / c.cuadros) * clip.duration);
      pose(cuadro, 0);
      normalizar(cuadro);
      for (let i = 0; i < n; i++) {
        const o = ((fila + Math.floor(i / ANCHO_POSES)) * ANCHO_POSES + (i % ANCHO_POSES)) * 4;
        datos[o] = THREE.DataUtils.toHalfFloat(cuadro[i * 3]);
        datos[o + 1] = THREE.DataUtils.toHalfFloat(cuadro[i * 3 + 1]);
        datos[o + 2] = THREE.DataUtils.toHalfFloat(cuadro[i * 3 + 2]);
      }
    }
    await respirar();
  }
  const poses = new THREE.DataTexture(datos, ANCHO_POSES, fila, THREE.RGBAFormat, THREE.HalfFloatType);
  poses.needsUpdate = true;
  return { reposo, caras: new Uint32Array(caras), partes, cabeza, cuello, poses, filasPorCuadro, filas, duracion };
}

export async function cargarVacunos(base = '/modelos/'): Promise<{ vaca: Horneado; toro: Horneado }> {
  const vaca = await hornear(`${base}vaca.glb`);
  const toro = await hornear(`${base}toro.glb`);
  return { vaca, toro };
}
