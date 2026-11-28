"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { hora, usePedidos } from "@/lib/api";

export function Fondo() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="aurora left-[4%] top-[-6%] size-[520px] bg-verde/25" />
      <div className="aurora right-[2%] top-[28%] size-[560px] bg-[#2a9d8f]/22" style={{ animationDelay: "-6s" }} />
      <div className="aurora bottom-[-12%] left-[36%] size-[460px] bg-[#f2b84b]/10" style={{ animationDelay: "-10s" }} />
    </div>
  );
}

function Novedades() {
  const { data: pedidos = [] } = usePedidos();
  const [abierto, setAbierto] = useState(false);
  const [visto, setVisto] = useState(0);
  useLayoutEffect(() => {
    try { setVisto(Number(localStorage.getItem("tac-visto")) || 0); } catch {}
  }, []);
  const eventos = pedidos.flatMap((p) => p.eventos.map((e) => ({ ...e, titulo: p.titulo, numero: p.id }))).sort((a, b) => +new Date(b.ts) - +new Date(a.ts)).slice(0, 12);
  const nuevas = eventos.filter((e) => +new Date(e.ts) > visto).length;
  const abrir = () => {
    setAbierto(!abierto);
    const ahora = Date.now();
    setVisto(ahora);
    try { localStorage.setItem("tac-visto", String(ahora)); } catch {}
  };
  return (
    <div className="relative">
      <button onClick={abrir} aria-expanded={abierto} className="vidrio relative rounded-full px-3.5 py-1.5 font-medium text-tinta transition hover:bg-white/15">
        Novedades
        {nuevas > 0 && <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-verde px-1 text-[11px] font-semibold text-[#06201a]">{nuevas}</span>}
      </button>
      {abierto && (
        <div className="entra absolute right-0 top-11 z-30 w-[400px] overflow-hidden max-md:fixed max-md:inset-x-3 max-md:top-14 max-md:w-auto rounded-3xl border border-white/15 bg-[#0c241a]/95 shadow-[0_24px_60px_rgba(0,0,0,.55)] backdrop-blur-xl">
          <div className="border-b border-white/10 px-5 py-3 font-mono text-xs uppercase tracking-wider text-verde">Novedades de los créditos</div>
          <ul className="max-h-[420px] divide-y divide-white/10 overflow-y-auto">
            {eventos.length === 0 && <li className="px-5 py-6 text-suave">Todavía no pasó nada.</li>}
            {eventos.map((e) => (
              <li key={e.id} className="px-5 py-3">
                <div className="text-[15px] font-medium leading-snug text-tinta">{e.texto}</div>
                <div className="mt-0.5 text-xs text-suave">{e.quien} · N.° {e.numero} · {e.titulo} · {new Date(e.ts).toLocaleDateString("es-AR")} {hora(e.ts)}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function Shell({ rol, nav = [], children }: { rol: string; nav?: [string, string][]; children: ReactNode }) {
  const ruta = usePathname();
  const caja = useRef<HTMLElement>(null);
  const [gota, setGota] = useState<{ left: number; width: number } | null>(null);
  useLayoutEffect(() => {
    const el = caja.current?.querySelector<HTMLAnchorElement>('[aria-current="page"]');
    setGota(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    el?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [ruta, nav.length]);
  const extra = (href: string, nombre: string) => (
    <Link href={href} className={`rounded-full px-3.5 py-1.5 font-medium transition ${ruta === href ? "bg-white/12 text-tinta" : "text-verde hover:bg-white/8"}`}>{nombre}</Link>
  );

  return (
    <div className="min-h-[100dvh]">
      <Fondo />
      <header className="sticky top-0 z-20 border-b border-white/10 bg-fondo/55 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-y-2 px-3 py-2.5 md:h-[68px] md:flex-nowrap md:px-8 md:py-0">
          <div className="flex items-center gap-8 max-md:contents">
            <Link href="/" className="text-xl font-semibold tracking-tighter md:text-2xl">Rumen <span className="text-verde">TAC</span></Link>
            {nav.length > 0 && (
              <nav ref={caja} className="vidrio sin-barra relative flex rounded-full p-1 max-md:order-3 max-md:w-full max-md:overflow-x-auto">
                {gota && <span className="absolute bottom-1 top-1 rounded-full bg-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_6px_18px_rgba(0,0,0,.3)]" style={{ left: gota.left, width: gota.width, transition: "left .45s cubic-bezier(0.16,1,0.3,1), width .45s cubic-bezier(0.16,1,0.3,1)" }} />}
                {nav.map(([href, nombre]) => (
                  <Link key={href} href={href} aria-current={ruta === href ? "page" : undefined} className={`relative z-10 whitespace-nowrap rounded-full px-4 py-1.5 text-[15px] font-medium transition-colors max-md:px-3 max-md:text-sm ${ruta === href ? "text-tinta" : "text-suave hover:text-tinta"}`}>{nombre}</Link>
                ))}
              </nav>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-sm md:gap-2">
            <Novedades />
            <span className="max-md:hidden">{extra("/sistema", "Sistema")}</span>
            <span className="max-md:hidden">{extra("/kit", "Diseño")}</span>
            <span className="ml-2 text-suave max-lg:hidden">Entraste como <b className="font-medium text-tinta">{rol}</b></span>
            <Link href="/" className="vidrio ml-2 rounded-full px-3.5 py-1.5 text-suave transition hover:text-tinta">Cambiar</Link>
          </div>
        </div>
      </header>
      <main className="entra mx-auto max-w-[1360px] space-y-5 px-4 py-5 md:px-8 md:py-7">{children}</main>
    </div>
  );
}
