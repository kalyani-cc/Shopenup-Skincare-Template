import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ProductDetailsAffiliateContent from "@/components/pages/ProductDetailsAffiliateContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function ProductDetailsAffiliatePage() {
  return (
    <SiteLayout activePath="/product-details-affiliate">
      <ProductDetailsAffiliateContent />
    </SiteLayout>
  );
}
