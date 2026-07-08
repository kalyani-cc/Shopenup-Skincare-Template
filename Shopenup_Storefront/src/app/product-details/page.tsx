import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ProductDetailsContent from "@/components/pages/ProductDetailsContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function ProductDetailsPage() {
  return (
    <SiteLayout activePath="/product-details">
      <ProductDetailsContent />
    </SiteLayout>
  );
}
