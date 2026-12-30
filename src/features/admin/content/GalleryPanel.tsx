"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { btn, Empty, ErrorNote, inputCls } from "@/components/admin/primitives";
import { AField, Modal } from "@/components/admin/ui";
import { Photo } from "@/components/ui/Photo";
import { adminApi } from "@/services/api";
import type { AdminGalleryItem, GalleryCategory } from "@/types/api";
import { ImageField } from "./ImageField";
import { moved, RowActions, Thumb, useWriter, type PanelProps } from "./shared";

const LABEL: Record<GalleryCategory, string> = { ROOMS: "Rooms", DINING: "Dining", EVENTS: "Events" };
type Draft = { id?: string; title: string; category: GalleryCategory; image: string; tall: boolean; active: boolean };
const blank: Draft = { title: "", category: "ROOMS", image: "", tall: false, active: true };

export function GalleryPanel({ items, ...p }: PanelProps & { items: AdminGalleryItem[] }) {
  const write = useWriter(p);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ message?: string; fields?: Record<string, string> }>({});

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    const { id, ...body } = draft;
    const r = await write(() => (id ? adminApi.updateGalleryItem(id, body) : adminApi.createGalleryItem(body)));
    setBusy(false);
    if (r.ok) setDraft(null);
    else setErr({ message: r.message, fields: r.fields });
  };
  const open = (d: Draft) => { setErr({}); setDraft(d); };
  const act = async (fn: () => Promise<unknown>, ok?: string) => { const r = await write(fn, ok); if (!r.ok) p.say({ err: r.message }); };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">Pictures on the Gallery page and the homepage strip (the first 7 are shown on the homepage).</p>
        {p.canEdit && <button className={btn.primary} onClick={() => open(blank)}><Plus className="size-4" aria-hidden /> Add picture</button>}
      </div>
      {items.length === 0 ? <Empty>No pictures yet.</Empty> : (
        <ul className="divide-y divide-slate-100">
          {items.map((g, i) => (
            <li key={g.id} className="flex flex-wrap items-center gap-4 py-3">
              <Thumb><Photo src={g.image} alt="" sizes="112px" className="absolute inset-0" /></Thumb>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{g.title}</p>
                <p className="text-xs text-slate-500">{LABEL[g.category]}{g.tall ? " · tall tile" : ""}</p>
              </div>
              <RowActions
                canEdit={p.canEdit} i={i} count={items.length} active={g.active} label={g.title}
                onMove={(d) => { const ids = moved(items, i, d); if (ids) void act(() => adminApi.reorderGallery(ids), "Order saved."); }}
                onToggle={() => void act(() => adminApi.updateGalleryItem(g.id, { active: !g.active }))}
                onEdit={() => open({ id: g.id, title: g.title, category: g.category, image: g.image, tall: g.tall, active: g.active })}
                onDelete={() => void act(() => adminApi.deleteGalleryItem(g.id), "Picture deleted.")}
              />
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit picture" : "Add picture"}>
        {draft && (
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void save(); }}>
            <ErrorNote message={err.message ?? null} />
            <ImageField value={draft.image} onChange={(image) => setDraft({ ...draft, image })} error={err.fields?.image} />
            <AField label="Title" error={err.fields?.title}>{(a) => <input {...a} className={inputCls} value={draft.title} maxLength={60} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />}</AField>
            <AField label="Section" error={err.fields?.category}>
              {(a) => <select {...a} className={inputCls} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as GalleryCategory })}>{Object.entries(LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>}
            </AField>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.tall} onChange={(e) => setDraft({ ...draft, tall: e.target.checked })} /> Tall (portrait) tile, best for upright photos</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> Show on the website</label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" className={btn.ghost} onClick={() => setDraft(null)}>Cancel</button>
              <button type="submit" className={btn.primary} disabled={busy || !draft.image || draft.title.trim().length < 2}>{busy ? "Saving…" : "Save"}</button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
