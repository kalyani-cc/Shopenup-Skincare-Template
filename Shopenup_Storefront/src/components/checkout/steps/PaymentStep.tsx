"use client";

import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  useCartPaymentMethods,
  useInitiatePaymentSession,
} from "@/hooks/cart";
import { isStripe, paymentMethodLabels } from "@/lib/constants";
import type { HttpTypes } from "@shopenup/types";
import { StripeContext } from "../PaymentWrapper";
import StripePaymentCardSection from "../StripePaymentCardSection";
import CheckoutStepShell from "../CheckoutStepShell";

type PaymentStepProps = {
  cart: HttpTypes.StoreCart;
  currentStep: string;
};

export default function PaymentStep({ cart, currentStep }: PaymentStepProps) {
  const router = useRouter();
  const stripeReady = useContext(StripeContext);
  const [selectedMethod, setSelectedMethod] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [stripeSessionId, setStripeSessionId] = useState<string | null>(null);

  const { data: paymentMethods } = useCartPaymentMethods(cart.region?.id || "");
  const { mutateAsync: initiatePaymentSession } = useInitiatePaymentSession();

  const currentSession = cart.payment_collection?.payment_sessions?.find(
    (session) => session.status === "pending"
  );

  useEffect(() => {
    if (currentSession?.provider_id) {
      setSelectedMethod(currentSession.provider_id);
      if (isStripe(currentSession.provider_id)) {
        setStripeSessionId(currentSession.id);
      }
    } else if (paymentMethods?.[0]?.id) {
      setSelectedMethod(paymentMethods[0].id);
    }
  }, [currentSession?.provider_id, currentSession?.id, paymentMethods]);

  const handleNonStripeContinue = async () => {
    if (!selectedMethod) {
      setError("Please select a payment method");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      if (currentSession?.provider_id !== selectedMethod) {
        await initiatePaymentSession({ providerId: selectedMethod });
      }

      router.push("/product-checkout?step=review", { scroll: false });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to set payment method");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePrepareStripe = async () => {
    if (!selectedMethod) {
      setError("Please select a payment method");
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      const response = await initiatePaymentSession({
        providerId: selectedMethod,
      });
      const session = response.payment_collection?.payment_sessions?.find(
        (item) => item.status === "pending"
      );

      if (!session?.id) {
        throw new Error("Failed to initialize Stripe payment session");
      }

      setStripeSessionId(session.id);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to initialize card payment"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const selectedLabel =
    paymentMethodLabels[selectedMethod] || selectedMethod || "Payment method";

  const showStripeCardForm =
    isStripe(selectedMethod) && stripeReady && stripeSessionId;

  return (
    <CheckoutStepShell
      step="payment"
      currentStep={currentStep}
      title="Payment"
      number={4}
      completed={!!cart.payment_collection}
      summary={
        cart.payment_collection ? (
          <p className="mb-0">
            <strong>Payment:</strong> {selectedLabel}
          </p>
        ) : null
      }
    >
      <div className="shop-payment-method checkout-payment-methods">
        {paymentMethods?.map((method) => (
          <label
            key={method.id}
            className={`card checkout-payment-card${selectedMethod === method.id ? " is-selected" : ""}`}
          >
            <div className="card-header">
              <input
                type="radio"
                name="payment-method"
                checked={selectedMethod === method.id}
                onChange={() => {
                  setSelectedMethod(method.id);
                  setStripeSessionId(null);
                  setError(null);
                }}
              />
              <span className="title mb-0">
                {paymentMethodLabels[method.id] || method.id}
              </span>
            </div>
          </label>
        ))}
      </div>

      {showStripeCardForm ? (
        <StripePaymentCardSection
          cart={cart}
          sessionId={stripeSessionId}
          onSuccess={() =>
            router.push("/product-checkout?step=review", { scroll: false })
          }
        />
      ) : isStripe(selectedMethod) ? (
        <>
          {error ? <p className="text-danger mt-3">{error}</p> : null}
          {stripeSessionId && !stripeReady ? (
            <p className="checkout-loading-text mt-3">Loading card form...</p>
          ) : null}
          <button
            type="button"
            className="btn checkout-continue-btn mt-3"
            disabled={
              isLoading || !selectedMethod || (stripeSessionId && !stripeReady)
            }
            onClick={handlePrepareStripe}
          >
            {isLoading
              ? "Preparing..."
              : stripeSessionId && !stripeReady
                ? "Preparing..."
                : "Continue to enter card details"}
          </button>
        </>
      ) : (
        <>
          {error ? <p className="text-danger mt-3">{error}</p> : null}
          <button
            type="button"
            className="btn checkout-continue-btn mt-3"
            disabled={isLoading || !selectedMethod}
            onClick={handleNonStripeContinue}
          >
            {isLoading ? "Saving..." : "Continue to review"}
          </button>
        </>
      )}
    </CheckoutStepShell>
  );
}
