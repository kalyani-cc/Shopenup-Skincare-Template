"use client";

import Link from "next/link";
import type { HttpTypes } from "@shopenup/types";
import CheckoutStepShell from "../CheckoutStepShell";
import PaymentButton from "../PaymentButton";

type ReviewStepProps = {
  cart: HttpTypes.StoreCart;
  currentStep: string;
};

export default function ReviewStep({ cart, currentStep }: ReviewStepProps) {
  const previousStepsCompleted =
    cart.shipping_address &&
    cart.shipping_methods?.length &&
    cart.payment_collection &&
    cart.email;

  return (
    <CheckoutStepShell
      step="review"
      currentStep={currentStep}
      title="Review & place order"
      number={5}
      completed={false}
    >
      {currentStep === "review" && previousStepsCompleted ? (
        <div className="checkout-review-wrap">
          <p className="checkout-review-note">
            By placing your order, you agree to our store terms and privacy policy.
          </p>
          <div className="agree-policy checkout-box">
            <div className="custom-control custom-checkbox">
              <input
                type="checkbox"
                id="privacy"
                className="custom-control-input"
                defaultChecked
              />
              <label htmlFor="privacy" className="custom-control-label">
                I have read and agree to the website terms and conditions{" "}
                <span className="required">*</span>
              </label>
            </div>
          </div>
          <PaymentButton cart={cart} />
          <p className="p-text mt-3">
            Your personal data will be used to process your order and support your
            experience on this website.
          </p>
        </div>
      ) : currentStep === "review" ? (
        <p>
          Please complete the previous checkout steps before reviewing your order.{" "}
          <Link href="/product-checkout">Go back</Link>
        </p>
      ) : null}
    </CheckoutStepShell>
  );
}
