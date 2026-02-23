import { ReactNode } from "react";

type Column<T> = {
  key: string;
  title: string;
  render: (row: T) => ReactNode;
};

export function ContentTable<T extends { id: string }>({
  columns,
  rows,
  selectable = false,
  selectedIds = [],
  onToggleSelect,
  onToggleAll,
}: {
  columns: Column<T>[];
  rows: T[];
  selectable?: boolean;
  selectedIds?: string[];
  onToggleSelect?: (id: string) => void;
  onToggleAll?: (checked: boolean) => void;
}) {
  const allChecked = rows.length > 0 && rows.every((row) => selectedIds.includes(row.id));

  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="min-w-full text-sm">
        <thead className="bg-white/10 text-xs uppercase tracking-wide text-slate-300">
          <tr>
            {selectable && (
              <th className="px-3 py-2 text-left">
                <input type="checkbox" checked={allChecked} onChange={(event) => onToggleAll?.(event.target.checked)} />
              </th>
            )}
            {columns.map((column) => (
              <th key={column.key} className="px-3 py-2 text-left">{column.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id} className={index % 2 ? "bg-white/5" : ""}>
              {selectable && (
                <td className="px-3 py-2">
                  <input type="checkbox" checked={selectedIds.includes(row.id)} onChange={() => onToggleSelect?.(row.id)} />
                </td>
              )}
              {columns.map((column) => (
                <td key={`${row.id}-${column.key}`} className="px-3 py-2 align-top">{column.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
