import Image from "next/image";
import type { DisputeEvidence } from "./types";
import { formatDateTime } from "./utils";

export function EvidenceViewer({ evidence }: { evidence: DisputeEvidence[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {evidence.map((file) => (
        <article key={file.id} className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
          <p className="text-sm font-medium text-white">{file.name}</p>
          <p className="mt-1 text-xs text-slate-400">Uploaded {formatDateTime(file.uploadedAt)}</p>
          {file.type === "image" ? (
            <Image
              src={file.url}
              alt={file.name}
              width={640}
              height={144}
              className="mt-2 h-36 w-full rounded-md object-cover"
              priority={false}
              loading="lazy"
            />
          ) : (
            <div className="mt-2 rounded-md border border-white/10 bg-white/5 p-3 text-xs text-slate-300">Document preview not available in mock mode.</div>
          )}
        </article>
      ))}
    </div>
  );
}
