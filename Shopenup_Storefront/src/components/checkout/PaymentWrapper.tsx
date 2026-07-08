"use client";

import { createContext } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { isPaypal, isStripe } from "@/lib/constants";
import type { HttpTypes } from "@shopenup/types";

export const StripeContext = createContext(false);

type PaymentWrapperProps = {
  cart: HttpTypes.StoreCart;
  children: React.ReactNode;
};

const stripeKey = process.env.NEXT_PUBLIC_STRIPE_KEY;
let stripePromise: ReturnType<typeof loadStripe> | null = null;

function getStripePromise() {
  if (!stripePromise && stripeKey) {
    stripePromise = loadStripe(stripeKey);
  }
  return stripePromise;
}

export default function PaymentWrapper({ cart, children }: PaymentWrapperProps) {
  const paymentSession = cart.payment_collection?.payment_sessions?.find(
    (session) => session.status === "pending"
  );
  const clientSecret = paymentSession?.data?.client_secret as string | undefined;
  const promise = getStripePromise();

  if (isStripe(paymentSession?.provider_id) && stripeKey && paymentSession && promise && clientSecret) {
    return (
      <StripeContext.Provider value={true}>
        <Elements stripe={promise} options={{ clientSecret }}>
          {children}
        </Elements>
      </StripeContext.Provider>
    );
  }

  if (isPaypal(paymentSession?.provider_id) && process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID) {
    return (
      <PayPalScriptProvider
        options={{
          clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID,
          currency: cart.currency_code?.toUpperCase() || "INR",
          intent: "authorize",
          components: "buttons",
        }}
      >
        {children}
      </PayPalScriptProvider>
    );
  }

  return <div>{children}</div>;
}
