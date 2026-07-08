"use client";

import { formatProductPrice } from "@/lib/util/product-helpers";
import { convertToLocale } from "@/lib/util/money";
import type { HttpTypes } from "@shopenup/types";

type CheckoutOrderSummaryProps = {
  cart: HttpTypes.StoreCart;
};

export default function CheckoutOrderSummary({ cart }: CheckoutOrderSummaryProps) {
  const items = cart.items ?? [];
  const currencyCode = cart.currency_code || "inr";

  const formatAmount = (amount?: number | null) => {
    if (amount == null) {
      return formatProductPrice(0);
    }

    return convertToLocale({
      amount,
      currency_code: currencyCode,
      locale: "en-IN",
    });
  };

  return (
    <div className="checkout-order-details-wrap">
      <div className="order-details-table-wrap table-responsive">
        <h2 className="title checkout-summary-title">Your order</h2>
        <table className="table">
          <thead>
            <tr>
              <th className="product-name">Product</th>
              <th className="product-total">Total</th>
            </tr>
          </thead>
          <tbody className="table-body">
            {items.map((item) => {
              const unitPrice = item.unit_price ?? 0;
              const lineTotal = unitPrice * item.quantity;
              const title =
                item.product_title || item.title || "Product";

              return (
                <tr key={item.id} className="cart-item">
                  <td className="product-name">
                    {title}{" "}
                    <span className="product-quantity">× {item.quantity}</span>
                  </td>
                  <td className="product-total">{formatAmount(lineTotal)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="table-foot">
            <tr className="cart-subtotal">
              <th>Subtotal</th>
              <td>{formatAmount(cart.subtotal)}</td>
            </tr>
            {cart.shipping_total != null && cart.shipping_total > 0 ? (
              <tr className="shipping">
                <th>Shipping</th>
                <td>{formatAmount(cart.shipping_total)}</td>
              </tr>
            ) : null}
            {cart.tax_total != null && cart.tax_total > 0 ? (
              <tr className="tax">
                <th>Tax</th>
                <td>{formatAmount(cart.tax_total)}</td>
              </tr>
            ) : null}
            {cart.discount_total != null && cart.discount_total > 0 ? (
              <tr className="discount">
                <th>Discount</th>
                <td>-{formatAmount(cart.discount_total)}</td>
              </tr>
            ) : null}
            <tr className="order-total">
              <th>Total</th>
              <td>{formatAmount(cart.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
