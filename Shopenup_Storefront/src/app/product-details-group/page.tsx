import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ProductDetailsGroupContent from "@/components/pages/ProductDetailsGroupContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function ProductDetailsGroupPage() {
  return (
    <SiteLayout activePath="/product-details-group">
      <ProductDetailsGroupContent />
    </SiteLayout>
  );
}
