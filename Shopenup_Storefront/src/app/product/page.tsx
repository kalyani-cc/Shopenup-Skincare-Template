import type { Metadata } from "next";
import { Suspense } from "react";
import SiteLayout from "@/components/layout/SiteLayout";
import ProductListingContent from "@/components/products/ProductListingContent";

export const metadata: Metadata = {
  title: "Products",
};

export default function ProductPage() {
  return (
    <SiteLayout activePath="/product">
      <Suspense fallback={<p className="text-center py-5">Loading products...</p>}>
        <ProductListingContent />
      </Suspense>
    </SiteLayout>
  );
}
