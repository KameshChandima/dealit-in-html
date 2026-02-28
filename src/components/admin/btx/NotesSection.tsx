"use client";

import { useState } from "react";
import type { DisputeMessage } from "./types";
import { formatDateTime } from "./utils";

export function NotesSection({
  messages,
  onAddAction,
}: {
  messages: DisputeMessage[];
  onAddAction: (message: string, internalOnly: boolean) => Promise<void>;
}) {
  const [text, setText] = useState("");
  const [internalOnly, setInternalOnly] = useState(true);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!text.trim()) return;
    setLoading(true);
    try {
      await onAddAction(text.trim(), internalOnly);
      setText("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={3}
          placeholder="Add note or message"
          className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <input
              type="checkbox"
              checked={internalOnly}
              onChange={(event) => setInternalOnly(event.target.checked)}
              className="h-4 w-4"
            />
            Internal note (admin only)
          </label>
          <button
            type="button"
            onClick={submit}
            disabled={loading || !text.trim()}
            className="rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-slate-950 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Add Note"}
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {messages.map((msg) => (
          <article key={msg.id} className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-white">{msg.sender}</p>
              <p className="text-xs text-slate-400">{formatDateTime(msg.timestamp)}</p>
            </div>
            <p className="mt-1 text-xs text-slate-400">{msg.senderRole}{msg.internalOnly ? " • internal" : ""}</p>
            <p className="mt-1 text-sm text-slate-200">{msg.message}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
