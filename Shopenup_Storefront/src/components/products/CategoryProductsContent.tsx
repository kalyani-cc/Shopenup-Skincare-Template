"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { productService, type ProductCategory } from "@/lib/shopenup/product";
import { useProducts } from "@/hooks/useShopenupProducts";
import ProductGrid from "./ProductGrid";

type CategoryProductsContentProps = {
  categoryId: string;
};

export default function CategoryProductsContent({
  categoryId,
}: CategoryProductsContentProps) {
  const [category, setCategory] = useState<ProductCategory | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const { products, loading, error } = useProducts({
    category: categoryId,
    limit: 50,
  });

  useEffect(() => {
    let cancelled = false;

    productService
      .getCategory(categoryId)
      .then((data) => {
        if (!cancelled) setCategory(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setCategoryError(
            err instanceof Error ? err.message : "Failed to load category"
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [categoryId]);

  const title = category?.name || "Category";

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
                  <li
                    className="breadcrumb-item active text-dark"
                    aria-current="page"
                  >
                    {title}
                  </li>
                </ol>
                <h2 className="page-header-title">{title}</h2>
              </div>
            </div>
            <div className="col-md-7">
              <h5 className="showing-pagination-results mt-5 mt-md-9 text-center text-md-end">
                {loading
                  ? "Loading..."
                  : `Showing ${products.length} Results`}
              </h5>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container">
          {category?.description ? (
            <p className="mb-4">{category.description}</p>
          ) : null}
          {categoryError ? (
            <p className="text-danger mb-4">{categoryError}</p>
          ) : null}
          <ProductGrid
            products={products}
            loading={loading}
            error={error}
            emptyMessage="No products in this category yet."
          />
        </div>
      </section>
    </>
  );
}
