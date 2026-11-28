"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

export function Fondo() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="aurora left-[4%] top-[-6%] size-[520px] bg-verde/25" />
      <div className="aurora right-[2%] top-[28%] size-[560px] bg-[#2a9d8f]/22" style={{ animationDelay: "-6s" }} />
      <div className="aurora bottom-[-12%] left-[36%] size-[460px] bg-[#f2b84b]/10" style={{ animationDelay: "-10s" }} />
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
  }, [ruta, nav.length]);
  const extra = (href: string, nombre: string) => (
    <Link href={href} className={`rounded-full px-3.5 py-1.5 font-medium transition ${ruta === href ? "bg-white/12 text-tinta" : "text-verde hover:bg-white/8"}`}>{nombre}</Link>
  );

  return (
    <div className="min-h-[100dvh]">
      <Fondo />
      <header className="sticky top-0 z-20 border-b border-white/10 bg-fondo/55 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1360px] items-center justify-between px-8">
          <div className="flex items-center gap-8">
            <Link href="/" className="text-2xl font-semibold tracking-tighter">Rumen <span className="text-verde">TAC</span></Link>
            {nav.length > 0 && (
              <nav ref={caja} className="vidrio relative flex rounded-full p-1">
                {gota && <span className="absolute bottom-1 top-1 rounded-full bg-white/[0.16] shadow-[inset_0_1px_0_rgba(255,255,255,.35),0_6px_18px_rgba(0,0,0,.3)]" style={{ left: gota.left, width: gota.width, transition: "left .45s cubic-bezier(0.16,1,0.3,1), width .45s cubic-bezier(0.16,1,0.3,1)" }} />}
                {nav.map(([href, nombre]) => (
                  <Link key={href} href={href} aria-current={ruta === href ? "page" : undefined} className={`relative z-10 rounded-full px-4 py-1.5 text-[15px] font-medium transition-colors ${ruta === href ? "text-tinta" : "text-suave hover:text-tinta"}`}>{nombre}</Link>
                ))}
              </nav>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            {extra("/sistema", "Sistema")}
            {extra("/kit", "Diseño")}
            <span className="ml-2 text-suave">Entraste como <b className="font-medium text-tinta">{rol}</b></span>
            <Link href="/" className="vidrio ml-2 rounded-full px-3.5 py-1.5 text-suave transition hover:text-tinta">Cambiar</Link>
          </div>
        </div>
      </header>
      <main className="entra mx-auto max-w-[1360px] space-y-5 px-8 py-7">{children}</main>
    </div>
  );
}
