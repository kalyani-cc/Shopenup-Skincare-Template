export type ProductListingParams = {
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
};

export function buildProductListingUrl(
  current: ProductListingParams,
  updates: Partial<ProductListingParams>
): string {
  const next: ProductListingParams = { ...current, ...updates };

  Object.keys(next).forEach((key) => {
    const value = next[key as keyof ProductListingParams];
    if (value === undefined || value === "") {
      delete next[key as keyof ProductListingParams];
    }
  });

  const search = new URLSearchParams();
  if (next.q) search.set("q", next.q);
  if (next.category) search.set("category", next.category);
  if (next.minPrice) search.set("minPrice", next.minPrice);
  if (next.maxPrice) search.set("maxPrice", next.maxPrice);

  const query = search.toString();
  return query ? `/product?${query}` : "/product";
}

export function parseProductListingParams(
  searchParams: URLSearchParams
): ProductListingParams {
  return {
    q: searchParams.get("q") || undefined,
    category: searchParams.get("category") || undefined,
    minPrice: searchParams.get("minPrice") || undefined,
    maxPrice: searchParams.get("maxPrice") || undefined,
  };
}

const DEFAULT_MAX_PRICE = "10000";

export function hasActiveProductFilters(
  filters: ProductListingParams
): boolean {
  return !!(
    filters.q ||
    filters.category ||
    (filters.minPrice && filters.minPrice !== "0") ||
    (filters.maxPrice && filters.maxPrice !== DEFAULT_MAX_PRICE)
  );
}
