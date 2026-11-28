import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export type Equipo = "caravana" | "sonda";
export type Punto = { x: number; y: number };
export type Escena = {
  avanzar: (progreso: number) => void;
  correr: (lado: number, arriba: number) => void;
  rotar: (si: boolean) => void;
  acercar: (factor: number) => void;
  desmontar: () => void;
};

type V3 = [number, number, number];
type Parte = { grupo: THREE.Group; fuera: THREE.Vector3 };
type Armado = { modelo: THREE.Group; partes: Parte[]; anclas: Map<string, THREE.Object3D>; centro: V3; alto: number; giro: number; giroDespiece: number };

const lineal = (r: number, g: number, b: number) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
const material = (color: THREE.Color, roughness: number, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, ...extra });

function materiales() {
  return {
    blanco: material(lineal(0.86, 0.86, 0.83), 0.38),
    grafito: material(lineal(0.035, 0.038, 0.042), 0.42, { clearcoat: 0.25, clearcoatRoughness: 0.5 }),
    amarillo: material(lineal(0.95, 0.47, 0.0), 0.5, { clearcoat: 0.35, clearcoatRoughness: 0.4 }),
    acero: material(lineal(0.62, 0.63, 0.64), 0.28, { metalness: 1 }),
    aceroMate: material(lineal(0.42, 0.43, 0.44), 0.5, { metalness: 1 }),
    goma: material(lineal(0.02, 0.02, 0.022), 0.75),
    celda: material(lineal(0.012, 0.02, 0.06), 0.3, { clearcoat: 0.6, clearcoatRoughness: 0.15 }),
    plata: material(lineal(0.75, 0.76, 0.78), 0.3, { metalness: 1 }),
    ranura: material(lineal(0.012, 0.012, 0.014), 0.9),
    led: material(lineal(0.25, 1.0, 0.35), 0.3, { emissive: lineal(0.25, 1.0, 0.35), emissiveIntensity: 3 }),
    placa: material(lineal(0.01, 0.12, 0.06), 0.55, { clearcoat: 0.5 }),
    chip: material(lineal(0.02, 0.02, 0.022), 0.35, { clearcoat: 0.4 }),
    oro: material(lineal(0.83, 0.62, 0.22), 0.3, { metalness: 1 }),
    pila: material(lineal(0.1, 0.3, 0.75), 0.4, { clearcoat: 0.5 }),
  };
}
type Mats = ReturnType<typeof materiales>;

function pieza(g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, pos: V3, rot: V3 = [0, 0, 0]) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(...pos);
  o.rotation.order = "ZYX";
  o.rotation.set(...rot);
  g.add(o);
  return o;
}

function caja(g: THREE.Object3D, tam: V3, pos: V3, m: THREE.Material, bisel = 0.1, rot: V3 = [0, 0, 0]) {
  const r = Math.min(bisel, Math.min(...tam) / 2 - 0.002);
  return pieza(g, r > 0.012 ? new RoundedBoxGeometry(tam[0], tam[1], tam[2], 5, r) : new THREE.BoxGeometry(...tam), m, pos, rot);
}

function cilindro(g: THREE.Object3D, radio: number, alto: number, pos: V3, m: THREE.Material, rot: V3 = [0, 0, 0], radio2?: number) {
  const geo = new THREE.CylinderGeometry(radio2 ?? radio, radio, alto, 64);
  geo.rotateX(Math.PI / 2);
  return pieza(g, geo, m, pos, rot);
}

function celdaSolar(g: THREE.Object3D, ancho: number, alto: number, m: Mats) {
  caja(g, [ancho, alto, 0.08], [0, 0, 0.04], m.celda, 0.02);
  const columnas = Math.max(2, Math.round(ancho / 1.1));
  for (let i = 1; i < columnas; i++) caja(g, [0.035, alto - 0.2, 0.02], [-ancho / 2 + (ancho * i) / columnas, 0, 0.09], m.plata, 0);
  for (const y of [-alto / 4, alto / 4]) caja(g, [ancho - 0.2, 0.07, 0.022], [0, y, 0.09], m.plata, 0);
}

function placa(g: THREE.Object3D, ancho: number, alto: number, m: Mats, chips: { id: string; tam: [number, number]; pos: [number, number]; mat?: THREE.Material }[], anclas: Map<string, THREE.Object3D>) {
  caja(g, [ancho, alto, 0.14], [0, 0, 0], m.placa, 0.05);
  for (const c of chips) {
    const o = caja(g, [c.tam[0], c.tam[1], 0.16], [c.pos[0], c.pos[1], 0.15], c.mat ?? m.chip, 0.03);
    for (const lado of [-1, 1]) caja(g, [c.tam[0] * 0.8, 0.05, 0.03], [c.pos[0], c.pos[1] + lado * (c.tam[1] / 2 + 0.05), 0.085], m.oro, 0);
    anclas.set(c.id, o);
  }
  for (let i = 0; i < 6; i++) caja(g, [0.16, 0.1, 0.06], [-ancho / 2 + 0.5 + i * 0.42, -alto / 2 + 0.3, 0.1], m.plata, 0);
}

function parte(armado: { modelo: THREE.Group; partes: Parte[] }, fuera: V3) {
  const grupo = new THREE.Group();
  armado.modelo.add(grupo);
  armado.partes.push({ grupo, fuera: new THREE.Vector3(...fuera) });
  return grupo;
}

function ancla(g: THREE.Object3D, pos: V3) {
  const o = new THREE.Object3D();
  o.position.set(...pos);
  g.add(o);
  return o;
}

function caravana(m: Mats): Armado {
  const a: Armado = { modelo: new THREE.Group(), partes: [], anclas: new Map(), centro: [0, -0.4, 5.2], alto: 13.5, giro: -0.5, giroDespiece: -1.02 };

  const paleta = parte(a, [0, 0, 0]);
  const pts: [number, number][] = [[-3.9, 0], [3.9, 0], [3.9, 6.4], [1.55, 8.4], [1.55, 10.8], [-1.55, 10.8], [-1.55, 8.4], [-3.9, 6.4]];
  const forma = new THREE.Shape();
  pts.forEach((p, i) => {
    const antes = pts[(i + pts.length - 1) % pts.length], despues = pts[(i + 1) % pts.length];
    const va = new THREE.Vector2(antes[0] - p[0], antes[1] - p[1]).setLength(1), vd = new THREE.Vector2(despues[0] - p[0], despues[1] - p[1]).setLength(1);
    if (i === 0) forma.moveTo(p[0] + va.x, p[1] + va.y);
    else forma.lineTo(p[0] + va.x, p[1] + va.y);
    forma.quadraticCurveTo(p[0], p[1], p[0] + vd.x, p[1] + vd.y);
  });
  forma.closePath();
  const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.2, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 4, curveSegments: 14 });
  geo.rotateX(Math.PI / 2);
  pieza(paleta, geo, m.amarillo, [0, 0.1, 0]);
  cilindro(paleta, 1.05, 0.45, [0, -0.3, 9.45], m.amarillo, [Math.PI / 2, 0, 0]);
  cilindro(paleta, 0.42, 0.2, [0, -0.56, 9.45], m.acero, [Math.PI / 2, 0, 0]);
  a.anclas.set("paleta", ancla(paleta, [-2.6, -0.2, 7]));

  const hembra = parte(a, [0, 3, 0]);
  cilindro(hembra, 1.3, 0.9, [0, 0.6, 9.45], m.amarillo, [Math.PI / 2, 0, 0]);

  const junta = parte(a, [0, -1.6, 0]);
  caja(junta, [6.3, 1.0, 5.3], [0, -0.45, 3.15], m.goma, 0.5);

  const electronica = parte(a, [0, -4.2, 0]);
  const pcb = new THREE.Group();
  pcb.rotation.x = Math.PI / 2;
  pcb.position.set(0, -0.75, 3.15);
  electronica.add(pcb);
  placa(pcb, 5.1, 4.1, m, [
    { id: "Procesador", tam: [1.1, 1.1], pos: [-1.3, 0.9] },
    { id: "Radio", tam: [0.8, 0.8], pos: [0.5, 1.1] },
    { id: "Posición", tam: [1.0, 1.0], pos: [1.7, -0.1], mat: m.plata },
    { id: "Movimiento", tam: [0.45, 0.45], pos: [-0.2, -0.3] },
    { id: "Temperatura", tam: [0.4, 0.4], pos: [-1.8, -0.6] },
    { id: "Firma", tam: [0.55, 0.4], pos: [0.6, -1.2] },
  ], a.anclas);

  const carcasa = parte(a, [0, -7, 0]);
  caja(carcasa, [6.0, 1.35, 5.0], [0, -0.8, 3.15], m.grafito, 0.42);
  cilindro(carcasa, 0.16, 0.08, [2.25, -1.48, 1.35], m.led, [Math.PI / 2, 0, 0]);
  caja(carcasa, [2.6, 0.04, 0.12], [-1.2, -1.48, 1.35], m.aceroMate, 0.02);

  const solar = parte(a, [0, -9.4, 0]);
  const celda = new THREE.Group();
  celda.rotation.x = Math.PI / 2;
  celda.position.set(0, -1.48, 3.75);
  solar.add(celda);
  celdaSolar(celda, 4.5, 2.7, m);
  a.anclas.set("Energía", ancla(solar, [0.8, -1.6, 4.2]));
  return a;
}

function sonda(m: Mats): Armado {
  const a: Armado = { modelo: new THREE.Group(), partes: [], anclas: new Map(), centro: [1.2, 0, 90], alto: 34, giro: -0.62, giroDespiece: -0.75 };

  const lanza = parte(a, [0, 0, -5]);
  cilindro(lanza, 0.06, 7, [0, 0, 3.5], m.acero, [0, 0, 0], 1.1);
  cilindro(lanza, 1.28, 12, [0, 0, 13], m.aceroMate);
  for (const z of [9.6, 13, 16.4])
    for (let k = 0; k < 10; k++) {
      const t = (2 * Math.PI * k) / 10;
      caja(lanza, [0.24, 0.1, 2.3], [1.28 * Math.sin(t), -1.28 * Math.cos(t), z], m.ranura, 0.04, [0, 0, t]);
    }
  cilindro(lanza, 1.1, 69, [0, 0, 53.5], m.acero);
  a.anclas.set("CO2", ancla(lanza, [-1.1, 0, 82.5]));
  a.anclas.set("Humedad", ancla(lanza, [1.1, 0, 79.5]));

  const brida = parte(a, [0, 0, -2.2]);
  cilindro(brida, 3.3, 0.5, [0, 0, 87.6], m.goma);
  cilindro(brida, 3.7, 0.6, [0, 0, 88.15], m.blanco);

  const cabezal = parte(a, [0, 0, 0]);
  caja(cabezal, [9.2, 7.2, 6.2], [0, 0, 91.5], m.blanco, 0.9);
  caja(cabezal, [9.3, 7.3, 1.1], [0, 0, 89.6], m.grafito, 0.3);
  cilindro(cabezal, 0.17, 0.08, [-3.2, -3.62, 92.6], m.led, [Math.PI / 2, 0, 0]);
  caja(cabezal, [2.6, 0.04, 0.12], [2.4, -3.61, 92.6], m.aceroMate, 0.02);

  const electronica = parte(a, [0, -9, 0]);
  const pcb = new THREE.Group();
  pcb.rotation.x = Math.PI / 2;
  pcb.position.set(0, -2.6, 91.6);
  electronica.add(pcb);
  placa(pcb, 7.4, 4.6, m, [
    { id: "Procesador", tam: [1.5, 1.5], pos: [-2.0, 0.8], mat: m.plata },
    { id: "Firma", tam: [0.6, 0.5], pos: [0.2, 1.2] },
    { id: "pila", tam: [1.8, 4.0], pos: [2.4, 0], mat: m.pila },
  ], a.anclas);

  const antena = parte(a, [5, 0, 0]);
  cilindro(antena, 0.55, 1.0, [5.0, 1.6, 93.4], m.acero, [0, Math.PI / 2, 0]);
  cilindro(antena, 0.5, 1.4, [5.75, 1.6, 93.9], m.grafito);
  cilindro(antena, 0.36, 9.5, [5.75, 1.6, 99.2], m.grafito);
  a.anclas.set("Radio", ancla(antena, [5.75, 1.6, 100.5]));

  const panel = parte(a, [0, 0, 6]);
  const inclinado = new THREE.Group();
  inclinado.rotation.x = THREE.MathUtils.degToRad(18);
  inclinado.position.set(0, -0.3, 96.4);
  panel.add(inclinado);
  caja(inclinado, [10.6, 8.4, 0.55], [0, 0, 0], m.grafito, 0.2);
  const celda = new THREE.Group();
  celda.position.z = 0.27;
  inclinado.add(celda);
  celdaSolar(celda, 9.6, 7.4, m);
  a.anclas.set("Energía", ancla(inclinado, [-2.5, -1.5, 0.4]));
  return a;
}

const suave = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);

export function montar(caja3d: HTMLElement, equipo: Equipo, alMedir: (puntos: Record<string, Punto>) => void): Escena {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;pointer-events:none";
  caja3d.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const entorno = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environment = entorno;
  escena.environmentIntensity = 0.6;

  const principal = new THREE.DirectionalLight(0xfff4e6, 2.4);
  principal.position.set(-4, 6, 7);
  const contra = new THREE.DirectionalLight(0x7dffb0, 1.6);
  contra.position.set(5, 3, -7);
  const relleno = new THREE.DirectionalLight(0xbcd4ff, 0.7);
  relleno.position.set(6, -2, 4);
  escena.add(principal, contra, relleno);

  const mats = materiales();
  const armado = equipo === "caravana" ? caravana(mats) : sonda(mats);
  const pivote = new THREE.Group(), ejes = new THREE.Group();
  ejes.rotation.x = -Math.PI / 2;
  armado.modelo.position.set(-armado.centro[0], -armado.centro[1], -armado.centro[2]);
  ejes.add(armado.modelo);
  pivote.add(ejes);
  escena.add(pivote);

  const camara = new THREE.PerspectiveCamera(24, 1, 0.1, 2000);
  const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let ancho = 1, alto = 1, lado = 0, ladoMeta = 0, arriba = 0, arribaMeta = 0, progreso = 0;
  let libre = false, vuelta = 0, cerca = 1;
  let abierto = 0, giro = armado.giro + 1.6, inclinacion = 0.12, visible = false, cuadro = 0, antes = performance.now();

  const medir = () => {
    ancho = caja3d.clientWidth || 1;
    alto = caja3d.clientHeight || 1;
    renderer.setSize(ancho, alto, false);
    camara.aspect = ancho / alto;
  };
  const encuadrar = () => {
    const mitad = Math.tan(THREE.MathUtils.degToRad(camara.fov / 2));
    const porAlto = armado.alto / 2 / mitad, porAncho = armado.alto / 2 / (mitad * camara.aspect);
    const apertura = 1 + abierto * (equipo === "caravana" ? 0.6 : 0.5);
    camara.position.set(0, 0, Math.max(porAlto * (1.3 + Math.abs(arriba) * 4.2), porAncho * 0.85) * apertura * cerca);
    camara.setViewOffset(ancho, alto, -lado * ancho * 0.23, arriba * alto, ancho, alto);
    camara.updateProjectionMatrix();
  };

  const v = new THREE.Vector3();
  const pintar = (ahora: number) => {
    cuadro = visible ? requestAnimationFrame(pintar) : 0;
    const dt = Math.min(0.05, (ahora - antes) / 1000);
    antes = ahora;
    const k = quieto ? 1 : 1 - Math.exp(-dt * 6);
    const abrir = suave(0.1, 0.24, progreso) * (1 - suave(0.86, 0.97, progreso));
    const giroMeta = THREE.MathUtils.lerp(armado.giro + (1 - suave(0, 0.12, progreso)) * 1.6 + suave(0.86, 1, progreso) * 0.9, armado.giroDespiece + (progreso - 0.55) * 0.5, abrir);
    if (libre && !quieto) vuelta = ((vuelta + dt * 0.4 + Math.PI) % (2 * Math.PI)) - Math.PI;
    abierto += (abrir - abierto) * k;
    giro += (giroMeta + vuelta * (1 - abrir) - giro) * (libre && abrir < 0.5 ? 1 : k);
    inclinacion += (0.12 + abrir * 0.1 - inclinacion) * k;
    lado += (ladoMeta - lado) * k;
    arriba += (arribaMeta - arriba) * k;
    pivote.rotation.set(inclinacion, giro, 0);
    pivote.position.y = quieto ? 0 : Math.sin(ahora / 1400) * armado.alto * 0.008;
    for (const p of armado.partes) p.grupo.position.copy(p.fuera).multiplyScalar(abierto);
    encuadrar();
    renderer.render(escena, camara);

    const puntos: Record<string, Punto> = {};
    armado.anclas.forEach((o, id) => {
      o.getWorldPosition(v).project(camara);
      puntos[id] = { x: ((v.x + 1) / 2) * ancho, y: ((1 - v.y) / 2) * alto };
    });
    alMedir(puntos);
  };

  const tamano = new ResizeObserver(medir);
  tamano.observe(caja3d);
  const vista = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !cuadro) {
      antes = performance.now();
      cuadro = requestAnimationFrame(pintar);
    }
  }, { rootMargin: "120px" });
  vista.observe(caja3d);
  medir();

  return {
    avanzar: (p) => { progreso = p; },
    correr: (l, a) => { ladoMeta = l; arribaMeta = a; },
    rotar: (si) => { libre = si; },
    acercar: (f) => { cerca = f; },
    desmontar: () => {
      visible = false;
      cancelAnimationFrame(cuadro);
      tamano.disconnect();
      vista.disconnect();
      escena.traverse((o) => { if (o instanceof THREE.Mesh) o.geometry.dispose(); });
      Object.values(mats).forEach((x) => x.dispose());
      entorno.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
