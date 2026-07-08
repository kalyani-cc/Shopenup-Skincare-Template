import React, { useState, useEffect, useCallback } from 'react';
import { productService, type Product, type ProductCategory, type ProductCollection, type ProductSearchParams } from '@/lib/shopenup/product';

export interface UseProductsOptions {
  limit?: number;
  category?: string;
  collection?: string;
  search?: string;
  tags?: string[];
  inStock?: boolean;
  priceMin?: number;
  priceMax?: number;
  sortBy?: 'price' | 'name' | 'rating' | 'created_at';
  sortOrder?: 'asc' | 'desc';
}

export interface UseProductsReturn {
  products: Product[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useProducts(options: UseProductsOptions = {}): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Extract individual values to use as dependencies (prevents infinite loops)
  const limit = options.limit;
  const category = options.category;
  const collection = options.collection;
  const search = options.search;
  const tags = options.tags;
  const inStock = options.inStock;
  const priceMin = options.priceMin;
  const priceMax = options.priceMax;
  const sortBy = options.sortBy;
  const sortOrder = options.sortOrder;

  // Convert tags array to string for stable comparison
  const tagsKey = tags?.join(',') || '';

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const searchParams: ProductSearchParams = {
        limit,
        category,
        collection,
        q: search,
        tags,
        inStock,
        priceMin,
        priceMax,
        sortBy,
        sortOrder
      };

      const data = await productService.getProducts(searchParams);
      setProducts(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch products';
      setError(errorMessage);
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, [limit, category, collection, search, tagsKey, inStock, priceMin, priceMax, sortBy, sortOrder]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {
    products,
    loading,
    error,
    refetch: fetchProducts
  };
}

export function useNewArrivals(limit: number = 8): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNewArrivals = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productService.getNewArrivals(limit);
      setProducts(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch new arrivals';
      setError(errorMessage);
      console.error('Error fetching new arrivals:', err);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchNewArrivals();
  }, [fetchNewArrivals]);

  return {
    products,
    loading,
    error,
    refetch: fetchNewArrivals
  };
}

export function useFeaturedProducts(limit: number = 8): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchFeaturedProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productService.getFeaturedProducts(limit);
      setProducts(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch featured products';
      setError(errorMessage);
      console.error('Error fetching featured products:', err);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchFeaturedProducts();
  }, [fetchFeaturedProducts]);

  return {
    products,
    loading,
    error,
    refetch: fetchFeaturedProducts
  };
}

export function useCollectionSpotlightProducts(): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCollectionSpotlight = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productService.getOneProductPerCollection();
      setProducts(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Failed to fetch collection products';
      setError(errorMessage);
      console.error('Error fetching collection spotlight products:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCollectionSpotlight();
  }, [fetchCollectionSpotlight]);

  return {
    products,
    loading,
    error,
    refetch: fetchCollectionSpotlight,
  };
}

export function useProductsOnSale(limit: number = 8): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProductsOnSale = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productService.getProductsOnSale(limit);
      setProducts(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch products on sale';
      setError(errorMessage);
      console.error('Error fetching products on sale:', err);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchProductsOnSale();
  }, [fetchProductsOnSale]);

  return {
    products,
    loading,
    error,
    refetch: fetchProductsOnSale
  };
}

export function useCategories() {
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await productService.getCategories();
      setCategories(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch categories';
      setError(errorMessage);
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  return {
    categories,
    loading,
    error,
    refetch: fetchCategories
  };
}

export function useCollections() {
  const [collections, setCollections] = useState<ProductCollection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const hasFetchedRef = React.useRef(false);
  const isFetchingRef = React.useRef(false);

  const fetchCollections = React.useCallback(async () => {
    // Prevent duplicate calls in React Strict Mode
    if (hasFetchedRef.current || isFetchingRef.current) {
      return;
    }
    
    try {
      isFetchingRef.current = true;
      setLoading(true);
      setError(null);
      const data = await productService.getCollections();
      
      hasFetchedRef.current = true;
      setCollections(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch collections';
      setError(errorMessage);
      console.error('Error fetching collections:', err);
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchCollections();
  }, [fetchCollections]);

  return {
    collections,
    loading,
    error,
    refetch: async () => {
      hasFetchedRef.current = false;
      await fetchCollections();
    }
  };
}

export function useProduct(productId: string) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProduct = useCallback(async () => {
    if (!productId) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await productService.getProduct(productId);
      setProduct(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch product';
      setError(errorMessage);
      console.error('Error fetching product:', err);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  return {
    product,
    loading,
    error,
    refetch: fetchProduct
  };
}

export function useRelatedProducts(
  productId: string,
  categoryId?: string,
  limit: number = 4
): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(Boolean(categoryId));
  const [error, setError] = useState<string | null>(null);

  const fetchRelatedProducts = useCallback(async () => {
    if (!productId || !categoryId) {
      setProducts([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data = await productService.getRelatedProductsByCategory(
        productId,
        categoryId,
        limit
      );
      setProducts(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to fetch related products';
      setError(errorMessage);
      console.error('Error fetching related products:', err);
    } finally {
      setLoading(false);
    }
  }, [productId, categoryId, limit]);

  useEffect(() => {
    fetchRelatedProducts();
  }, [fetchRelatedProducts]);

  return {
    products,
    loading,
    error,
    refetch: fetchRelatedProducts,
  };
}

export function useProductRecommendations(productId: string, limit: number = 4): UseProductsReturn {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = useCallback(async () => {
    if (!productId) return;
    
    try {
      setLoading(true);
      setError(null);
      const data = await productService.getProductRecommendations(productId, limit);
      setProducts(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch product recommendations';
      setError(errorMessage);
      console.error('Error fetching product recommendations:', err);
    } finally {
      setLoading(false);
    }
  }, [productId, limit]);

  useEffect(() => {
    fetchRecommendations();
  }, [fetchRecommendations]);

  return {
    products,
    loading,
    error,
    refetch: fetchRecommendations
  };
}
