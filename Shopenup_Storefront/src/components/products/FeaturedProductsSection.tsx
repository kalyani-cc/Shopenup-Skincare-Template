"use client";

import Link from "next/link";
import { useFeaturedProducts } from "@/hooks/useShopenupProducts";
import ProductGrid from "./ProductGrid";

export default function FeaturedProductsSection() {
  const { products, loading, error } = useFeaturedProducts(8);

  return (
    <></>
    // <section className="section-space">
    //   <div className="container">
    //     <div className="row">
    //       <div className="col-12">
    //         <div className="section-title">
    //           <h2 className="title">Featured Products</h2>
    //         </div>
    //       </div>
    //     </div>
    //     <ProductGrid products={products} loading={loading} error={error} />
    //     <div className="text-center mt-4">
    //       <Link href="/product" className="btn">
    //         View all products
    //       </Link>
    //     </div>
    //   </div>
    // </section>
  );
}
