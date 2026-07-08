import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import OrderDetailsContent from "@/components/orders/OrderDetailsContent";

export const metadata: Metadata = {
  title: "Order Details",
};

export default function OrderDetailsAliasPage() {
  return (
    <SiteLayout activePath="/my-account">
      <OrderDetailsContent />
    </SiteLayout>
  );
}
