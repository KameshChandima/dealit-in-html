import { seoScore } from "./utils";

export function SeoScoreIndicator({
  title,
  metaTitle,
  metaDescription,
  keywords,
  content,
}: {
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  content: string;
}) {
  const score = seoScore({ title, metaTitle, metaDescription, keywords, content });
  const tone = score >= 75 ? "bg-emerald-500" : score >= 45 ? "bg-amber-500" : "bg-rose-500";

  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-3">
      <p className="text-xs text-slate-400">SEO Score</p>
      <div className="mt-2 h-2 rounded-full bg-white/10">
        <div className={`h-2 rounded-full ${tone}`} style={{ width: `${score}%` }} />
      </div>
      <p className="mt-1 text-sm text-slate-200">{score}/100</p>
    </div>
  );
}
