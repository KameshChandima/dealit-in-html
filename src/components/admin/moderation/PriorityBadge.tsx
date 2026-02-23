import { priorityClass } from "./utils";

export function PriorityBadge({ priority }: { priority: string }) {
  return <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs ${priorityClass(priority)}`}>{priority}</span>;
}
