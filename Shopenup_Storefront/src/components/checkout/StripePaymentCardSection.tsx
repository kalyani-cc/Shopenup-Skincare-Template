"use client";

import { useState } from "react";
import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useSetPaymentMethod } from "@/hooks/cart";
import type { HttpTypes } from "@shopenup/types";

type StripePaymentCardSectionProps = {
  cart: HttpTypes.StoreCart;
  sessionId: string;
  onSuccess: () => void;
};

export default function StripePaymentCardSection({
  cart,
  sessionId,
  onSuccess,
}: StripePaymentCardSectionProps) {
  const stripe = useStripe();
  const elements = useElements();
  const { mutateAsync: setPaymentMethod } = useSetPaymentMethod();
  const [cardComplete, setCardComplete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = async () => {
    if (!stripe || !elements) {
      setError("Stripe is still loading. Please wait a moment.");
      return;
    }

    const card = elements.getElement(CardElement);
    if (!card) {
      setError("Card element not ready");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const token = await stripe.createToken(card, {
        name: `${cart.billing_address?.first_name || ""} ${cart.billing_address?.last_name || ""}`.trim(),
        address_line1: cart.billing_address?.address_1 || undefined,
        address_city: cart.billing_address?.city || undefined,
        address_country: cart.billing_address?.country_code || undefined,
        address_zip: cart.billing_address?.postal_code || undefined,
        address_state: cart.billing_address?.province || undefined,
      });

      if (!token.token?.id) {
        throw new Error("Failed to tokenize card");
      }

      await setPaymentMethod({
        sessionId,
        token: token.token.id,
      });

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save card details");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="form-group mt-3">
        <label>Card details</label>
        <div className="form-control p-3">
          <CardElement
            onChange={(event) => {
              setCardComplete(event.complete);
              setError(event.error?.message || null);
            }}
          />
        </div>
      </div>
      {error ? <p className="text-danger mt-3">{error}</p> : null}
      <button
        type="button"
        className="btn mt-3"
        disabled={isLoading || !cardComplete || !stripe}
        onClick={handleContinue}
      >
        {isLoading ? "Saving..." : "Continue to review"}
      </button>
    </>
  );
}
