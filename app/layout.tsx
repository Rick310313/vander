import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { currentUser, homeFor } from "@/lib/auth";
import { siteUrl } from "@/lib/settings";
import { ensureSetup } from "@/lib/setup";

export const metadata = {
  metadataBase: new URL(siteUrl()),
  openGraph: { siteName: "FFMTE ONE", locale: "pt_BR", type: "website", images: ["/img/hero.jpg"] },
  title: { default: "FFMTE ONE | Federação Fluminense de Muay Thai Esportivo", template: "%s | FFMTE" },
  description: "Portal oficial da Federação Fluminense de Muay Thai Esportivo: notícias, agenda, resultados, graduações, filiação e serviços aos filiados.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await currentUser(); // lê cookies primeiro: a página nunca é gerada na hora do build
  await ensureSetup();
  return (
    <html lang="pt-BR">
      <body>
        <Header user={u ? { name: u.name, home: homeFor(u.role) } : null} />
        {children}
        <Footer />
      </body>
    </html>
  );
}
