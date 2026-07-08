import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import PageNotFoundContent from "@/components/pages/PageNotFoundContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function PageNotFoundPage() {
  return (
    <SiteLayout activePath="/page-not-found">
      <PageNotFoundContent />
    </SiteLayout>
  );
}
