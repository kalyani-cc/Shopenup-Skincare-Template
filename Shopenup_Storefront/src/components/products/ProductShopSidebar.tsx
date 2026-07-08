"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import type { ProductCategory } from "@/lib/shopenup/product";
import {
  buildProductListingUrl,
  hasActiveProductFilters,
  type ProductListingParams,
} from "@/lib/util/product-listing-url";

type ProductShopSidebarProps = {
  categories: ProductCategory[];
  loading?: boolean;
  filters: ProductListingParams;
};

const DEFAULT_MAX_PRICE = "10000";

export default function ProductShopSidebar({
  categories,
  loading,
  filters,
}: ProductShopSidebarProps) {
  const router = useRouter();
  const [minPriceInput, setMinPriceInput] = useState(
    filters.minPrice || "0"
  );
  const [maxPriceInput, setMaxPriceInput] = useState(
    filters.maxPrice || DEFAULT_MAX_PRICE
  );

  useEffect(() => {
    setMinPriceInput(filters.minPrice || "0");
    setMaxPriceInput(filters.maxPrice || DEFAULT_MAX_PRICE);
  }, [filters.minPrice, filters.maxPrice]);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const q = (formData.get("q") as string)?.trim();
    router.push(
      buildProductListingUrl(filters, {
        q: q || undefined,
      })
    );
  };

  const handlePriceApply = () => {
    const min = Math.max(0, Number(minPriceInput) || 0);
    const max = Math.max(min, Number(maxPriceInput) || 0);

    router.push(
      buildProductListingUrl(filters, {
        minPrice: min > 0 ? String(min) : undefined,
        maxPrice: max < Number(DEFAULT_MAX_PRICE) ? String(max) : undefined,
      })
    );
  };

  const handlePriceClear = () => {
    setMinPriceInput("0");
    setMaxPriceInput(DEFAULT_MAX_PRICE);
    router.push(
      buildProductListingUrl(filters, {
        minPrice: undefined,
        maxPrice: undefined,
      })
    );
  };

  const categoryHref = (categoryId?: string) =>
    buildProductListingUrl(filters, {
      category: categoryId,
    });

  const hasPriceFilter =
    (filters.minPrice && filters.minPrice !== "0") ||
    (filters.maxPrice && filters.maxPrice !== DEFAULT_MAX_PRICE);

  const hasAnyFilter = hasActiveProductFilters(filters);

  const handleClearAllFilters = () => {
    setMinPriceInput("0");
    setMaxPriceInput(DEFAULT_MAX_PRICE);
    router.push("/product");
  };

  return (
    <div className="product-sidebar-widget">
      <div className="product-widget-search">
        <form onSubmit={handleSearch}>
          <input
            type="search"
            name="q"
            key={filters.q || "search"}
            placeholder="Search Here"
            defaultValue={filters.q || ""}
          />
          <button type="submit">
            <i className="fa fa-search" />
          </button>
        </form>
      </div>

      <div className="product-widget">
        <h4 className="product-widget-title">Price Filter</h4>
        <div className="product-widget-range-slider">
          <div className="product-price-filter-fields">
            <input
              type="number"
              min={0}
              className="product-price-filter-input"
              value={minPriceInput}
              onChange={(e) => setMinPriceInput(e.target.value)}
              placeholder="Min"
              aria-label="Minimum price"
            />
            <span>—</span>
            <input
              type="number"
              min={0}
              className="product-price-filter-input"
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              placeholder="Max"
              aria-label="Maximum price"
            />
          </div>
          <div className="slider-labels">
            <span>₹{minPriceInput || "0"}</span>
            <span>—</span>
            <span>₹{maxPriceInput || DEFAULT_MAX_PRICE}</span>
          </div>
          <div className="product-price-filter-actions">
            <button
              type="button"
              className="btn btn-sm"
              onClick={handlePriceApply}
            >
              Apply
            </button>
            {hasPriceFilter ? (
              <button
                type="button"
                className="btn btn-sm product-price-filter-clear"
                onClick={handlePriceClear}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="product-widget">
        <h4 className="product-widget-title">Categories</h4>
        {loading ? (
          <p>Loading categories...</p>
        ) : (
          <ul className="product-widget-category">
            <li>
              <Link
                href={categoryHref()}
                className={!filters.category ? "active" : undefined}
              >
                All Products
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={categoryHref(category.id)}
                  className={
                    filters.category === category.id ? "active" : undefined
                  }
                >
                  {category.name}{" "}
                  {category.count > 0 ? <span>({category.count})</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {hasAnyFilter ? (
        <div className="product-clear-all-filters">
          <button
            type="button"
            className="btn btn-sm product-clear-all-filters-btn"
            onClick={handleClearAllFilters}
          >
            Clear all filters
          </button>
        </div>
      ) : null}
    </div>
  );
}
