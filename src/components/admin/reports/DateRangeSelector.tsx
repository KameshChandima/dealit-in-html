"use client";

import { useEffect, useState } from "react";
import { buildRangePreset } from "./utils";
import { Input, Select } from "@/components/admin/settings/SettingsForm";

export function DateRangeSelector({
  value,
  onChangeAction,
  presets = ["Today", "Last 7 Days", "Last 30 Days", "Last 90 Days", "Custom"],
}: {
  value: { from: string; to: string; preset: string };
  onChangeAction: (value: { from: string; to: string; preset: string }) => void;
  presets?: string[];
}) {
  const [preset, setPreset] = useState(value.preset);

  useEffect(() => {
    if (preset === "Custom") return;
    const range = buildRangePreset(preset);
    onChangeAction({ ...range, preset });
  }, [preset, onChangeAction]);

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <label className="text-xs text-slate-300">Preset
        <Select value={preset} onChange={(event) => setPreset(event.target.value)}>
          {presets.map((entry) => <option key={entry}>{entry}</option>)}
        </Select>
      </label>
      <label className="text-xs text-slate-300">From
        <Input type="date" value={value.from} onChange={(event) => onChangeAction({ ...value, from: event.target.value, preset: "Custom" })} />
      </label>
      <label className="text-xs text-slate-300">To
        <Input type="date" value={value.to} onChange={(event) => onChangeAction({ ...value, to: event.target.value, preset: "Custom" })} />
      </label>
    </div>
  );
}
