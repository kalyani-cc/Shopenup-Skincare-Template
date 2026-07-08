import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import OrderReturnContent from "@/components/orders/OrderReturnContent";

export const metadata: Metadata = {
  title: "Request Return",
};

export default function OrderReturnPage() {
  return (
    <SiteLayout activePath="/my-account">
      <OrderReturnContent />
    </SiteLayout>
  );
}
