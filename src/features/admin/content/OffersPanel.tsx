"use client";

import { useState } from "react";
import { AlertTriangle, Check, Plus } from "lucide-react";
import { btn, Empty, ErrorNote, inputCls } from "@/components/admin/primitives";
import { AField, Modal, Notice } from "@/components/admin/ui";
import { Photo } from "@/components/ui/Photo";
import { adminApi } from "@/services/api";
import type { AdminContent, AdminOffer } from "@/types/api";
import { ImageField } from "./ImageField";
import { moved, RowActions, Thumb, useWriter, type PanelProps } from "./shared";

type Draft = { id?: string; title: string; badge: string; description: string; ctaLabel: string; ctaHref: string; image: string; promoCode: string; terms: string; validFrom: string; validUntil: string; active: boolean };
const blank: Draft = { title: "", badge: "", description: "", ctaLabel: "Book Now", ctaHref: "/rooms", image: "", promoCode: "", terms: "", validFrom: "", validUntil: "", active: true };
const PAGES = ["/rooms", "/dining", "/banquets#enquire", "/conference", "/contact", "/offers"];

const fmt = (d?: string) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");
function window_(o: AdminOffer) {
  if (o.validFrom && o.validUntil) return `${fmt(o.validFrom)} – ${fmt(o.validUntil)}`;
  if (o.validFrom) return `From ${fmt(o.validFrom)}`;
  if (o.validUntil) return `Until ${fmt(o.validUntil)}`;
  return "No end date";
}

export function OffersPanel({ items, promoCodes, ...p }: PanelProps & { items: AdminOffer[]; promoCodes: AdminContent["promoCodes"] }) {
  const write = useWriter(p);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<{ message?: string; fields?: Record<string, string> }>({});

  const save = async () => {
    if (!draft) return;
    setBusy(true);
    const { id, promoCode, validFrom, validUntil, ...rest } = draft;
    // Updates use null to clear a value; creates simply leave it out.
    const body = id
      ? { ...rest, promoCode: promoCode || null, validFrom: validFrom || null, validUntil: validUntil || null }
      : { ...rest, ...(promoCode && { promoCode }), ...(validFrom && { validFrom }), ...(validUntil && { validUntil }) };
    const r = await write(() => (id ? adminApi.updateOffer(id, body) : adminApi.createOffer(body)));
    setBusy(false);
    if (r.ok) setDraft(null);
    else setErr({ message: r.message, fields: r.fields });
  };
  const open = (d: Draft) => { setErr({}); setDraft(d); };
  const act = async (fn: () => Promise<unknown>, ok?: string) => { const r = await write(fn, ok); if (!r.ok) p.say({ err: r.message }); };
  const text = (key: "title" | "badge" | "description" | "ctaLabel" | "terms", label: string, props: { hint?: string; max: number; area?: boolean }) => (
    <AField label={label} hint={props.hint} error={err.fields?.[key]}>
      {(a) => props.area
        ? <textarea {...a} rows={3} className={`${inputCls} py-2`} maxLength={props.max} value={draft![key]} onChange={(e) => setDraft({ ...draft!, [key]: e.target.value })} />
        : <input {...a} className={inputCls} maxLength={props.max} value={draft![key]} onChange={(e) => setDraft({ ...draft!, [key]: e.target.value })} />}
    </AField>
  );
  const legacy = draft?.promoCode && !promoCodes.some((c) => c.code === draft.promoCode);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-500">Offers on the Offers page and the homepage. An offer with dates switches itself on and off.</p>
        {p.canEdit && <button className={btn.primary} onClick={() => open(blank)}><Plus className="size-4" aria-hidden /> Add offer</button>}
      </div>
      {items.length === 0 ? <Empty>No offers yet. The Offers section is hidden on the website.</Empty> : (
        <ul className="divide-y divide-slate-100">
          {items.map((o, i) => (
            <li key={o.id} className="flex flex-wrap items-center gap-4 py-3">
              <Thumb><Photo src={o.image} alt="" sizes="112px" className="absolute inset-0" /><span className="absolute left-1 top-1 rounded bg-amber-400 px-1.5 py-0.5 text-[0.65rem] font-bold text-slate-900">{o.badge}</span></Thumb>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-slate-900">{o.title}</p>
                <p className="text-xs text-slate-500">{window_(o)}</p>
                {o.promoCode && (o.promoLive
                  ? <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-emerald-700"><Check className="size-3.5" aria-hidden /> Code <b>{o.promoCode}</b> gives a discount at checkout</p>
                  : <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-amber-700"><AlertTriangle className="size-3.5" aria-hidden /> Code <b>{o.promoCode}</b> is shown to guests but gives no discount at checkout</p>)}
              </div>
              <RowActions
                canEdit={p.canEdit} i={i} count={items.length} active={o.active} label={o.title}
                onMove={(d) => { const ids = moved(items, i, d); if (ids) void act(() => adminApi.reorderOffers(ids), "Order saved."); }}
                onToggle={() => void act(() => adminApi.updateOffer(o.id, { active: !o.active }))}
                onEdit={() => open({ id: o.id, title: o.title, badge: o.badge, description: o.description, ctaLabel: o.ctaLabel, ctaHref: o.ctaHref, image: o.image, promoCode: o.promoCode ?? "", terms: o.terms, validFrom: o.validFrom ?? "", validUntil: o.validUntil ?? "", active: o.active })}
                onDelete={() => void act(() => adminApi.deleteOffer(o.id), "Offer deleted.")}
              />
            </li>
          ))}
        </ul>
      )}

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? "Edit offer" : "Add offer"} wide>
        {draft && (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); void save(); }}>
            <div className="sm:col-span-2"><ErrorNote message={err.message ?? null} /></div>
            <div className="sm:col-span-2"><ImageField value={draft.image} onChange={(image) => setDraft({ ...draft, image })} error={err.fields?.image} /></div>
            {text("title", "Title", { max: 60 })}
            {text("badge", "Badge", { max: 20, hint: "Short label on the picture, e.g. 20% OFF" })}
            <div className="sm:col-span-2">{text("description", "Description", { max: 160 })}</div>
            {text("ctaLabel", "Button text", { max: 24 })}
            <AField label="Button goes to" error={err.fields?.ctaHref} hint="A page on this site, or a full https:// link">
              {(a) => <><input {...a} list="offer-pages" className={inputCls} value={draft.ctaHref} onChange={(e) => setDraft({ ...draft, ctaHref: e.target.value })} /><datalist id="offer-pages">{PAGES.map((x) => <option key={x} value={x} />)}</datalist></>}
            </AField>
            <div className="sm:col-span-2">
              <AField label="Promo code" error={err.fields?.promoCode} hint="Guests type this at checkout. Only codes set up in the pricing system give a discount.">
                {(a) => (
                  <select {...a} className={inputCls} value={draft.promoCode} onChange={(e) => setDraft({ ...draft, promoCode: e.target.value })}>
                    <option value="">No code (information only)</option>
                    {promoCodes.map((c) => <option key={c.code} value={c.code}>{c.code}: {c.percent}% off the room charge</option>)}
                    {legacy && <option value={draft.promoCode}>{draft.promoCode}: not an active discount</option>}
                  </select>
                )}
              </AField>
              {legacy && <div className="mt-2"><Notice tone="warn">“{draft.promoCode}” doesn&apos;t give guests a discount at checkout. Pick a working code, or clear it. New discount codes need a developer.</Notice></div>}
            </div>
            <div className="sm:col-span-2">{text("terms", "Terms", { max: 300, area: true })}</div>
            <AField label="Starts on" hint="Optional" error={err.fields?.validFrom}>{(a) => <input {...a} type="date" className={inputCls} value={draft.validFrom} onChange={(e) => setDraft({ ...draft, validFrom: e.target.value })} />}</AField>
            <AField label="Ends on" hint="Optional. Shown through this day." error={err.fields?.validUntil}>{(a) => <input {...a} type="date" className={inputCls} value={draft.validUntil} min={draft.validFrom || undefined} onChange={(e) => setDraft({ ...draft, validUntil: e.target.value })} />}</AField>
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" checked={draft.active} onChange={(e) => setDraft({ ...draft, active: e.target.checked })} /> Show on the website</label>
            <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
              <button type="button" className={btn.ghost} onClick={() => setDraft(null)}>Cancel</button>
              <button type="submit" className={btn.primary} disabled={busy || !draft.image || draft.title.trim().length < 3}>{busy ? "Saving…" : "Save"}</button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
