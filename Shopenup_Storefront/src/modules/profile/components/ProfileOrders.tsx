"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { formatDate } from "@lib/util/date";
import { sdk } from "@lib/config";
import { getAuthHeaders } from "@lib/shopenup/cookies";
import { HttpTypes } from "@shopenup/types";

type Order = HttpTypes.StoreOrder;

export default function ProfileOrders() {
  const [activeTab, setActiveTab] = useState("all");
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 5;

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const authHeaders = await getAuthHeaders();
        const isLoggedIn =
          "authorization" in authHeaders && authHeaders.authorization;

        if (!isLoggedIn) {
          setError("Please log in to view your orders");
          setIsLoading(false);
          return;
        }

        const response = await sdk.client.fetch<{
          orders: HttpTypes.StoreOrder[];
        }>("/store/orders", {
          query: {
            limit: 100,
            offset: 0,
            order: "-created_at",
          },
          headers: authHeaders,
          cache: "no-store",
        });

        if (response.orders) {
          const sortedOrders = response.orders.sort((a, b) => {
            const dateA = new Date(a.created_at || 0).getTime();
            const dateB = new Date(b.created_at || 0).getTime();
            return dateB - dateA;
          });
          setOrders(sortedOrders);
        } else {
          setOrders([]);
        }
      } catch {
        setError("Failed to load orders. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [activeTab, orders.length]);

  const TABS = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "placed", label: "Delivered" },
  ];

  const getFulfillmentStatusText = (status: string) => {
    switch (status) {
      case "delivered":
        return "Delivered";
      case "shipped":
        return "Shipped";
      case "fulfilled":
        return "Fulfilled";
      case "processing":
        return "Processing";
      case "cancelled":
        return "Cancelled";
      case "not_fulfilled":
        return "Unfulfilled";
      default:
        return status || "Unknown";
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "delivered":
        return "text-success";
      case "shipped":
        return "text-info";
      case "fulfilled":
      case "processing":
        return "text-warning";
      case "cancelled":
        return "text-danger";
      default:
        return "";
    }
  };

  const filteredOrders =
    activeTab === "all"
      ? orders
      : activeTab === "active"
        ? orders.filter(
            (order) =>
              order.fulfillment_status !== "delivered" &&
              order.fulfillment_status !== "canceled"
          )
        : orders.filter((order) => order.fulfillment_status === "delivered");

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const startIndex = (page - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;
  const paginatedOrders = filteredOrders.slice(startIndex, endIndex);

  const getItemSummary = (order: Order) => {
    if (!order.items?.length) return "—";
    const first = order.items[0];
    const summary = `${first.title} (Qty: ${first.quantity})`;
    if (order.items.length > 1) {
      return `${summary} +${order.items.length - 1} more`;
    }
    return summary;
  };

  return (
    <div className="myaccount-content">
      <h3>Orders</h3>

      <div className="myaccount-order-filters mb-4 d-flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`btn btn-sm filter-btn${activeTab === tab.key ? " active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center py-5">
          <p>Loading orders...</p>
        </div>
      ) : error ? (
        <div className="text-center py-5">
          <p className="text-danger mb-3">{error}</p>
          <button
            type="button"
            className="btn"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-5">
          <p className="mb-4">
            {activeTab === "all"
              ? "You haven't placed any orders yet."
              : `You don't have any ${activeTab} orders.`}
          </p>
          <Link href="/" className="btn">
            Start Shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="myaccount-table table-responsive text-center">
            <table className="table table-bordered">
              <thead className="thead-light">
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedOrders.map((order) => (
                  <tr key={order.id}>
                    <td>#{order.display_id}</td>
                    <td>{formatDate(order.created_at)}</td>
                    <td
                      className={getStatusClass(order.fulfillment_status || "")}
                    >
                      {getFulfillmentStatusText(order.fulfillment_status || "")}
                    </td>
                    <td className="text-start">{getItemSummary(order)}</td>
                    <td>₹{order.total?.toFixed(2)}</td>
                    <td>
                      <Link
                        href={`/order-details/${order.id}`}
                        className="check-btn sqr-btn"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="myaccount-order-pagination d-flex flex-wrap align-items-center justify-content-between gap-3 mt-4">
              <p className="mb-0 pagination-summary">
                Showing {startIndex + 1}–
                {Math.min(endIndex, filteredOrders.length)} of{" "}
                {filteredOrders.length}
              </p>
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="btn page-btn"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Prev
                </button>
                <span className="pagination-label">
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  className="btn page-btn"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
