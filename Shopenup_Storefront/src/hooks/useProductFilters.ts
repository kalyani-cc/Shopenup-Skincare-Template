import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { sdk } from '@lib/config';
import { getCategoriesList } from '@lib/shopenup/categories';
import { FilterState } from '../types/filters';

export interface VariantOptionsResponse {
  variant_options: Record<string, string[]>;
}

export interface ProductsFilterResponse {
  products: any[];
  count: number;
}

export type FilterContext = 'category' | 'collection' | 'search' | 'all';

export interface UseProductFiltersOptions {
  context: FilterContext;
  categoryId?: string;
  collectionId?: string;
  searchQuery?: string;
  initialFilters?: Partial<FilterState>;
}

export interface UseProductFiltersReturn {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  availableVariantOptions: Record<string, string[]>;
  availableBrands: string[];
  variantOptionsLoading: boolean;
  brandsLoading: boolean;
  categoriesLoading: boolean;
  priceInputMin: string;
  priceInputMax: string;
  setPriceInputMin: (value: string) => void;
  setPriceInputMax: (value: string) => void;
  expandedVariantOptions: Set<string>;
  showSubCategory: boolean;
  setExpandedVariantOptions: React.Dispatch<React.SetStateAction<Set<string>>>;
  setShowSubCategory: (value: boolean) => void;
  toggleBrand: (brand: string) => void;
  toggleRating: (rating: number) => void;
  toggleVariantOption: (optionTitle: string, value: string) => void;
  toggleVariantOptionSection: (optionTitle: string) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
  handleFilterChange: (key: keyof FilterState, value: unknown) => void;
}

export function useProductFilters({
  context,
  categoryId,
  collectionId,
  searchQuery,
  initialFilters,
}: UseProductFiltersOptions): UseProductFiltersReturn {
  // Determine the ID to use based on context
  const contextId = useMemo(() => {
    if (context === 'category') return categoryId;
    if (context === 'collection') return collectionId;
    return undefined;
  }, [context, categoryId, collectionId]);

  // Initialize filter state
  const [filters, setFilters] = useState<FilterState>(() => ({
    category: context === 'category' ? (categoryId || '') : '',
    priceRange: initialFilters?.priceRange || [0, 10000],
    inStock: initialFilters?.inStock || false,
    sortBy: initialFilters?.sortBy || 'price_asc',
    searchQuery: context === 'search' ? (searchQuery || '') : (initialFilters?.searchQuery || ''),
    brands: initialFilters?.brands || [],
    ratings: initialFilters?.ratings || [],
    sizes: initialFilters?.sizes || [],
    colors: initialFilters?.colors || [],
    variantOptions: initialFilters?.variantOptions || {},
  }));

  // Track previous category to detect changes
  const prevCategoryRef = useRef<string>(filters.category);

  // Update filters when context changes
  useEffect(() => {
    if (context === 'category' && categoryId) {
      setFilters(prev => ({
        ...prev,
        category: categoryId,
        // Clear brands and variant options when category changes
        brands: [],
        variantOptions: {},
      }));
      prevCategoryRef.current = categoryId;
    } else if (context === 'search' && searchQuery) {
      setFilters(prev => ({
        ...prev,
        searchQuery: searchQuery,
      }));
    }
  }, [context, categoryId, searchQuery]);

  // Local state for UI
  const [priceInputMin, setPriceInputMin] = useState<string>('0');
  const [priceInputMax, setPriceInputMax] = useState<string>('10000');
  const [expandedVariantOptions, setExpandedVariantOptions] = useState<Set<string>>(new Set());
  const [showSubCategory, setShowSubCategory] = useState(false);
  const [availableBrands, setAvailableBrands] = useState<string[]>([]);
  const [searchVariantOptions, setSearchVariantOptions] = useState<Record<string, string[]>>({});

  // Fetch categories (if needed)
  const {
    isLoading: categoriesLoading,
  } = useQuery({
    queryKey: ['product-categories', { limit: 100, offset: 0 }],
    queryFn: async () => {
      const response = await getCategoriesList(0, 100);
      return response;
    },
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1,
    enabled: false, // Only fetch if needed
  });

  // Fetch variant options - refetch when category/collection/search changes
  // For search context, only refetch when category filter or searchQuery changes (not when other filters change)
  const variantOptionsCategoryId = context === 'all' ? filters.category : contextId;
  // For search context, query key includes searchQuery and category so it refetches when either changes
  const variantOptionsKey = useMemo(() => {
    if (context === 'search') {
      // Include both searchQuery and category - refetch when either changes
      return `${searchQuery || 'all'}-${filters.category || 'all'}`;
    }
    return variantOptionsCategoryId || searchQuery || 'all';
  }, [context, variantOptionsCategoryId, filters.category, searchQuery]);
  
  const {
    data: variantOptionsData,
    isLoading: variantOptionsLoading,
  } = useQuery<VariantOptionsResponse>({
    queryKey: ['variant-options', context, variantOptionsKey],
    queryFn: async () => {
      const queryParams: any = {};
      if (context === 'category' && categoryId) {
        queryParams.category_id = categoryId;
      } else if (context === 'collection' && collectionId) {
        queryParams.collection_id = collectionId;
      } else if (context === 'all' && filters.category) {
        queryParams.category_id = filters.category;
      } else if (context === 'search' && filters.category) {
        queryParams.category_id = filters.category;
      }
      // For search context without category, variant options are fetched without filters (all available options)

      return sdk.client.fetch<VariantOptionsResponse>(
        '/store/filters/variant-options',
        { query: queryParams }
      );
    },
    enabled: !!contextId || context === 'all' || (context === 'search' && !!searchQuery),
    staleTime: Infinity, // Only refetch when query key changes (searchQuery or category filter for search)
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  // Fetch brands - refetch when category/collection/search changes
  // For search context, only refetch when category filter or searchQuery changes (not when other filters change)
  const brandsCategoryId = context === 'all' ? filters.category : contextId;
  // For search context, query key includes searchQuery and category so it refetches when either changes
  const brandsKey = useMemo(() => {
    if (context === 'search') {
      // Include both searchQuery and category - refetch when either changes
      return `${searchQuery || 'all'}-${filters.category || 'all'}`;
    }
    return brandsCategoryId || searchQuery || 'all';
  }, [context, brandsCategoryId, filters.category, searchQuery]);
  
  const {
    data: brandsData,
    isLoading: brandsLoading,
  } = useQuery<{ brands: string[]; products?: any[] }>({
    queryKey: ['product-brands', context, brandsKey],
    queryFn: async () => {
      if (!contextId && context !== 'all' && context !== 'search') return { brands: [] };

      const queryParams: any = {
        limit: 1000,
        offset: 0,
      };

      if (context === 'category' && categoryId) {
        queryParams.category_id = categoryId;
      } else if (context === 'collection' && collectionId) {
        queryParams.collection_id = collectionId;
      } else if (context === 'all' && filters.category) {
        queryParams.category_id = filters.category;
      } else if (context === 'search' && searchQuery) {
        queryParams.q = searchQuery;
        // Include category filter if selected
        if (filters.category) {
          queryParams.category_id = filters.category;
        }
      }

      const response = await sdk.client.fetch<ProductsFilterResponse>(
        '/store/filters/products',
        { query: queryParams }
      );

      const brandsSet = new Set<string>();
      if (response?.products) {
        response.products.forEach((product: any) => {
          if (product.type?.label && typeof product.type.label === 'string') {
            brandsSet.add(product.type.label);
          }
          if (product.tags && Array.isArray(product.tags)) {
            product.tags.forEach((tag: any) => {
              const tagValue = typeof tag === 'string' ? tag : (tag?.value || String(tag || ''));
              if (tagValue) {
                brandsSet.add(tagValue);
              }
            });
          }
        });
      }
      return { brands: Array.from(brandsSet).slice(0, 20), products: response?.products };
    },
    enabled: !!contextId || context === 'all' || (context === 'search' && !!searchQuery),
    staleTime: Infinity, // Only refetch when query key changes (searchQuery or category filter for search)
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  // Update available brands and extract variant options for search
  useEffect(() => {
    if (brandsData?.brands) {
      setAvailableBrands(brandsData.brands);
    }

    // Extract variant options from products for search context
    if (context === 'search' && brandsData?.products) {
      const variantOptionsMap: Record<string, Set<string>> = {};
      const optionIdToTitle: Record<string, string> = {};
      const optionTitleLowerToOriginal: Record<string, string> = {};

      brandsData.products.forEach((product: any) => {
        if (!product.options || !Array.isArray(product.options)) return;

        // Map option IDs to titles
        product.options.forEach((opt: any) => {
          if (opt.id && opt.title) {
            const title = String(opt.title).trim();
            const titleLower = title.toLowerCase();
            optionIdToTitle[String(opt.id)] = title;
            if (!optionTitleLowerToOriginal[titleLower]) {
              optionTitleLowerToOriginal[titleLower] = title;
            }
            if (!variantOptionsMap[titleLower]) {
              variantOptionsMap[titleLower] = new Set();
            }
          }
        });

        // Extract values from all variants
        if (product.variants && Array.isArray(product.variants)) {
          product.variants.forEach((variant: any) => {
            if (!variant.options || !Array.isArray(variant.options)) return;

            variant.options.forEach((varOpt: any) => {
              const optionId = varOpt.option_id || varOpt.id;
              if (!optionId || !varOpt.value) return;

              const optionTitle = optionIdToTitle[String(optionId)];
              if (!optionTitle) return;

              const optionTitleLower = optionTitle.toLowerCase();
              const value = String(varOpt.value).trim();
              
              if (value && value !== '' && value.toLowerCase() !== 'default option value') {
                variantOptionsMap[optionTitleLower].add(value);
              }
            });
          });
        }
      });

      // Convert Sets to Arrays and use original case
      const finalVariantOptions: Record<string, string[]> = {};
      Object.entries(variantOptionsMap).forEach(([optionTitleLower, valuesSet]) => {
        const originalOptionTitle = optionTitleLowerToOriginal[optionTitleLower] || optionTitleLower;
        const titleLower = originalOptionTitle.toLowerCase().trim();
        
        // Skip option titles that are "default option" or "default option value"
        if (titleLower === 'default option' || titleLower === 'default option value') {
          return;
        }
        
        finalVariantOptions[originalOptionTitle] = Array.from(valuesSet).sort();
      });

      setSearchVariantOptions(finalVariantOptions);
    } else if (context !== 'search') {
      setSearchVariantOptions({});
    }
  }, [brandsData, context]);

  // Get available variant options - use search-extracted options for search context, otherwise use API response
  const availableVariantOptions = useMemo(() => {
    if (context === 'search' && Object.keys(searchVariantOptions).length > 0) {
      return searchVariantOptions;
    }
    return variantOptionsData?.variant_options || {};
  }, [context, searchVariantOptions, variantOptionsData]);

  // Filter change handler
  const handleFilterChange = useCallback((key: keyof FilterState, value: unknown) => {
    setFilters(prev => {
      // If category is being changed, clear brands and variant options
      if (key === 'category' && prev.category !== value) {
        prevCategoryRef.current = value as string;
        return {
          ...prev,
          category: value as string,
          brands: [], // Clear brands when category changes
          variantOptions: {}, // Clear variant options when category changes
        };
      }
      return {
        ...prev,
        [key]: value,
      };
    });
  }, []);

  // Toggle brand
  const toggleBrand = useCallback((brand: string) => {
    setFilters(prev => {
      const newBrands = prev.brands.includes(brand)
        ? prev.brands.filter(b => b !== brand)
        : [...prev.brands, brand];
      return { ...prev, brands: newBrands };
    });
  }, []);

  // Toggle rating
  const toggleRating = useCallback((rating: number) => {
    setFilters(prev => {
      const newRatings = prev.ratings.includes(rating)
        ? prev.ratings.filter(r => r !== rating)
        : [...prev.ratings, rating];
      return { ...prev, ratings: newRatings };
    });
  }, []);

  // Toggle variant option
  const toggleVariantOption = useCallback((optionTitle: string, value: string) => {
    setFilters(prev => {
      const currentValues = prev.variantOptions[optionTitle] || [];
      const newValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];

      const newVariantOptions = { ...prev.variantOptions };
      if (newValues.length > 0) {
        newVariantOptions[optionTitle] = newValues;
      } else {
        delete newVariantOptions[optionTitle];
      }

      return {
        ...prev,
        variantOptions: newVariantOptions,
      };
    });
  }, []);

  // Toggle variant option section
  const toggleVariantOptionSection = useCallback((optionTitle: string) => {
    setExpandedVariantOptions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(optionTitle)) {
        newSet.delete(optionTitle);
      } else {
        newSet.add(optionTitle);
      }
      return newSet;
    });
  }, []);

  // Check if there are active filters
  const hasActiveFilters = useMemo(() => {
    return !!(
      filters.searchQuery ||
      filters.priceRange[0] > 0 ||
      filters.priceRange[1] < 10000 ||
      filters.brands.length > 0 ||
      filters.ratings.length > 0 ||
      filters.sizes.length > 0 ||
      filters.colors.length > 0 ||
      Object.keys(filters.variantOptions).length > 0
    );
  }, [filters]);

  // Clear filters
  const clearFilters = useCallback(() => {
    setFilters({
      category: context === 'category' ? (categoryId || '') : '',
      priceRange: [0, 10000],
      inStock: false,
      sortBy: 'price_asc',
      searchQuery: context === 'search' ? (searchQuery || '') : '',
      brands: [],
      ratings: [],
      sizes: [],
      colors: [],
      variantOptions: {},
    });
    setPriceInputMin('0');
    setPriceInputMax('10000');
  }, [context, categoryId, searchQuery]);

  return {
    filters,
    setFilters,
    availableVariantOptions,
    availableBrands,
    variantOptionsLoading,
    brandsLoading,
    categoriesLoading,
    priceInputMin,
    priceInputMax,
    setPriceInputMin,
    setPriceInputMax,
    expandedVariantOptions,
    showSubCategory,
    setExpandedVariantOptions,
    setShowSubCategory,
    toggleBrand,
    toggleRating,
    toggleVariantOption,
    toggleVariantOptionSection,
    clearFilters,
    hasActiveFilters,
    handleFilterChange,
  };
}

