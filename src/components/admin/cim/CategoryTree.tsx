"use client";

import { GripVertical } from "lucide-react";
import type { Category } from "./types";
import { buildCategoryTree } from "./utils";

type Props = {
  categories: Category[];
  selectedIds: string[];
  onSelectAction: (id: string) => void;
  onSelectAllAction: (checked: boolean) => void;
  onDragStartAction: (id: string, parentId: string | null) => void;
  onDropOnAction: (targetId: string, parentId: string | null) => void;
  renderActionsAction: (category: Category) => React.ReactNode;
};

export function CategoryTree({ categories, selectedIds, onSelectAction, onSelectAllAction, onDragStartAction, onDropOnAction, renderActionsAction }: Props) {
  const rows = buildCategoryTree(categories);
  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.includes(r.category.id));

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0c1426]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left">
          <thead className="bg-white/[0.03]">
            <tr>
              <th className="px-3 py-3"><input type="checkbox" className="h-4 w-4" checked={allSelected} onChange={(e) => onSelectAllAction(e.target.checked)} /></th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Category Name</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Parent</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Description</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Total Items</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Status</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Featured</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Order</th>
              <th className="px-3 py-3 text-xs uppercase tracking-wide text-slate-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ category, depth }) => {
              const parent = categories.find((c) => c.id === category.parentId);
              return (
                <tr
                  key={category.id}
                  draggable
                  onDragStart={() => onDragStartAction(category.id, category.parentId || null)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => onDropOnAction(category.id, category.parentId || null)}
                  className="border-t border-white/5 hover:bg-white/[0.03]"
                >
                  <td className="px-3 py-3"><input type="checkbox" className="h-4 w-4" checked={selectedIds.includes(category.id)} onChange={() => onSelectAction(category.id)} /></td>
                  <td className="px-3 py-3 text-sm text-white">
                    <div className="flex items-center" style={{ paddingLeft: `${depth * 16}px` }}>
                      <GripVertical className="mr-2 h-4 w-4 text-slate-500" />
                      <span>{category.name}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-sm text-slate-300">{parent?.name || "-"}</td>
                  <td className="px-3 py-3 text-sm text-slate-300 max-w-[320px] truncate">{category.description || "-"}</td>
                  <td className="px-3 py-3 text-sm text-slate-300">{category.totalItems}</td>
                  <td className="px-3 py-3 text-sm text-slate-300">{category.status}</td>
                  <td className="px-3 py-3 text-sm text-slate-300">{category.featuredItemsCount}</td>
                  <td className="px-3 py-3 text-sm text-slate-300">{category.displayOrder}</td>
                  <td className="px-3 py-3">{renderActionsAction(category)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
