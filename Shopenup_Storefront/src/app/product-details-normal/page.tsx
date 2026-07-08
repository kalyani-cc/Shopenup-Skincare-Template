import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ProductDetailsNormalContent from "@/components/pages/ProductDetailsNormalContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function ProductDetailsNormalPage() {
  return (
    <SiteLayout activePath="/product-details-normal">
      <ProductDetailsNormalContent />
    </SiteLayout>
  );
}
