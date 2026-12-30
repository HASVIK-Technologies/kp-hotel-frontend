import { Hero } from "@/features/home/Hero";
import { RoomsSection } from "@/features/home/RoomsSection";
import { RestaurantBand, ConferenceBand, WhySection, Testimonials, PlanCta } from "@/features/home/Sections";
import { BanquetsSection, GalleryStrip, OffersSection } from "@/features/home/DynamicSections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <RoomsSection />
      <RestaurantBand />
      <BanquetsSection />
      <ConferenceBand />
      <WhySection />
      <GalleryStrip />
      <OffersSection />
      <Testimonials />
      <PlanCta />
    </>
  );
}
