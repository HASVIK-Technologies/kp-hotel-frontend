"use client";

import Link from "next/link";
import { ArrowRight, PartyPopper, Users } from "lucide-react";
import { useContent } from "@/hooks/useContent";
import { Section, SectionHead } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { Photo } from "@/components/ui/Photo";
import { ButtonLink } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";

/** Homepage blocks whose content is managed by staff (Admin → Offers / Banquet halls / Gallery). Each hides itself when staff have nothing to show. */

export function BanquetsSection() {
  const { halls, loading } = useContent();
  if (!loading && halls.length === 0) return null;
  return (
    <Section>
      <SectionHead title="Banquets & Events" sub="Perfect venue for weddings, parties and special occasions." href="/banquets" linkLabel="View All Venues" />
      {loading ? (
        <ul className="grid gap-5 md:grid-cols-3" role="status" aria-label="Loading venues">{[0, 1, 2].map((i) => <li key={i}><Skeleton className="h-64" /></li>)}</ul>
      ) : (
        <ul className="grid gap-5 md:grid-cols-3">
          {halls.map((h, i) => (
            <li key={h.slug}>
              <Reveal delay={i * 0.08} className="h-full">
                <Link href="/banquets#halls" className="group block overflow-hidden rounded-2xl bg-white shadow-card ring-1 ring-line transition-all hover:-translate-y-1 hover:shadow-lift">
                  <Photo src={h.image} alt={h.name} className="aspect-[16/10] [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-105" sizes="(min-width:768px) 33vw, 100vw" />
                  <div className="p-5">
                    <h3 className="text-2xl text-green">{h.name}</h3>
                    <ul className="mt-3 space-y-1.5 text-sm text-muted">
                      <li className="flex items-center gap-2"><Users className="size-4 text-brass-deep" aria-hidden /> Upto {h.capacity} Guests</li>
                      <li className="flex items-center gap-2"><PartyPopper className="size-4 text-brass-deep" aria-hidden /> {h.blurb}</li>
                    </ul>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function GalleryStrip() {
  const { gallery, loading } = useContent();
  const items = gallery.slice(0, 7);
  if (!loading && items.length === 0) return null;
  return (
    <section className="overflow-x-clip bg-green py-14 text-white sm:py-20">
      <div className="container-x grid items-center gap-8 lg:grid-cols-[minmax(0,20rem)_1fr]">
        <div>
          <h2 className="text-4xl text-white sm:text-5xl">Our Gallery</h2>
          <p className="mt-3 text-white/75">Take a glimpse of our rooms, restaurant and event venues.</p>
          <div className="mt-6"><ButtonLink href="/gallery" variant="gold">View Gallery</ButtonLink></div>
        </div>
        <ul className="-mr-4 flex snap-x gap-3 overflow-x-auto pb-2 scrollbar-none sm:-mr-6 lg:-mr-[max(2rem,calc((100vw-76rem)/2+2rem))]" aria-busy={loading}>
          {loading
            ? [0, 1, 2, 3].map((i) => <li key={i} className="w-44 shrink-0 sm:w-52"><Skeleton className="aspect-[3/4] bg-white/10" /></li>)
            : items.map((g) => (
                <li key={g.id} className="w-44 shrink-0 snap-start sm:w-52">
                  <Link href="/gallery" className="group block overflow-hidden rounded-xl ring-1 ring-white/20">
                    <Photo src={g.photo} alt={g.title} sizes="208px" className="aspect-[3/4] [&_img]:transition-transform [&_img]:duration-700 group-hover:[&_img]:scale-110" />
                  </Link>
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}

export function OffersSection() {
  const { offers, loading } = useContent();
  if (!loading && offers.length === 0) return null;
  return (
    <Section tone="white">
      <SectionHead title="Special Offers" sub="Enjoy exclusive offers on stays, dining and events." href="/offers" linkLabel="View All Offers" />
      {loading ? (
        <ul className="grid gap-5 md:grid-cols-3" role="status" aria-label="Loading offers">{[0, 1, 2].map((i) => <li key={i}><Skeleton className="h-44" /></li>)}</ul>
      ) : (
        <ul className="grid gap-5 md:grid-cols-3">
          {offers.map((o, i) => (
            <li key={o.id}>
              <Reveal delay={i * 0.08} className="h-full">
                <article className="flex h-full overflow-hidden rounded-2xl bg-ivory shadow-card ring-1 ring-line">
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-2xl text-green">{o.title}</h3>
                    <p className="mt-1.5 text-sm text-muted">{o.desc}</p>
                    <Link href={o.href} className="mt-auto inline-flex min-h-11 items-center gap-2 pt-4 text-sm font-bold text-green hover:text-action">
                      {o.cta} <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </div>
                  <div className="relative w-2/5 shrink-0">
                    <Photo src={o.image} alt="" sizes="200px" className="absolute inset-0" />
                    <span className="absolute right-2 top-2 rounded-lg bg-brass px-2.5 py-1 text-center text-xs font-bold leading-tight text-ink shadow">{o.badge}</span>
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
