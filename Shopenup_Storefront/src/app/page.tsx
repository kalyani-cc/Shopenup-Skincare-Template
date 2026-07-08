import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import IndexContent from "@/components/pages/IndexContent";
import FeaturedProductsSection from "@/components/products/FeaturedProductsSection";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function HomePage() {
  return (
    <SiteLayout activePath="/" headerTransparent>
      <IndexContent />
      <FeaturedProductsSection />
    </SiteLayout>
  );
}
