"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { sdk } from "@lib/config";
import { getAuthHeaders, getCompleteHeaders } from "@lib/shopenup/cookies";
import {
  createReturnRequest,
  listReturnReasons,
  listReturnShippingOptions,
} from "@lib/shopenup/returns";
import { enhanceItemsWithReturnStatus } from "@lib/util/returns";
import { convertToLocale } from "@lib/util/money";
import ReturnItemSelector, {
  ReturnItemSelection,
} from "@/components/returns/ReturnItemSelector";
import { HttpTypes } from "@shopenup/types";

type ShippingOptionWithMeta = HttpTypes.StoreCartShippingOption & {
  service_zone?: {
    fulfillment_set?: { location?: { id?: string } };
  };
  location?: { id?: string };
};

function getLocationIdFromOption(option?: ShippingOptionWithMeta) {
  return (
    option?.service_zone?.fulfillment_set?.location?.id ||
    option?.location?.id ||
    ""
  );
}

export default function OrderReturnContent() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string | undefined;

  const [order, setOrder] = useState<HttpTypes.StoreOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [returnReasons, setReturnReasons] = useState<
    HttpTypes.StoreReturnReason[]
  >([]);
  const [shippingOptions, setShippingOptions] = useState<
    HttpTypes.StoreCartShippingOption[]
  >([]);
  const [selectedItems, setSelectedItems] = useState<ReturnItemSelection[]>(
    []
  );
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedShippingOption, setSelectedShippingOption] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const authHeaders = await getAuthHeaders();
        const isLoggedIn =
          "authorization" in authHeaders && authHeaders.authorization;
        if (!isLoggedIn) {
          router.replace(
            `/account-login?redirectUrl=${encodeURIComponent(`/order-return/${id}`)}`
          );
          return;
        }

        const completeHeaders = await getCompleteHeaders();
        const orderResponse = await sdk.client.fetch<{
          order: HttpTypes.StoreOrder;
        }>(
          `/store/orders/${id}?fields=*payment_collections.payments,*items,*items.detail,*items.metadata,*items.variant,*items.product,+cart.id,*fulfillments,*fulfillments.location_id,*shipping_methods`,
          {
            headers: completeHeaders,
            cache: "no-store",
          }
        );

        if (!orderResponse.order) {
          setError("Order not found.");
          return;
        }

        setOrder(orderResponse.order);

        if (
          orderResponse.order.fulfillment_status?.toLowerCase() !== "delivered"
        ) {
          setError(
            `This order cannot be returned yet. Current status: ${orderResponse.order.fulfillment_status || "Not delivered"}. Only delivered orders can be returned.`
          );
          return;
        }

        if (
          !orderResponse.order.items ||
          orderResponse.order.items.length === 0
        ) {
          setError("This order does not have any items.");
          return;
        }

        const cartId = (orderResponse.order as HttpTypes.StoreOrder & {
          cart?: { id?: string };
        }).cart?.id;
        if (!cartId) {
          setError("Unable to retrieve cart information for this order.");
          return;
        }

        const [reasons, shipping] = await Promise.all([
          listReturnReasons(),
          listReturnShippingOptions(cartId),
        ]);

        setReturnReasons(reasons);
        setShippingOptions(shipping);

        if (shipping.length === 0) {
          setError(
            "No return shipping options are configured for this order. Please contact support."
          );
          return;
        }

        const fetchedOrder = orderResponse.order;
        const returnOption = shipping[0];
        const returnLocationId = getLocationIdFromOption(returnOption);

        let orderLocationId: string | null = null;
        if (fetchedOrder.fulfillments && fetchedOrder.fulfillments.length > 0) {
          orderLocationId =
            (fetchedOrder.fulfillments[0] as { location_id?: string })
              .location_id || null;
        }

        setSelectedLocation(orderLocationId || returnLocationId);
        setSelectedShippingOption(returnOption.id);
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to load order details. Please try again.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, router]);

  const handleItemSelection = (item: ReturnItemSelection) => {
    setSelectedItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        if (item.quantity === 0) {
          return prev.filter((i) => i.id !== item.id);
        }
        return prev.map((i) => (i.id === item.id ? item : i));
      }
      if (item.quantity > 0) {
        return [...prev, item];
      }
      return prev;
    });
  };

  const handleItemRemove = (itemId: string) => {
    setSelectedItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!order || selectedItems.length === 0) {
      setSubmitError("Please select items to return.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      let locationId = selectedLocation;
      if (!locationId && selectedShippingOption) {
        const selectedShipping = shippingOptions.find(
          (opt) => opt.id === selectedShippingOption
        );
        locationId = getLocationIdFromOption(selectedShipping);
      }

      const shippingOptionId =
        selectedShippingOption ||
        (shippingOptions.length > 0 ? shippingOptions[0].id : "");

      if (!shippingOptionId) {
        setSubmitError(
          "Unable to determine return shipping option. Please try again."
        );
        return;
      }

      const result = await createReturnRequest(
        order.id,
        selectedItems,
        shippingOptionId,
        locationId || undefined
      );

      if (result.success) {
        try {
          const key = `order_return_${order.id}`;
          const payload = {
            return_id: result.return?.id,
            created_at: new Date().toISOString(),
          };
          if (typeof window !== "undefined") {
            window.localStorage.setItem(key, JSON.stringify(payload));
          }
        } catch {
          // ignore localStorage errors
        }

        setSubmitSuccess(true);
      } else {
        setSubmitError(result.error || "Failed to create return request.");
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to create return request. Please try again.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p>Loading return request...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <h3 className="mb-3">Unable to Load Order</h3>
          <p className="text-muted mb-4">{error}</p>
          <Link href="/my-account?tab=orders" className="btn">
            Back to Orders
          </Link>
        </div>
      </section>
    );
  }

  if (!order) {
    return null;
  }

  const itemsWithDeliveryStatus = enhanceItemsWithReturnStatus(
    order.items || [],
    order.fulfillment_status
  );

  return (
    <>
      {submitSuccess ? (
        <div className="return-success-overlay">
          <div className="return-success-modal">
            <h3>Return Request Created Successfully</h3>
            <p>
              Your return request has been submitted. Our support team may
              contact you for further information regarding your return.
            </p>
            <div className="return-success-actions">
              <Link
                href={`/order-details/${order.id}`}
                className="btn account-btn-primary"
              >
                View Order Details
              </Link>
              <Link href="/my-account?tab=orders" className="btn account-btn-outline">
                Back to Orders
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <section
        className="page-header-area pt-10 pb-9"
        data-bg-color="#FFF3DA"
      >
        <div className="container">
          <div className="page-header-st3-content text-center text-md-start">
            <ol className="breadcrumb justify-content-center justify-content-md-start">
              <li className="breadcrumb-item">
                <Link href="/" className="text-dark">
                  Home
                </Link>
              </li>
              <li className="breadcrumb-item">
                <Link href="/my-account?tab=orders" className="text-dark">
                  Orders
                </Link>
              </li>
              <li className="breadcrumb-item">
                <Link href={`/order-details/${order.id}`} className="text-dark">
                  Order #{order.display_id || order.id}
                </Link>
              </li>
              <li className="breadcrumb-item active text-dark" aria-current="page">
                Request Return
              </li>
            </ol>
            <h2 className="page-header-title mb-0">Request Return</h2>
          </div>
        </div>
      </section>

      <section className="section-space brancy-order-details">
        <div className="container">
          <div className="myaccount-content">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
              <div>
                <h3 className="mb-2">Order #{order.display_id || order.id}</h3>
                <p className="text-muted mb-0">
                  Ordered: {new Date(order.created_at).toLocaleDateString()} ·
                  Total:{" "}
                  {convertToLocale({
                    amount: order.total || 0,
                    currency_code: order.currency_code,
                  })}
                </p>
              </div>
              <Link
                href={`/order-details/${order.id}`}
                className="check-btn sqr-btn"
              >
                Back to Order Details
              </Link>
            </div>

            <p className="mb-4">
              Select the items you would like to return. The return will use the
              same location and shipping method as your original order.
            </p>

            {itemsWithDeliveryStatus.length === 0 ? (
              <div className="order-empty-state">
                No items available in this order.
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <ReturnItemSelector
                  items={itemsWithDeliveryStatus}
                  returnReasons={returnReasons}
                  onItemSelectionChange={handleItemSelection}
                  onItemRemove={handleItemRemove}
                  selectedItems={selectedItems}
                  currencyCode={order.currency_code}
                />

                {submitError ? (
                  <div className="alert alert-danger mt-4 mb-0">{submitError}</div>
                ) : null}

                <div className="d-flex justify-content-end mt-4">
                  <button
                    type="submit"
                    className="btn account-btn-primary"
                    disabled={selectedItems.length === 0 || isSubmitting}
                  >
                    {isSubmitting ? "Submitting..." : "Request Return"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
