import type { Metadata } from "next";
import { IMAGES } from "@/config/images";
import { PageHero, Section } from "@/components/ui/Section";
import { OffersList } from "@/features/offers/OffersList";

export const metadata: Metadata = { title: "Special Offers", description: "Exclusive offers on stays, dining and events at Hotel KP." };

export default function OffersPage() {
  return (
    <>
      <PageHero eyebrow="Special Offers" title="Exclusive offers for every occasion" sub="Weekend getaways, family dining and event deals." image={IMAGES.home.poolTropical} />
      <Section>
        <OffersList />
      </Section>
    </>
  );
}
