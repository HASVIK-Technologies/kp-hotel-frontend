"use client";

import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { Skeleton } from "@/components/ui/Skeleton";
import { useContent } from "@/hooks/useContent";

/** The banquet halls staff have published (Admin → Banquet halls). */
export function HallsGrid() {
  const { halls, loading } = useContent();
  if (loading) return <ul className="grid gap-5 md:grid-cols-3" role="status" aria-label="Loading halls">{[0, 1, 2].map((i) => <li key={i}><Skeleton className="h-80" /></li>)}</ul>;
  if (!halls.length) return <p className="py-10 text-center text-muted">Our halls are being updated. Please send an enquiry below and our events team will help.</p>;
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {halls.map((h, i) => (
        <li key={h.slug}>
          <Reveal delay={i * 0.08} className="h-full">
            <article className="h-full overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line">
              <Photo src={h.image} alt={h.name} className="aspect-[16/10]" sizes="(min-width:768px) 33vw, 100vw" />
              <div className="p-5">
                <h3 className="text-2xl text-green">{h.name}</h3>
                <p className="text-sm text-muted">{h.blurb}</p>
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm">
                  {[["Reception", `${h.capacity}`], ["Seated", `${h.seated}`], ["Floor", `${h.sqft.toLocaleString("en-IN")} sqft`], ["Ceiling", h.ceiling]].map(([k, v]) => (
                    <div key={k}><dt className="text-xs text-muted">{k}</dt><dd className="font-display text-2xl font-bold text-green">{v}</dd></div>
                  ))}
                </dl>
              </div>
            </article>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
