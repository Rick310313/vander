export default function Prajied({ c1, c2, c3 }: { c1: string; c2?: string | null; c3?: string | null }) {
  const bg = c3 ? `linear-gradient(90deg, ${c1} 33.3%, ${c2 ?? c1} 33.3% 66.6%, ${c3} 66.6%)` : c2 ? `linear-gradient(90deg, ${c1} 50%, ${c2} 50%)` : c1;
  return <span className="prajied" title="Prajied" style={{ background: bg }} />;
}
