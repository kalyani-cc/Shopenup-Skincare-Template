import type { Metadata } from "next";
import { Suspense } from "react";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ProductCheckoutContent from "@/components/pages/ProductCheckoutContent";

export const metadata: Metadata = {
  title: "Checkout - Skin Care",
};

export default function ProductCheckoutPage() {
  return (
    <SiteLayout activePath="/product-checkout">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Checkout" }]} />
      <Suspense fallback={<section className="section-space"><div className="container text-center"><p>Loading checkout...</p></div></section>}>
        <ProductCheckoutContent />
      </Suspense>
    </SiteLayout>
  );
}
