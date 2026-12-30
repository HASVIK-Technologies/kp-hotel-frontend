"use client";

import { useId, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { Photo } from "@/components/ui/Photo";
import { adminApi } from "@/services/api";
import { blobToBase64, prepareImage } from "@/lib/image-resize";

/** Pick a picture from the computer; it is shrunk in the browser, uploaded, and the stored reference is handed back via onChange. */
export function ImageField({ value, onChange, error }: { value: string; onChange: (ref: string) => void; error?: string }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setProblem(null);
    try {
      const blob = await prepareImage(file);
      const { ref } = await adminApi.uploadMedia(file.name, await blobToBase64(blob));
      onChange(ref);
    } catch (e) {
      setProblem((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const shown = problem ?? error;
  return (
    <div>
      <span className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-500">Picture</span>
      <div className="flex items-center gap-4">
        <div className="relative h-24 w-36 shrink-0 overflow-hidden rounded-xl bg-slate-100 ring-1 ring-slate-200">
          {value ? <Photo src={value} alt="Selected picture" sizes="144px" className="absolute inset-0" /> : <span className="grid h-full place-items-center px-2 text-center text-xs text-slate-400">No picture yet</span>}
          {busy && <span className="absolute inset-0 grid place-items-center bg-white/70"><Loader2 className="size-6 animate-spin text-slate-600" aria-label="Uploading" /></span>}
        </div>
        <div className="min-w-0">
          <label htmlFor={id} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 has-[:disabled]:opacity-50">
            <Upload className="size-4" aria-hidden /> {value ? "Replace picture" : "Choose picture"}
            <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          <p className="mt-1.5 text-xs text-slate-400">JPG, PNG or WebP. Large photos are shrunk automatically.</p>
        </div>
      </div>
      {shown && <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">{shown}</p>}
    </div>
  );
}
