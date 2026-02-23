export const chartPalette = ["#06b6d4", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#a78bfa"];

export const axisStyle = {
  stroke: "#94a3b8",
  fontSize: 11,
};

export function tooltipStyle() {
  return {
    contentStyle: {
      backgroundColor: "#0f1729",
      border: "1px solid rgba(148,163,184,0.2)",
      borderRadius: "8px",
      color: "#e2e8f0",
    },
    labelStyle: { color: "#bae6fd" },
    itemStyle: { color: "#e2e8f0" },
  };
}

export function formatTooltipValue(value: string | number) {
  if (typeof value === "number") return value.toLocaleString();
  return value;
}

export function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ name?: string; value?: string | number }>; label?: string | number }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-white/20 bg-[#0f1729] p-2 text-xs text-slate-200">
      <p className="mb-1 text-cyan-200">{label}</p>
      {payload.map((entry) => (
        <p key={`${entry.name}-${entry.value}`}>
          {entry.name}: {formatTooltipValue(entry.value ?? "")}
        </p>
      ))}
    </div>
  );
}
