"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useProduct } from "@/hooks/useShopenupProducts";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useAppContext } from "@/context/AppContext";
import WishlistButton from "@/components/wishlist/WishlistButton";
import RelatedProductsSection from "@/components/products/RelatedProductsSection";
import ProductAvailabilityCheck from "@/components/products/ProductAvailabilityCheck";
import {
  formatProductPrice,
  getProductImageUrl,
  getProductVariantId,
} from "@/lib/util/product-helpers";

type ProductDetailViewProps = {
  productId: string;
};

export default function ProductDetailView({ productId }: ProductDetailViewProps) {
  const { product, loading, error } = useProduct(productId);
  const { addToCart, isAdding } = useAddToCart();
  const { pincode } = useAppContext();
  const [quantity, setQuantity] = useState(1);
  const [isAvailableForPincode, setIsAvailableForPincode] = useState(true);
  const [availableQuantity, setAvailableQuantity] = useState(9999);

  if (loading) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p>Loading product...</p>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p className="text-danger">{error || "Product not found."}</p>
          <Link href="/product" className="btn mt-4">
            Back to products
          </Link>
        </div>
      </section>
    );
  }

  const imageUrl = getProductImageUrl(product);
  const variantId = getProductVariantId(product);
  const hasDiscount =
    product.originalPrice != null &&
    product.originalPrice > product.price;

  const canAddToCart =
    !!variantId &&
    product.inStock &&
    !!pincode &&
    pincode.length === 6 &&
    isAvailableForPincode &&
    !isAdding(product.id);

  const handleAddToCart = async () => {
    if (!variantId || !canAddToCart) {
      return;
    }

    await addToCart({
      variantId,
      quantity: Math.min(quantity, availableQuantity),
      productId: product.id,
    });
  };

  return (
    <>
      <section
        className="page-header-area pt-10 pb-9"
        data-bg-color="#FFF3DA"
      >
        <div className="container">
          <div className="row">
            <div className="col-md-8">
              <div className="page-header-st3-content text-center text-md-start">
                <ol className="breadcrumb justify-content-center justify-content-md-start">
                  <li className="breadcrumb-item">
                    <Link href="/" className="text-dark">
                      Home
                    </Link>
                  </li>
                  <li className="breadcrumb-item">
                    <Link href="/product" className="text-dark">
                      Products
                    </Link>
                  </li>
                  <li
                    className="breadcrumb-item active text-dark"
                    aria-current="page"
                  >
                    {product.title}
                  </li>
                </ol>
                <h2 className="page-header-title">{product.title}</h2>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container">
          <div className="row product-details">
            <div className="col-lg-5">
              <div className="product-details-thumb">
                <Image
                  src={imageUrl}
                  alt={product.title}
                  width={420}
                  height={420}
                  className="product-detail-image"
                  unoptimized
                />
              </div>
            </div>

            <div className="col-lg-7">
              <div className="product-details-content">
                <h3 className="product-details-title">{product.title}</h3>

                {product.description ? (
                  <div
                    className="product-description mb-7"
                    dangerouslySetInnerHTML={{ __html: product.description }}
                  />
                ) : null}

                <div className="product-details-pro-qty">
                  <div className="pro-qty">
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      min={1}
                      value={quantity}
                      onChange={(event) =>
                        setQuantity(
                          Math.max(
                            1,
                            Number(event.target.value.replace(/\D/g, "")) || 1
                          )
                        )
                      }
                      className="quantity"
                      aria-label="Quantity"
                    />
                    <button
                      type="button"
                      className="qty-btn dec"
                      onClick={() =>
                        setQuantity((current) => Math.max(1, current - 1))
                      }
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <button
                      type="button"
                      className="qty-btn inc"
                      onClick={() => setQuantity((current) => current + 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="product-details-action">
                  <div className="product-details-price-wrap">
                    <h4 className="price">{formatProductPrice(product.price)}</h4>
                    {hasDiscount ? (
                      <span className="price-old">
                        {formatProductPrice(product.originalPrice!)}
                      </span>
                    ) : null}
                  </div>

                  <div className="product-details-cart-wishlist">
                    <WishlistButton
                      productId={product.id}
                      variantId={variantId}
                      className="btn-wishlist"
                      activeClassName="is-active"
                    />
                    <button
                      type="button"
                      className="btn product-details-add-btn"
                      disabled={!canAddToCart}
                      onClick={handleAddToCart}
                    >
                      {isAdding(product.id) ? "Adding..." : "Add to cart"}
                    </button>
                  </div>
                </div>

                {variantId ? (
                  <ProductAvailabilityCheck
                    variantIds={[variantId]}
                    cartQuantity={0}
                    layout="detail"
                    onAvailabilityChange={setIsAvailableForPincode}
                    onQuantityChange={setAvailableQuantity}
                  />
                ) : null}

                {!pincode || pincode.length !== 6 ? (
                  <p className="product-pincode-note">
                    Set your delivery pincode from the menu to check availability.
                  </p>
                ) : null}

                {!product.inStock ? (
                  <p className="product-stock-note text-danger">
                    This product is out of stock.
                  </p>
                ) : null}

                <Link href="/product-cart" className="product-view-cart-link">
                  View cart
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <RelatedProductsSection
        productId={product.id}
        categoryId={product.categoryId}
        categoryName={product.categoryName}
      />
    </>
  );
}
