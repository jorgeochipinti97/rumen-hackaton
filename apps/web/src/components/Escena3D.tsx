"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { Garantia } from "@/lib/api";

const VERDE = 0x4ee3a2, AMBAR = 0xf2b84b, ROJO = 0xff6b5e;
const tono = (estado: string, temp = 0) => (estado === "fiebre" || temp >= 39.5 || estado === "insegura" ? ROJO : estado === "en movimiento" || estado === "riesgosa" ? AMBAR : VERDE);

// Geometría de la vaca: la misma del Campo 3D de Rumen360, sin la animación por vértice.
function pinta(geo: THREE.BufferGeometry, color: number[]) {
  const n = geo.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.set(color, i * 3);
  geo.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return geo;
}
const elip = (rx: number, ry: number, rz: number, x: number, y: number, z: number, giro = 0) => {
  const g = new THREE.SphereGeometry(1, 14, 10).scale(rx, ry, rz);
  if (giro) g.rotateZ(giro);
  return g.translate(x, y, z);
};
const tubo = (r0: number, r1: number, a: number[], b: number[]) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
  const g = new THREE.CylinderGeometry(r1, r0, d.length(), 8, 1);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  const m = va.add(vb).multiplyScalar(0.5);
  return g.translate(m.x, m.y, m.z);
};
function vaca() {
  const H = 1.3, L = 1.55, D = 0.72, W = 0.62, k = 1, cuello = 0.17, pata = 0.065, yB = H - D / 2;
  const B = [1, 1, 1], OSCURO = [0.16, 0.14, 0.13], HOCICO = [0.5, 0.45, 0.43], G: THREE.BufferGeometry[] = [];
  G.push(pinta(elip(L * 0.56, D / 2, W / 2, 0, yB, 0), B));
  G.push(pinta(elip(L * 0.25, D * 0.5, W * 0.5, -L / 2 + L * 0.17, yB + D * 0.05, 0), B));
  G.push(pinta(elip(L * 0.22, D * 0.53, W * 0.47, L / 2 - L * 0.15, yB - D * 0.03, 0), B));
  G.push(pinta(elip(L * 0.36, D * 0.5, W * 0.57, -L * 0.06, yB - D * 0.09, 0), B));
  const hip = H - D * 0.7, xf = L / 2 - L * 0.16, xb = -L / 2 + L * 0.14, z = W / 2 - pata * 1.4;
  for (const [x, zz] of [[xf, z], [xf, -z], [xb, z], [xb, -z]]) {
    G.push(pinta(tubo(pata * 1.35, pata * 0.75, [x, hip, zz], [x, 0.07, zz]), B));
    G.push(pinta(tubo(pata * 0.9, pata * 0.95, [x, 0.07, zz], [x, 0, zz]), OSCURO));
  }
  const piv = [L / 2 - L * 0.08, H - D * 0.3], hc = [L / 2 + 0.36 * k, H + 0.05 * k];
  G.push(pinta(tubo(cuello, cuello * 0.74, [piv[0], piv[1], 0], [hc[0] - 0.1, hc[1] - 0.02, 0]), B));
  G.push(pinta(elip(0.25, 0.135, 0.125, hc[0] + 0.05, hc[1] - 0.03, 0, -0.6), B));
  G.push(pinta(elip(0.09, 0.085, 0.095, hc[0] + 0.235, hc[1] - 0.16, 0), HOCICO));
  for (const s of [1, -1]) G.push(pinta(elip(0.035, 0.055, 0.1, hc[0] - 0.09, hc[1] + 0.05, s * 0.17), [0.85, 0.8, 0.78]));
  G.push(pinta(tubo(0.03, 0.018, [-L / 2 - 0.02, H - 0.1, 0], [-L / 2 - 0.1, H * 0.46, 0]), B));
  G.push(pinta(elip(0.04, 0.1, 0.04, -L / 2 - 0.105, H * 0.41, 0), OSCURO));
  G.push(pinta(elip(0.15, 0.11, 0.14, -L / 2 + L * 0.27, H - D - 0.02, 0), [1.7, 1.25, 1.2]));
  return { geo: mergeGeometries(G)!, oreja: new THREE.Vector3(hc[0] - 0.09, hc[1] + 0.02, 0.27) };
}

type Cosa = { grupo: THREE.Group; destino: THREE.Vector3; aro: THREE.Mesh; haz: THREE.Mesh; rotulo: HTMLDivElement; estado: string };

/** El campo en 3D: cada animal con su caravana y cada bolsa con su sonda, moviéndose con las lecturas. */
export default function Escena3D({ datos }: { datos: Garantia | undefined }) {
  const caja = useRef<HTMLDivElement>(null);
  const capa = useRef<HTMLDivElement>(null);
  const vivos = useRef(datos);
  vivos.current = datos;

  useEffect(() => {
    const el = caja.current!, rotulos = capa.current!;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa9c9d6);
    scene.fog = new THREE.Fog(0xa9c9d6, 90, 380);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 2000);
    camera.position.set(9, 5.5, 11);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; controls.maxPolarAngle = Math.PI * 0.48; controls.minDistance = 4; controls.maxDistance = 160;
    controls.autoRotate = true; controls.autoRotateSpeed = 0.45; controls.target.set(0, 1, 0);

    scene.add(new THREE.HemisphereLight(0xdfeef5, 0x4a5a3a, 1.15));
    const sol = new THREE.DirectionalLight(0xfff2d8, 2.1);
    sol.position.set(30, 45, 18); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 140 });
    scene.add(sol);

    // El suelo: la imagen satelital del campo donde está la garantía.
    const LADO = 420;
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(LADO, LADO).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x5d7a45, roughness: 1 }));
    suelo.receiveShadow = true; scene.add(suelo);
    const lejos = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x55703f }));
    lejos.position.y = -0.05; scene.add(lejos);
    let centro: { lat: number; lon: number } | null = null;
    const cargarSuelo = (c: { lat: number; lon: number }) => {
      centro = c;
      const dLat = LADO / 2 / 110540, dLon = LADO / 2 / (111320 * Math.cos((c.lat * Math.PI) / 180));
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${c.lon - dLon},${c.lat - dLat},${c.lon + dLon},${c.lat + dLat}&bboxSR=4326&imageSR=3857&size=1024,1024&format=jpg&f=image`;
      new THREE.TextureLoader().setCrossOrigin("anonymous").load(url, (t) => {
        t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
        (suelo.material as THREE.MeshStandardMaterial).map = t;
        (suelo.material as THREE.MeshStandardMaterial).color.set(0xffffff);
        (suelo.material as THREE.MeshStandardMaterial).needsUpdate = true;
      });
    };
    const aMetros = (lat: number, lon: number) => new THREE.Vector3((lon - centro!.lon) * 111320 * Math.cos((centro!.lat * Math.PI) / 180), 0, -(lat - centro!.lat) * 110540);

    const modelo = vaca();
    const cosas = new Map<string, Cosa>();
    const nueva = (clave: string, cuerpo: THREE.Object3D, alto: number): Cosa => {
      const grupo = new THREE.Group(); grupo.add(cuerpo);
      const aro = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.72, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: VERDE, transparent: true, opacity: 0.9, depthWrite: false }));
      aro.position.y = 0.04; grupo.add(aro);
      const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 7, 6).translate(0, alto + 3.5, 0), new THREE.MeshBasicMaterial({ color: VERDE, transparent: true, opacity: 0.55 }));
      grupo.add(haz);
      const rotulo = document.createElement("div");
      rotulo.className = "pointer-events-none absolute -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-white/20 bg-[#06140f]/85 px-3 py-1.5 text-center font-mono text-xs leading-tight text-white backdrop-blur";
      rotulos.appendChild(rotulo);
      scene.add(grupo);
      const c = { grupo, destino: new THREE.Vector3(), aro, haz, rotulo, estado: "" };
      cosas.set(clave, c);
      return c;
    };
    const hacerVaca = () => {
      const g = new THREE.Group();
      const m = new THREE.Mesh(modelo.geo, new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x7a3a22, roughness: 0.82 }));
      m.castShadow = true; g.add(m);
      const caravana = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.13, 0.1), new THREE.MeshStandardMaterial({ color: 0xf2b23a, emissive: 0x6b4a00, roughness: 0.5 }));
      caravana.position.copy(modelo.oreja); g.add(caravana);
      return g;
    };
    const hacerBolsa = () => {
      const g = new THREE.Group();
      const bolsa = new THREE.Mesh(new THREE.CapsuleGeometry(1.35, 26, 8, 24).rotateZ(Math.PI / 2).scale(1, 0.82, 1), new THREE.MeshStandardMaterial({ color: 0xf1f1ec, roughness: 0.55 }));
      bolsa.position.y = 1.05; bolsa.castShadow = true; g.add(bolsa);
      const sonda = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.42), new THREE.MeshStandardMaterial({ color: 0xe9e9e4, roughness: 0.4 }));
      sonda.position.set(0, 2.38, 0); sonda.castShadow = true; g.add(sonda);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.5), new THREE.MeshStandardMaterial({ color: 0x14244a, roughness: 0.25, metalness: 0.4 }));
      panel.position.set(0, 2.62, 0); panel.rotation.z = 0.35; g.add(panel);
      const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 6), new THREE.MeshStandardMaterial({ color: 0x222222 }));
      antena.position.set(0.16, 2.9, 0.16); g.add(antena);
      return g;
    };

    const reloj = new THREE.Clock();
    const p = new THREE.Vector3();
    let cuadro = 0;
    const animar = () => {
      cuadro = requestAnimationFrame(animar);
      const dt = Math.min(reloj.getDelta(), 0.05), t = reloj.elapsedTime, d = vivos.current;
      const w = el.clientWidth, h = el.clientHeight;
      if (renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio())) { renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }

      if (d) {
        if (!centro) cargarSuelo(d.centro);
        const presentes = new Set<string>();
        d.animales.forEach((a) => {
          presentes.add(a.equipo);
          const c = cosas.get(a.equipo) ?? nueva(a.equipo, hacerVaca(), 1.5);
          c.destino.copy(aMetros(a.lat, a.lon)); c.estado = a.estado;
          const col = tono(a.estado, a.temp_c);
          (c.aro.material as THREE.MeshBasicMaterial).color.set(col); (c.haz.material as THREE.MeshBasicMaterial).color.set(col);
          c.rotulo.innerHTML = `<b>${a.numero}</b><br>${String(a.temp_c).replace(".", ",")} °C · ${a.estado}`;
          c.rotulo.style.borderColor = `#${col.toString(16)}`;
        });
        d.bolsas.forEach((b, i) => {
          presentes.add(b.equipo);
          const c = cosas.get(b.equipo) ?? nueva(b.equipo, hacerBolsa(), 3);
          c.destino.set(-16, 0, -14 - i * 8); c.estado = b.estado; c.aro.scale.setScalar(0);
          const col = tono(b.estado);
          (c.haz.material as THREE.MeshBasicMaterial).color.set(col);
          c.rotulo.innerHTML = `<b>Silobolsa · sonda ${b.equipo.slice(-4)}</b><br>CO2 ${String(b.co2).replace(".", ",")} % · humedad ${String(b.humedad).replace(".", ",")} % · ${b.estado}`;
          c.rotulo.style.borderColor = `#${col.toString(16)}`;
        });
        for (const [k, c] of cosas) if (!presentes.has(k)) { scene.remove(c.grupo); c.rotulo.remove(); cosas.delete(k); }
      }

      let foco: THREE.Vector3 | null = null;
      for (const c of cosas.values()) {
        const ir = c.destino.clone().sub(c.grupo.position); ir.y = 0;
        const lejosDe = ir.length();
        if (lejosDe > 60) c.grupo.position.copy(c.destino);
        else if (lejosDe > 0.05) {
          c.grupo.position.addScaledVector(ir.normalize(), Math.min(lejosDe, dt * 1.4));
          c.grupo.children[0].rotation.y = Math.atan2(-ir.z, ir.x);
        }
        const mueve = c.estado === "en movimiento";
        c.grupo.children[0].position.y = mueve ? Math.abs(Math.sin(t * 9)) * 0.05 : 0;
        if (mueve) c.grupo.children[0].rotation.y += dt * 0.6;
        const fiebre = c.estado === "fiebre";
        c.aro.scale.setScalar(c.aro.scale.x === 0 ? 0 : 1 + Math.sin(t * (fiebre ? 9 : 3)) * (fiebre ? 0.22 : 0.07));
        if (!foco && c.aro.scale.x !== 0) foco = c.grupo.position;
        p.copy(c.grupo.position).setY(c.aro.scale.x === 0 ? 3.6 : 2.3).project(camera);
        c.rotulo.style.display = p.z < 1 ? "block" : "none";
        c.rotulo.style.left = `${((p.x + 1) / 2) * w}px`; c.rotulo.style.top = `${((1 - p.y) / 2) * h}px`;
      }
      if (foco) {
        // La cámara acompaña al animal: se mueve lo mismo que el punto que mira.
        const paso = new THREE.Vector3(foco.x, 1, foco.z).sub(controls.target).multiplyScalar(0.08);
        controls.target.add(paso); camera.position.add(paso);
      }
      controls.update();
      renderer.render(scene, camera);
    };
    animar();
    const parar = () => (controls.autoRotate = false);
    renderer.domElement.addEventListener("pointerdown", parar);

    return () => {
      cancelAnimationFrame(cuadro);
      renderer.domElement.removeEventListener("pointerdown", parar);
      controls.dispose(); renderer.dispose();
      el.removeChild(renderer.domElement); rotulos.innerHTML = "";
    };
  }, []);

  return (
    <div className="relative h-[520px] w-full overflow-hidden rounded-xl">
      <div ref={caja} className="absolute inset-0" />
      <div ref={capa} className="pointer-events-none absolute inset-0" />
    </div>
  );
}
