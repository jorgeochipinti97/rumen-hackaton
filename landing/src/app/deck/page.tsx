import type { Metadata } from "next";
import { Deck } from "@/components/deck/deck";

export const metadata: Metadata = { title: "Rumen TAC · Presentación" };

export default function Pagina() {
  return <Deck />;
}
