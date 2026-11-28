"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function Shell({ rol, nav = [], children }: { rol: string; nav?: [string, string][]; children: ReactNode }) {
  const ruta = usePathname();
  return (
    <div className="min-h-[100dvh]">
      <header className="sticky top-0 z-20 border-b border-linea bg-fondo/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between px-8">
          <div className="flex items-center gap-10">
            <Link href="/" className="text-2xl font-semibold tracking-tighter">Rumen <span className="text-verde">TAC</span></Link>
            <nav className="flex gap-1">
              {nav.map(([href, nombre]) => (
                <Link key={href} href={href} className={`rounded-full px-4 py-1.5 text-[15px] font-medium transition ${ruta === href ? "bg-white/10 text-tinta" : "text-suave hover:text-tinta"}`}>{nombre}</Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/sistema" className={`rounded-full px-3.5 py-1.5 font-medium transition ${ruta === "/sistema" ? "bg-white/10 text-tinta" : "text-verde hover:bg-white/5"}`}>Sistema</Link>
            <Link href="/kit" className={`rounded-full px-3.5 py-1.5 font-medium transition ${ruta === "/kit" ? "bg-white/10 text-tinta" : "text-verde hover:bg-white/5"}`}>Diseño</Link>
            <span className="text-suave">Entraste como <b className="font-medium text-tinta">{rol}</b></span>
            <Link href="/" className="rounded-full border border-linea px-3.5 py-1.5 text-suave transition hover:text-tinta">Cambiar</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1360px] space-y-5 px-8 py-7">{children}</main>
    </div>
  );
}
