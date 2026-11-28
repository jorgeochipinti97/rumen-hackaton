import postgres from "postgres";

// Las reservas van a una Postgres (Neon desde el Marketplace de Vercel, o la
// que sea) con DATABASE_URL. La tabla se crea sola la primera vez.
const sql = process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL, { max: 1, ssl: "require" }) : null;
let tablaLista = false;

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
  const INTERESES = ["caravanas", "sondas", "credito"];
  const intereses = Array.isArray(body.intereses) ? body.intereses.filter((i): i is string => typeof i === "string" && INTERESES.includes(i)) : [];
  const usuarioRumen = body.usuarioRumen === true;
  const email = txt("email", 160).toLowerCase();
  const cantidad = Math.max(0, Math.min(1_000_000, Number.parseInt(txt("cantidad", 9), 10) || 0));

  if (nombre.length < 2) return Response.json({ error: "Poné tu nombre." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "Revisá el email." }, { status: 400 });
  if (whatsapp.replace(/\D/g, "").length < 8) return Response.json({ error: "Revisá el número de WhatsApp." }, { status: 400 });

  if (!tablaLista) {
    await sql`
      create table if not exists reservas (
        id bigint generated always as identity primary key,
        nombre text not null,
        whatsapp text not null,
        provincia text,
        cantidad integer,
        intereses text[] not null default '{}',
        usuario_rumen boolean not null default false,
        email text not null,
        origen text,
        created_at timestamptz not null default now()
      )`;
    tablaLista = true;
  }
  await sql`
    insert into reservas (nombre, whatsapp, email, provincia, cantidad, intereses, usuario_rumen, origen)
    values (${nombre}, ${whatsapp}, ${email}, ${provincia || null}, ${cantidad || null}, ${intereses}, ${usuarioRumen}, ${txt("origen", 200) || null})`;

  return Response.json({ ok: true });
}
