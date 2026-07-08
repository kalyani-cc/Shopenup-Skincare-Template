"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { ProductCategory } from "@/lib/shopenup/product";
import { getCategoryImageCandidates } from "@/lib/util/product-helpers";
import { buildProductListingUrl } from "@/lib/util/product-listing-url";
const CATEGORY_COLORS = [
  undefined,
  "#FFEDB4",
  "#DFE4FF",
  "#FFEACC",
  "#FFDAE0",
  "#FFF3DA",
];

type CategoryGridProps = {
  categories: ProductCategory[];
  loading?: boolean;
};

function CategoryImage({ category }: { category: ProductCategory }) {
  const candidates = useMemo(
    () => getCategoryImageCandidates(category),
    [category]
  );
  const [candidateIndex, setCandidateIndex] = useState(0);

  return (
    <Image
      src={candidates[candidateIndex]}
      alt={category.name}
      width={70}
      height={70}
      unoptimized
      onError={() => {
        setCandidateIndex((current) =>
          current < candidates.length - 1 ? current + 1 : current
        );
      }}
    />
  );
}

export default function CategoryGrid({ categories, loading }: CategoryGridProps) {  if (loading) {
    return (
      <div className="text-center py-4">
        <p>Loading categories...</p>
      </div>
    );
  }

  if (!categories.length) {
    return null;
  }

  return (
    <section className="section-space pb-0">
      <div className="container">
        <div className="row g-3 g-sm-6">
          {categories.map((category, index) => (
            <div
              key={category.id}
              className={[
                "col-6 col-lg-4 col-lg-2 col-xl-2",
                index === 2 ? "mt-lg-0 mt-sm-6 mt-4" : "",
                index >= 3 ? "mt-xl-0 mt-sm-6 mt-4" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <Link
                href={buildProductListingUrl({}, { category: category.id })}
                className="product-category-item"
                data-bg-color={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
              >
                <CategoryImage category={category} />                <h3 className="title">{category.name}</h3>
                {category.count > 0 ? (
                  <span className="flag-new">{category.count} items</span>
                ) : null}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
