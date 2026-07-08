"use client";

import type { Product } from "@/lib/shopenup/product";
import ProductCard from "./ProductCard";

type ProductGridProps = {
  products: Product[];
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string;
  layout?: "default" | "sidebar" | "related";
};

export default function ProductGrid({
  products,
  loading,
  error,
  emptyMessage = "No products found.",
  layout = "default",
}: ProductGridProps) {
  const isSidebarLayout = layout === "sidebar";
  const isRelatedLayout = layout === "related";
  const columnClass = isRelatedLayout
    ? "col-6 col-md-4 col-lg-4 mb-4 mb-sm-8"
    : isSidebarLayout
      ? "col-6 col-lg-4 col-xl-4 mb-4 mb-sm-8"
      : "col-6 col-lg-4 mb-4 mb-sm-8";
  const rowClass = isSidebarLayout
    ? "row g-3 g-sm-6"
    : isRelatedLayout
      ? "row mb-n4 mb-sm-n8 g-3 g-sm-6"
      : "row mb-n4 mb-sm-n10 g-3 g-sm-6";
  if (loading) {
    return (
      <div className="text-center py-5">
        <p>Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-5">
        <p className="text-danger">{error}</p>
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="text-center py-5">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={rowClass}>
      {products.map((product) => (
        <div key={product.id} className={columnClass}>
          <ProductCard
            product={product}
            variant={
              isRelatedLayout ? "related" : isSidebarLayout ? "sidebar" : "default"
            }
          />
        </div>
      ))}
    </div>
  );
}
