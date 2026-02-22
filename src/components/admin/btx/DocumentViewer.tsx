export function DocumentViewer({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-300">{description}</p>
      <div className="mt-3 rounded-md border border-white/10 bg-black/20 p-6 text-center text-xs text-slate-400">
        Document preview in mock mode
      </div>
    </div>
  );
}
