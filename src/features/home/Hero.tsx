"use client";

import Link from "next/link";
import { ArrowRight, BedDouble, Presentation, UtensilsCrossed, PartyPopper } from "lucide-react";
import { useState } from "react";
import { SITE } from "@/config/site";
import { BookingWidget } from "@/features/booking/BookingWidget";
import { ButtonLink } from "@/components/ui/Button";
import { HeroMedia } from "@/features/home/HeroMedia";

const entranceClass = (ready: boolean) => ready ? "animate-fade-up" : "opacity-0";

const FEATURES = [
  { href: "/rooms", label: "Comfortable Rooms", Icon: BedDouble },
  { href: "/dining", label: "Multi-Cuisine Restaurant", Icon: UtensilsCrossed },
  { href: "/banquets", label: "Banquet & Events", Icon: PartyPopper },
  { href: "/conference", label: "Conference Facilities", Icon: Presentation },
];

export function Hero() {
  const [imageReady, setImageReady] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);

  return (
    <section className="relative">
      <div className="relative isolate overflow-hidden bg-green-900">
        <HeroMedia introComplete={introComplete} onImageReady={() => setImageReady(true)} />
        <div className="absolute inset-0 -z-10 bg-black/10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-green-950/85 via-green-950/30 to-green-950/60" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/35 via-green-950/40 to-black/12" />

        <div className="container-x pb-40 pt-36 sm:pb-44 sm:pt-44 lg:pb-48 lg:pt-48">
          <p
            className={`eyebrow flex items-center gap-3 text-brass-light ${entranceClass(imageReady)}`}
            style={{ animationDelay: "0ms" }}
          >
            <span className="h-px w-8 bg-brass-light" aria-hidden /> Welcome to Hotel KP
          </p>
          <h1
            className={`mt-5 max-w-2xl text-[3.5rem] leading-[0.94] text-white sm:text-7xl lg:text-[5.5rem] ${entranceClass(imageReady)}`}
            style={{ animationDelay: "150ms" }}
          >
            <span className="block">Hotel KP <span className="text-brass-light">&amp;</span></span>
            <span className="block">Restaurant</span>
          </h1>
          <p
            className={`mt-5 max-w-md text-lg leading-relaxed text-white/90 sm:text-xl ${entranceClass(imageReady)}`}
            style={{ animationDelay: "300ms" }}
          >
            <span className="block">{SITE.tagline.split(". ").slice(0, 2).join(". ")}.</span>
            <span className="block">{SITE.tagline.split(". ")[2]}</span>
          </p>

          <div
            className={`mt-8 flex flex-wrap items-center gap-3 ${entranceClass(imageReady)}`}
            style={{ animationDelay: "450ms" }}
          >
            <ButtonLink href="/rooms" variant="gold" size="lg">
              Book your stay <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/about" variant="light" size="lg">
              Discover Hotel KP
            </ButtonLink>
          </div>

          <ul
            className={`mt-9 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 ${entranceClass(imageReady)}`}
            style={{ animationDelay: "600ms" }}
            onAnimationEnd={() => setIntroComplete(true)}
          >
            {FEATURES.map(({ href, label, Icon }) => (
              <li key={label}>
                <Link href={href} className="group flex min-h-12 items-center gap-2.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-left text-xs font-semibold leading-tight text-white/95 backdrop-blur-sm transition-colors hover:border-brass-light/70 hover:bg-white/15 sm:justify-center sm:px-2 sm:text-center">
                  <Icon className="size-4 shrink-0 text-brass-light transition-colors group-hover:text-white" aria-hidden />
                  <span>
                    {label}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-x relative z-10 -mt-28 sm:-mt-32">
        <BookingWidget className="mx-auto max-w-5xl" />
      </div>
    </section>
  );
}
