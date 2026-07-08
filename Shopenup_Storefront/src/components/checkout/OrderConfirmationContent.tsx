"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getOrder } from "@/lib/shopenup/orders-client";
import { convertToLocale } from "@/lib/util/money";

export default function OrderConfirmationContent() {
  const params = useParams();
  const orderId = params.orderId as string;

  const { data: order, isLoading, error } = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => getOrder(orderId),
    enabled: !!orderId,
  });

  if (isLoading) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p>Loading order...</p>
        </div>
      </section>
    );
  }

  if (error || !order) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <h2 className="title mb-3">Order not found</h2>
          <Link href="/product" className="btn">
            Continue shopping
          </Link>
        </div>
      </section>
    );
  }

  const formatAmount = (amount?: number | null) =>
    convertToLocale({
      amount: amount || 0,
      currency_code: order.currency_code || "inr",
      locale: "en-IN",
    });

  return (
    <section className="section-space">
      <div className="container">
        <div className="text-center mb-5">
          <h2 className="title">Thank you for your order!</h2>
          <p>Order #{order.id}</p>
        </div>
        <div className="row justify-content-center">
          <div className="col-lg-8">
            <div className="checkout-order-details-wrap">
              <table className="table">
                <tbody>
                  {order.items?.map((item) => (
                    <tr key={item.id}>
                      <td>
                        {item.title} × {item.quantity}
                      </td>
                      <td className="text-end">
                        {formatAmount((item.unit_price || 0) * item.quantity)}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <th>Total</th>
                    <td className="text-end">{formatAmount(order.total)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="text-center mt-4">
              <Link href="/product" className="btn">
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
