/**
 * El campo en 3D, dibujado con three.js sobre un <canvas>. No sabe de React:
 * la pantalla lo crea, le escribe el `mando` (palancas y botones) y lo destruye.
 *
 * Todo está a tamaño real, en metros alrededor del centro del campo: X al este,
 * Z al sur, Y arriba. El suelo es la imagen satelital; los potreros van como
 * líneas y sólo se tiñen al elegirlos.
 */
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import {
  anillosDe,
  areaYCentro,
  limitesDeTesela,
  proyeccionPara,
  teselasQueCubren,
  type Proyeccion,
  type Punto,
  type Tesela,
} from './geo';
import { crearMatas } from './matas';
import { crearRodeo, type AnimalEscena, type Lugar } from './rodeo';

/** Cómo está el día en el campo. */
export interface Ambiente {
  /** El sol: altura sobre el horizonte (negativa de noche) y azimut (0 norte, 90 este), en grados. */
  altura: number;
  azimut: number;
  /** Cielo cubierto, de 0 a 1. */
  nubes: number;
  /** Lluvia, en milímetros por hora. */
  lluvia: number;
}

export interface PotreroEscena {
  id: number;
  nombre: string;
  color: string | null;
  geo: GeoJSON.Feature | null;
}

export interface DatosCampo {
  perimetro: GeoJSON.Feature | null;
  potreros: PotreroEscena[];
}

/** Lo que piden las palancas y los botones, de −1 a 1. La pantalla lo escribe; el motor lo suaviza. */
export interface Mando { x: number; y: number; giro: number; angulo: number; zoom: number }

export interface CampoVivo {
  mando: Mando;
  verTodo: () => void;
  /** `holgura`: cuántas veces el lado del potrero queda la cámara (más = se ve entero con aire). */
  irAPotrero: (id: number, holgura?: number) => void;
  elegir: (id: number | null) => void;
  /** Lo que va al lado del nombre de cada potrero (las cabezas). Cambia sin rehacer la escena. */
  etiquetar: (detalles: Map<number, string>) => void;
  /** Pone (o cambia) la hacienda. Devuelve cuántos animales quedaron en el mapa. */
  poblar: (animales: AnimalEscena[]) => number;
  /** Marca un animal con el aro y la flecha; `null` la saca. */
  marcarAnimal: (id: number | null) => void;
  /** Vuela hasta un animal. `false` si no está en el mapa (sin potrero dibujado). */
  irAAnimal: (id: number) => boolean;
  /**
   * Corre el centro de la vista hacia arriba, en fracción del alto (0 = centrado).
   * Para cuando una hoja tapa la parte de abajo: lo que se mira queda en la parte libre.
   */
  desviar: (fraccion: number) => void;
  /** Vuela hasta la tropa de un potrero, de cerca. `false` si no tiene animales. */
  irATropa: (potreroId: number) => boolean;
  /** Animales en movimiento o quietos. */
  animar: (si: boolean) => void;
  /** Muestra u oculta las líneas, los nombres y el teñido de los potreros. */
  verPotreros: (si: boolean) => void;
  /** Tiñe cada potrero con un color (el estado de su pasto). `null` vuelve al color propio, sin teñir. */
  tenir: (colores: Map<number, string> | null) => void;
  /** Pone la luz, el cielo y la lluvia del momento. `null` vuelve al día despejado de siempre. */
  ambientar: (a: Ambiente | null) => void;
  /** Muestra u oculta el número de los animales cercanos. */
  numerar: (si: boolean) => void;
  /** Modo manual: avanza `dt` segundos y dibuja un cuadro (para filmar en el servidor, cuadro por cuadro). */
  avanzar: (dt: number) => void;
  /** Imágenes satelitales que todavía no llegaron: con 0, el suelo está completo. */
  pendientes: () => number;
  destruir: () => void;
}

interface Opciones {
  /** Token público de Mapbox; sin él el suelo queda liso (los potreros se ven igual). */
  token: string;
  tipografia: string;
  alElegir: (id: number | null) => void;
  alElegirAnimal: (id: number) => void;
  /**
   * Sin bucle propio: cada cuadro lo pide `avanzar`. Lo usa el render del
   * servidor (WhatsApp): sin placa de video un cuadro tarda lo que tarda, y con
   * el tiempo en la mano el video sale fluido igual.
   */
  manual?: boolean;
}

/** Teselas de imagen que se piden al abrir: cada una se paga, por eso el tope. */
const TOPE_TESELAS = 64;
const IMAGEN = (t: Tesela, token: string) =>
  `https://api.mapbox.com/v4/mapbox.satellite/${t.z}/${t.x}/${t.y}@2x.jpg90?access_token=${token}`;

/** Textura de pasto: trazos claros y oscuros que se repiten sin costura. */
function pintarPasto(): THREE.CanvasTexture {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 512;
  const g = lienzo.getContext('2d')!;
  let semilla = 77;
  const azar = () => (semilla = (semilla * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 30000; i++) {
    const x = azar() * 512, y = azar() * 512, largo = 3 + azar() * 9, dx = (azar() - 0.5) * 5, claro = azar() < 0.5;
    g.strokeStyle = claro
      ? `rgba(${(165 + azar() * 70) | 0},${(165 + azar() * 55) | 0},${(95 + azar() * 45) | 0},${0.22 + azar() * 0.3})`
      : `rgba(${(30 + azar() * 30) | 0},${(45 + azar() * 30) | 0},${(20 + azar() * 20) | 0},${0.22 + azar() * 0.33})`;
    g.lineWidth = 0.8 + azar() * 1.4;
    for (const ox of [0, -512, 512]) for (const oy of [0, 512]) { // repetido en los bordes: sin costura
      g.beginPath();
      g.moveTo(x + ox, y + oy);
      g.lineTo(x + ox + dx, y + oy - largo);
      g.stroke();
    }
  }
  const t = new THREE.CanvasTexture(lienzo);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function crearCampo(canvas: HTMLCanvasElement, datos: DatosCampo, op: Opciones): CampoVivo | null {
  const poligonos = datos.potreros.flatMap((p) => anillosDe(p.geo));
  const proy = proyeccionPara([...anillosDe(datos.perimetro), ...poligonos].flatMap((p) => p[0]));
  if (!proy) return null;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  try {
    return armar(canvas, datos, op, proy, renderer);
  } catch (e) {
    // Si algo falla a mitad de camino, el contexto WebGL no puede quedar tomado.
    renderer.dispose();
    renderer.forceContextLoss();
    throw e;
  }
}

function armar(
  canvas: HTMLCanvasElement, datos: DatosCampo, op: Opciones, proy: Proyeccion, renderer: THREE.WebGLRenderer,
): CampoVivo {
  const { radio } = proy;
  let muerto = false;
  let sucio = true; // sólo se dibuja cuando algo cambió: en celular, dibujar siempre gasta batería
  const aMetros = (anillos: GeoJSON.Position[][]): Punto[][] =>
    anillos.map((r) => r.map(([lon, lat]) => [proy.x(lon), proy.y(lat)] as Punto));

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.55;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const escena = new THREE.Scene();
  // En el render para WhatsApp (manual) la niebla va mucho más lejos: en una foto tapaba
  // la mitad del campo (prueba en el server, 18/11).
  escena.fog = op.manual ? new THREE.Fog('#d6c8b6', 40000, 140000) : new THREE.Fog('#d6c8b6', 5000, 30000);
  const camara = new THREE.PerspectiveCamera(42, 1, 1, 90000);
  const controles = new MapControls(camara, canvas);
  controles.enableDamping = true;
  controles.dampingFactor = 0.09;
  controles.zoomToCursor = true;
  controles.zoomSpeed = 1.5;
  controles.rotateSpeed = 0.6;
  controles.maxPolarAngle = Math.PI / 2 - 0.035;
  controles.minDistance = 8;
  controles.maxDistance = Math.max(radio * 6, 80);
  controles.addEventListener('change', () => { sucio = true; });

  const sol = new THREE.Vector3().setFromSphericalCoords(1, THREE.MathUtils.degToRad(50), THREE.MathUtils.degToRad(140));
  const cielo = new Sky();
  cielo.scale.setScalar(80000);
  cielo.renderOrder = -10;
  const u = cielo.material.uniforms;
  u.turbidity.value = 5;
  u.rayleigh.value = 1.4;
  u.mieCoefficient.value = 0.004;
  u.mieDirectionalG.value = 0.8;
  u.sunPosition.value.copy(sol);
  escena.add(cielo);

  // ── Suelo: un color de base y, encima, la imagen satelital en dos niveles ──
  const suelos: THREE.MeshBasicMaterial[] = []; // todo lo que es suelo: se tiñe con la luz del momento
  const plano = (color: string, orden: number, geometria: THREE.BufferGeometry) => {
    const m = new THREE.Mesh(
      geometria,
      new THREE.MeshBasicMaterial({ color, depthTest: false, depthWrite: false, toneMapped: false }),
    );
    m.material.userData.base = new THREE.Color(color);
    suelos.push(m.material);
    m.renderOrder = orden;
    m.frustumCulled = false;
    escena.add(m);
    return m;
  };
  plano('#75805a', -6, new THREE.CircleGeometry(70000, 48).rotateX(-Math.PI / 2));
  const cargador = new THREE.TextureLoader();
  let pendientes = 0;
  const anisotropia = renderer.capabilities.getMaxAnisotropy();
  const baldosa = (t: Tesela, orden: number) => {
    const l = limitesDeTesela(t.z, t.x, t.y);
    const w = proy.x(l.w), e = proy.x(l.e), n = proy.y(l.n), s = proy.y(l.s);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([w, 0, -n, e, 0, -n, w, 0, -s, e, 0, -s], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 0, 0, 1, 0], 2));
    g.setIndex([0, 2, 1, 1, 2, 3]);
    const m = plano('#ffffff', orden, g);
    m.visible = false; // hasta que llega su imagen se ve el nivel de abajo
    pendientes++;
    cargador.load(IMAGEN(t, op.token), (textura) => {
      pendientes--;
      if (muerto) return textura.dispose(); // llegó después de cerrar la pantalla
      sucio = true;
      textura.colorSpace = THREE.SRGBColorSpace;
      textura.anisotropy = anisotropia;
      const mat = m.material as THREE.MeshBasicMaterial;
      mat.map = textura;
      mat.needsUpdate = true;
      m.visible = true;
    }, undefined, () => { pendientes--; });
  };
  if (op.token) {
    const { limites: l } = proy, aire = 0.004;
    const lejos = 11000;
    teselasQueCubren(
      { w: proy.lon(-lejos), e: proy.lon(lejos), s: proy.lat(-lejos), n: proy.lat(lejos) }, 12, 10, 16,
    ).forEach((t) => baldosa(t, -5));
    teselasQueCubren({ w: l.w - aire, e: l.e + aire, s: l.s - aire, n: l.n + aire }, 16, 12, TOPE_TESELAS)
      .forEach((t) => baldosa(t, -4));
  }

  // ── Perímetro, potreros y etiquetas ────────────────────────────────────────
  const capa = new THREE.Group(); // todo lo de los potreros: se puede ocultar
  escena.add(capa);
  const trazo = (puntos: number[], color: string, ancho: number) => {
    const l = new LineSegments2(
      new LineSegmentsGeometry().setPositions(puntos),
      new LineMaterial({ color, linewidth: ancho, transparent: true, opacity: 0.9, depthWrite: false, toneMapped: false }),
    );
    l.position.y = 0.06;
    l.renderOrder = 6;
    capa.add(l);
  };
  const lados = (anillo: Punto[], lista: number[]) => {
    for (let i = 0; i < anillo.length - 1; i++) lista.push(anillo[i][0], 0, -anillo[i][1], anillo[i + 1][0], 0, -anillo[i + 1][1]);
  };
  const pintarEtiqueta = (texto: string, detalle: string) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = 512;
    lienzo.height = 128;
    const g = lienzo.getContext('2d')!;
    const f1 = `700 56px ${op.tipografia}`, f2 = `600 44px ${op.tipografia}`;
    g.font = f1;
    const w1 = g.measureText(texto).width;
    g.font = f2;
    const w2 = detalle ? g.measureText(detalle).width + 22 : 0;
    const w = Math.min(500, w1 + w2 + 64), x0 = (512 - w) / 2;
    g.fillStyle = 'rgba(15,24,19,.78)';
    g.beginPath(); // píldora a mano: `roundRect` no existe en Safari de iOS 15
    g.arc(x0 + 44, 64, 44, Math.PI / 2, (Math.PI * 3) / 2);
    g.arc(x0 + w - 44, 64, 44, (Math.PI * 3) / 2, Math.PI / 2);
    g.closePath();
    g.fill();
    g.textBaseline = 'middle';
    g.font = f1;
    g.fillStyle = '#eef3ea';
    g.fillText(texto, x0 + 32, 66, 436 - w2);
    if (detalle) {
      g.font = f2;
      g.fillStyle = '#e0a84a';
      g.fillText(detalle, x0 + 32 + Math.min(w1, 436 - w2) + 22, 67);
    }
    const textura = new THREE.CanvasTexture(lienzo);
    textura.colorSpace = THREE.SRGBColorSpace;
    return textura;
  };
  const etiqueta = (texto: string) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: pintarEtiqueta(texto, ''), depthTest: false, transparent: true, sizeAttenuation: false, toneMapped: false }),
    );
    sp.scale.set(0.132, 0.033, 1);
    sp.renderOrder = 20;
    return sp;
  };

  const borde: number[] = [], division: number[] = [];
  for (const pol of anillosDe(datos.perimetro)) lados(aMetros(pol)[0], borde);
  interface PotreroVivo {
    id: number; cx: number; cy: number; area: number; rellenos: THREE.Mesh[];
    nombre: string; detalle: string; cartel: THREE.Sprite | null;
  }
  const potreros = new Map<number, PotreroVivo>();
  const lugares = new Map<number, Lugar>();
  const rellenos: THREE.Mesh[] = [];
  let tenido = false;
  for (const p of datos.potreros) {
    const pols = anillosDe(p.geo).map(aMetros);
    if (!pols.length) continue;
    const medidos = pols.map((anillos) => areaYCentro(anillos[0]));
    const mayor = medidos.reduce((a, b) => (b.area > a.area ? b : a));
    const anillosMayor = pols[medidos.indexOf(mayor)];
    const vivo: PotreroVivo = {
      id: p.id, cx: mayor.cx, cy: mayor.cy, area: medidos.reduce((s, m) => s + m.area, 0), rellenos: [],
      nombre: p.nombre, detalle: '', cartel: null,
    };
    for (const anillos of pols) {
      lados(anillos[0], division);
      const forma = new THREE.Shape(anillos[0].map(([x, y]) => new THREE.Vector2(x, y)));
      for (const hueco of anillos.slice(1)) forma.holes.push(new THREE.Path(hueco.map(([x, y]) => new THREE.Vector2(x, y))));
      const m = new THREE.Mesh(
        new THREE.ShapeGeometry(forma).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: p.color || '#8fb86a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }),
      );
      m.position.y = 0.03;
      m.renderOrder = 4;
      m.userData.potrero = p.id;
      m.userData.color = p.color || '#8fb86a';
      capa.add(m);
      vivo.rellenos.push(m);
      rellenos.push(m);
    }
    const sp = etiqueta(p.nombre);
    sp.position.set(vivo.cx, 3, -vivo.cy);
    capa.add(sp);
    vivo.cartel = sp;
    potreros.set(p.id, vivo);
    const xs = anillosMayor[0].map((c) => c[0]), ys = anillosMayor[0].map((c) => c[1]);
    lugares.set(p.id, {
      cx: mayor.cx, cy: mayor.cy, anillos: anillosMayor,
      caja: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    });
  }
  if (division.length) trazo(division, '#f3ead2', 1.6);
  if (borde.length) trazo(borde, '#fff8e6', 3);

  const rodeo = crearRodeo(escena, lugares, sol, radio);
  // La vaca y el toro se cargan aparte: el render del servidor espera a que estén antes de sacar la foto.
  pendientes++;
  void rodeo.listo.then(() => { pendientes--; sucio = true; });
  const matas = crearMatas(escena);

  // Pasto de detalle: de cerca la imagen satelital se ve borrosa. Esta textura fina,
  // anclada al suelo y sólo alrededor de donde se mira, lo disimula sin pedir más imágenes.
  const texPasto = pintarPasto();
  const discoPasto = new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2);
  discoPasto.setAttribute('color', new THREE.BufferAttribute(
    new Float32Array(Array.from({ length: discoPasto.attributes.position.count }, (_, i) => [1, 1, 1, i === 0 ? 1 : 0]).flat()), 4,
  ));
  const matPasto = new THREE.MeshBasicMaterial({ map: texPasto, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false });
  matPasto.userData.base = new THREE.Color('#ffffff');
  suelos.push(matPasto);
  const pasto = new THREE.Mesh(discoPasto, matPasto);
  pasto.renderOrder = -2;
  pasto.frustumCulled = false;
  escena.add(pasto);

  // ── Cámara: vista general, vuelos y manejo con el mando ────────────────────
  const vista = new THREE.Vector3(radio * 0.35, radio * 1.05, radio * 1.75);
  camara.position.copy(vista);
  controles.target.set(0, 0, 0);
  interface Vuelo { desde: THREE.Vector3; hasta: THREE.Vector3; t: number; dist?: number; posDesde?: THREE.Vector3; posHasta?: THREE.Vector3 }
  let vuelo: Vuelo | null = null;
  let elegido: number | null = null, resaltado: number | null = null;
  const mando: Mando = { x: 0, y: 0, giro: 0, angulo: 0, zoom: 0 };
  const suave: Mando = { x: 0, y: 0, giro: 0, angulo: 0, zoom: 0 };
  const EJES = ['x', 'y', 'giro', 'angulo', 'zoom'] as const;

  const conducir = (dt: number) => {
    const a = Math.min(1, dt * 7); // arranca y frena suave
    let quieto = true;
    for (const k of EJES) {
      suave[k] += (mando[k] - suave[k]) * a;
      if (Math.abs(suave[k]) >= 0.01) quieto = false;
    }
    if (quieto) return false;
    vuelo = null;
    sucio = true;
    const brazo = camara.position.clone().sub(controles.target), esf = new THREE.Spherical().setFromVector3(brazo);
    esf.radius = THREE.MathUtils.clamp(esf.radius * Math.exp(suave.zoom * 1.4 * dt), controles.minDistance, controles.maxDistance);
    esf.theta -= suave.giro * 1.1 * dt;
    esf.phi = THREE.MathUtils.clamp(esf.phi + suave.angulo * 0.8 * dt, 0.12, controles.maxPolarAngle);
    brazo.setFromSpherical(esf);
    const frente = brazo.clone().negate().setY(0).normalize(), paso = Math.max(esf.radius, 25) * 0.8 * dt;
    const destino = controles.target.clone()
      .addScaledVector(frente, -suave.y * paso)
      .addScaledVector(new THREE.Vector3(-frente.z, 0, frente.x), suave.x * paso);
    if (destino.length() > radio * 1.7) destino.setLength(radio * 1.7); // no irse del campo
    controles.target.copy(destino);
    camara.position.copy(destino).add(brazo);
    camara.lookAt(destino);
    return true;
  };

  // ── Elegir un potrero tocándolo ────────────────────────────────────────────
  const rayo = new THREE.Raycaster(), puntero = new THREE.Vector2();
  const potreroBajo = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    puntero.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    rayo.setFromCamera(puntero, camara);
    if (!capa.visible) return null;
    const toque = rayo.intersectObjects(rellenos)[0];
    return toque ? (toque.object.userData.potrero as number) : null;
  };
  // Un toque elige; un arrastre o un gesto de dos dedos (zoom) no.
  let abajo: [number, number] | null = null;
  const dedos = new Set<number>();
  let fueGesto = false;
  const alBajar = (e: PointerEvent) => {
    dedos.add(e.pointerId);
    if (dedos.size === 1) { abajo = [e.clientX, e.clientY]; fueGesto = false; } else fueGesto = true;
  };
  const alSubir = (e: PointerEvent) => {
    dedos.delete(e.pointerId);
    if (dedos.size > 0 || fueGesto || !abajo) return;
    if (Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) > 6) return; // fue un arrastre
    const id = potreroBajo(e);
    // Primero el animal: con el dedo se toca cerca, no encima. El margen es más generoso que con el mouse.
    const caja = canvas.getBoundingClientRect();
    const animal = rodeo.cercaDe(camara, e.clientX - caja.left, e.clientY - caja.top, caja.width, caja.height, e.pointerType === 'mouse' ? 16 : 34);
    if (animal !== null) op.alElegirAnimal(animal);
    else if (id !== null) op.alElegir(id);
  };
  const alCancelar = (e: PointerEvent) => { dedos.delete(e.pointerId); };
  const alMover = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const antes = resaltado;
    resaltado = potreroBajo(e);
    if (resaltado !== antes) sucio = true;
    canvas.style.cursor = resaltado === null ? 'grab' : 'pointer';
  };
  canvas.addEventListener('pointercancel', alCancelar);
  canvas.addEventListener('pointerdown', alBajar);
  canvas.addEventListener('pointerup', alSubir);
  canvas.addEventListener('pointermove', alMover);

  // ── Tamaño y ciclo de dibujo ───────────────────────────────────────────────
  const ajustar = () => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    sucio = true;
  };
  const observador = new ResizeObserver(ajustar);
  observador.observe(canvas);
  ajustar();

  // ── La hora y el clima: de dónde viene el sol, de qué color es la luz y si llueve ──
  const DIA = sol.clone(), tinte = new THREE.Color();
  const GOTAS = 1600, gotas = new Float32Array(GOTAS * 6), punta = new Float32Array(GOTAS * 2);
  for (let i = 0; i < GOTAS; i++) {
    const x = Math.random(), y = Math.random(), z = Math.random();
    gotas.set([x, y, z, x, y, z], i * 6);
    punta[i * 2 + 1] = 1;
  }
  const geoLluvia = new THREE.BufferGeometry();
  geoLluvia.setAttribute('position', new THREE.BufferAttribute(gotas, 3));
  geoLluvia.setAttribute('aPunta', new THREE.BufferAttribute(punta, 1));
  const matLluvia = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { t: { value: 0 }, lado: { value: 100 }, centro: { value: new THREE.Vector3() }, fuerza: { value: 0.4 } },
    vertexShader: `uniform float t, lado; uniform vec3 centro; attribute float aPunta; varying float vA;
      void main() {
        vec3 p = position;
        p.y = fract(p.y - t * (0.9 + p.x * 0.5));
        vec3 q = centro + vec3((p.x - 0.5) * lado, (p.y + aPunta * 0.035) * lado * 0.6, (p.z - 0.5) * lado);
        q.x += (p.y + aPunta * 0.035) * lado * 0.05; // cae un poco de costado
        vA = aPunta;
        gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
      }`,
    fragmentShader: `uniform float fuerza; varying float vA; void main() { gl_FragColor = vec4(0.82, 0.87, 0.93, fuerza * (0.25 + 0.75 * vA)); }`,
  });
  const lluvia = new THREE.LineSegments(geoLluvia, matLluvia);
  lluvia.frustumCulled = false;
  lluvia.renderOrder = 30;
  lluvia.visible = false;
  escena.add(lluvia);
  const pasoSuave = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b);
  const ambientar = (a: Ambiente | null) => {
    const altura = a ? a.altura : 40, nubes = a ? THREE.MathUtils.clamp(a.nubes, 0, 1) : 0, mm = a ? Math.max(0, a.lluvia) : 0;
    // De noche no se apaga: queda una luz baja y azulada, para que el campo se siga leyendo.
    const noche = 1 - pasoSuave(-6, 6, altura), ocaso = (1 - pasoSuave(4, 24, altura)) * (1 - noche);
    if (a) {
      const el = THREE.MathUtils.degToRad(Math.max(altura, 9)), az = THREE.MathUtils.degToRad(a.azimut);
      sol.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az));
    } else sol.copy(DIA);
    u.sunPosition.value.copy(sol);
    if (a && altura < 9) u.sunPosition.value.y = Math.sin(THREE.MathUtils.degToRad(Math.max(altura, -4))); // el cielo sí baja al anochecer
    u.turbidity.value = 5 + 13 * nubes;
    u.rayleigh.value = 1.4 + 1.2 * ocaso;
    renderer.toneMappingExposure = 0.55 * (1 - 0.1 * noche) * (1 - 0.15 * nubes);
    tinte.set('#ffffff').lerp(new THREE.Color('#ffd2a6'), ocaso * 0.4).lerp(new THREE.Color('#b9bfc4'), nubes * 0.45).lerp(new THREE.Color('#5f6a92'), noche * 0.72);
    for (const m of suelos) m.color.copy(m.userData.base as THREE.Color).multiply(tinte);
    (escena.fog as THREE.Fog).color.set('#d6c8b6').multiply(tinte);
    rodeo.iluminar(
      // Nunca tan poca luz que los animales queden en silueta: de noche y nublado igual se tienen que distinguir.
      (1 - 0.45 * noche) * (1 - 0.45 * nubes), 1 + 0.25 * noche * nubes,
      new THREE.Color('#ffe0b8').lerp(new THREE.Color('#ffb070'), ocaso * 0.7).lerp(new THREE.Color('#9fb2e6'), noche),
      (1 - 0.6 * noche) * (1 - 0.75 * nubes),
    );
    lluvia.visible = mm > 0.05;
    matLluvia.uniforms.fuerza.value = THREE.MathUtils.clamp(0.3 + mm / 8, 0.3, 0.75);
    geoLluvia.setDrawRange(0, Math.round(THREE.MathUtils.clamp(500 + mm * 350, 500, GOTAS)) * 2);
    sucio = true;
  };

  const reloj = new THREE.Clock();
  let transcurrido = 0;
  let cuadro = 0;
  let desvioPedido = 0, desvio = 0;
  const dibujar = () => {
    cuadro = requestAnimationFrame(dibujar);
    paso(Math.min(reloj.getDelta(), 0.1));
  };
  const paso = (dt: number) => {
    transcurrido += dt;
    if (lluvia.visible) { // mientras llueve se dibuja siempre: las gotas caen
      matLluvia.uniforms.t.value += dt;
      sucio = true;
    }
    if (!conducir(dt)) {
      if (vuelo) {
        vuelo.t = Math.min(1, vuelo.t + dt * 1.4);
        const k = 1 - (1 - vuelo.t) ** 3;
        const brazo = camara.position.clone().sub(controles.target);
        controles.target.lerpVectors(vuelo.desde, vuelo.hasta, k);
        if (vuelo.posDesde && vuelo.posHasta) camara.position.lerpVectors(vuelo.posDesde, vuelo.posHasta, k);
        else {
          brazo.setLength(THREE.MathUtils.lerp(brazo.length(), vuelo.dist ?? brazo.length(), k));
          camara.position.copy(controles.target).add(brazo);
        }
        if (vuelo.t >= 1) vuelo = null;
        sucio = true;
      }
      controles.update();
    }
    potreros.forEach((p) => {
      // Teñido (estado del pasto): todos los potreros llevan su color; el elegido, más fuerte.
      const objetivo = tenido ? (p.id === elegido ? 0.62 : p.id === resaltado ? 0.5 : 0.4) : p.id === elegido ? 0.3 : p.id === resaltado ? 0.16 : 0;
      for (const m of p.rellenos) {
        const mat = m.material as THREE.MeshBasicMaterial;
        if (Math.abs(objetivo - mat.opacity) < 0.003) continue;
        mat.opacity += (objetivo - mat.opacity) * Math.min(1, dt * 9);
        sucio = true;
      }
    });
    const dist = camara.position.distanceTo(controles.target);
    if (rodeo.avanzar(dt, dist, controles.target)) sucio = true;
    if (Math.abs(desvioPedido - desvio) > 0.002) { // se corre suave, no de golpe
      desvio += (desvioPedido - desvio) * Math.min(1, dt * 6);
      sucio = true;
    }
    if (!sucio) return;
    sucio = false;
    const ancho = canvas.clientWidth || 1, alto = canvas.clientHeight || 1;
    if (Math.abs(desvio) > 0.002) camara.setViewOffset(ancho, alto, 0, desvio * alto, ancho, alto);
    else if (camara.view?.enabled) camara.clearViewOffset();
    if (lluvia.visible) {
      matLluvia.uniforms.lado.value = THREE.MathUtils.clamp(dist * 1.6, 50, 2600);
      matLluvia.uniforms.centro.value.set(controles.target.x, 0, controles.target.z);
    }
    matas.seguir(controles.target.x, controles.target.z, dist, transcurrido);
    pasto.visible = dist < 420;
    if (pasto.visible) { // sigue a la mirada; la textura queda quieta contra el suelo
      const r = THREE.MathUtils.clamp(dist * 2.2, 40, 260), t = controles.target;
      pasto.scale.set(r, 1, r);
      pasto.position.set(t.x, 0, t.z);
      texPasto.repeat.setScalar((2 * r) / 5);
      texPasto.offset.set(t.x / 5 - r / 5, -t.z / 5 - r / 5);
      matPasto.opacity = THREE.MathUtils.clamp(1.25 - dist / 340, 0, 0.8);
    }
    camara.near = THREE.MathUtils.clamp(camara.position.distanceTo(controles.target) * 0.04, 0.3, 60);
    camara.updateProjectionMatrix();
    renderer.render(escena, camara);
  };
  if (!op.manual) dibujar();

  return {
    mando,
    verTodo: () => {
      vuelo = { desde: controles.target.clone(), hasta: new THREE.Vector3(), t: 0, posDesde: camara.position.clone(), posHasta: vista };
    },
    irAPotrero: (id, holgura = 2.2) => {
      const p = potreros.get(id);
      if (!p) return;
      vuelo = {
        desde: controles.target.clone(), hasta: new THREE.Vector3(p.cx, 0, -p.cy), t: 0,
        dist: Math.min(controles.maxDistance, Math.max(Math.sqrt(p.area) * holgura, 200)),
      };
    },
    elegir: (id) => { elegido = id; sucio = true; },
    etiquetar: (detalles) => {
      potreros.forEach((p) => {
        const detalle = detalles.get(p.id) ?? '';
        if (detalle === p.detalle || !p.cartel) return;
        p.detalle = detalle;
        p.cartel.material.map?.dispose();
        p.cartel.material.map = pintarEtiqueta(p.nombre, detalle);
        sucio = true;
      });
    },
    poblar: (animales) => {
      rodeo.poblar(animales);
      sucio = true;
      return rodeo.enElMapa();
    },
    marcarAnimal: (id) => { rodeo.marcar(id); sucio = true; },
    irAAnimal: (id) => {
      const donde = rodeo.lugarDe(id);
      if (!donde) return false;
      const brazo = camara.position.distanceTo(controles.target);
      vuelo = { desde: controles.target.clone(), hasta: new THREE.Vector3(donde.x, 0, -donde.y), t: 0, dist: Math.min(brazo, 45) };
      return true;
    },
    desviar: (fraccion) => { desvioPedido = fraccion; },
    irATropa: (potreroId) => {
      const donde = rodeo.tropaDe(potreroId);
      if (!donde) return false;
      vuelo = { desde: controles.target.clone(), hasta: new THREE.Vector3(donde.x, 0, -donde.y), t: 0, dist: 38 };
      return true;
    },
    animar: (si) => { rodeo.aquietar(!si); sucio = true; },
    verPotreros: (si) => { capa.visible = si; sucio = true; },
    numerar: (si) => { rodeo.numerar(si); sucio = true; },
    avanzar: (dt) => { sucio = true; paso(dt); },
    pendientes: () => pendientes,
    ambientar,
    tenir: (colores) => {
      tenido = colores !== null;
      potreros.forEach((p) => {
        for (const m of p.rellenos) (m.material as THREE.MeshBasicMaterial).color.set(colores?.get(p.id) ?? (colores ? '#a8a296' : m.userData.color));
      });
      sucio = true;
    },
    destruir: () => {
      muerto = true;
      rodeo.destruir();
      cancelAnimationFrame(cuadro);
      canvas.removeEventListener('pointercancel', alCancelar);
      observador.disconnect();
      canvas.removeEventListener('pointerdown', alBajar);
      canvas.removeEventListener('pointerup', alSubir);
      canvas.removeEventListener('pointermove', alMover);
      controles.dispose();
      escena.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const mat of ([] as THREE.Material[]).concat(m.material ?? [])) {
          (mat as THREE.MeshBasicMaterial).map?.dispose();
          mat.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss(); // si no, entrar y salir varias veces agota los contextos del navegador
    },
  };
}
