/**
 * El pasto de cerca, para que el campo no sea sólo la foto satelital: matas low-poly
 * (conos de hojas, verdes con alguna pajiza) y alguna flor suelta, que se mecen con
 * el viento. Es un mosaico que se repite: un cuadro sembrado al azar (siempre igual),
 * copiado 3×3 y corrido de a un cuadro entero para seguir a la mirada, así las matas
 * quedan quietas contra el suelo. Hacia el borde se achican, y de lejos se apagan.
 */
import * as THREE from 'three';

const CUADRO = 36, MATAS_POR_CUADRO = 620, FLORES_POR_CUADRO = 70;
/** Más lejos que esto (distancia de la cámara a lo que mira) no se dibujan. */
const DIST_MATAS = 190;

/** Una mata: cuatro hojas en cono (tres caras cada una), de alturas distintas e inclinadas hacia afuera. Oscura en la base. */
function mata(): THREE.BufferGeometry {
  const pos: number[] = [], col: number[] = [];
  const hojas: [number, number, number, number][] = [ // [ángulo, separación, alto, inclinación]
    [0, 0, 0.42, 0.03], [2.1, 0.07, 0.3, 0.09], [4.2, 0.08, 0.34, 0.08], [1.1, 0.09, 0.22, 0.1],
  ];
  for (const [a, sep, alto, incl] of hojas) {
    const bx = Math.cos(a) * sep, bz = Math.sin(a) * sep, r = 0.045 + alto * 0.06;
    const punta = [bx + Math.cos(a) * incl, alto, bz + Math.sin(a) * incl];
    for (let k = 0; k < 3; k++) {
      const a1 = a + (k / 3) * Math.PI * 2, a2 = a + ((k + 1) / 3) * Math.PI * 2;
      pos.push(bx + Math.cos(a1) * r, 0, bz + Math.sin(a1) * r, bx + Math.cos(a2) * r, 0, bz + Math.sin(a2) * r, ...punta);
      col.push(0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1.15, 1.15, 1.15);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** Una flor de campo: cinco pétalos en estrella, chata, sobre un tallo corto. */
function flor(): THREE.BufferGeometry {
  const pos: number[] = [], col: number[] = [], h = 0.16, r = 0.05;
  for (let k = 0; k < 5; k++) {
    const a1 = (k / 5) * Math.PI * 2, a2 = a1 + 0.5;
    pos.push(0, h, 0, Math.cos(a1) * r, h + 0.01, Math.sin(a1) * r, Math.cos(a2) * r * 0.5, h + 0.01, Math.sin(a2) * r * 0.5);
    col.push(0.75, 0.75, 0.75, 1, 1, 1, 1, 1, 1);
  }
  pos.push(-0.006, 0, 0, 0.006, 0, 0, 0, h, 0); // tallo
  col.push(0.25, 0.4, 0.15, 0.25, 0.4, 0.15, 0.3, 0.45, 0.2);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

export function crearMatas(escena: THREE.Scene) {
  let semilla = 4242;
  const azar = () => (semilla = (semilla * 1664525 + 1013904223) >>> 0) / 4294967296;
  const centro = { value: new THREE.Vector2() }, radio = { value: 50 }, tiempo = { value: 0 };
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, flatShading: true });
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { uCentro: centro, uRadio: radio, uTiempo: tiempo });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform vec2 uCentro; uniform float uRadio; uniform float uTiempo;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 raiz = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        // Hacia el borde del círculo se achican: no se ve el borde cuadrado del mosaico.
        transformed *= 1.0 - smoothstep(uRadio * 0.55, uRadio, distance(raiz.xz, uCentro));
        // El viento: una ráfaga que cruza el campo; se mueve la punta, la base queda.
        float rafaga = sin(uTiempo * 1.3 + raiz.x * 0.21 + raiz.z * 0.13) * 0.6 + sin(uTiempo * 2.9 + raiz.x * 0.7) * 0.25;
        transformed.xz += vec2(0.8, 0.45) * rafaga * 0.22 * position.y * position.y / 0.18;`);
  };
  const sembrar = (geo: THREE.BufferGeometry, porCuadro: number, colores: string[], tam: [number, number]) => {
    const malla = new THREE.InstancedMesh(geo, material, porCuadro * 9);
    const aux = new THREE.Object3D(), color = new THREE.Color();
    const lista = Array.from({ length: porCuadro }, () => ({
      x: azar() * CUADRO, z: azar() * CUADRO, giro: azar() * Math.PI * 2, tam: tam[0] + azar() * (tam[1] - tam[0]),
      color: colores[Math.floor(azar() * colores.length)],
    }));
    let i = 0;
    for (let cx = -1; cx <= 1; cx++) {
      for (let cz = -1; cz <= 1; cz++) {
        for (const m of lista) {
          aux.position.set(cx * CUADRO + m.x - CUADRO / 2, 0, cz * CUADRO + m.z - CUADRO / 2);
          aux.rotation.set(0, m.giro, 0);
          aux.scale.setScalar(m.tam);
          aux.updateMatrix();
          malla.setMatrixAt(i, aux.matrix);
          malla.setColorAt(i, color.set(m.color));
          i++;
        }
      }
    }
    malla.frustumCulled = false;
    malla.receiveShadow = true;
    malla.visible = false;
    escena.add(malla);
    return malla;
  };
  // Verdes de pastura, con alguna mata pajiza (el pasto seco que siempre queda).
  const matas = sembrar(mata(), MATAS_POR_CUADRO, ['#5e8a32', '#6f9a3a', '#7fa844', '#8aa64a', '#6a9036', '#a7a25a'], [0.55, 1.15]);
  const flores = sembrar(flor(), FLORES_POR_CUADRO, ['#f1ece0', '#f1ece0', '#e9c94a', '#f4f0e6'], [0.8, 1.3]);
  return {
    /** Corre el mosaico hasta donde se mira (de a un cuadro entero), lo prende sólo de cerca y lleva el viento. */
    seguir(x: number, z: number, dist: number, t: number) {
      const ver = dist < DIST_MATAS;
      matas.visible = flores.visible = ver;
      if (!ver) return;
      for (const m of [matas, flores]) m.position.set(Math.round(x / CUADRO) * CUADRO, 0, Math.round(z / CUADRO) * CUADRO);
      centro.value.set(x, z);
      radio.value = THREE.MathUtils.clamp(dist * 1.1, 22, CUADRO * 1.5);
      tiempo.value = t;
    },
  };
}
