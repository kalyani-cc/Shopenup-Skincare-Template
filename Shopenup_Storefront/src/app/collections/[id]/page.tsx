import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import CollectionProductsContent from "@/components/products/CollectionProductsContent";

export const metadata: Metadata = {
  title: "Collection",
};

type PageProps = {
  params: { id: string };
};

export default function CollectionPage({ params }: PageProps) {
  return (
    <SiteLayout activePath="/product">
      <CollectionProductsContent collectionId={params.id} />
    </SiteLayout>
  );
}
