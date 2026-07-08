"use client"

import React, { useState } from "react"
import { HttpTypes } from "@shopenup/types"

import { convertToLocale } from "@lib/util/money"

type CartTotalsProps = {
  cart: HttpTypes.StoreCart
}

const CartTotals: React.FC<CartTotalsProps> = ({ cart }) => {
  const {
    currency_code,
    total,
    tax_total,
    discount_total,
    shipping_total,
    gift_card_total,
  } = cart

  // Calculate items subtotal from cart.items
  // const itemsSubtotal = cart.items && Array.isArray(cart.items)
  //   ? cart.items.reduce((sum, item) => sum + ((item.unit_price || 0) * (item.quantity || 0)), 0)
  //   : 0;

  // // Collect all tax lines from all cart items to calculate real tax percentage
  // const allTaxLines = cart.items && Array.isArray(cart.items)
  //   ? cart.items.flatMap(item => item.tax_lines || [])
  //   : [];

  // // Group tax lines by code to avoid duplicates and sum rates
  // const uniqueTaxLines = allTaxLines.reduce((acc, taxLine) => {
  //   const code = taxLine.code || taxLine.description || 'unknown';
  //   if (!acc[code]) {
  //     acc[code] = {
  //       ...taxLine,
  //       rate: taxLine.rate || 0
  //     };
  //   }
  //   return acc;
  // }, {} as Record<string, any>);

  // // Convert to array for tax percentage calculation
  // const taxLinesArray = Object.values(uniqueTaxLines);

  // const subtotal = cart.original_item_subtotal ?? 0;
  // const shipping = cart.original_shipping_subtotal ?? 0;
  // const discount = (cart as any).discount_subtotal ?? 0;
  // const tax = tax_total ?? 0;
  // const finalTotal = total ?? 0;

  const itemsSubtotal = cart.items && Array.isArray(cart.items)
    ? cart.items.reduce((sum, item) => sum + ((item.unit_price || 0) * (item.quantity || 0)), 0)
    : 0;

  // Collect all tax lines from all cart items to calculate real tax percentage
  const allTaxLines = cart.items && Array.isArray(cart.items)
    ? cart.items.flatMap(item => item.tax_lines || [])
    : [];

  // Group tax lines by code to avoid duplicates and sum rates
  const uniqueTaxLines = allTaxLines.reduce((acc, taxLine) => {
    const code = taxLine.code || taxLine.description || 'unknown';
    if (!acc[code]) {
      acc[code] = {
        ...taxLine,
        rate: taxLine.rate || 0
      };
    }
    return acc;
  }, {} as Record<string, any>);

  // Convert to array for tax percentage calculation
  const taxLinesArray = Object.values(uniqueTaxLines);

  // Calculate the tax-exclusive amounts
  const itemsSubtotalExclTax = cart.original_item_subtotal ?? 0;
  const shippingExclTax = cart.original_shipping_subtotal ?? cart.shipping_total ?? cart.shipping_subtotal ?? 0;
  const subtotalBeforeTax = itemsSubtotalExclTax + shippingExclTax;

  // Calculate tax percentage from tax lines
  const taxPercentage = taxLinesArray.length > 0
    ? taxLinesArray.reduce((sum, taxLine) => sum + (taxLine.rate || 0), 0)
    : (subtotalBeforeTax > 0 ? ((tax_total || 0) / subtotalBeforeTax) * 100 : 0);

  const formattedTaxPercentage = taxPercentage > 0 ? `${taxPercentage.toFixed(1)}%` : "0%";
  const [showTaxTooltip, setShowTaxTooltip] = useState(false);
  const discountAmount = (cart as any).discount_subtotal ?? 0;


  return (
    <div className="space-y-3">
      <div className="flex justify-between text-sm text-gray-600">
        <span>Subtotal</span>
        <span className="font-medium text-gray-900">
          {convertToLocale({ amount: itemsSubtotalExclTax, currency_code })}
        </span>
      </div>

      {!!discount_total && (
        <div className="flex justify-between text-sm text-gray-600">
          <span>Discount</span>
          <span className="font-medium text-green-600">
            -{convertToLocale({ amount: discountAmount, currency_code })}
          </span>
        </div>
      )}

      <div className="flex justify-between text-sm text-gray-600">
        <span>Shipping</span>
        <span className="font-medium text-gray-900">
          {shippingExclTax > 0
            ? convertToLocale({ amount: shippingExclTax, currency_code })
            : <span className="text-gray-400">-</span>
          }
        </span>
      </div>

      {/* Tax section with info tooltip */}
      {tax_total && tax_total > 0 && (
        <div className="flex justify-between items-center max-lg:text-sm pt-1" >
          <div className="flex items-center gap-2 relative">
            <span className="text-gray-600">Taxes</span>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
              ({formattedTaxPercentage})
            </span>
            {/* Info icon with tooltip */}
            <div
              className="relative"
              onMouseEnter={() => setShowTaxTooltip(true)}
              onMouseLeave={() => setShowTaxTooltip(false)}
            >
              <svg
                className="w-4 h-4 text-gray-400 cursor-help hover:text-[#000000] transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              {showTaxTooltip && (
                <div
                  className="
      absolute bottom-full left-1/2 
      -translate-x-1/2 mb-3 
      px-3 py-2 
      bg-white text-gray-700 
      rounded-lg shadow-lg 
      border border-gray-200 
      whitespace-nowrap 
      text-sm
      z-50
    "
                  style={{ marginLeft: '19px' }}
                >
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-orange-500 flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 
          1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 
          001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                      />
                    </svg>

                    <span>
                      Includes TAX on item and shipping.
                    </span>
                  </div>

                  {/* Arrow */}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-3 h-3">
                    <div
                      style={{ marginLeft: '-19px' }}
                      className="
          w-full h-full 
          bg-white 
          border-l border-t border-gray-200 
          rotate-45
        "
                    ></div>
                  </div>
                </div>
              )}


            </div>
          </div>
          <span className="font-bold text-gray-900">
            {convertToLocale({ amount: tax_total, currency_code })}
          </span>
        </div>
      )}

      {!!gift_card_total && (
        <div className="flex justify-between text-sm text-gray-600">
          <span>Gift card</span>
          <span className="font-medium text-green-600">
            -{convertToLocale({ amount: gift_card_total ?? 0, currency_code })}
          </span>
        </div>
      )}

      {/* Divider */}
      <div className="border-t border-gray-200 my-2"></div>

      <div className="pt-4 border-t border-gray-200 mt-4">
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold text-gray-900">Total</span>
          <span className="text-lg font-bold text-gray-900">
            {convertToLocale({ amount: total ?? 0, currency_code })}
          </span>
        </div>
      </div>
      <div className="absolute h-full w-auto top-0 right-0 bg-black" />
    </div>
  )
}

export default CartTotals
