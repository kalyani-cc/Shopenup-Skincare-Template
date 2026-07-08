"use client";

import { useCallback, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { useRazorpay, type RazorpayOrderOptions } from "react-razorpay";
import { OnApproveActions, OnApproveData } from "@paypal/paypal-js";
import { PayPalButtons, usePayPalScriptReducer } from "@paypal/react-paypal-js";
import { useStripe } from "@stripe/react-stripe-js";
import { usePlaceOrder } from "@/hooks/cart";
import { isManual, isPaypal, isRazorpay, isStripe } from "@/lib/constants";
import type { HttpTypes } from "@shopenup/types";
import { StripeContext } from "./PaymentWrapper";

type PaymentButtonProps = {
  cart: HttpTypes.StoreCart;
};

export default function PaymentButton({ cart }: PaymentButtonProps) {
  const paymentSession = cart.payment_collection?.payment_sessions?.[0];
  const notReady =
    !cart.email ||
    !cart.shipping_address ||
    !cart.billing_address ||
    !cart.shipping_methods?.length;

  if (isStripe(paymentSession?.provider_id)) {
    return <StripePaymentButtonWrapper cart={cart} notReady={notReady} />;
  }

  if (isManual(paymentSession?.provider_id)) {
    return <ManualPaymentButton notReady={notReady} />;
  }

  if (isPaypal(paymentSession?.provider_id)) {
    return <PayPalPaymentButton cart={cart} notReady={notReady} />;
  }

  if (isRazorpay(paymentSession?.provider_id) && paymentSession) {
    return (
      <RazorpayPaymentButton
        cart={cart}
        session={paymentSession}
        notReady={notReady}
      />
    );
  }

  return (
    <button type="button" className="btn-place-order" disabled>
      Select a payment method
    </button>
  );
}

function ManualPaymentButton({ notReady }: { notReady: boolean }) {
  const router = useRouter();
  const placeOrder = usePlaceOrder();
  const [error, setError] = useState<string | null>(null);

  const handlePlaceOrder = () => {
    placeOrder.mutate(null, {
      onSuccess: (data) => {
        if (data?.type === "order" && data.order) {
          router.push(`/order-confirmation/${data.order.id}`);
        } else if (data?.type === "cart" && data.error) {
          setError(data.error.message);
        }
      },
      onError: (err) => setError(err.message),
    });
  };

  return (
    <>
      <button
        type="button"
        className="btn-place-order"
        disabled={notReady || placeOrder.isPending}
        onClick={handlePlaceOrder}
      >
        {placeOrder.isPending ? "Placing order..." : "Place order"}
      </button>
      {error ? <p className="text-danger mt-2">{error}</p> : null}
    </>
  );
}

function StripePaymentButtonWrapper({
  cart,
  notReady,
}: {
  cart: HttpTypes.StoreCart;
  notReady: boolean;
}) {
  const stripeReady = useContext(StripeContext);

  if (!stripeReady) {
    return (
      <button type="button" className="btn-place-order" disabled>
        Loading payment...
      </button>
    );
  }

  return <StripePaymentButton cart={cart} notReady={notReady} />;
}

function StripePaymentButton({
  cart,
  notReady,
}: {
  cart: HttpTypes.StoreCart;
  notReady: boolean;
}) {
  const stripe = useStripe();
  const router = useRouter();
  const placeOrder = usePlaceOrder();
  const [error, setError] = useState<string | null>(null);
  const session = cart.payment_collection?.payment_sessions?.find(
    (item) => item.status === "pending"
  );

  const completeOrder = () => {
    placeOrder.mutate(null, {
      onSuccess: (data) => {
        if (data?.type === "order" && data.order) {
          router.push(`/order-confirmation/${data.order.id}`);
        } else if (data?.type === "cart" && data.error) {
          setError(data.error.message);
        }
      },
      onError: (err) => setError(err.message),
    });
  };

  const handlePayment = async () => {
    if (!stripe || !session?.data?.client_secret) {
      return;
    }

    const paymentMethodId = session.data.payment_method_id as string;
    const result = await stripe.confirmCardPayment(
      session.data.client_secret as string,
      { payment_method: paymentMethodId }
    );

    if (result.error) {
      setError(result.error.message || "Payment failed");
      return;
    }

    completeOrder();
  };

  return (
    <>
      <button
        type="button"
        className="btn-place-order"
        disabled={notReady || placeOrder.isPending || !stripe}
        onClick={handlePayment}
      >
        {placeOrder.isPending ? "Placing order..." : "Place order"}
      </button>
      {error ? <p className="text-danger mt-2">{error}</p> : null}
    </>
  );
}

function PayPalPaymentButton({
  cart,
  notReady,
}: {
  cart: HttpTypes.StoreCart;
  notReady: boolean;
}) {
  const router = useRouter();
  const placeOrder = usePlaceOrder();
  const [{ isPending, isResolved }] = usePayPalScriptReducer();
  const session = cart.payment_collection?.payment_sessions?.find(
    (item) => item.status === "pending"
  );

  const completeOrder = () => {
    placeOrder.mutate(null, {
      onSuccess: (data) => {
        if (data?.type === "order" && data.order) {
          router.push(`/order-confirmation/${data.order.id}`);
        }
      },
    });
  };

  const handleApprove = async (
    _data: OnApproveData,
    actions: OnApproveActions
  ) => {
    const authorization = await actions.order?.authorize();
    if (authorization?.status === "COMPLETED") {
      completeOrder();
    }
  };

  if (isPending) {
    return <p>Loading PayPal...</p>;
  }

  if (!isResolved || !session) {
    return null;
  }

  return (
    <PayPalButtons
      style={{ layout: "horizontal" }}
      createOrder={async () => session.data.id as string}
      onApprove={handleApprove}
      disabled={notReady || placeOrder.isPending}
    />
  );
}

function RazorpayPaymentButton({
  cart,
  session,
  notReady,
}: {
  cart: HttpTypes.StoreCart;
  session: HttpTypes.StorePaymentSession;
  notReady: boolean;
}) {
  const router = useRouter();
  const { Razorpay } = useRazorpay();
  const placeOrder = usePlaceOrder();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getOrderId = useCallback(() => {
    const data = session.data as {
      razorpay_order_id?: string;
      razorpayOrder?: { id?: string };
    };
    return data.razorpay_order_id || data.razorpayOrder?.id || "";
  }, [session.data]);

  const completeOrder = useCallback(async () => {
    const result = await placeOrder.mutateAsync(null);
    if (result?.type === "order" && result.order) {
      router.push(`/order-confirmation/${result.order.id}`);
    } else if (result?.type === "cart" && result.error) {
      setError(result.error.message);
    }
  }, [placeOrder, router]);

  const handlePayment = () => {
    const orderId = getOrderId();
    if (!orderId || !session.amount) {
      setError("Razorpay order is not ready. Please go back to payment step.");
      return;
    }

    setLoading(true);
    setError(null);

    const key =
      (session.data as { razorpay_key_id?: string })?.razorpay_key_id ||
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.NEXT_PUBLIC_RAZORPAY_TEST_KEY_ID ||
      "";

    const options: RazorpayOrderOptions = {
      key,
      amount: Math.round(session.amount * 100),
      order_id: orderId,
      currency: (cart.currency_code || "inr").toUpperCase() as RazorpayOrderOptions["currency"],
      name: "Skin Care Store",
      description: `Order ${orderId}`,
      handler: async () => {
        try {
          await completeOrder();
        } catch (err) {
          setError(err instanceof Error ? err.message : "Failed to place order");
        } finally {
          setLoading(false);
        }
      },
      prefill: {
        name: `${cart.billing_address?.first_name || ""} ${cart.billing_address?.last_name || ""}`.trim(),
        email: cart.email || "",
        contact: cart.shipping_address?.phone || "",
      },
      modal: {
        ondismiss: () => setLoading(false),
      },
    };

    const razorpay = new Razorpay(options);
    razorpay.open();
    setLoading(false);
  };

  return (
    <>
      <button
        type="button"
        className="btn-place-order"
        disabled={notReady || loading || placeOrder.isPending}
        onClick={handlePayment}
      >
        {loading || placeOrder.isPending ? "Processing..." : "Place order"}
      </button>
      {error ? <p className="text-danger mt-2">{error}</p> : null}
    </>
  );
}
