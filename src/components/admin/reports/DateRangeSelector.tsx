"use client";

import { useEffect, useState } from "react";
import { buildRangePreset } from "./utils";
import { Input, Select } from "@/components/admin/settings/SettingsForm";

export function DateRangeSelector({
  value,
  onChange,
  presets = ["Today", "Last 7 Days", "Last 30 Days", "Last 90 Days", "Custom"],
}: {
  value: { from: string; to: string; preset: string };
  onChange: (value: { from: string; to: string; preset: string }) => void;
  presets?: string[];
}) {
  const [preset, setPreset] = useState(value.preset);

  useEffect(() => {
    if (preset === "Custom") return;
    const range = buildRangePreset(preset);
    onChange({ ...range, preset });
  }, [preset, onChange]);

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <label className="text-xs text-slate-300">Preset
        <Select value={preset} onChange={(event) => setPreset(event.target.value)}>
          {presets.map((entry) => <option key={entry}>{entry}</option>)}
        </Select>
      </label>
      <label className="text-xs text-slate-300">From
        <Input type="date" value={value.from} onChange={(event) => onChange({ ...value, from: event.target.value, preset: "Custom" })} />
      </label>
      <label className="text-xs text-slate-300">To
        <Input type="date" value={value.to} onChange={(event) => onChange({ ...value, to: event.target.value, preset: "Custom" })} />
      </label>
    </div>
  );
}
