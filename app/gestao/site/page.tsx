import { requireModule } from "@/lib/auth";
import { SETTINGS, getSettings } from "@/lib/settings";
import SettingsForm from "@/components/SettingsForm";
export const dynamic = "force-dynamic";
export default async function P() {
  await requireModule("site");
  const values = await getSettings();
  return (
    <>
      <h1>Configurações do site</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Contatos, redes sociais, textos e imagens que aparecem no site público. Campos vazios não aparecem no site.</p>
      <SettingsForm groups={SETTINGS as never} values={values} />
    </>
  );
}
