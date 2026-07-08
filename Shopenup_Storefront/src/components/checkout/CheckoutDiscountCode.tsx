"use client";

import type { HttpTypes } from "@shopenup/types";
import PromoCodeForm from "@/components/cart/PromoCodeForm";

type CheckoutDiscountCodeProps = {
  cart: HttpTypes.StoreCart;
};

export default function CheckoutDiscountCode({ cart }: CheckoutDiscountCodeProps) {
  return <PromoCodeForm cart={cart} layout="checkout" />;
}
