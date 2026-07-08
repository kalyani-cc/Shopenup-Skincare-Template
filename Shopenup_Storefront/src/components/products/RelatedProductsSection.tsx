"use client";

import ProductGrid from "@/components/products/ProductGrid";
import { useRelatedProducts } from "@/hooks/useShopenupProducts";

type RelatedProductsSectionProps = {
  productId: string;
  categoryId?: string;
  categoryName?: string;
  limit?: number;
};

export default function RelatedProductsSection({
  productId,
  categoryId,
  categoryName,
  limit = 4,
}: RelatedProductsSectionProps) {
  const { products, loading, error } = useRelatedProducts(
    productId,
    categoryId,
    limit
  );

  if (!categoryId) {
    return null;
  }

  if (!loading && !error && products.length === 0) {
    return null;
  }

  return (
    <section className="section-space pt-0 related-products-section">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="section-title text-center">
              <h2 className="title">Related Products</h2>
              <p className="m-0">
                {categoryName
                  ? `More products from ${categoryName}`
                  : "More products from the same category"}
              </p>
            </div>
          </div>
        </div>
        <ProductGrid
          products={products}
          loading={loading}
          error={error}
          layout="related"
          emptyMessage="No related products found in this category."
        />
      </div>
    </section>
  );
}
