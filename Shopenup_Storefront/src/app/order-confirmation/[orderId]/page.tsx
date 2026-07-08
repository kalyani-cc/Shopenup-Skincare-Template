import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import OrderConfirmationContent from "@/components/checkout/OrderConfirmationContent";

export const metadata: Metadata = {
  title: "Order Confirmation - Skin Care",
};

export default function OrderConfirmationPage() {
  return (
    <SiteLayout activePath="/product-checkout">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Order Confirmation" },
        ]}
      />
      <OrderConfirmationContent />
    </SiteLayout>
  );
}
