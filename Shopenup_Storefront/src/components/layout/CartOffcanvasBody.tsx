"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { useCartWithSync } from "@/hooks/cart";
import { formatProductPrice } from "@/lib/util/product-helpers";
import PromoCodeForm from "@/components/cart/PromoCodeForm";

export default function CartOffcanvasBody() {
  const { data: cart, isLoading } = useCartWithSync({ enabled: true });
  const items = cart?.items ?? [];

  const cartItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return dateA - dateB;
    });
  }, [items]);

  const subtotal =
    cart?.subtotal ??
    cartItems.reduce((sum, item) => {
      const unitPrice =
        item.unit_price ??
        item.variant?.calculated_price?.calculated_amount ??
        0;
      return sum + unitPrice * item.quantity;
    }, 0);

  if (isLoading) {
    return <p className="text-center">Loading cart...</p>;
  }

  if (!cartItems.length) {
    return (
      <>
        <p className="text-center">Your cart is empty.</p>
        <Link href="/product" className="btn btn-primary w-100">
          Continue shopping
        </Link>
      </>
    );
  }

  return (
    <>
      <ul className="list-unstyled mb-4">
        {cartItems.map((item) => {
          const title =
            item.product_title ||
            item.title ||
            item.variant?.product?.title ||
            "Product";
          const thumbnail =
            item.thumbnail ||
            item.variant?.product?.thumbnail ||
            "/images/modal-product.webp";
          const unitPrice =
            item.unit_price ??
            item.variant?.calculated_price?.calculated_amount ??
            0;

          return (
            <li key={item.id} className="d-flex gap-3 mb-3 align-items-center">
              <Image
                src={thumbnail}
                alt={title}
                width={60}
                height={60}
                unoptimized
              />
              <div className="flex-grow-1">
                <Link href={`/products/${item.product_id}`}>{title}</Link>
                <div>
                  {item.quantity} x {formatProductPrice(unitPrice)}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      {cart ? <PromoCodeForm cart={cart} layout="offcanvas" /> : null}
      <div className="d-flex justify-content-between mb-1">
        <span>Subtotal</span>
        <span>{formatProductPrice(subtotal)}</span>
      </div>
      {cart?.discount_total != null && cart.discount_total > 0 ? (
        <div className="d-flex justify-content-between mb-1 text-success">
          <span>Discount</span>
          <span>-{formatProductPrice(cart.discount_total)}</span>
        </div>
      ) : null}
      <div className="d-flex justify-content-between mb-3">
        <strong>Total</strong>
        <strong>{formatProductPrice(cart?.total ?? subtotal)}</strong>
      </div>
      <Link href="/product-cart" className="btn btn-primary w-100">
        View cart
      </Link>
    </>
  );
}
