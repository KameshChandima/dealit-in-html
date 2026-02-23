import Link from "next/link";

type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <div className="mb-3 text-xs text-slate-400">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`}>
          {item.href ? <Link href={item.href} className="hover:text-cyan-200">{item.label}</Link> : <span className="text-slate-200">{item.label}</span>}
          {index < items.length - 1 ? " / " : ""}
        </span>
      ))}
    </div>
  );
}
