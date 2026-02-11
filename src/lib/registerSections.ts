import { registerSection } from "@/lib/sectionRegistry";
import HeroSection from "@/components/sections/HeroSection";
import FeatureGridSection from "@/components/sections/FeatureGridSection";
import TestimonialSection from "@/components/sections/TestimonialSection";
import CtaSection from "@/components/sections/CtaSection";

let registered = false;

export function ensureSectionsRegistered() {
  if (registered) return;
  registerSection("hero", HeroSection);
  registerSection("featureGrid", FeatureGridSection);
  registerSection("testimonial", TestimonialSection);
  registerSection("cta", CtaSection);
  registered = true;
}
