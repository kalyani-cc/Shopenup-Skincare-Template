import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import AboutUsContent from "@/components/pages/AboutUsContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function AboutUsPage() {
  return (
    <SiteLayout activePath="/about-us">
      <AboutUsContent />
    </SiteLayout>
  );
}
