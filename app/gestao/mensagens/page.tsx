import { db } from "@/lib/db";
import { requireModule } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { toggleMessage } from "../actions";
export const dynamic = "force-dynamic";
export default async function P() {
  await requireModule("mensagens");
  const list = await db.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <h1>Fale conosco</h1>
      {list.map((m) => (
        <div key={m.id} className="card" style={{ marginTop: 12, opacity: m.handled ? 0.6 : 1 }}>
          <div className="section-head" style={{ marginBottom: 6 }}><h3>{m.subject} — {m.name}</h3><span className="muted small">{fmtDate(m.createdAt)}</span></div>
          <p>{m.message}</p>
          <div className="inline" style={{ marginTop: 10 }}><a className="btn sm" href={`mailto:${m.email}?subject=Re: ${encodeURIComponent(m.subject)}`}>Responder por e-mail</a><form action={toggleMessage}><input type="hidden" name="id" value={m.id} /><button className="btn sm secondary">{m.handled ? "Reabrir" : "Marcar como respondida"}</button></form></div>
        </div>
      ))}
      {!list.length && <p className="muted">Nenhuma mensagem.</p>}
    </>
  );
}
