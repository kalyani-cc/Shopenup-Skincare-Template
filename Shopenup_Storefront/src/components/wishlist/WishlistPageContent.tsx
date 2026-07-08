"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useAppContext } from "@/context/AppContext";
import { useWishlist } from "@/hooks/useWishlist";
import { useAddToCart } from "@/hooks/useAddToCart";
import { formatProductPrice } from "@/lib/util/product-helpers";

export default function WishlistPageContent() {
  const { isLoggedIn } = useAppContext();
  const { items, isLoading, removeFromWishlist, isUpdating } = useWishlist();
  const { addToCart, isAdding } = useAddToCart();
  const [removingId, setRemovingId] = useState<string | null>(null);

  if (!isLoggedIn) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <h2 className="title mb-3">Your wishlist</h2>
          <p className="mb-4">
            Please login to view and manage your saved products.
          </p>
          <Link href="/account-login" className="btn">
            Login
          </Link>
        </div>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p>Loading wishlist...</p>
        </div>
      </section>
    );
  }

  if (!items.length) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <h2 className="title mb-3">Your wishlist is empty</h2>
          <p className="mb-4">
            Save products you love and come back to them anytime.
          </p>
          <Link href="/product" className="btn">
            Continue shopping
          </Link>
        </div>
      </section>
    );
  }

  const handleRemove = async (wishlistItemId: string) => {
    setRemovingId(wishlistItemId);
    await removeFromWishlist(wishlistItemId);
    setRemovingId(null);
  };

  const handleAddToCart = async (item: (typeof items)[number]) => {
    if (!item.inStock) {
      return;
    }

    await addToCart({
      variantId: item.variantId,
      quantity: 1,
      productId: item.productId,
    });
  };

  return (
    <section className="section-space">
      <div className="container">
        <div className="shopping-wishlist-form table-responsive">
          <table className="table text-center">
            <thead>
              <tr>
                <th className="product-remove" />
                <th className="product-thumbnail" />
                <th className="product-name">Product name</th>
                <th className="product-price">Unit price</th>
                <th className="product-stock-status">Stock status</th>
                <th className="product-add-to-cart" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.wishlistItemId} className="tbody-item">
                  <td className="product-remove">
                    <button
                      type="button"
                      className="remove"
                      aria-label={`Remove ${item.title} from wishlist`}
                      disabled={isUpdating || removingId === item.wishlistItemId}
                      onClick={() => handleRemove(item.wishlistItemId)}
                    >
                      ×
                    </button>
                  </td>
                  <td className="product-thumbnail">
                    <div className="thumb">
                      <Link href={`/products/${item.productId}`}>
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          width={90}
                          height={90}
                          unoptimized
                        />
                      </Link>
                    </div>
                  </td>
                  <td className="product-name">
                    <Link
                      href={`/products/${item.productId}`}
                      className="title"
                    >
                      {item.title}
                    </Link>
                  </td>
                  <td className="product-price">
                    <span className="price">
                      {formatProductPrice(item.price)}
                    </span>
                  </td>
                  <td className="product-stock-status">
                    <span
                      className={
                        item.inStock ? "wishlist-in-stock" : "text-danger"
                      }
                    >
                      {item.inStock ? "In stock" : "Out of stock"}
                    </span>
                  </td>
                  <td className="product-add-to-cart">
                    <button
                      type="button"
                      className="btn-shop-cart"
                      disabled={!item.inStock || isAdding(item.productId)}
                      onClick={() => handleAddToCart(item)}
                    >
                      {isAdding(item.productId) ? "Adding..." : "Add to cart"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
