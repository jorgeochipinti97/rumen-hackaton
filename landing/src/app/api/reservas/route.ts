import postgres from "postgres";

// Las reservas van a una Postgres (Neon desde el Marketplace de Vercel, o la
// que sea) con DATABASE_URL. La tabla se crea sola la primera vez.
const sql = process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL, { max: 1, ssl: "require" }) : null;
let tablaLista = false;

const PRODUCE = ["Hacienda", "Grano", "Las dos"];

export async function POST(req: Request) {
  if (!sql) return Response.json({ error: "Falta configurar la base de reservas." }, { status: 503 });

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "No llegó el formulario." }, { status: 400 });
  // Campo trampa: los bots lo completan, las personas no lo ven.
  if (body.web) return Response.json({ ok: true });

  const txt = (k: string, max: number) => String(body[k] ?? "").trim().slice(0, max);
  const nombre = txt("nombre", 120);
  const whatsapp = txt("whatsapp", 30).replace(/[^\d+]/g, "");
  const provincia = txt("provincia", 60);
  const produce = txt("produce", 20);
  const kit = ["grano", "hacienda", "metano", "no-se"].includes(txt("kit", 10)) ? txt("kit", 10) : null;
  const usuarioRumen = body.usuarioRumen === true;
  const cuentaRumen = usuarioRumen ? txt("cuentaRumen", 120) || null : null;
  const cantidad = Math.max(0, Math.min(1_000_000, Number.parseInt(txt("cantidad", 9), 10) || 0));

  if (nombre.length < 2) return Response.json({ error: "Poné tu nombre." }, { status: 400 });
  if (whatsapp.replace(/\D/g, "").length < 8) return Response.json({ error: "Revisá el número de WhatsApp." }, { status: 400 });
  if (!PRODUCE.includes(produce)) return Response.json({ error: "Elegí qué producís." }, { status: 400 });

  if (!tablaLista) {
    await sql`
      create table if not exists reservas (
        id bigint generated always as identity primary key,
        nombre text not null,
        whatsapp text not null,
        provincia text,
        produce text not null,
        cantidad integer,
        kit text,
        usuario_rumen boolean not null default false,
        cuenta_rumen text,
        origen text,
        created_at timestamptz not null default now()
      )`;
    tablaLista = true;
  }
  await sql`
    insert into reservas (nombre, whatsapp, provincia, produce, cantidad, kit, usuario_rumen, cuenta_rumen, origen)
    values (${nombre}, ${whatsapp}, ${provincia || null}, ${produce}, ${cantidad || null}, ${kit}, ${usuarioRumen}, ${cuentaRumen}, ${txt("origen", 200) || null})`;

  return Response.json({ ok: true });
}
