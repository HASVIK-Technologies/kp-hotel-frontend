"use client";

import { Tag } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Skeleton } from "@/components/ui/Skeleton";
import { useContent } from "@/hooks/useContent";

/** The offers staff have published (Admin → Offers). Hidden or out-of-date offers never reach this list. */
export function OffersList() {
  const { offers, loading } = useContent();
  if (loading) return <ul className="grid gap-6 md:grid-cols-3" role="status" aria-label="Loading offers">{[0, 1, 2].map((i) => <li key={i}><Skeleton className="h-96 rounded-3xl" /></li>)}</ul>;
  if (!offers.length) return <p className="py-16 text-center text-muted">There are no special offers right now. Please check back soon.</p>;
  return (
    <ul className="grid gap-6 md:grid-cols-3">
      {offers.map((o) => (
        <li key={o.id}>
          <article className="flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-card ring-1 ring-line">
            <div className="relative">
              <Photo src={o.image} alt="" className="aspect-[16/10]" sizes="(min-width:768px) 33vw, 100vw" />
              <span className="absolute left-4 top-4 rounded-xl bg-brass px-3 py-1.5 text-sm font-bold text-ink shadow">{o.badge}</span>
            </div>
            <div className="flex flex-1 flex-col p-6">
              <h2 className="text-3xl text-green">{o.title}</h2>
              <p className="mt-2 text-muted">{o.desc}</p>
              {o.code && (
                <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg border border-dashed border-brass bg-sand-soft px-3 py-1.5 font-mono text-sm font-bold tracking-wider text-green">
                  <Tag className="size-4" aria-hidden /> {o.code}
                </p>
              )}
              <p className="mt-3 flex-1 text-xs text-muted">{o.terms}</p>
              <ButtonLink href={o.href} className="mt-5 w-full">{o.cta}</ButtonLink>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
