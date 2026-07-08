import { HttpTypes } from "@shopenup/types"
import React from "react"
import { getPricesForVariant } from "@lib/util/get-product-price"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import Thumbnail from "@modules/products/components/thumbnail"
import { LocalizedButtonLink, LocalizedLink } from "@components/LocalizedLink"

const ItemPrice: React.FC<{
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
}> = ({ item }) => {
  const {
    original_price,
    calculated_price,
    original_price_number,
    calculated_price_number,
  } = item.variant ? (getPricesForVariant(item.variant) ?? {}) : {}
  const hasReducedPrice =
    (calculated_price_number ?? 0) < (original_price_number ?? 0)

  return (
    <div>
      {hasReducedPrice ? (
        <>
          <p className="text-red-600 font-medium">{calculated_price}</p>
          <p className="text-gray-400 line-through text-sm">{original_price}</p>
        </>
      ) : (
        <p className="font-medium text-gray-900">{calculated_price}</p>
      )}
    </div>
  )
}

const CheckoutSummary = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const items = cart.items ?? []
  const numOfItems = items.length

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 lg:p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
        <LocalizedButtonLink 
          href="/cart" 
          variant="link" 
          className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Edit
        </LocalizedButtonLink>
      </div>

      {/* Items List - Hidden on mobile, shown on larger screens if needed */}
      {numOfItems > 0 && numOfItems <= 3 && (
        <div className="mb-6 space-y-4">
          {items
            .sort((a, b) => {
              return (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
            })
            .map((item) => (
              <div key={item.id} className="flex gap-3">
                <LocalizedLink
                  href={`/products/${item.variant?.product?.handle || item.variant?.product?.id}`}
                  className="flex-shrink-0"
                >
                  <Thumbnail
                    thumbnail={item.variant?.product?.thumbnail}
                    images={item.variant?.product?.images}
                    size="3/4"
                    className="w-16 h-16 rounded-lg"
                  />
                </LocalizedLink>
                <div className="flex-1 min-w-0">
                  <LocalizedLink
                    href={`/products/${item.variant?.product?.handle || item.variant?.product?.id}`}
                    className="block"
                  >
                    <p className="font-medium text-gray-900 text-sm line-clamp-2 mb-1">
                      {item.product_title}
                    </p>
                  </LocalizedLink>
                  {item.variant?.options && item.variant.options.length > 0 ? (
                    <div className=" text-gray-500 mb-1 space-y-0.5">
                      {item.variant.options
                        .filter((option) => {
                          const value = option.value || (option as any).option_value || '';
                          return value && value.toString().trim() !== '';
                        })
                        .map((option) => {
                          const value = option.value || (option as any).option_value || '';
                          return (
                            <div key={option.id} className="text-xs">
                              <span className="font-medium text-xs">{option.option?.title || 'Option'}:</span>{' '}
                              <span className="capitalize text-xs">{value}</span>
                            </div>
                          );
                        })}
                    </div>
                  ) : item.variant?.title && item.variant.title !== 'Default Variant' && item.variant.title !== item.product_title ? (
                    <p className="text-xs text-gray-500 mb-1">
                      {item.variant.title}
                    </p>
                  ) : null}
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-gray-500">
                      Qty: {item.quantity}
                    </p>
                    <ItemPrice item={item} />
                  </div>
                </div>
              </div>
            ))}
        </div>
      )}

      {/* Item Count for many items */}
      {numOfItems > 3 && (
        <div className="mb-6 pb-4 border-b border-gray-200">
          <p className="text-sm text-gray-600">
            {numOfItems} {numOfItems === 1 ? 'item' : 'items'} in your order
          </p>
        </div>
      )}

      {/* Discount Code / Voucher */}
      <div className="mb-6">
        <DiscountCode cart={cart} />
      </div>

      {/* Cart Totals */}
      <div className="pt-6 border-t border-gray-200">
        <CartTotals cart={cart} />
      </div>
    </div>
  )
}

export default CheckoutSummary
