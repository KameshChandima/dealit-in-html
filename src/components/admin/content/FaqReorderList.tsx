"use client";

import { useState } from "react";
import type { FAQ } from "./types";

type Props = {
  rows: FAQ[];
  onSaveAction: (ids: string[]) => Promise<void>;
};

export function FaqReorderList({ rows, onSaveAction }: Props) {
  const [items, setItems] = useState(rows.map((row) => row.id));
  const [dragId, setDragId] = useState<string | null>(null);

  return (
    <div className="rounded-xl border border-white/10 bg-[#0f1729] p-3">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-sm font-medium text-white">Drag-and-Drop Reordering</p>
        <button type="button" className="rounded-md border border-cyan-500/40 px-2 py-1 text-xs text-cyan-200 hover:bg-cyan-500/15" onClick={() => onSaveAction(items)}>
          Save order
        </button>
      </div>
      <ul className="space-y-1">
        {items.map((id) => {
          const item = rows.find((row) => row.id === id);
          if (!item) return null;
          return (
            <li
              key={id}
              draggable
              onDragStart={() => setDragId(id)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (!dragId || dragId === id) return;
                const next = [...items];
                const from = next.indexOf(dragId);
                const to = next.indexOf(id);
                next.splice(from, 1);
                next.splice(to, 0, dragId);
                setItems(next);
                setDragId(null);
              }}
              className="cursor-move rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200"
            >
              {item.question}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
