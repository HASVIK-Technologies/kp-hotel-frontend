"use client";

import { useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Pencil, Trash2 } from "lucide-react";
import { Toggle } from "@/components/admin/primitives";
import { invalidateResource } from "@/hooks/useCachedResource";
import { ApiError } from "@/services/api";

export interface PanelProps {
  canEdit: boolean;
  reload: () => Promise<void>;
  /** Show a "saved" notice / error above the tabs. */
  say: (m: { ok?: string; err?: string }) => void;
}

/** Run a content write, then refresh the admin list and drop the public cache so the staff member's own browser sees it at once. */
export function useWriter({ reload, say }: Pick<PanelProps, "reload" | "say">) {
  return async (fn: () => Promise<unknown>, ok = "Saved. Visitors will see it within a minute."): Promise<{ ok: boolean; fields?: Record<string, string>; message?: string }> => {
    try {
      await fn();
      invalidateResource("content");
      await reload();
      say({ ok });
      return { ok: true };
    } catch (e) {
      const message = (e as Error).message;
      return { ok: false, message, fields: e instanceof ApiError ? e.fields : undefined };
    }
  };
}

/** New list order after moving item `i` by `dir` (-1 up, +1 down); undefined if it can't move. */
export function moved<T extends { id: string }>(list: T[], i: number, dir: -1 | 1): string[] | undefined {
  const j = i + dir;
  if (j < 0 || j >= list.length) return undefined;
  const ids = list.map((x) => x.id);
  [ids[i], ids[j]] = [ids[j], ids[i]];
  return ids;
}

export function RowActions({ canEdit, i, count, active, label, onMove, onToggle, onEdit, onDelete }: {
  canEdit: boolean; i: number; count: number; active: boolean; label: string;
  onMove: (dir: -1 | 1) => void; onToggle: () => void; onEdit: () => void; onDelete: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const icon = "grid size-9 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30";
  return (
    <div className="flex flex-wrap items-center gap-1">
      <Toggle on={active} onChange={onToggle} label={`${active ? "Hide" : "Show"} ${label} on the website`} disabled={!canEdit} />
      <span className="mr-1 text-xs text-slate-500">{active ? "Visible" : "Hidden"}</span>
      {canEdit && (
        <>
          <button className={icon} onClick={() => onMove(-1)} disabled={i === 0} aria-label={`Move ${label} up`}><ArrowUp className="size-4" /></button>
          <button className={icon} onClick={() => onMove(1)} disabled={i === count - 1} aria-label={`Move ${label} down`}><ArrowDown className="size-4" /></button>
          <button className={icon} onClick={onEdit} aria-label={`Edit ${label}`}><Pencil className="size-4" /></button>
          {confirm ? (
            <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1 text-xs">
              Delete?
              <button className="font-bold text-rose-700 hover:underline" onClick={() => { setConfirm(false); onDelete(); }}>Yes</button>
              <button className="font-semibold text-slate-600 hover:underline" onClick={() => setConfirm(false)}>No</button>
            </span>
          ) : (
            <button className={`${icon} hover:text-rose-600`} onClick={() => setConfirm(true)} aria-label={`Delete ${label}`}><Trash2 className="size-4" /></button>
          )}
        </>
      )}
    </div>
  );
}

export function Thumb({ children }: { children: ReactNode }) {
  return <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">{children}</div>;
}
