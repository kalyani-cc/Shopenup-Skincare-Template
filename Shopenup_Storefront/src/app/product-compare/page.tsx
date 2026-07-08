import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ProductCompareTable from "@/components/compare/ProductCompareTable";
import { compareProducts } from "@/data/compare-products";

export const metadata: Metadata = {
  title: "Compare Products",
  description: "Compare skincare and beauty products side by side.",
};

export default function ProductComparePage() {
  return (
    <SiteLayout activePath="/product-compare">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Compare" },
        ]}
      />
      <ProductCompareTable products={compareProducts} />
    </SiteLayout>
  );
}
