"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCartWithSync } from "@/hooks/cart";
import { getCheckoutStep } from "@/lib/checkout/getCheckoutStep";
import PaymentWrapper from "./PaymentWrapper";
import CheckoutOrderSummary from "./CheckoutOrderSummary";
import CheckoutDiscountCode from "./CheckoutDiscountCode";
import CheckoutProgress from "./CheckoutProgress";
import EmailStep from "./steps/EmailStep";
import AddressStep from "./steps/AddressStep";
import ShippingStep from "./steps/ShippingStep";
import PaymentStep from "./steps/PaymentStep";
import ReviewStep from "./steps/ReviewStep";

export default function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: cart, isLoading, error } = useCartWithSync({ enabled: true });

  const step = searchParams.get("step") || undefined;
  const currentStep = step || (cart ? getCheckoutStep(cart) : "email");

  useEffect(() => {
    if (!cart || step) {
      return;
    }

    router.replace(`/product-checkout?step=${getCheckoutStep(cart)}`, {
      scroll: false,
    });
  }, [cart, step, router]);

  if (isLoading) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p>Loading checkout...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p className="text-danger">Failed to load checkout.</p>
          <Link href="/product-cart" className="btn mt-3">
            Back to cart
          </Link>
        </div>
      </section>
    );
  }

  if (!cart?.items?.length) {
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
    <section className="shopping-checkout-wrap section-space">
      <div className="container">
        <CheckoutProgress currentStep={currentStep} />

        <div className="row">
          <div className="col-lg-7">
            <div className="checkout-page-coupon-wrap">
              <CheckoutDiscountCode cart={cart} />
            </div>

            <div className="checkout-billing-details-wrap billing-form-wrap">
              <h2 className="title">Billing details</h2>
              <PaymentWrapper cart={cart}>
                <EmailStep cart={cart} currentStep={currentStep} />
                {cart.email ? (
                  <AddressStep cart={cart} currentStep={currentStep} />
                ) : null}
                {cart.shipping_address?.address_1 ? (
                  <ShippingStep cart={cart} currentStep={currentStep} />
                ) : null}
                {cart.shipping_methods?.length ? (
                  <PaymentStep cart={cart} currentStep={currentStep} />
                ) : null}
                {cart.payment_collection ? (
                  <ReviewStep cart={cart} currentStep={currentStep} />
                ) : null}
              </PaymentWrapper>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="checkout-summary-sticky">
              <CheckoutOrderSummary cart={cart} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
