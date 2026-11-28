"use client";

import { Html, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type { Group, PerspectiveCamera } from "three";
import { ANIMALES, BOLSAS, POTREROS, posicion, type Animal } from "@/lib/campo";

export type Seleccion = { tipo: "animal"; id: string } | { tipo: "bolsa"; id: string } | null;

type Props = {
  alerta: boolean;
  seleccion: Seleccion;
  onSeleccion: (s: Seleccion) => void;
};

const PELAJE: Record<Animal["raza"], { cuerpo: string; cara: string }> = {
  "Angus negro": { cuerpo: "#1d1b19", cara: "#1d1b19" },
  "Angus colorado": { cuerpo: "#6b2f1c", cara: "#6b2f1c" },
  Hereford: { cuerpo: "#7a3a1f", cara: "#efe7d8" },
};

function Vaca({ a, alerta, elegida, onClick }: { a: Animal; alerta: boolean; elegida: boolean; onClick: () => void }) {
  const ref = useRef<Group>(null);
  const escala = a.categoria === "Ternero" ? 0.7 : a.categoria === "Vaquillona" ? 0.85 : a.categoria === "Toro" ? 1.15 : 1;
  const color = PELAJE[a.raza];

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const p = posicion(a, clock.elapsedTime, alerta);
    ref.current.position.set(p.x, 0, p.z);
    ref.current.rotation.y = p.rumbo;
  });

  const enAlerta = alerta && posicion(a, 0, alerta).quieta;

  return (
    <group
      ref={ref}
      scale={escala}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      <mesh position={[0, 1.05, 0]} castShadow>
        <boxGeometry args={[1.9, 0.95, 0.85]} />
        <meshStandardMaterial color={color.cuerpo} roughness={0.9} />
      </mesh>
      <mesh position={[1.15, 1.25, 0]} castShadow>
        <boxGeometry args={[0.6, 0.55, 0.55]} />
        <meshStandardMaterial color={color.cara} roughness={0.9} />
      </mesh>
      {/* caravana amarilla en la oreja */}
      <mesh position={[1.05, 1.5, 0.33]}>
        <boxGeometry args={[0.12, 0.22, 0.06]} />
        <meshStandardMaterial color="#f2b705" emissive="#f2b705" emissiveIntensity={0.3} />
      </mesh>
      {a.metano && (
        <mesh position={[1.2, 1.05, 0]}>
          <torusGeometry args={[0.36, 0.06, 6, 16]} />
          <meshStandardMaterial color="#2f5e47" />
        </mesh>
      )}
      {[
        [0.65, 0.3],
        [0.65, -0.3],
        [-0.65, 0.3],
        [-0.65, -0.3],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.3, z]}>
          <boxGeometry args={[0.2, 0.6, 0.2]} />
          <meshStandardMaterial color={color.cuerpo} />
        </mesh>
      ))}
      {(elegida || enAlerta) && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.5, 1.8, 32]} />
          <meshBasicMaterial color={enAlerta ? "#f0603a" : "#4fd88f"} />
        </mesh>
      )}
      {elegida && (
        <Html position={[0, 2.6, 0]} center distanceFactor={40} zIndexRange={[10, 0]}>
          <span className="whitespace-nowrap rounded-full bg-[#0a1a12] px-2 py-0.5 font-mono text-[11px] text-[#eef3ec]">
            {a.caravana}
          </span>
        </Html>
      )}
    </group>
  );
}

function Silobolsa({ id, x, z, largo, alerta, elegida, onClick }: { id: string; x: number; z: number; largo: number; alerta: boolean; elegida: boolean; onClick: () => void }) {
  return (
    <group
      position={[x, 0, z]}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      <mesh position={[0, 1.1, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.8]} castShadow>
        <capsuleGeometry args={[1.35, largo, 6, 16]} />
        <meshStandardMaterial color={alerta ? "#f3d9cf" : "#f4f2ec"} roughness={0.55} />
      </mesh>
      {/* sonda clavada con su panel */}
      <mesh position={[largo / 4, 2.6, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 1.4]} />
        <meshStandardMaterial color="#9aa29a" />
      </mesh>
      <mesh position={[largo / 4, 3.35, 0]} rotation={[-0.5, 0, 0]}>
        <boxGeometry args={[0.9, 0.06, 0.7]} />
        <meshStandardMaterial color="#1b2a3a" metalness={0.4} roughness={0.3} />
      </mesh>
      {(elegida || alerta) && (
        <Html position={[0, 4.4, 0]} center distanceFactor={40} zIndexRange={[10, 0]}>
          <span className={`whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[11px] ${alerta ? "bg-[#b3401f] text-white" : "bg-[#0a1a12] text-[#eef3ec]"}`}>
            {id}
            {alerta ? " · CO2 alto" : ""}
          </span>
        </Html>
      )}
    </group>
  );
}

function Alambrado({ x, z, ancho, largo }: { x: number; z: number; ancho: number; largo: number }) {
  const postes = useMemo(() => {
    const out: [number, number][] = [];
    for (let i = -ancho / 2; i <= ancho / 2; i += 4) out.push([x + i, z - largo / 2], [x + i, z + largo / 2]);
    for (let j = -largo / 2 + 4; j < largo / 2; j += 4) out.push([x - ancho / 2, z + j], [x + ancho / 2, z + j]);
    return out;
  }, [x, z, ancho, largo]);
  return (
    <group>
      {postes.map(([px, pz], i) => (
        <mesh key={i} position={[px, 0.5, pz]}>
          <cylinderGeometry args={[0.07, 0.07, 1]} />
          <meshStandardMaterial color="#6b5236" />
        </mesh>
      ))}
      {[0.55, 0.9].map((y) => (
        <group key={y}>
          <mesh position={[x, y, z - largo / 2]}>
            <boxGeometry args={[ancho, 0.03, 0.03]} />
            <meshBasicMaterial color="#8f8f86" />
          </mesh>
          <mesh position={[x, y, z + largo / 2]}>
            <boxGeometry args={[ancho, 0.03, 0.03]} />
            <meshBasicMaterial color="#8f8f86" />
          </mesh>
          <mesh position={[x - ancho / 2, y, z]}>
            <boxGeometry args={[0.03, 0.03, largo]} />
            <meshBasicMaterial color="#8f8f86" />
          </mesh>
          <mesh position={[x + ancho / 2, y, z]}>
            <boxGeometry args={[0.03, 0.03, largo]} />
            <meshBasicMaterial color="#8f8f86" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Antena() {
  return (
    <group position={[4, 0, 31]}>
      <mesh position={[0, 4, 0]}>
        <cylinderGeometry args={[0.12, 0.2, 8]} />
        <meshStandardMaterial color="#c9ccc6" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 8.2, 0]}>
        <boxGeometry args={[0.5, 0.7, 0.3]} />
        <meshStandardMaterial color="#f4f2ec" />
      </mesh>
      <Html position={[0, 9.4, 0]} center distanceFactor={50} zIndexRange={[10, 0]}>
        <span className="whitespace-nowrap rounded-full bg-[#0a1a12]/80 px-2 py-0.5 font-mono text-[10px] text-[#9fb3a5]">antena LoRaWAN</span>
      </Html>
    </group>
  );
}

function Arboles() {
  const pos: [number, number][] = [
    [-48, -30], [-45, -2], [-48, 30], [48, -30], [47, 2], [48, 31], [-6, -34], [8, 34], [0, -30], [-2, 32],
  ];
  return (
    <>
      {pos.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 1, 0]}>
            <cylinderGeometry args={[0.25, 0.35, 2]} />
            <meshStandardMaterial color="#5b4630" />
          </mesh>
          <mesh position={[0, 3.4, 0]} castShadow>
            <icosahedronGeometry args={[2 + (i % 3) * 0.4, 0]} />
            <meshStandardMaterial color={i % 2 ? "#3f6b34" : "#4d7a3a"} flatShading />
          </mesh>
        </group>
      ))}
    </>
  );
}

// En el celular (vertical) el campo no entra con el mismo lente: se abre el ángulo.
function Lente() {
  const { camera, size } = useThree();
  const vertical = size.width < size.height;
  const cam = camera as PerspectiveCamera;
  cam.fov = vertical ? 62 : 38;
  cam.updateProjectionMatrix();
  return null;
}

export default function Campo3D({ alerta, seleccion, onSeleccion }: Props) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [52, 46, 62], fov: 38 }}
      onPointerMissed={() => onSeleccion(null)}
    >
      <hemisphereLight args={["#e9f1ff", "#5a6b3a", 0.9]} />
      <directionalLight position={[30, 50, 20]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={60} shadow-camera-bottom={-60} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[130, 100]} />
        <meshStandardMaterial color="#7f9a52" />
      </mesh>
      {/* calle interna entre potreros */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1]}>
        <planeGeometry args={[4, 58]} />
        <meshStandardMaterial color="#b49a6e" />
      </mesh>
      {POTREROS.map((p) => (
        <group key={p.id}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[p.x, 0.005, p.z]} receiveShadow>
            <planeGeometry args={[p.ancho - 0.4, p.largo - 0.4]} />
            <meshStandardMaterial color={p.color} />
          </mesh>
          <Alambrado {...p} />
          <Html position={[p.x - p.ancho / 2 + 5, 0.2, p.z - p.largo / 2 + 2]} center distanceFactor={55} zIndexRange={[5, 0]}>
            <span className="whitespace-nowrap font-[family-name:var(--font-display)] text-[13px] font-bold text-white [text-shadow:0_1px_3px_rgba(0,0,0,.6)]">
              {p.nombre} · {p.uso}
            </span>
          </Html>
        </group>
      ))}

      {ANIMALES.map((a) => (
        <Vaca
          key={a.caravana}
          a={a}
          alerta={alerta}
          elegida={seleccion?.tipo === "animal" && seleccion.id === a.caravana}
          onClick={() => onSeleccion({ tipo: "animal", id: a.caravana })}
        />
      ))}
      {BOLSAS.map((b) => (
        <Silobolsa
          key={b.id}
          {...b}
          alerta={alerta && b.id === "Bolsa 3"}
          elegida={seleccion?.tipo === "bolsa" && seleccion.id === b.id}
          onClick={() => onSeleccion({ tipo: "bolsa", id: b.id })}
        />
      ))}
      <Antena />
      <Arboles />
      <Lente />

      <OrbitControls
        enablePan={false}
        minDistance={35}
        maxDistance={130}
        maxPolarAngle={Math.PI / 2.3}
        autoRotate={!seleccion}
        autoRotateSpeed={0.35}
      />
    </Canvas>
  );
}
