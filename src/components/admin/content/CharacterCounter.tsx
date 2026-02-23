export function CharacterCounter({ current, max }: { current: number; max: number }) {
  const tone = current > max ? "text-rose-300" : current > max * 0.9 ? "text-amber-300" : "text-slate-400";
  return <p className={`mt-1 text-xs ${tone}`}>{current}/{max}</p>;
}
