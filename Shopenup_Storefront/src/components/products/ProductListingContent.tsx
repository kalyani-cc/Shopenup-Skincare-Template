"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { useProducts, useCategories } from "@/hooks/useShopenupProducts";
import { parseProductListingParams } from "@/lib/util/product-listing-url";
import ProductGrid from "./ProductGrid";
import ProductShopSidebar from "./ProductShopSidebar";

export default function ProductListingContent() {
  const searchParams = useSearchParams();
  const filters = parseProductListingParams(searchParams);
  const minPrice = filters.minPrice ? Number(filters.minPrice) : undefined;
  const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : undefined;

  const { products, loading, error } = useProducts({
    limit: 50,
    search: filters.q,
    category: filters.category,
  });
  const { categories, loading: categoriesLoading } = useCategories();

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (minPrice !== undefined && product.price < minPrice) return false;
      if (maxPrice !== undefined && product.price > maxPrice) return false;
      return true;
    });
  }, [products, minPrice, maxPrice]);

  const activeCategory = categories.find(
    (category) => category.id === filters.category
  );
  const pageTitle = activeCategory?.name || "All Products";

  return (
    <>
      <section
        className="page-header-area pt-10 pb-9"
        data-bg-color="#FFF3DA"
      >
        <div className="container">
          <div className="row">
            <div className="col-md-5">
              <div className="page-header-st3-content text-center text-md-start">
                <ol className="breadcrumb justify-content-center justify-content-md-start">
                  <li className="breadcrumb-item">
                    <Link href="/" className="text-dark">
                      Home
                    </Link>
                  </li>
                  <li className="breadcrumb-item">
                    <Link href="/product" className="text-dark">
                      Products
                    </Link>
                  </li>
                  {activeCategory ? (
                    <li
                      className="breadcrumb-item active text-dark"
                      aria-current="page"
                    >
                      {activeCategory.name}
                    </li>
                  ) : (
                    <li
                      className="breadcrumb-item active text-dark"
                      aria-current="page"
                    >
                      Products
                    </li>
                  )}
                </ol>
                <h2 className="page-header-title">{pageTitle}</h2>
              </div>
            </div>
            <div className="col-md-7">
              <h5 className="showing-pagination-results mt-5 mt-md-9 text-center text-md-end">
                {loading
                  ? "Loading..."
                  : `Showing ${filteredProducts.length} Results`}
              </h5>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container">
          <div className="row justify-content-between product-listing-layout">
            <div className="col-xl-3 product-listing-sidebar">
              <ProductShopSidebar
                categories={categories}
                loading={categoriesLoading}
                filters={filters}
              />
            </div>
            <div className="col-xl-9 product-listing-products">
              {filters.q ? (
                <p className="mb-4">
                  Search results for: <strong>{filters.q}</strong>
                </p>
              ) : null}
              <ProductGrid
                products={filteredProducts}
                loading={loading}
                error={error}
                layout="sidebar"
                emptyMessage={
                  filters.category || minPrice !== undefined || maxPrice !== undefined
                    ? "No products match your filters."
                    : "No products found."
                }
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
