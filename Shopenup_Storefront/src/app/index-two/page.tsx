import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import IndexTwoContent from "@/components/pages/IndexTwoContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function IndexTwoPage() {
  return (
    <SiteLayout activePath="/index-two">
      <IndexTwoContent />
    </SiteLayout>
  );
}
