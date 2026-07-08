import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import ProductWishlistContent from "@/components/pages/ProductWishlistContent";

export const metadata: Metadata = {
  title: "Wishlist - Skin Care",
};

export default function ProductWishlistPage() {
  return (
    <SiteLayout activePath="/product-wishlist">
      <Breadcrumb items={[{"label":"Home","href":"/"},{"label":"Wishlist"}]} />
      <ProductWishlistContent />
    </SiteLayout>
  );
}
