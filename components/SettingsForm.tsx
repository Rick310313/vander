"use client";
import { useActionState } from "react";
import { saveSettings } from "@/app/gestao/actions";
type S = { error?: string; ok?: boolean } | undefined;
type Item = { key: string; label: string; long?: boolean; image?: boolean };
export default function SettingsForm({ groups, values }: { groups: { group: string; items: readonly Item[] }[]; values: Record<string, string> }) {
  const [s, act, pending] = useActionState<S, FormData>(saveSettings as never, undefined);
  return (
    <form action={act} className="stack">
      {s?.error && <div className="alert bad">{s.error}</div>}{s?.ok && <div className="alert ok">Configurações salvas. O site já foi atualizado.</div>}
      {groups.map((g) => (
        <div key={g.group} className="card stack"><h3>{g.group}</h3>
          {g.items.map((i) => i.image ? (
            <div key={i.key} className="stack">
              <label>{i.label}<input type="file" name={i.key + "_file"} accept="image/*" /></label>
              <input type="hidden" name={i.key} value={values[i.key]} />
              {values[i.key] && <div className="inline"><img src={values[i.key]} alt="" style={{ height: 70, borderRadius: 8 }} /><label className="check"><input type="checkbox" name={i.key + "_remove"} /> Remover imagem</label></div>}
            </div>
          ) : i.long ? <label key={i.key}>{i.label}<textarea name={i.key} rows={4} defaultValue={values[i.key]} /></label>
            : <label key={i.key}>{i.label}<input name={i.key} defaultValue={values[i.key]} /></label>)}
        </div>
      ))}
      <button className="btn" disabled={pending}>{pending ? "Salvando…" : "Salvar configurações"}</button>
    </form>
  );
}
