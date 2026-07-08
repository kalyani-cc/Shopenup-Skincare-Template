import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button, Card } from '@components/ui';
import { useAppContext } from '@context/AppContext';
import { sdk } from '@lib/config';
import { useAddLineItem } from '@hooks/cart';
import { useToast } from '@components/ui';
import { useRouter } from 'next/router';
import { useCountryCode } from '@hooks/country-code';
import { useCustomer } from '@hooks/customer';
import FavouritesMobileItem from '@components/favourites/FavouritesMobileItem';

interface FavouriteProduct {
  id: string;
  title: string;
  price: number;
  original_price?: number;
  image?: string;
  category?: string;
  rating?: number;
  inStock?: boolean;
  productId: string;
  description?: string;
  variantId: string;
}

interface WishlistProduct {
  id: string;
  title: string;
  description?: string;
  status: string;
  thumbnail?: string;
  images?: { url: string }[];
}

interface WishlistVariant {
  id: string;
  title?: string;
  prices?: { amount: number }[];
  product: WishlistProduct;
}

interface WishlistItem {
  id: string;
  product_variant: WishlistVariant;
}

interface Wishlist {
  id: string;
  items: WishlistItem[];
}

interface WishlistResponse {
  wishlist: Wishlist;
}

export default function ProfileWishlist() {
  const [favourites, setFavourites] = useState<FavouriteProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const { updateFavouriteCount, isLoggedIn } = useAppContext();
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const countryCode = useCountryCode() || 'in';
  const { data: customer } = useCustomer();
  const { mutateAsync: addLineItem, isPending: isAddingToCart } = useAddLineItem();
  const { showToast } = useToast();
  const router = useRouter();

  const handleProductClick = (productId: string) => {
    router.push(`/products/${productId}`);
  };

  const handleAddToCart = async (product: FavouriteProduct) => {
    try {
      setAddingToCart(product.id);

      if (!product.inStock) {
        showToast("Product is out of stock", "error");
        return;
      }

      if (!product.variantId) {
        console.error("No variant found for wishlist item:", product);
        showToast("Product variant not found", "error");
        return;
      }

      await addLineItem({
        variantId: product.variantId,
        quantity: 1,
        countryCode,
      });

      showToast(`${product.title} added to cart`, "success");
      await removeFromFavourites(product.id);
    } catch (error) {
      console.error("Error adding to cart:", error);
      showToast("Failed to add product to cart", "error");
    } finally {
      setAddingToCart(null);
    }
  };

  useEffect(() => {
    const fetchFavourites = async () => {
      if (!isLoggedIn) {
        setFavourites([]);
        setLoading(false);
        return;
      }
      try {
        const response = await sdk.client.fetch<WishlistResponse>(
          '/store/customers/me/wishlists',
          {}
        );

        const items: FavouriteProduct[] = response.wishlist.items.map((item) => {
          const variant = item.product_variant;
          const product = variant.product;

          return {
            id: item.id,
            productId: product.id,
            title: product.title || variant.title || "",
            price: variant.prices?.[0]?.amount || 0,
            image: product.thumbnail || product.images?.[0]?.url,
            description: product.description,
            inStock: product.status === "published",
            rating: 4.5,
            variantId: variant.id,
          };
        });

        setFavourites(items);
        updateFavouriteCount(items.length);
      } catch (error) {
        console.error("Error fetching favourites:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFavourites();
  }, [updateFavouriteCount, isLoggedIn]);

  const removeFromFavourites = async (wishlistItemId: string) => {
    try {
      await sdk.client.fetch(`/store/customers/me/wishlists/items/${wishlistItemId}`, {
        method: "DELETE",
        headers: {
          "x-publishable-api-key": process.env.NEXT_PUBLIC_SHOPENUP_PUBLISHABLE_KEY as string,
        },
      });

      setFavourites((prev) => {
        const newFavs = prev.filter((item) => item.id !== wishlistItemId);
        updateFavouriteCount(newFavs.length);
        return newFavs;
      });
    } catch (error) {
      console.error("Error removing from wishlist:", error);
    } finally {
      setConfirmId(null);
    }
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your wishlist...</p>
        </div>
      </Card>
    );
  }

  if (favourites.length === 0) {
    return (
      <Card className="p-6">
        <div className="text-center py-12">
          <div className="mb-2">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 rounded-full mb-6">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/>
              </svg>
            </div>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-2">
            Your Wishlist is Empty
          </h1>
          <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto">
            Discover amazing products and start building your collection. Save your favorites here for easy access later!
          </p>
          <Link href="/products">
            <Button variant="primary" size="lg">
              Start Shopping Now
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">Your Wishlist</h2>
      
      {/* Desktop Table View */}
      <div className="hidden lg:block">
        <div className="overflow-hidden">
          <div className="w-full">
            <table className="w-full border-collapse table-fixed">
              <thead>
                <tr>
                  <th className="bg-gray-900 text-white text-center py-3 px-2 rounded-tl-lg w-[8%]">S.No.</th>
                  <th className="bg-gray-900 text-white text-center py-3 px-2 w-[15%]">Image</th>
                  <th className="bg-gray-900 text-white text-center py-3 px-2 w-[35%]">Product</th>
                  <th className="bg-gray-900 text-white text-center py-3 px-2 w-[15%]">Price</th>
                  <th className="bg-gray-900 text-white text-center py-3 px-2 w-[17%]">Option</th>
                  <th className="bg-gray-900 text-white text-center py-3 px-2 rounded-tr-lg w-[10%]">Remove</th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {favourites.map((product, index) => (
                  <tr key={product.id} className="border-b border-gray-200">
                    <td className="text-center border border-gray-200 py-3 px-2 text-sm font-medium text-gray-600">{index + 1}</td>
                    <td className="text-center border border-gray-200 py-3 px-2">
                      <div className="w-[60px] h-[60px] mx-auto relative">
                        {product.image ? (
                          <Image
                            src={product.image}
                            alt={product.title}
                            fill
                            className="object-cover cursor-pointer rounded"
                            sizes="60px"
                            onClick={() => handleProductClick(product.productId)}
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center rounded">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="text-center border border-gray-200 py-3 px-2">
                      <h2 className="text-sm font-medium text-gray-900 break-words">{product.title}</h2>
                    </td>
                    <td className="text-center border border-gray-200 py-3 px-2 text-sm font-medium text-gray-700">₹{product.price}</td>
                    <td className="text-center border border-gray-200 py-3 px-2">
                      <Button
                        variant="primary"
                        size="sm"
                        className="bg-gray-900 hover:bg-gray-800 text-white"
                        onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                          e?.preventDefault();
                          e?.stopPropagation();
                          handleAddToCart(product);
                        }}
                        disabled={addingToCart === product.id}
                      >
                        {addingToCart === product.id ? 'Adding...' : 'Add To Cart'}
                      </Button>
                    </td>
                    <td className="text-center border border-gray-200 py-3 px-2">
                      <button
                        onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                          e?.preventDefault();
                          e?.stopPropagation();
                          setConfirmId(product.id);
                        }}
                        className="hover:opacity-70"
                      >
                        <Image
                          src="/assets/images/delete.png"
                          alt="delete"
                          width={20}
                          height={20}
                          className="object-cover"
                        />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Card View */}
      <div className="lg:hidden">
        <div className="bg-gray-900 text-white text-center py-3 px-2 rounded-t-lg mb-4">
          <h2 className="text-base font-medium">Your Wishlist Items</h2>
        </div>
        
        <div className="space-y-4">
          {favourites.map((product, index) => (
            <FavouritesMobileItem
              key={product.id}
              product={product}
              index={index}
              onAddToCart={handleAddToCart}
              onRemove={setConfirmId}
              onProductClick={handleProductClick}
              isAddingToCart={addingToCart === product.id}
            />
          ))}
        </div>
      </div>

      {/* Confirmation Dialog */}
      {confirmId && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full text-center">
            <p className="text-gray-800 mb-4">Are you sure you want to remove this item from your wishlist?</p>
            <div className="flex justify-around">
              <Button variant="secondary" onClick={() => setConfirmId(null)}>Cancel</Button>
              <Button
                variant="primary"
                className="bg-red-600 text-white hover:bg-red-700"
                onClick={(e) => {
                  e?.stopPropagation();
                  removeFromFavourites(confirmId);
                }}
              >
                Remove
              </Button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

