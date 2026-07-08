import React from 'react';
import CompressedImage from '@/components/CompressedImage';
import { Button, Badge, useToast } from './index';
import { sdk } from '@lib/config';
import { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import { useProductRating } from '../../hooks/useProductRating';
import { useRouter } from 'next/router';

interface ProductImage {
  id: string;
  url: string;
  alt_text?: string;
  review_count?: number;
}

interface ProductVariant {
  id: string;
  title: string;
  prices?: Array<{
    amount: number;
    currency_code: string;
  }>;
}

interface Product {
  id: string;
  title: string;
  description?: string;
  price: number;
  original_price?: number;
  images: ProductImage[] | null;
  thumbnail?: string | null;
  status: string;
  created_at: string | null;
  updated_at: string | null;
  variants?: ProductVariant[];
  tags?: string[];
  type?: {
    value: string;
    label: string;
  };
  categories?: {
    id: string;
    name: string;
  }[];
}


// interface ProductCardProps {
//   product: Product;
//   onProductClick?: (productId: string) => void;
//   onAddToCart?: (productId: string) => void;
//   showAddToCart?: boolean;
//   className?: string;
//   wishlist?: any;
// }


interface ProductCardProps {
  product: Product;
  onProductClick?: (productId: string) => void;
  onAddToCart?: (productId: string) => void;
  showAddToCart?: boolean;
  className?: string;
  wishlist?: any;

  // ✅ ADD THESE
  rating?: number;
  reviewCount?: number;
  ratingLoading?: boolean;
  availableQuantity?: number | null;
  availabilityLoading?: boolean;
  isAddingToCart?: boolean;
  
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onProductClick,
  onAddToCart,
  showAddToCart = true,
  className = '',
  wishlist,

  rating = 0,
  reviewCount = 0,
  ratingLoading = false,
  availableQuantity = null,
  availabilityLoading = false,
  isAddingToCart = false,
}) => {

  const { showToast } = useToast();
  const router = useRouter();
  const handleProductClick = () => {
    if (onProductClick) {
      onProductClick(product.id);
    }
  };

  const { updateFavouriteCount, triggerWishlistRefetch } = useAppContext();
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  
  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Add click effect
    setIsClicked(true);
    setTimeout(() => {
      setIsClicked(false);
    }, 200);
    
    if (onAddToCart) {
      onAddToCart(product.id);
    }
  };

  // Check stock status based on availability
  const isInStock = availableQuantity === null ? true : availableQuantity > 0;
  const hasDiscount = product.original_price && product.price && product.original_price > product.price;
  const discountPercentage = hasDiscount
    ? Math.round(((product.original_price! - product.price) / product.original_price!) * 100)
    : 0;

  const getCookie = (name: string) => {
    if (typeof document === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop()?.split(';').shift() || null;
    return null;
  };

 useEffect(() => {
    if (!wishlist || !product?.variants) return;

    const wishlistItems = wishlist.items || [];
    const productVariantIds = product.variants.map((v: any) => v.id);

    const exists = wishlistItems.some((item: any) =>
      productVariantIds.includes(item.product_variant?.id)
    );

    setIsInWishlist(exists);
  }, [wishlist, product]);

  const addToFavourites = async (product: Product) => {
    try {
      // Get fresh token on each call
      const customerToken = getCookie('_shopenup_jwt');
      
      const variantId = product.variants?.[0]?.id;
      if (!variantId) { 
        showToast('Product variant not found', 'error');
        return; 
      }

      if (!customerToken) {
        const guestWishlist = JSON.parse(localStorage.getItem("guest_wishlist") || "[]");
        if (!guestWishlist.includes(variantId)) {
          guestWishlist.push(variantId);
          localStorage.setItem("guest_wishlist", JSON.stringify(guestWishlist));
        }
        setIsInWishlist(true);
        showToast('Item added! Login to keep it in your wishlist.', 'info');
        router.push('/login');
        // unknown guest count; skip increment
        return;
      }

      // 1. Check for existing wishlist
      let wishlist;
      try {
        const wishlistRes: { wishlist?: any } = await sdk.client.fetch(
          "/store/customers/me/wishlists",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              "x-publishable-api-key": process.env.NEXT_PUBLIC_SHOPENUP_PUBLISHABLE_KEY || "",
              "Authorization": `Bearer ${customerToken}`,
            },
          }
        );
        wishlist = wishlistRes?.wishlist;
      } catch (err: any) {
        // If 401, token might be invalid - redirect to login
        if (err?.status === 401 || err?.response?.status === 401) {
          showToast("Please login to add items to your wishlist", "info");
          router.push("/login");
          return;
        }
      }

      // 2. Create wishlist if none exists
      if (!wishlist) {
        try {
          const createRes: { wishlist?: any } = await sdk.client.fetch(
            "/store/customers/me/wishlists",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "x-publishable-api-key": process.env.NEXT_PUBLIC_SHOPENUP_PUBLISHABLE_KEY || "",
                "Authorization": `Bearer ${customerToken}`,
              },
            }
          );
          wishlist = createRes?.wishlist;
        } catch (err: any) {
          console.error("Error creating wishlist:", err);
          // If 401, token might be invalid - redirect to login
          if (err?.status === 401 || err?.response?.status === 401) {
            showToast("Please login to add items to your wishlist", "info");
            router.push("/login");
            return;
          }
          showToast("Could not create wishlist", "error");
          return;
        }
      }

      if (!wishlist) { 
        showToast("Could not access wishlist", "error");
        return; 
      }

      // 3. Add item to wishlist
      try {
        await sdk.client.fetch("/store/customers/me/wishlists/items", {
          method: "POST",
          body: { variant_id: variantId },
          headers: {
            "Content-Type": "application/json",
            "x-publishable-api-key": process.env.NEXT_PUBLIC_SHOPENUP_PUBLISHABLE_KEY || "",
            "Authorization": `Bearer ${customerToken}`
          },
        });
        setIsInWishlist(true);
        updateFavouriteCount((wishlist?.items?.length || 0) + 1);
        triggerWishlistRefetch(); // Trigger wishlist refetch in other components
        showToast('Item added to wishlist!', 'success');
      } catch (err: any) {
        console.error("Error adding to wishlist:", err);
        // If 401, token might be invalid - redirect to login
        if (err?.status === 401 || err?.response?.status === 401) {
          showToast("Please login to add items to your wishlist", "info");
          router.push("/login");
          return;
        }
        // If item already in wishlist, remove it instead
        if (
          err?.message?.includes("Variant is already in wishlist") ||
          err?.type === "invalid_data"
        ) {
          await removeFromFavourites(product.id);
        } else {
          showToast("Failed to add to wishlist", "error");
        }
      }
    } catch (error: any) {
      console.error("Error in addToFavourites:", error);
      showToast("Failed to add to wishlist", "error");
    }
  };

  const removeFromFavourites = async (productId: string) => {
    try {
      // Get fresh token on each call
      const customerToken = getCookie('_shopenup_jwt');
      
      if (!customerToken) {
        setIsInWishlist(false);
        return;
      }
      
      const res: { wishlist?: { items?: any[] } } = await sdk.client.fetch('/store/customers/me/wishlists', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-publishable-api-key': process.env.NEXT_PUBLIC_SHOPENUP_PUBLISHABLE_KEY || '',
          'Authorization': `Bearer ${customerToken}`,
        },
      });
      const item = res?.wishlist?.items?.find((it: any) => it?.product_variant?.product?.id === productId);
      const itemId = item?.id;
      if (!itemId) {
        setIsInWishlist(false);
        return;
      }
      await sdk.client.fetch(`/store/customers/me/wishlists/items/${itemId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'x-publishable-api-key': process.env.NEXT_PUBLIC_SHOPENUP_PUBLISHABLE_KEY || '',
          'Authorization': `Bearer ${customerToken}`,
        },
      });
      setIsInWishlist(false);
      const newCount = Math.max(0, (res?.wishlist?.items?.length || 1) - 1);
      updateFavouriteCount(newCount);
      triggerWishlistRefetch(); // Trigger wishlist refetch in other components
    } catch {
      // silent
    }
  };

  const toggleWishlist = async () => {
    if (isInWishlist) {
      await removeFromFavourites(product.id);
    } else {
      await addToFavourites(product);
    }
  };

  // const { rating, reviewCount, loading: ratingLoading } = useProductRating(product.id);




  return (
    <div
      className="group relative overflow-hidden rounded-2xl bg-white shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-2 cursor-pointer flex flex-col h-full"
      onClick={() => onProductClick?.(product.id)}
    >
      {/* Product Image */}
      <div className="relative  h-[160px] lg:h-[300px] overflow-hidden bg-gray-100 flex items-center justify-center p-3">
        <CompressedImage
          src={product.thumbnail
            ? typeof product.thumbnail === 'string'
              ? product.thumbnail
              : (product.thumbnail as ProductImage).url || '/placeholder-product.jpg'
            : product.images && product.images[0]
              ? typeof product.images[0] === 'string'
                ? product.images[0]
                : (product.images[0] as ProductImage).url || '/placeholder-product.jpg'
              : '/placeholder-product.jpg'}
          alt={product.title}
          width={200}
          height={200}
          fill
          className="object-contain overflow-hidden transition-transform duration-500 group-hover:scale-110"
          // onError={() => {
          //   if (!imageError) {
          //     setImageError(true);
          //   }
          // }}
        />

        {/* Hover Effect Overlay */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist();
          }}
          className={`absolute right-2 top-2 w-8 h-8 rounded-full bg-white shadow-lg border flex items-center justify-center hover:bg-gray-50 transition-colors z-10 ${isInWishlist ? 'border-gray-900' : 'border-gray-200'}`}
          aria-label={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          {isInWishlist ? (
            <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          ) : (
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          )}
        </button>

        {/* Discount Badge */}
        {hasDiscount && (
          <div className="absolute top-2 left-2 bg-gray-900 text-white text-xs font-semibold px-2 py-1 rounded-full shadow-lg z-10">
            Sale
          </div>
        )}
        {/* Stock Status */}
        {!isInStock && (
          <div className="absolute top-4 left-4 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded">
            Out of Stock
          </div>
        )}

        {/* New Badge */}
        {isInStock && product.created_at && new Date(product.created_at) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) && (
          <div className="absolute top-4 left-4 bg-green-500 text-white text-xs font-semibold px-2 py-1 rounded">
            New
          </div>
        )}
      </div>

      {/* Product Info - Below Image */}
      <div className="p-4 bg-white flex-1 flex flex-col">
        <h3 className="text-base lg:text-lg font-bold mb-1.5 text-gray-900 group-hover:text-gray-700 transition-colors duration-300 line-clamp-2">
          {product.title}
        </h3>

        {/* Rating */}
        <div className="flex items-center gap-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <svg
              key={i}
              className={`w-3 h-3 ${i < Math.floor(rating || 0) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          ))}
        </div>

        {/* Price */}
        <div className="flex items-center justify-between mb-3">
          <div className="text-base font-bold text-gray-900">
            {product.original_price && product.original_price > product.price ? (
              <>
                <span className="text-gray-400 line-through text-xs font-normal mr-2">₹{product.original_price.toFixed(2)}</span>
                ₹{product.price.toFixed(2)}
              </>
            ) : (
              `₹${product.price.toFixed(2)}`
            )}
          </div>
        </div>

{/* Availability Info - Show quantity if less than 10 */}
        {availableQuantity !== null && availableQuantity < 10 && availableQuantity > 0 && (
          <div className="mt-2 text-xs text-orange-600 font-medium text-center">
            Only {availableQuantity} {availableQuantity === 1 ? 'item' : 'items'} available
          </div>
        )}
        {/* Add to Cart Button */}
        {/* <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToCart?.(product.id);
          }}
          className="add-to-cart-btn w-full bg-purple-600 border border-gray-500 text-white text-sm font-medium py-2.5 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
          </svg>
          Add To Cart
        </button> */}
        {showAddToCart && (
          <button
          // className={`w-full mt-4 inline-flex items-center justify-center gap-1.5 rounded-full border border-gray-300 bg-white text-gray-700 px-3 py-2 text-sm font-medium hover:bg-gray-50 transition-all duration-200 whitespace-nowrap ${
          //   isClicked ? 'opacity-50 scale-95' : ''
          // } ${!isInStock ? 'opacity-50 cursor-not-allowed' : ''}`}
          className={`add-to-cart-btn w-full text-sm font-medium py-2.5 rounded-lg transition-all duration-300 flex items-center justify-center gap-2 mt-auto
            ${isAddingToCart || availabilityLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-gray-600 hover:bg-gray-900 text-white border border-gray-500'}
          ${!isInStock ? 'opacity-50 cursor-not-allowed' : ''}`}
          onClick={handleAddToCart}
          disabled={!isInStock || availabilityLoading || isAddingToCart}
        >
          {isAddingToCart ? (
            <>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Adding...
            </>
          ) : availabilityLoading ? (
            <>
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Checking...
            </>
          ) : (
            <>
              <svg width="16" height="16" viewBox="0 0 20 19" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0.826087 0C0.606995 0 0.396877 0.0870339 0.241955 0.241955C0.0870339 0.396877 0 0.606995 0 0.826087C0 1.04518 0.0870339 1.2553 0.241955 1.41022C0.396877 1.56514 0.606995 1.65217 0.826087 1.65217H2.29652C2.4166 1.65238 2.53358 1.69029 2.63096 1.76054C2.72834 1.8308 2.8012 1.92986 2.83926 2.04374L5.56287 10.2162C5.6843 10.5797 5.69917 10.9696 5.60665 11.3413L5.38278 12.2393C5.05317 13.5561 6.07835 14.8696 7.43478 14.8696H17.3478C17.5669 14.8696 17.777 14.7825 17.932 14.6276C18.0869 14.4727 18.1739 14.2626 18.1739 14.0435C18.1739 13.8244 18.0869 13.6143 17.932 13.4593C17.777 13.3044 17.5669 13.2174 17.3478 13.2174H7.43478C7.11261 13.2174 6.90609 12.953 6.98457 12.6416L7.15391 11.9659C7.18244 11.8516 7.24833 11.7501 7.34112 11.6775C7.43391 11.6049 7.54828 11.5654 7.66609 11.5652H16.5217C16.6953 11.5654 16.8646 11.511 17.0055 11.4095C17.1463 11.3081 17.2517 11.1649 17.3065 11.0002L19.508 4.39148C19.5494 4.26729 19.5607 4.13505 19.5409 4.00566C19.5211 3.87626 19.4709 3.75342 19.3943 3.64725C19.3178 3.54108 19.2171 3.45463 19.1005 3.39501C18.984 3.33539 18.855 3.30432 18.7241 3.30435H5.415C5.29478 3.30431 5.17762 3.26649 5.08007 3.19622C4.98253 3.12595 4.90954 3.0268 4.87143 2.91278L4.0883 0.565043C4.03349 0.400482 3.92828 0.257348 3.78757 0.15593C3.64686 0.0545128 3.4778 0 3.30435 0H0.826087Z" fill="#6b7280" />
              </svg>
              Add To Cart
            </>
          )}
        </button>
        )}

      </div>
    </div>
  );
};

export default ProductCard;