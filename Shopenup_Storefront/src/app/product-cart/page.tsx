import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ProductCartContent from "@/components/pages/ProductCartContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function ProductCartPage() {
  return (
    <SiteLayout activePath="/product-cart">
      <Breadcrumb items={[{"label":"Home","href":"/"},{"label":"Cart"}]} />
      <ProductCartContent />
    </SiteLayout>
  );
}
