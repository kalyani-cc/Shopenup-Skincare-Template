export interface FilterState {
  category: string;
  priceRange: [number, number];
  inStock: boolean;
  sortBy: string;
  searchQuery: string;
  brands: string[];
  ratings: number[];
  sizes: string[];
  colors: string[];
  variantOptions: Record<string, string[]>;
}

export interface ProductVariant {
  id: string;
  title?: string;
  price?: number;
  sku?: string;
  inventory_quantity?: number;
  options?: Array<{
    option_id?: string;
    id?: string;
    value: string;
  }>;
}

export interface Product {
  id: string;
  title: string;
  description?: string;
  price: number;
  original_price?: number;
  images?: Array<{ id: string; url: string }> | null;
  thumbnail?: string | null;
  status: string;
  created_at: string | null;
  updated_at: string | null;
  variants?: ProductVariant[];
  tags?: string[];
  categories?: unknown[];
  type?: {
    value: string;
    label: string;
  };
  options?: Array<{
    id: string;
    title: string;
  }>;
}
