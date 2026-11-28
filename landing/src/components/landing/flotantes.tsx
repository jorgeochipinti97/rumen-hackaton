"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { LINK_WHATSAPP, UNIDADES_PREVENTA } from "@/lib/preventa";

const EASE = [0.16, 1, 0.3, 1] as const;
const unRenglon = "overflow-hidden text-ellipsis whitespace-nowrap";

/**
 * WhatsApp y el aviso de preventa, flotando abajo. Aparecen recién al salir del
 * 3D (ahí abajo están los joysticks y los taparían). El aviso se va cuando ya se
 * ve el formulario; WhatsApp queda.
 */
export function Flotantes({ soloWhatsapp = false }: { soloWhatsapp?: boolean }) {
  const [visible, setVisible] = useState(false);
  const [enForm, setEnForm] = useState(false);

  useEffect(() => {
    const medir = () => setVisible(soloWhatsapp || window.scrollY > window.innerHeight * 0.6);
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    const form = document.getElementById("reservar");
    const obs = form ? new IntersectionObserver(([e]) => setEnForm(e.isIntersecting), { threshold: 0.25 }) : null;
    if (form && obs) obs.observe(form);
    return () => {
      window.removeEventListener("scroll", medir);
      obs?.disconnect();
    };
  }, [soloWhatsapp]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="pointer-events-none fixed inset-x-3 bottom-3 z-[70] flex items-end justify-between gap-3 sm:inset-x-5 sm:bottom-5"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {!enForm && !soloWhatsapp ? (
            <a
              href="#reservar"
              className="cristal pointer-events-auto group flex min-h-[48px] min-w-0 items-center gap-2.5 rounded-full py-1.5 pl-3.5 pr-1.5 sm:min-h-[56px] sm:gap-3 sm:py-2 sm:pl-4 sm:pr-2 shadow-[0_18px_40px_-18px_rgb(8_17_12_/_0.6)]"
            >
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#e0a84a] opacity-70" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#e0a84a]" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className={`block text-[13px] font-semibold text-[var(--text)] sm:text-[14px] ${unRenglon}`}><span className="sm:hidden">Solo {UNIDADES_PREVENTA} en preventa</span><span className="max-sm:hidden">Preventa: solo {UNIDADES_PREVENTA} unidades</span></span>
                <span className={`hidden text-[12px] text-[var(--text-3)] sm:block ${unRenglon}`}>Entregas desde marzo</span>
              </span>
              <span className="ml-1 flex h-9 shrink-0 sm:h-10 items-center gap-1.5 rounded-full bg-[#e0a84a] px-4 text-[14px] font-semibold text-[#1c1a12]">
                <span className="hidden sm:inline">Quiero la mía</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          ) : (
            <span />
          )}
          <a
            href={LINK_WHATSAPP}
            target="_blank"
            rel="noreferrer"
            aria-label="Escribinos por WhatsApp"
            className="pointer-events-auto grid h-12 w-12 shrink-0 sm:h-14 sm:w-14 place-items-center rounded-full bg-[#25d366] shadow-[0_14px_30px_-10px_rgb(37_211_102_/_0.7)] transition hover:scale-105 active:scale-95"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7 fill-white">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2s-1 .2-3.4-.7a12 12 0 0 1-4.7-4.2c-.4-.5-1-1.6-1-2.9s.7-2 1-2.3a1 1 0 0 1 .7-.3h.5c.2 0 .4 0 .6.5l.9 2c0 .2.1.4 0 .6l-.4.6-.4.4c-.1.2-.3.3-.1.6a8 8 0 0 0 1.5 1.8 7 7 0 0 0 2.2 1.4c.3.1.4.1.6-.1l.8-1c.2-.2.4-.2.6-.1l2 1c.3.1.4.2.5.3.1.1.1.6-.1 1.2Z" />
            </svg>
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
