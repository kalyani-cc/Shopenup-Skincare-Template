import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import ProductDetailView from "@/components/products/ProductDetailView";

export const metadata: Metadata = {
  title: "Product Details",
};

type PageProps = {
  params: { id: string };
};

export default function ProductDetailPage({ params }: PageProps) {
  return (
    <SiteLayout activePath="/product">
      <ProductDetailView productId={params.id} />
    </SiteLayout>
  );
}
