import Link from "next/link";
import { ArrowRight, BedDouble, Presentation, UtensilsCrossed, PartyPopper } from "lucide-react";
import { IMAGES } from "@/config/images";
import { SITE } from "@/config/site";
import { Photo } from "@/components/ui/Photo";
import { BookingWidget } from "@/features/booking/BookingWidget";
import { ButtonLink } from "@/components/ui/Button";

const FEATURES = [
  { href: "/rooms", label: "Comfortable Rooms", Icon: BedDouble },
  { href: "/dining", label: "Multi-Cuisine Restaurant", Icon: UtensilsCrossed },
  { href: "/banquets", label: "Banquet & Events", Icon: PartyPopper },
  { href: "/conference", label: "Conference Facilities", Icon: Presentation },
];

export function Hero() {
  return (
    <section className="relative">
      <div className="relative isolate overflow-hidden bg-green-900">
        <Photo src={IMAGES.home.hero} alt="The exterior of Hotel KP & Restaurant" priority sizes="100vw" className="absolute inset-0 -z-10 [&_img]:object-[50%_60%]" />
        <div className="absolute inset-0 -z-10 bg-green-900/15" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-green-900/90 via-green-900/60 to-green-900/40" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-green-900/80 via-green-900/10 to-green-900/25" />

        <div className="container-x pb-40 pt-36 sm:pb-44 sm:pt-44 lg:pb-48 lg:pt-48">
          <p className="eyebrow flex animate-fade-up items-center gap-3 text-brass-light">
            <span className="h-px w-8 bg-brass-light" aria-hidden /> Welcome to Hotel KP
          </p>
          <h1 className="mt-5 max-w-2xl animate-fade-up text-[3.5rem] leading-[0.94] text-white [animation-delay:80ms] sm:text-7xl lg:text-[5.5rem]">
            <span className="block">Hotel KP <span className="text-brass-light">&amp;</span></span>
            <span className="block">Restaurant</span>
          </h1>
          <p className="mt-5 max-w-lg animate-fade-up text-lg leading-relaxed text-white/90 [animation-delay:160ms] sm:text-xl">
            {SITE.tagline}
          </p>

          <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:240ms]">
            <ButtonLink href="/rooms" variant="gold" size="lg">
              Book your stay <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href="/about" variant="light" size="lg">
              Discover Hotel KP
            </ButtonLink>
          </div>

          <ul className="mt-9 grid max-w-3xl animate-fade-up grid-cols-2 gap-3 [animation-delay:320ms] sm:grid-cols-4 sm:gap-4">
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
