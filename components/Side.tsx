import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { ROLE_LABEL } from "@/lib/permissions";

export type NavItem = { href: string; label: string } | { group: string };

export default function Side({ user, items }: { user: { name: string; role: string; cargo?: string | null; photoUrl?: string | null }; items: NavItem[] }) {
  return (
    <aside className="side">
      <div className="who">{user.photoUrl && <img src={user.photoUrl} alt="" />}<b>{user.name}</b><small>{user.cargo || ROLE_LABEL[user.role]}</small></div>
      <nav>
        {items.map((it, i) => ("group" in it ? <div key={i} className="grp">{it.group}</div> : <Link key={it.href} href={it.href}>{it.label}</Link>))}
      </nav>
      <form action={logoutAction} style={{ marginTop: 18 }}><button className="btn secondary sm" style={{ width: "100%" }}>Sair</button></form>
    </aside>
  );
}
