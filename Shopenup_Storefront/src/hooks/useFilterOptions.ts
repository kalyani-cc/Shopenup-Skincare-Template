import { useQuery } from '@tanstack/react-query';
import { sdk } from '@lib/config';
import { useMemo } from 'react';

interface FilterOptions {
  sizes: string[];
  colors: string[];
  subCategories: string[];
}

interface ProductOption {
  id: string;
  title: string;
}

interface ProductVariant {
  options?: Array<{
    option_id?: string;
    id?: string;
    value: string;
  }>;
}

interface ApiProduct {
  id: string;
  variants?: ProductVariant[];
  options?: ProductOption[];
  type?: {
    value?: string;
    label?: string;
  } | string; // type can be object or string
  tags?: string[] | Array<{ value?: string } | string>; // tags can be string array or object array
}

export function useFilterOptions(): {
  sizes: string[];
  colors: string[];
  subCategories: string[];
  isLoading: boolean;
  error: Error | null;
} {
  // Fetch all products once with proper caching
  const {
    data: productsData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['all-products-for-filters'],
    queryFn: async () => {
      const response = await sdk.client.fetch<{ products: ApiProduct[]; count?: number }>(
        '/store/products',
        {
          query: {
            limit: 1000, // Fetch a large number to get all products
            offset: 0,
            fields: '*variants.options,*variants.id,*options,*categories,thumbnail,images,title,description,*tags,*type,created_at,updated_at,status',
          },
          next: { tags: ['products'] },
        }
      );
      return response;
    },
    staleTime: 30 * 60 * 1000, // 30 minutes
    gcTime: 60 * 60 * 1000, // 1 hour
    refetchOnWindowFocus: false,
    retry: 1,
  });

  // Extract filter options from products
  const filterOptions = useMemo<FilterOptions>(() => {
    const sizesSet = new Set<string>();
    const colorsSet = new Set<string>();
    const subCategoriesSet = new Set<string>();

    if (!productsData?.products) {
      return {
        sizes: [],
        colors: [],
        subCategories: [],
      };
    }

    productsData.products.forEach((product: ApiProduct) => {
      // Extract sizes
      const sizeOption = product.options?.find(
        (opt: ProductOption) => opt.title && opt.title.toLowerCase().trim() === 'size'
      );

      if (sizeOption && sizeOption.id && product.variants) {
        product.variants.forEach((variant: ProductVariant) => {
          if (variant.options && Array.isArray(variant.options)) {
            variant.options.forEach((opt) => {
              const matchesSizeOption =
                (opt.option_id && opt.option_id === sizeOption.id) ||
                (opt.id && opt.id === sizeOption.id);

              if (matchesSizeOption && opt.value && typeof opt.value === 'string') {
                const value = opt.value.trim();
                if (value && value.toLowerCase() !== 'default option value') {
                  sizesSet.add(value);
                }
              }
            });
          }
        });
      }

      // Extract colors
      const colorOption = product.options?.find(
        (opt: ProductOption) => opt.title && opt.title.toLowerCase().trim() === 'color'
      );

      if (colorOption && colorOption.id && product.variants) {
        product.variants.forEach((variant: ProductVariant) => {
          if (variant.options && Array.isArray(variant.options)) {
            variant.options.forEach((opt) => {
              const matchesColorOption =
                (opt.option_id && opt.option_id === colorOption.id) ||
                (opt.id && opt.id === colorOption.id);

              if (matchesColorOption && opt.value && typeof opt.value === 'string') {
                const value = opt.value.trim();
                if (value && value.toLowerCase() !== 'default option value') {
                  // Normalize color to title case (first letter uppercase, rest lowercase)
                  // This prevents duplicates like "Black" and "black"
                  const normalizedColor = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
                  colorsSet.add(normalizedColor);
                }
              }
            });
          }
        });
      }

      // Extract sub-categories (from tags - tags are the actual sub-categories in backend)
      // Tags are the primary source for sub-categories/brands
      if (product.tags && Array.isArray(product.tags)) {
        product.tags.forEach((tag: any) => {
          let tagValue = '';
          if (typeof tag === 'string') {
            tagValue = tag;
          } else if (tag && typeof tag === 'object') {
            // Handle tag objects - check for value property first
            if ('value' in tag && typeof tag.value === 'string') {
              tagValue = tag.value;
            } else if ('label' in tag && typeof tag.label === 'string') {
              tagValue = tag.label;
            } else {
              tagValue = String(tag || '');
            }
          } else {
            tagValue = String(tag || '');
          }
          if (tagValue && tagValue.trim() && tagValue.toLowerCase() !== 'default option value') {
            subCategoriesSet.add(tagValue.trim());
          }
        });
      }

      // Also extract from type.label as fallback (but tags are primary)
      const productType = product.type;
      if (productType) {
        if (typeof productType === 'object' && productType !== null) {
          // If type is an object with label property
          const typeLabel = typeof productType.label === 'string' 
            ? productType.label 
            : (typeof productType.value === 'string' ? productType.value : String(productType.value || productType.label || ''));
          if (typeLabel && typeLabel.trim()) {
            subCategoriesSet.add(typeLabel.trim());
          }
        } else if (typeof productType === 'string' && productType.trim()) {
          // If type is a string directly
          subCategoriesSet.add(productType.trim());
        }
      }
    });

    return {
      sizes: Array.from(sizesSet).sort(),
      colors: Array.from(colorsSet).sort(),
      subCategories: Array.from(subCategoriesSet).sort(),
    };
  }, [productsData]);

  return {
    sizes: filterOptions.sizes,
    colors: filterOptions.colors,
    subCategories: filterOptions.subCategories,
    isLoading,
    error: error as Error | null,
  };
}

