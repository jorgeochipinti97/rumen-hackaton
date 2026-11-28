import { Shell } from "@/components/Shell";

const NAV: [string, string][] = [
  ["/productor", "Inicio"],
  ["/productor/creditos", "Créditos vigentes"],
  ["/productor/solicitar", "Solicitar crédito"],
  ["/productor/agente", "Agente"],
  ["/productor/perfil", "Perfil"],
];

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell rol="Productor" nav={NAV}>{children}</Shell>;
}
