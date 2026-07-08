"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  useCartWithSync,
  useDeleteLineItem,
  useUpdateLineItem,
} from "@/hooks/cart";
import { useAppContext } from "@/context/AppContext";
import { formatProductPrice } from "@/lib/util/product-helpers";
import PromoCodeForm from "@/components/cart/PromoCodeForm";
import CartAvailabilityCheck from "@/components/cart/CartAvailabilityCheck";

export default function CartPageContent() {
  const { pincode } = useAppContext();
  const { data: cart, isLoading } = useCartWithSync({ enabled: true });
  const { mutateAsync: updateLineItem, isPending: isUpdating } =
    useUpdateLineItem();
  const { mutateAsync: deleteLineItem, isPending: isDeleting } =
    useDeleteLineItem();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [availabilityMap, setAvailabilityMap] = useState<
    Record<string, { available: number; isAvailable: boolean }>
  >({});

  const items = cart?.items ?? [];

  const cartItems = useMemo(() => {
    return [...items].sort((a, b) => {
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return dateA - dateB;
    });
  }, [items]);

  const resolvedQuantities = useMemo(() => {
    const next: Record<string, number> = { ...quantities };
    cartItems.forEach((item) => {
      if (next[item.id] === undefined) {
        next[item.id] = item.quantity;
      }
    });
    return next;
  }, [cartItems, quantities]);

  const subtotal =
    cart?.subtotal ??
    cartItems.reduce((sum, item) => {
      const unitPrice =
        item.unit_price ??
        item.variant?.calculated_price?.calculated_amount ??
        0;
      return sum + unitPrice * item.quantity;
    }, 0);

  const unavailableItems = useMemo(() => {
    if (!pincode || pincode.length !== 6) return [];

    return cartItems.filter((item) => {
      if (!item.variant_id) return false;
      const availability = availabilityMap[item.variant_id];
      return availability && !availability.isAvailable;
    });
  }, [availabilityMap, cartItems, pincode]);

  const canCheckout = unavailableItems.length === 0;

  const handleRemove = async (lineId: string) => {
    await deleteLineItem({
      lineId,
      itemsCount: cartItems.length,
    });
  };

  const handleUpdateItem = async (lineId: string) => {
    const quantity = Math.max(1, resolvedQuantities[lineId] || 1);
    await updateLineItem({ lineId, quantity });
  };

  if (isLoading) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p>Loading cart...</p>
        </div>
      </section>
    );
  }

  if (!cartItems.length) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <h2 className="title mb-3">Your cart is empty</h2>
          <Link href="/product" className="btn">
            Continue shopping
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="section-space">
      <CartAvailabilityCheck
        cartItems={cartItems}
        onAvailabilityData={setAvailabilityMap}
      />
      <div className="container">
        <div className="shopping-cart-form table-responsive">
          <table className="table text-center">
            <thead>
              <tr>
                <th className="product-remove"></th>
                <th className="product-thumbnail"></th>
                <th className="product-name">Product</th>
                <th className="product-price">Price</th>
                <th className="product-quantity">Quantity</th>
                <th className="product-subtotal">Total</th>
              </tr>
            </thead>
            <tbody>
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
                const lineTotal = unitPrice * item.quantity;

                return (
                  <tr key={item.id} className="tbody-item">
                    <td className="product-remove">
                      <button
                        type="button"
                        className="remove border-0 bg-transparent"
                        disabled={isDeleting}
                        onClick={() => handleRemove(item.id)}
                        aria-label={`Remove ${title}`}
                      >
                        ×
                      </button>
                    </td>
                    <td className="product-thumbnail">
                      <div className="thumb">
                        <Link href={`/products/${item.product_id}`}>
                          <Image
                            src={thumbnail}
                            alt={title}
                            width={80}
                            height={80}
                            unoptimized
                          />
                        </Link>
                      </div>
                    </td>
                    <td className="product-name">
                      <Link
                        href={`/products/${item.product_id}`}
                        className="title"
                      >
                        {title}
                      </Link>
                    </td>
                    <td className="product-price">
                      <span className="price">
                        {formatProductPrice(unitPrice)}
                      </span>
                    </td>
                    <td className="product-quantity">
  <div className="d-flex justify-content-center">
    <input
      type="number"
      min={1}
      className="form-control text-black"
      style={{ width: 70, color: "#000" }}
      value={resolvedQuantities[item.id] ?? item.quantity}
      onChange={async (event) => {
        const quantity = Math.max(
          1,
          Number(event.target.value) || 1
        );

        setQuantities((current) => ({
          ...current,
          [item.id]: quantity,
        }));

        await updateLineItem({
          lineId: item.id,
          quantity,
        });
      }}
    />
  </div>
</td>
                    <td className="product-subtotal">
                      <span className="price">
                        {formatProductPrice(lineTotal)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="row justify-content-end">
          {cart ? (
            <div className="col-12 col-lg-7">
              <PromoCodeForm cart={cart} layout="cart" />
            </div>
          ) : null}
          <div className="col-12 col-lg-5">
            <div className="cart-totals-wrap">
              <h2 className="title">Cart totals</h2>
              <table>
                <tbody>
                  <tr className="cart-subtotal">
                    <th>Subtotal</th>
                    <td>
                      <span className="amount">
                        {formatProductPrice(subtotal)}
                      </span>
                    </td>
                  </tr>
                  {cart?.discount_total != null && cart.discount_total > 0 ? (
                    <tr className="cart-discount">
                      <th>Discount</th>
                      <td>
                        <span className="amount">
                          -{formatProductPrice(cart.discount_total)}
                        </span>
                      </td>
                    </tr>
                  ) : null}
                  <tr className="order-total">
                    <th>Total</th>
                    <td>
                      <span className="amount">
                        {formatProductPrice(cart?.total ?? subtotal)}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
              {!pincode || pincode.length !== 6 ? (
                <p className="cart-availability-note">
                  Set your delivery pincode from the menu to verify availability before checkout.
                </p>
              ) : null}
              {unavailableItems.length > 0 ? (
                <div className="checkout-alert checkout-alert-danger">
                  <p className="mb-2">
                    Some items are not available for delivery to pincode {pincode}.
                  </p>
                  <ul className="mb-0">
                    {unavailableItems.map((item) => (
                      <li key={item.id}>
                        {item.product_title || item.title || "Product"}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="text-end">
                {canCheckout ? (
                  <Link href="/product-checkout" className="checkout-button">
                    Proceed to checkout
                  </Link>
                ) : (
                  <span className="checkout-button checkout-button-disabled">
                    Proceed to checkout
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
