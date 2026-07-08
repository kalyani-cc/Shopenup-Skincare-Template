"use client";

import ProductGrid from "./ProductGrid";
import { useCollectionSpotlightProducts } from "@/hooks/useShopenupProducts";

export default function TopSaleSection() {
  const { products, loading, error } = useCollectionSpotlightProducts();

  return (
    <section className="section-space">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="section-title text-center">
              <h2 className="title">Top sale</h2>
              <p>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit ut
                aliquam, purus sit amet luctus venenatis
              </p>
            </div>
          </div>
        </div>
        <ProductGrid
          products={products}
          loading={loading}
          error={error}
          emptyMessage="No collection products available yet."
        />
      </div>
    </section>
  );

}
