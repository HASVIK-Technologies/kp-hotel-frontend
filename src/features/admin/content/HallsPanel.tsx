"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { btn, Empty, ErrorNote, inputCls } from "@/components/admin/primitives";
import { AField, Modal } from "@/components/admin/ui";
import { Photo } from "@/components/ui/Photo";
import { adminApi } from "@/services/api";
import type { AdminHall } from "@/types/api";
import { ImageField } from "./ImageField";
import { moved, RowActions, Thumb, useWriter, type PanelProps } from "./shared";

type Draft = { id?: string; name: string; capacity: string; seated: string; sqft: string; ceiling: string; blurb: string; image: string; active: boolean };
const blank: Draft = { name: "", capacity: "", seated: "", sqft: "", ceiling: "", blurb: "", image: "", active: true };
const num = (s: string) => (s.trim() === "" ? NaN : Number(s));

export function HallsPanel({ items, ...p }: PanelProps & { items: AdminHall[] }) {
  const write = useWriter(p);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ message?: string; fields?: Record<string, string> }>({});

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    const { id, ...d } = draft;
    const body = { ...d, capacity: num(d.capacity), seated: num(d.seated), sqft: num(d.sqft) };
    const r = await write(() => (id ? adminApi.updateHall(id, body) : adminApi.createHall(body)));
    setBusy(false);
    if (r.ok) setDraft(null);
    else setErr({ message: r.message, fields: r.fields });
  };
  const open = (d: Draft) => { setErr({}); setDraft(d); };
  const act = async (fn: () => Promise<unknown>, ok?: string) => { const r = await write(fn, ok); if (!r.ok) p.say({ err: r.message }); };
  const field = (key: keyof Draft, label: string, props: { type?: string; hint?: string; max?: number } = {}) => (
    <AField label={label} hint={props.hint} error={err.fields?.[key]}>
      {(a) => <input {...a} className={inputCls} type={props.type ?? "text"} inputMode={props.type === "number" ? "numeric" : undefined} maxLength={props.max} value={String(draft?.[key] ?? "")} onChange={(e) => setDraft({ ...draft!, [key]: e.target.value })} />}
    </AField>
  );

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">Halls on the Banquets page, the homepage and the enquiry form. A hidden hall disappears from all three.</p>
        {p.canEdit && <button className={btn.primary} onClick={() => open(blank)}><Plus className="size-4" aria-hidden /> Add hall</button>}
      </div>
      {items.length === 0 ? <Empty>No halls yet. Visitors can still send a banquet enquiry.</Empty> : (
        <ul className="divide-y divide-slate-100">
          {items.map((h, i) => (
            <li key={h.id} className="flex flex-wrap items-center gap-4 py-3">
              <Thumb><Photo src={h.image} alt="" sizes="112px" className="absolute inset-0" /></Thumb>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{h.name}</p>
                <p className="text-xs text-slate-500">{h.capacity} reception · {h.seated} seated · {h.sqft.toLocaleString("en-IN")} sqft · {h.ceiling} ceiling</p>
              </div>
              <RowActions
                canEdit={p.canEdit} i={i} count={items.length} active={h.active} label={h.name}
                onMove={(d) => { const ids = moved(items, i, d); if (ids) void act(() => adminApi.reorderHalls(ids), "Order saved."); }}
                onToggle={() => void act(() => adminApi.updateHall(h.id, { active: !h.active }))}
                onEdit={() => open({ id: h.id, name: h.name, capacity: String(h.capacity), seated: String(h.seated), sqft: String(h.sqft), ceiling: h.ceiling, blurb: h.blurb, image: h.image, active: h.active })}
                onDelete={() => void act(() => adminApi.deleteHall(h.id), "Hall deleted. Past enquiries are not affected.")}
              />
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit hall" : "Add hall"} wide>
        {draft && (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); void save(); }}>
            <div className="sm:col-span-2"><ErrorNote message={err.message ?? null} /></div>
            <div className="sm:col-span-2"><ImageField value={draft.image} onChange={(image) => setDraft({ ...draft, image })} error={err.fields?.image} /></div>
            <div className="sm:col-span-2">{field("name", "Hall name", { max: 60 })}</div>
            {field("capacity", "Reception capacity", { type: "number", hint: "Standing guests" })}
            {field("seated", "Seated capacity", { type: "number", hint: "Can't exceed reception capacity" })}
            {field("sqft", "Floor area (sq ft)", { type: "number" })}
            {field("ceiling", "Ceiling height", { hint: "e.g. 14 ft", max: 20 })}
            <div className="sm:col-span-2">{field("blurb", "Short description", { hint: "e.g. Weddings & large events", max: 80 })}</div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> Show on the website</label>
            <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
              <button type="button" className={btn.ghost} onClick={() => setDraft(null)}>Cancel</button>
              <button type="submit" className={btn.primary} disabled={busy || !draft.image || !draft.name.trim()}>{busy ? "Saving…" : "Save"}</button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
