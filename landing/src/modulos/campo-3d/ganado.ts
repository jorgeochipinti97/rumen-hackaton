/**
 * Los cuerpos de la hacienda: vaca, vaquillona, ternero, toro y novillito, a tamaño
 * real (metros, mirando hacia +X). Salen de la vaca y el toro de `vacunos.ts`, que
 * traen sus animaciones horneadas en una textura de poses.
 *
 * La raza se pinta en el material, por animal (`iMarca`), sobre las partes que trae
 * el modelo: cuero, partes claras (cara y medias), hocico, pezuñas, ojos y cuernos.
 *
 * Cada vértice lleva `aBase` = (índice en la textura de poses, alzada en metros, ancho)
 * y `aZona` = (zona, sombra pintada de su cara, giba o papada); `aCentro` es el centro
 * de su cara (para las manchas del overo). Pocos atributos a propósito: la placa
 * admite 16 en total, y la instancia ya usa 7.
 *
 * Por animal, `iAnim` = (fase del paso, cuánto camina, cuánto pasta) mezcla las tres
 * animaciones: quieto, caminando y comiendo.
 */
import * as THREE from 'three';
import { ANCHO_POSES, type Horneado } from './vacunos';

/** Índice del modelo de cada categoría. */
export const MODELO = { vaca: 0, vaquillona: 1, ternero: 2, toro: 3, novillito: 4 } as const;

/**
 * Lo que distingue a una raza a la vista, de 0 a 1: cara blanca, panza y medias
 * blancas, overo, giba, cuernos.
 */
export type Marca = [number, number, number, number, number];

interface Cuerpo {
  /** Alzada (a la cruz), en metros. */
  H: number;
  /** Ancho contra el modelo. */
  ancho: number;
  toro?: boolean;
  /** Un ternero no tiene cuernos, sea de la raza que sea. */
  sinCuernos?: boolean;
}

const CUERPOS: Cuerpo[] = [
  { H: 1.3, ancho: 1.04 },
  { H: 1.2, ancho: 0.94 },
  { H: 0.8, ancho: 0.9, sinCuernos: true },
  { H: 1.42, ancho: 1.06, toro: true },
  { H: 1.18, ancho: 0.96 },
];

/**
 * Cuánto avanza el animal en un ciclo de la animación de caminar, en metros (a tamaño 1):
 * lo que el casco va para atrás mientras está apoyado, medido en el modelo (0,49 alzadas
 * la vaca, 0,39 el toro). Con esto el paso acompaña al avance y las patas no patinan.
 */
export const ZANCADA = CUERPOS.map((c) => c.H * (c.toro ? 0.39 : 0.49));

/** Zonas de pintura de cada cara (`aZona.x`). */
const Z = {
  cuero: 0, hocico: 1, cara: 2, panza: 3, brillo: 4, pupila: 5, pezuna: 6, claro: 7, claroCabeza: 8, cuernos: 9, sinCuernos: 10, ojera: 11,
} as const;
const PARTE: Record<string, number> = { c: Z.cuero, l: Z.claro, h: Z.hocico, p: Z.pezuna, n: Z.pupila, o: Z.brillo, k: Z.cuernos };

const suave = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** Un número entre 0 y 1 que depende sólo de `i`: la misma cara tiene siempre el mismo tono. */
const ruido = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function cuerpo(p: Cuerpo, m: Horneado): THREE.BufferGeometry {
  const V = m.reposo, F = m.caras, k = p.H, [cx0, cy0] = m.cuello;
  // Dónde está el ojo (el derecho; el izquierdo es su espejo): para las ojeras de las caretas.
  const ojo = new THREE.Vector3();
  let nOjo = 0;
  for (let f = 0; f < F.length / 3; f++) {
    if (m.partes[f] !== 'n') continue;
    for (let j = 0; j < 3; j++) { const v = F[f * 3 + j]; ojo.x += V[v * 3]; ojo.y += V[v * 3 + 1]; ojo.z += Math.abs(V[v * 3 + 2]); nOjo++; }
  }
  ojo.divideScalar(Math.max(1, nOjo));
  const caras = F.length / 3;
  const P = new Float32Array(caras * 9), B = new Float32Array(caras * 9), ZN = new Float32Array(caras * 9), CE = new Float32Array(caras * 9);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let f = 0; f < caras; f++) {
    const vs = [F[f * 3], F[f * 3 + 1], F[f * 3 + 2]];
    let x = 0, y = 0, z = 0, cabeza = 0;
    for (const v of vs) { x += V[v * 3] / 3; y += V[v * 3 + 1] / 3; z += V[v * 3 + 2] / 3; cabeza += m.cabeza[v] / 3; }
    a.fromArray(V, vs[0] * 3);
    b.fromArray(V, vs[1] * 3).sub(a);
    c.fromArray(V, vs[2] * 3).sub(a);
    const normal = b.cross(c).normalize();
    let zona = PARTE[m.partes[f]] ?? Z.cuero;
    const enCabeza = cabeza > 0.6 && x > cx0 + 0.12;
    const pata = y < 0.5 && Math.abs(z) > 0.08 && (x > 0.25 || x < -0.2); // las patas, abajo y a los costados
    if (zona === Z.cuernos && p.sinCuernos) zona = Z.sinCuernos;
    else if (zona === Z.claro && enCabeza) zona = Z.claroCabeza;
    else if (zona === Z.cuero && enCabeza) zona = Z.cara;
    // La panza y el pecho: abajo del tronco, sin contar las patas.
    else if (zona === Z.cuero && !pata && cabeza < 0.3 && ((y < 0.56 && normal.y < 0.35) || (x > 0.3 && y < 0.75 && normal.x > 0.35))) zona = Z.panza;
    if ((zona === Z.cara || zona === Z.claroCabeza) && Math.hypot(x - ojo.x, y - ojo.y, Math.abs(z) - ojo.z) < 0.085) zona = Z.ojera;
    // Sombra de contacto pintada: más oscuro hacia el piso y debajo de la panza; cada cara con su matiz.
    const tono = zona === Z.brillo || zona === Z.pupila ? 1 : (0.72 + 0.28 * suave(0.02, 0.8, y)) * (normal.y < -0.35 ? 0.82 : 1) * (0.94 + 0.12 * ruido(f));
    for (let j = 0; j < 3; j++) {
      const v = vs[j], o = f * 3 + j;
      const vx = V[v * 3], vy = V[v * 3 + 1], vz = V[v * 3 + 2];
      P.set([vx * k, vy * k, vz * k * p.ancho], o * 3);
      B.set([v, k, p.ancho], o * 3);
      // La giba va sobre la cruz, encima de las manos; la papada cuelga abajo del cuello. Por vértice, para que la malla no se abra.
      let giba = m.cabeza[v] ? 0 : Math.exp(-(((vx - 0.36) / 0.14) ** 2)) * suave(0.8, 0.98, vy) * (1 - Math.min(1, Math.abs(vz) / 0.22) ** 2) * 0.22 * k;
      const cuello = m.cabeza[v];
      if (cuello > 0.1 && cuello < 0.8 && vy < cy0 && vx < cx0 + 0.3) giba = -Math.min(1, (cy0 - vy) / 0.12) * Math.sin(cuello * Math.PI) * 0.09 * k;
      ZN.set([zona, tono, giba], o * 3);
      CE.set([x, y, z], o * 3);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); // la pose de reposo: para la caja y lo que no anima
  g.setAttribute('aBase', new THREE.BufferAttribute(B, 3));
  g.setAttribute('aZona', new THREE.BufferAttribute(ZN, 3));
  g.setAttribute('aCentro', new THREE.BufferAttribute(CE, 3));
  g.computeVertexNormals();
  return g;
}

/**
 * La posición animada de cada vértice: lee las tres animaciones horneadas y las mezcla
 * según lo que hace el animal. La comparten el cuero y su sombra.
 */
function parcheDePose(sh: THREE.WebGLProgramParametersWithUniforms, m: Horneado, tiempo: { value: number }) {
  const [q0, qn] = m.filas.quieto, [c0, cn] = m.filas.camina, [m0, mn] = m.filas.come;
  sh.uniforms.uTiempo = tiempo;
  sh.uniforms.uPoses = { value: m.poses };
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', `#include <common>
      uniform float uTiempo; uniform sampler2D uPoses;
      attribute vec3 aBase; attribute vec3 aZona; attribute vec3 iAnim; attribute vec4 iMarca;
      float giba() { return mod(iMarca.w, 2.0); }
      float cuernos() { return step(1.5, iMarca.w); }
      bool en(float z) { return abs(aZona.x - z) < 0.5; }
      vec3 leer(float cuadro) {
        int i = int(aBase.x + 0.5);
        return texelFetch(uPoses, ivec2(i % ${ANCHO_POSES}, int(cuadro) * ${m.filasPorCuadro} + i / ${ANCHO_POSES}), 0).xyz;
      }
      // Una animación en el momento t (de 0 a 1), suave entre cuadro y cuadro.
      vec3 pose(float primero, float cuadros, float t) {
        float f = fract(t) * cuadros, f0 = floor(f);
        return mix(leer(primero + f0), leer(primero + mod(f0 + 1.0, cuadros)), f - f0);
      }`)
    .replace('#include <begin_vertex>', `
      float semilla = float(gl_InstanceID) * 0.618;
      vec3 p = pose(${q0}.0, ${qn}.0, uTiempo / ${m.duracion.quieto.toFixed(3)} + semilla);
      float camina = min(1.0, iAnim.y * 1.4);
      if (camina > 0.01) p = mix(p, pose(${c0}.0, ${cn}.0, iAnim.x / 6.2832), camina);
      if (iAnim.z > 0.01) p = mix(p, pose(${m0}.0, ${mn}.0, uTiempo / ${m.duracion.come.toFixed(3)} + semilla * 3.0), iAnim.z * (1.0 - camina));
      vec3 transformed = vec3(p.x, p.y, p.z * aBase.z) * aBase.y;
      transformed.y += aZona.z * giba();
      // Las razas mochas (y los terneros) no tienen cuernos: se achican a nada.
      if (en(${Z.sinCuernos}.0) || (en(${Z.cuernos}.0) && cuernos() < 0.5)) transformed = vec3(0.0);`);
}

/**
 * El material del cuero de un modelo: el color y la raza de cada animal vienen por instancia
 * (`iMarca` = cara, panza, overo y giba + 2 × cuernos). Con su material de sombra, que anima igual.
 */
function crearCuero(m: Horneado, tiempo: { value: number }): { cuero: THREE.MeshStandardMaterial; sombra: THREE.MeshDepthMaterial } {
  // flatShading: la normal sale de la cara ya animada, así la luz acompaña cuando baja la cabeza.
  const cuero = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, flatShading: true });
  cuero.defines = { USE_COLOR: '' }; // el color sale del vértice (raza y zona), sin atributo `color`
  cuero.onBeforeCompile = (sh) => {
    parcheDePose(sh, m, tiempo);
    sh.vertexShader = sh.vertexShader
      .replace('attribute vec3 aBase;', `attribute vec3 aBase; attribute vec3 aCentro;
        float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
        float ruido3(vec3 p) {
          vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
                     mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
        }`)
      .replace('#include <color_vertex>', `
        vColor = vec3(1.0);
        #ifdef USE_INSTANCING_COLOR
          vColor = instanceColor.rgb;
        #endif
        vec3 blanco = vec3(0.92, 0.89, 0.83);
        // Overo: manchas grandes y propias de cada animal (la semilla es la instancia), pintadas por cara.
        float aBlanco = iMarca.z * step(0.5, ruido3(aCentro * 3.2 + float(gl_InstanceID) * 7.31));
        if (en(${Z.cara}.0) || en(${Z.claroCabeza}.0)) aBlanco = max(aBlanco, iMarca.x);
        // Ojeras coloradas: las tienen la careta (cruza) y el Braford; el Hereford puro tiene la cara entera blanca.
        if (en(${Z.ojera}.0)) aBlanco = max(aBlanco, iMarca.x * (iMarca.y > 0.5 && giba() < 0.05 ? 1.0 : 0.0));
        if (en(${Z.panza}.0)) aBlanco = max(aBlanco, iMarca.y);
        if (en(${Z.claro}.0)) aBlanco = max(aBlanco, max(iMarca.y, iMarca.z));
        if (en(${Z.claroCabeza}.0)) aBlanco = max(aBlanco, iMarca.z);
        vColor = mix(vColor, blanco, aBlanco);
        if (en(${Z.hocico}.0)) vColor = mix(vColor * 0.55 + vec3(0.04, 0.03, 0.03), vec3(0.76, 0.54, 0.5), max(iMarca.x, iMarca.z));
        if (en(${Z.pezuna}.0)) vColor = vec3(0.09, 0.075, 0.07);
        if (en(${Z.pupila}.0)) vColor = vec3(0.05, 0.04, 0.04);
        if (en(${Z.brillo}.0)) vColor = vec3(0.95);
        if (en(${Z.cuernos}.0)) vColor = vec3(0.78, 0.72, 0.58);
        vColor *= aZona.y;`);
    // Un borde de luz cálida en el contorno: separa al animal del pasto, como en una foto a contraluz.
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
        float borde = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
        outgoingLight += vec3(1.0, 0.82, 0.6) * borde * 0.2 * (0.4 + diffuseColor.rgb);
        #include <opaque_fragment>`);
  };
  const sombra = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  sombra.onBeforeCompile = (sh) => parcheDePose(sh, m, tiempo);
  return { cuero, sombra };
}

export interface CuerpoListo { geo: THREE.BufferGeometry; cuero: THREE.MeshStandardMaterial; sombra: THREE.MeshDepthMaterial }

/**
 * Los cinco cuerpos, en el orden de `MODELO`, cada uno con su material (el toro tiene
 * el suyo: su textura de poses es otra). `tiempo` es el reloj de las animaciones.
 * Quien los pide los libera.
 */
export function crearCuerpos(vacunos: { vaca: Horneado; toro: Horneado }, tiempo: { value: number }): CuerpoListo[] {
  const deVaca = crearCuero(vacunos.vaca, tiempo), deToro = crearCuero(vacunos.toro, tiempo);
  return CUERPOS.map((c) => {
    const m = c.toro ? vacunos.toro : vacunos.vaca, mat = c.toro ? deToro : deVaca;
    return { geo: cuerpo(c, m), ...mat };
  });
}
