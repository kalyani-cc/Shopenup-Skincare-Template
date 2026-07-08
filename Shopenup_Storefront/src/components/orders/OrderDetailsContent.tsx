"use client";

import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Cookies from "js-cookie";
import { sdk } from "@lib/config";
import { getAuthHeaders, getCompleteHeaders } from "@lib/shopenup/cookies";
import { getCustomer } from "@lib/shopenup/customer";
import { listOrderReturns } from "@lib/shopenup/returns";
import { hasReturnableItems } from "@lib/util/returns";
import { formatDate } from "@lib/util/date";
import { convertToLocale } from "@lib/util/money";
import { HttpTypes } from "@shopenup/types";
import InvoiceGenerator from "@/components/orders/InvoiceGenerator";
import ShiprocketReturnTracking from "@/components/orders/ReturnShiprocketTracking";

type DetailTab = "overview" | "tracking" | "payment";

interface OrderReturnItem {
  item_id: string;
  quantity?: number;
  reason?: { label?: string; name?: string; value?: string };
  item?: { title?: string };
}

interface OrderReturn {
  id: string;
  status?: string;
  created_at?: string;
  refund_amount?: number;
  items?: OrderReturnItem[];
}

interface LocalReturnInfo {
  return_id?: string;
  created_at?: string;
}

interface ShiprocketTrackingData {
  awb_code: string;
  courier_name: string;
  current_status: string | number;
  last_status_at: string;
  tracking_url: string;
  scans: Array<{
    date: string;
    activity: string;
    location: string;
  }>;
}

const PROGRESS_STEPS = [
  { key: "confirmed", label: "Order Confirmed" },
  { key: "picked", label: "Picked Up" },
  { key: "transit", label: "In Transit" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

const RETURN_PROGRESS_STEPS = [
  { key: "requested", label: "Return Requested" },
  { key: "picked", label: "Picked Up" },
  { key: "transit", label: "In Transit" },
  { key: "received", label: "Return Received" },
];

interface TrackingScan {
  date: string;
  activity: string;
  location: string;
  status?: string;
  "sr-status"?: string;
  "sr-status-label"?: string;
}

function formatStatus(status?: string | null) {
  if (!status) return "Unknown";
  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getProgressStep(
  paymentStatus?: string | null,
  fulfillmentStatus?: string | null,
  trackingStatus?: string | null
) {
  const status = (trackingStatus || fulfillmentStatus || "").toLowerCase().trim();

  if (status.includes("delivered") || fulfillmentStatus === "delivered") return 4;
  if (
    status.includes("out for delivery") ||
    status.includes("out_for_delivery") ||
    status.includes("outfordelivery")
  ) {
    return 3;
  }
  if (status.includes("in transit") || status.includes("transit") || status.includes("shipped")) {
    return 2;
  }
  if (status.includes("picked up") || status.includes("picked_up") || status.includes("pickup")) {
    return 1;
  }
  if (
    paymentStatus === "authorized" ||
    paymentStatus === "captured" ||
    fulfillmentStatus === "not_fulfilled" ||
    fulfillmentStatus === "processing"
  ) {
    return 0;
  }

  return 0;
}

function getReturnCurrentStep(
  returnStatus: string,
  trackingStatus?: string | number,
  trackingScans?: TrackingScan[]
) {
  let status = "";
  let statusNumber: number | null = null;

  const parseStatusNumber = (
    value: string | number | undefined | null
  ): number | null => {
    if (value === undefined || value === null) return null;
    if (typeof value === "number") return value;
    if (typeof value === "string") {
      const parsed = parseInt(value, 10);
      return Number.isNaN(parsed) ? null : parsed;
    }
    return null;
  };

  if (trackingScans && trackingScans.length > 0) {
    const latestScan = trackingScans[0];
    if (latestScan["sr-status-label"]) {
      status = latestScan["sr-status-label"].toLowerCase();
    } else if (latestScan.activity) {
      status = latestScan.activity.toLowerCase();
    } else if (latestScan.status) {
      status = latestScan.status.toLowerCase();
    }
    statusNumber = parseStatusNumber(latestScan["sr-status"]);
  }

  if (!status && trackingStatus !== undefined && trackingStatus !== null) {
    const parsedStatusNum = parseStatusNumber(trackingStatus);
    if (parsedStatusNum !== null) {
      statusNumber = parsedStatusNum;
      const statusMap: Record<number, string> = {
        3: "pickup scheduled",
        6: "shipped",
        7: "delivered",
        9: "rto initiated",
        10: "rto delivered",
        17: "out for delivery",
        18: "in transit",
        19: "out for pickup",
        38: "reached at destination hub",
        42: "picked up",
        48: "reached warehouse",
      };
      status = statusMap[parsedStatusNum] || String(parsedStatusNum);
    } else if (typeof trackingStatus === "string") {
      status = trackingStatus.toLowerCase();
    }
  }

  if (!status) {
    status = returnStatus.toLowerCase();
  }

  status = status.trim();

  if (
    statusNumber === 10 ||
    statusNumber === 7 ||
    status.includes("received") ||
    status.includes("rto delivered") ||
    status.includes("delivered") ||
    returnStatus === "received"
  ) {
    return 3;
  }

  if (
    statusNumber === 18 ||
    statusNumber === 38 ||
    statusNumber === 6 ||
    statusNumber === 9 ||
    status.includes("in transit") ||
    status.includes("transit") ||
    status.includes("reached at destination hub") ||
    status.includes("reached at destination") ||
    status.includes("rto initiated") ||
    status.includes("shipped")
  ) {
    return 2;
  }

  if (
    statusNumber === 42 ||
    statusNumber === 3 ||
    statusNumber === 19 ||
    status.includes("picked up") ||
    status.includes("picked_up") ||
    status.includes("pickup") ||
    status.includes("out for pickup") ||
    status.includes("picked")
  ) {
    return 1;
  }

  if (returnStatus === "requested" || returnStatus === "partially_received") {
    return 0;
  }

  return 0;
}

function formatAddress(address?: HttpTypes.StoreOrderAddress | null) {
  if (!address) return "Not provided";

  const lines = [
    [address.first_name, address.last_name].filter(Boolean).join(" "),
    address.address_1,
    address.address_2,
    [address.city, address.province, address.postal_code].filter(Boolean).join(", "),
    address.country_code?.toUpperCase(),
    address.phone ? `Phone: ${address.phone}` : "",
  ].filter(Boolean);

  return lines.map((line, index) => (
    <span key={`${line}-${index}`}>
      {line}
      {index < lines.length - 1 ? <br /> : null}
    </span>
  ));
}

function getStatusBadgeClass(status?: string | null) {
  const normalized = (status || "").toLowerCase();
  if (normalized === "delivered") return "is-delivered";
  if (normalized === "shipped" || normalized === "fulfilled") return "is-shipped";
  return "";
}

export default function OrderDetailsContent() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string | undefined;

  const [order, setOrder] = useState<HttpTypes.StoreOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderReturns, setOrderReturns] = useState<OrderReturn[]>([]);
  const [localReturnInfo, setLocalReturnInfo] = useState<LocalReturnInfo | null>(
    null
  );
  const [trackingData, setTrackingData] = useState<ShiprocketTrackingData | null>(null);
  const [returnTrackingData, setReturnTrackingData] =
    useState<ShiprocketTrackingData | null>(null);
  const [activeTab, setActiveTab] = useState<DetailTab>("overview");

  useEffect(() => {
    if (!id) return;

    const fetchOrder = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const token = Cookies.get("_shopenup_jwt");
        if (!token) {
          router.replace(
            `/account-login?redirectUrl=${encodeURIComponent(`/order-details/${id}`)}`
          );
          return;
        }

        const authHeaders = await getAuthHeaders();
        const isLoggedIn =
          "authorization" in authHeaders && authHeaders.authorization;
        if (!isLoggedIn) {
          router.replace(
            `/account-login?redirectUrl=${encodeURIComponent(`/order-details/${id}`)}`
          );
          return;
        }

        const completeHeaders = await getCompleteHeaders();
        const currentCustomer = await getCustomer();
        if (!currentCustomer) {
          setError("Unable to verify customer. Please log in again.");
          setIsLoading(false);
          router.replace("/account-login");
          return;
        }

        const response = await sdk.client.fetch<{ order: HttpTypes.StoreOrder }>(
          `/store/orders/${id}?fields=+customer_id,*payment_collections.payments,*items,*items.detail,*items.metadata,*items.variant,*items.variant.options,*items.variant.options.option,*items.product,+cart.id`,
          {
            headers: completeHeaders,
            cache: "no-store",
          }
        );

        if (!response.order) {
          setError("Order not found.");
          return;
        }

        if (
          response.order.customer_id &&
          response.order.customer_id !== currentCustomer.id
        ) {
          setError("You do not have permission to view this order.");
          setTimeout(() => router.replace("/my-account?tab=orders"), 3000);
          return;
        }

        setOrder(response.order);

        try {
          if (typeof window !== "undefined") {
            const key = `order_return_${response.order.id}`;
            const raw = window.localStorage.getItem(key);
            if (raw) {
              setLocalReturnInfo(JSON.parse(raw) as LocalReturnInfo);
            }
          }
        } catch {
          setLocalReturnInfo(null);
        }

        try {
          const returns = await listOrderReturns(response.order.id);
          setOrderReturns(returns as OrderReturn[]);
        } catch {
          setOrderReturns([]);
        }
      } catch (fetchError: unknown) {
        const status =
          (fetchError as { status?: number; statusCode?: number })?.status ||
          (fetchError as { status?: number; statusCode?: number })?.statusCode;

        if (status === 403) {
          setError("You do not have permission to view this order.");
          setTimeout(() => router.replace("/my-account?tab=orders"), 3000);
        } else if (status === 404) {
          setError("Order not found.");
        } else {
          setError("Failed to load order details. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrder();
  }, [id, router]);

  useEffect(() => {
    if (!id || !order) return;

    const isShipped =
      order.fulfillment_status === "shipped" ||
      order.fulfillment_status === "fulfilled" ||
      order.fulfillments?.some((fulfillment) => fulfillment.shipped_at) ||
      false;

    if (!isShipped) return;

    const hasShiprocket = order.fulfillments?.some((fulfillment) => {
      const providerId = fulfillment.provider_id?.toLowerCase() || "";
      return (
        providerId.includes("shiprocket") ||
        (fulfillment.data as { shiprocket?: { awb_code?: string }; awb_code?: string })
          ?.shiprocket?.awb_code ||
        (fulfillment.data as { awb_code?: string })?.awb_code
      );
    });

    if (!hasShiprocket) return;

    const fetchTracking = async () => {
      try {
        const completeHeaders = await getCompleteHeaders();
        const response = await sdk.client.fetch<{
          success: boolean;
          data: ShiprocketTrackingData;
        }>(`/store/orders/${id}/shiprocket/tracking`, {
          headers: completeHeaders,
          cache: "no-store",
        });

        if (response.success && response.data) {
          setTrackingData(response.data);
        }
      } catch {
        setTrackingData(null);
      }
    };

    fetchTracking();
  }, [id, order]);

  const firstReturnId = useMemo(
    () => (orderReturns.length > 0 ? orderReturns[0]?.id : null),
    [orderReturns]
  );

  useEffect(() => {
    if (!firstReturnId) {
      setReturnTrackingData(null);
      return;
    }

    if (returnTrackingData?.awb_code) {
      return;
    }

    const fetchReturnTracking = async () => {
      try {
        const completeHeaders = await getCompleteHeaders();
        const response = await sdk.client.fetch<{
          success: boolean;
          awb_code?: string;
          tracking_url?: string;
          current_status?: string | number;
          scans?: TrackingScan[];
          courier_name?: string;
          last_status_at?: string;
        }>(`/store/return/${firstReturnId}/shiprocket/tracking`, {
          headers: completeHeaders,
          cache: "no-store",
        });

        if (response.success) {
          setReturnTrackingData({
            awb_code: response.awb_code || "",
            courier_name: response.courier_name || "",
            current_status: response.current_status || "",
            last_status_at: response.last_status_at || "",
            tracking_url: response.tracking_url || "",
            scans: response.scans || [],
          });
        }
      } catch {
        setReturnTrackingData(null);
      }
    };

    fetchReturnTracking();
  }, [firstReturnId, returnTrackingData?.awb_code]);

  const trackingStatus = useMemo(() => {
    if (!trackingData) return null;
    if (trackingData.current_status) {
      return typeof trackingData.current_status === "string"
        ? trackingData.current_status
        : String(trackingData.current_status);
    }
    return trackingData.scans?.[0]?.activity || null;
  }, [trackingData]);

  const progressStep = useMemo(
    () =>
      getProgressStep(
        order?.payment_status,
        order?.fulfillment_status,
        trackingStatus
      ),
    [order?.payment_status, order?.fulfillment_status, trackingStatus]
  );

  const areAllItemsReturned = useMemo(() => {
    if (!order) return false;

    const hasReturnable = hasReturnableItems(order);
    if (!hasReturnable) {
      return true;
    }

    if (orderReturns.length > 0 && order.items) {
      const returnedQuantities = new Map<string, number>();

      orderReturns.forEach((returnItem) => {
        returnItem.items?.forEach((returnedItem) => {
          const itemId = returnedItem.item_id;
          const quantity = returnedItem.quantity || 0;
          returnedQuantities.set(
            itemId,
            (returnedQuantities.get(itemId) || 0) + quantity
          );
        });
      });

      return order.items.every((orderItem) => {
        const deliveredQuantity =
          orderItem.detail?.delivered_quantity || orderItem.quantity || 0;
        const returnedQuantity = returnedQuantities.get(orderItem.id) || 0;
        if (deliveredQuantity === 0) return true;
        return returnedQuantity >= deliveredQuantity;
      });
    }

    return false;
  }, [order, orderReturns]);

  const returnProgressStep = useMemo(() => {
    if (orderReturns.length === 0) return 0;
    const returnItem = orderReturns[0];
    return getReturnCurrentStep(
      returnItem.status || "",
      returnTrackingData?.current_status,
      returnTrackingData?.scans as TrackingScan[] | undefined
    );
  }, [orderReturns, returnTrackingData]);

  const canRequestReturn =
    !!order &&
    (hasReturnableItems(order) ||
      order.fulfillment_status?.toLowerCase() === "delivered");

  const formatAmount = (amount?: number | null) =>
    convertToLocale({
      amount: amount || 0,
      currency_code: order?.currency_code || "inr",
      locale: "en-IN",
    });

  if (isLoading) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p>Loading order details...</p>
        </div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <h3 className="mb-3">{error || "Order not found"}</h3>
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link href="/my-account?tab=orders" className="btn">
              Back to Orders
            </Link>
            <button
              type="button"
              className="btn"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
      </section>
    );
  }

  const customerName =
    order.customer?.first_name && order.customer?.last_name
      ? `${order.customer.first_name} ${order.customer.last_name}`
      : order.shipping_address?.first_name && order.shipping_address?.last_name
        ? `${order.shipping_address.first_name} ${order.shipping_address.last_name}`
        : order.email || "Not available";

  return (
    <>
      <section
        className="page-header-area pt-10 pb-9"
        data-bg-color="#FFF3DA"
      >
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-8">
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
                  <li
                    className="breadcrumb-item active text-dark"
                    aria-current="page"
                  >
                    Order #{order.display_id || order.id}
                  </li>
                </ol>
                <h2 className="page-header-title mb-0">Order Details</h2>
              </div>
            </div>
            <div className="col-md-4 text-center text-md-end mt-3 mt-md-0">
              <span
                className={`order-status-badge ${getStatusBadgeClass(order.fulfillment_status)}`}
              >
                {formatStatus(order.fulfillment_status)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space brancy-order-details">
        <div className="container">
          <div className="myaccount-content order-hero-card mb-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-3">
              <div>
                <h3 className="mb-2">Order #{order.display_id || order.id}</h3>
                <p className="mb-0 text-muted">
                  Placed on {formatDate(order.created_at)}
                </p>
              </div>
              <div className="text-md-end">
                <p className="mb-1 text-muted">Order Total</p>
                <div className="order-hero-total">{formatAmount(order.total)}</div>
              </div>
            </div>

            <div className="order-hero-meta">
              <div className="order-hero-meta-item">
                <strong>Customer</strong>
                <span>{customerName}</span>
              </div>
              <div className="order-hero-meta-item">
                <strong>Email</strong>
                <span>{order.email || order.customer?.email || "Not provided"}</span>
              </div>
              <div className="order-hero-meta-item">
                <strong>Phone</strong>
                <span>
                  {order.shipping_address?.phone ||
                    order.customer?.phone ||
                    "Not provided"}
                </span>
              </div>
              <div className="order-hero-meta-item">
                <strong>Payment</strong>
                <span>{formatStatus(order.payment_status)}</span>
              </div>
            </div>
          </div>

          <div className="myaccount-content mb-4">
            <h3 className="mb-4">Order Progress</h3>
            <nav className="checkout-progress" aria-label="Order progress">
              <ol className="checkout-progress-list">
                {PROGRESS_STEPS.map((step, index) => {
                  const isActive = index === progressStep;
                  const isCompleted = index < progressStep;

                  return (
                    <li
                      key={step.key}
                      className={`checkout-progress-item${isActive ? " is-active" : ""}${isCompleted ? " is-completed" : ""}`}
                    >
                      <span className="checkout-progress-dot">{index + 1}</span>
                      <span className="checkout-progress-label">{step.label}</span>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>

          {orderReturns.length > 0 ? (
            <div className="myaccount-content mb-4">
              <h3 className="mb-4">Return Information</h3>
              <div className="return-info-list">
                {orderReturns.map((returnItem, index) => (
                  <div key={returnItem.id || index} className="return-info-card">
                    <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
                      <div>
                        <span className="text-muted">Return ID: </span>
                        <strong>{returnItem.id || `Return ${index + 1}`}</strong>
                      </div>
                      <span
                        className={`return-status-badge return-status-${(returnItem.status || "requested").toLowerCase()}`}
                      >
                        {formatStatus(returnItem.status || "requested")}
                      </span>
                    </div>
                    <div className="row g-3">
                      <div className="col-sm-6">
                        <span className="text-muted">Created: </span>
                        <span>
                          {returnItem.created_at
                            ? formatDate(returnItem.created_at)
                            : "N/A"}
                        </span>
                      </div>
                      {returnItem.refund_amount ? (
                        <div className="col-sm-6">
                          <span className="text-muted">Refund Amount: </span>
                          <strong>{formatAmount(returnItem.refund_amount)}</strong>
                        </div>
                      ) : null}
                    </div>
                    {returnItem.items && returnItem.items.length > 0 ? (
                      <div className="return-info-items mt-3">
                        <strong className="d-block mb-2">Returned Items</strong>
                        <ul className="mb-0">
                          {returnItem.items.map((item, itemIndex) => {
                            const orderItem = order.items?.find(
                              (oi) => oi.id === item.item_id
                            );
                            const productName =
                              orderItem?.title ||
                              item.item?.title ||
                              item.item_id ||
                              "Item";

                            return (
                              <li key={`${item.item_id}-${itemIndex}`}>
                                {item.quantity || 1}x {productName}
                                {item.reason ? (
                                  <span className="text-muted">
                                    {" "}
                                    (Reason:{" "}
                                    {item.reason.label ||
                                      item.reason.name ||
                                      item.reason.value ||
                                      "N/A"}
                                    )
                                  </span>
                                ) : null}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          ) : !orderReturns.length && localReturnInfo ? (
            <div className="myaccount-content mb-4">
              <h3 className="mb-3">Return Information</h3>
              <p className="mb-0">
                A return request was created for this order
                {localReturnInfo.created_at
                  ? ` on ${formatDate(localReturnInfo.created_at)}`
                  : ""}
                . Return ID: {localReturnInfo.return_id || "N/A"}.
              </p>
            </div>
          ) : null}

          {orderReturns.length > 0 &&
          orderReturns[0]?.status?.toLowerCase() !== "received" ? (
            <div className="myaccount-content mb-4">
              <h3 className="mb-4">Return Progress</h3>
              <nav className="checkout-progress" aria-label="Return progress">
                <ol className="checkout-progress-list">
                  {RETURN_PROGRESS_STEPS.map((step, index) => {
                    const isActive = index === returnProgressStep;
                    const isCompleted = index < returnProgressStep;

                    return (
                      <li
                        key={step.key}
                        className={`checkout-progress-item${isActive ? " is-active" : ""}${isCompleted ? " is-completed" : ""}`}
                      >
                        <span className="checkout-progress-dot">{index + 1}</span>
                        <span className="checkout-progress-label">
                          {step.label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>
          ) : null}

          <div className="row g-4">
            <div className="col-lg-8">
              <div className="myaccount-content h-100">
                <nav className="order-detail-nav" aria-label="Order sections">
                  {(
                    [
                      { key: "overview", label: "Overview" },
                      { key: "tracking", label: "Tracking" },
                      { key: "payment", label: "Payment" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      className={`order-detail-nav-btn${
                        activeTab === tab.key ? " is-active" : ""
                      }`}
                      onClick={() => setActiveTab(tab.key)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </nav>

                {activeTab === "overview" ? (
                  <div>
                    <div className="row g-4 mb-4">
                      <div className="col-md-6">
                        <div className="order-address-card">
                          <h4>Delivery Address</h4>
                          <address>{formatAddress(order.shipping_address)}</address>
                        </div>
                      </div>
                      <div className="col-md-6">
                        <div className="order-address-card">
                          <h4>Billing Address</h4>
                          <address>{formatAddress(order.billing_address)}</address>
                        </div>
                      </div>
                    </div>

                    <h4 className="order-section-title">Order Items</h4>
                    <div className="checkout-order-details-wrap">
                      <div className="order-details-table-wrap table-responsive">
                        <table className="table">
                          <thead>
                            <tr>
                              <th className="product-name">Product</th>
                              <th className="product-total">Total</th>
                            </tr>
                          </thead>
                          <tbody className="table-body">
                            {order.items?.map((item) => (
                              <tr key={item.id} className="cart-item">
                                <td className="product-name">
                                  {item.title}{" "}
                                  <span className="product-quantity">
                                    × {item.quantity}
                                  </span>
                                </td>
                                <td className="product-total">
                                  {formatAmount(
                                    (item.unit_price || 0) * item.quantity
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeTab === "tracking" ? (
                  <div>
                    {trackingData ? (
                      <>
                        <h4 className="order-section-title">Order Tracking</h4>
                        <div className="order-tracking-meta">
                          <div className="order-tracking-meta-item">
                            <strong>Courier</strong>
                            <span>{trackingData.courier_name || "N/A"}</span>
                          </div>
                          <div className="order-tracking-meta-item">
                            <strong>AWB Number</strong>
                            <span>{trackingData.awb_code || "N/A"}</span>
                          </div>
                          <div className="order-tracking-meta-item">
                            <strong>Current Status</strong>
                            <span>
                              {formatStatus(
                                typeof trackingData.current_status === "string"
                                  ? trackingData.current_status
                                  : String(trackingData.current_status)
                              )}
                            </span>
                          </div>
                        </div>

                        {trackingData.tracking_url ? (
                          <p className="mb-4">
                            <a
                              href={trackingData.tracking_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="check-btn sqr-btn"
                            >
                              Track on courier website
                            </a>
                          </p>
                        ) : null}

                        {trackingData.scans?.length ? (
                          <div className="myaccount-table table-responsive">
                            <table className="table table-bordered">
                              <thead className="thead-light">
                                <tr>
                                  <th>Date</th>
                                  <th>Activity</th>
                                  <th>Location</th>
                                </tr>
                              </thead>
                              <tbody>
                                {trackingData.scans.map((scan, index) => (
                                  <tr key={`${scan.date}-${index}`}>
                                    <td>{scan.date}</td>
                                    <td>{scan.activity}</td>
                                    <td>{scan.location || "—"}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="order-empty-state">
                            No tracking scans available yet.
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="order-empty-state">
                        Tracking information will appear once your order is shipped.
                      </div>
                    )}

                    {orderReturns.length > 0 && orderReturns[0]?.id ? (
                      <div className="mt-4 pt-4 border-top">
                        <h4 className="order-section-title">Return Tracking</h4>
                        <ShiprocketReturnTracking
                          returnId={orderReturns[0].id}
                          initialTrackingData={returnTrackingData}
                          onTrackingDataChange={(data) => {
                            if (data) {
                              setReturnTrackingData(data);
                            }
                          }}
                        />
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {activeTab === "payment" ? (
                  <div>
                    <h4 className="order-section-title">Payment Summary</h4>
                    <div className="checkout-order-details-wrap">
                      <div className="order-details-table-wrap table-responsive">
                        <table className="table">
                          <tfoot className="table-foot">
                            <tr>
                              <th>Items</th>
                              <td>
                                {formatAmount(
                                  order.original_item_subtotal || order.subtotal
                                )}
                              </td>
                            </tr>
                            {(order as HttpTypes.StoreOrder & {
                              discount_subtotal?: number;
                            }).discount_subtotal ? (
                              <tr>
                                <th>Discount</th>
                                <td>
                                  -
                                  {formatAmount(
                                    (order as HttpTypes.StoreOrder & {
                                      discount_subtotal?: number;
                                    }).discount_subtotal
                                  )}
                                </td>
                              </tr>
                            ) : null}
                            <tr className="shipping">
                              <th>Shipping</th>
                              <td>{formatAmount(order.shipping_subtotal)}</td>
                            </tr>
                            <tr>
                              <th>Tax</th>
                              <td>{formatAmount(order.tax_total)}</td>
                            </tr>
                            <tr className="order-total">
                              <th>Total</th>
                              <td>{formatAmount(order.total)}</td>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="col-lg-4">
              <div className="myaccount-content order-summary-card">
                <h3 className="mb-3">Order Summary</h3>
                <ul className="order-summary-list">
                  <li>
                    <span>Order ID</span>
                    <strong>#{order.display_id || order.id}</strong>
                  </li>
                  <li>
                    <span>Order Date</span>
                    <strong>{formatDate(order.created_at)}</strong>
                  </li>
                  <li>
                    <span>Last Updated</span>
                    <strong>{formatDate(order.updated_at)}</strong>
                  </li>
                  <li>
                    <span>Currency</span>
                    <strong>{(order.currency_code || "INR").toUpperCase()}</strong>
                  </li>
                  <li>
                    <span>Payment Status</span>
                    <strong>{formatStatus(order.payment_status)}</strong>
                  </li>
                  <li>
                    <span>Fulfillment</span>
                    <strong>{formatStatus(order.fulfillment_status)}</strong>
                  </li>
                </ul>

                <div className="order-summary-total">
                  <span>Total Paid</span>
                  <span>{formatAmount(order.total)}</span>
                </div>

                <div className="order-actions mt-4">
                  {order.fulfillment_status?.toLowerCase() === "delivered" ? (
                    <InvoiceGenerator order={order} />
                  ) : null}
                  {canRequestReturn ? (
                    areAllItemsReturned ? (
                      <button
                        type="button"
                        className="btn account-btn-outline w-100"
                        disabled
                      >
                        All Items Returned
                      </button>
                    ) : (
                      <Link
                        href={`/order-return/${order.id}`}
                        className="btn account-btn-primary w-100 text-center"
                      >
                        Request to Return
                      </Link>
                    )
                  ) : null}
                  <Link
                    href="/my-account?tab=orders"
                    className="btn-outline-back"
                  >
                    Back to Orders
                  </Link>
                  <Link href="/product" className="btn-outline-back">
                    Continue Shopping
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
