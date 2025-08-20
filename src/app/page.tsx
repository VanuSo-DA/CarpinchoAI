import Link from "next/link";
import { HeroSection } from "@/components/carpincho/HeroSection";
import { FeaturesSection } from "@/components/carpincho/FeaturesSection";
import { PricingSection } from "@/components/carpincho/PricingSection";
import { TestimonialsSection } from "@/components/carpincho/TestimonialsSection";
import { CTASection } from "@/components/carpincho/CTASection";
import { Navbar } from "@/components/ui/Navbar";
import { Footer } from "@/components/ui/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <TestimonialsSection />
      <PricingSection />
      <CTASection />
      <Footer />
    </div>
  );
}
