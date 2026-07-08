import React from 'react';
import Image from 'next/image';
import { convertToLocale } from '@lib/util/money';
import { HttpTypes } from '@shopenup/types';

interface OrderItemsMobileProps {
  order: HttpTypes.StoreOrder;
  className?: string;
}

export const OrderItemsMobile: React.FC<OrderItemsMobileProps> = ({
  order,
  className = ""
}) => {
  if (!order.items || order.items.length === 0) {
    return null;
  }

  return (
    <div className={`${className}`}>
      <div className="space-y-4">
        {order.items.map((item, index) => {
          // Use the same calculation logic as desktop table
          const subtotal = item.subtotal || 0;
          const discountAmount = item.adjustments?.reduce((sum, adj) => sum + (adj.amount || 0), 0) || 0;
          const afterDiscount = subtotal - discountAmount;
          const taxAmount = item.tax_total || 0;
          const total = item.total || 0;
          
          // Calculate tax percentage like desktop
          let taxPercentage = 0;
          if (item.tax_lines && item.tax_lines.length > 0) {
            taxPercentage = item.tax_lines.reduce((sum, taxLine) => sum + (taxLine.rate || 0), 0);
          } else {
            taxPercentage = subtotal > 0 ? ((taxAmount / subtotal) * 100) : 0;
          }
          const formattedPercentage = taxPercentage > 0 ? `${taxPercentage.toFixed(1)}%` : "0%";

          return (
            <div key={index} className="bg-white border border-[#F0F0F0] rounded-[10px] p-4">
              {/* Product Header */}
              <div className="flex items-start space-x-3 mb-4">
                <div className="w-[60px] h-[60px] relative flex-shrink-0 overflow-hidden rounded-[5px]">
                  {item.thumbnail || item.variant?.product?.thumbnail ? (
                    <Image
                      src={item.thumbnail || item.variant?.product?.thumbnail || ''}
                      alt={item.title}
                      fill
                      className="object-cover w-full h-full"
                      sizes="60px"
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                      <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <h3 className="text-[16px] font-medium text-[#222222] break-words mb-1">
                    {item.title}
                  </h3>
                  {item.variant?.options && item.variant.options.length > 0 ? (
                    <div className="text-[14px] text-[#797979] mb-1 space-y-0.5">
                      {item.variant.options
                        .filter((option) => option.value && option.value.trim() !== '')
                        .map((option) => (
                          <div key={option.id} className="capitalize">
                            <span className="font-medium">{option.option?.title || 'Option'}:</span>{' '}
                            <span className="capitalize">{option.value}</span>
                          </div>
                        ))}
                    </div>
                  ) : item.variant_title && item.variant_title !== item.title ? (
                    <p className="text-[14px] text-[#797979] mb-1">
                      Variant: {item.variant_title}
                    </p>
                  ) : null}
                  {item.variant_sku && (
                    <p className="text-[12px] text-[#999999] mb-2">
                      SKU: {item.variant_sku}
                    </p>
                  )}
                  <div className="flex items-center space-x-4 text-[14px] text-[#797979]">
                    <span>Qty: <span className="font-medium">{item.quantity}</span></span>
                    <span>Unit: <span className="font-medium">{convertToLocale({ amount: item.unit_price || 0, currency_code: order.currency_code })}</span></span>
                  </div>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-2 border-t border-[#F0F0F0] pt-3">
                <div className="flex justify-between text-[14px]">
                  <span className="text-[#797979]">Subtotal:</span>
                  <span className="font-medium text-[#222222]">
                    {convertToLocale({ amount: subtotal, currency_code: order.currency_code })}
                  </span>
                </div>
                
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[14px] text-gray-600">
                    <span>Discount:</span>
                    <span className="font-medium">-{convertToLocale({ amount: discountAmount, currency_code: order.currency_code })}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-[14px]">
                  <span className="text-[#797979]">After Discount:</span>
                  <span className="font-medium text-[#222222]">
                    {convertToLocale({ amount: afterDiscount, currency_code: order.currency_code })}
                  </span>
                </div>
                
                {taxAmount > 0 && (
                  <div className="flex justify-between text-[14px]">
                    <span className="text-[#797979]">Tax:</span>
                    <div className="flex flex-col items-end">
                      <span className="font-medium text-[#222222]">
                        {convertToLocale({ amount: taxAmount, currency_code: order.currency_code })}
                      </span>
                      <span className="text-[12px] text-[#000000]">({formattedPercentage})</span>
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between text-[16px] font-semibold border-t border-[#F0F0F0] pt-2" style={{color: '#000000'}}>
                  <span>Total:</span>
                  <span>{convertToLocale({ amount: total, currency_code: order.currency_code })}</span>
                </div>
              </div>

              {/* Tax Breakdown Details */}
              {item.tax_lines && item.tax_lines.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#F0F0F0]">
                  <h6 className="text-[12px] font-medium text-[#797979] mb-2"></h6>
                  <div className="space-y-1">
                    {item.tax_lines.map((taxLine, taxIndex) => {
                      const taxRate = taxLine.rate || 0;
                      const taxAmount = taxLine.total || 0;
                      const formattedTaxAmount = convertToLocale({ 
                        amount: taxAmount, 
                        currency_code: order.currency_code 
                      });

                      return (
                        <div key={taxIndex} className="flex justify-between items-center text-[12px] bg-gray-50 rounded px-2 py-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-[#797979]">Tax Rate:</span>
                            <span className="text-[#000000] bg-white px-1.5 py-0.5 rounded text-[10px] font-medium">
                              {taxRate.toFixed(1)}%
                            </span>
                          </div>
                          <span className="font-medium text-[#222222]">{formattedTaxAmount}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Discount Details */}
              {item.adjustments && item.adjustments.length > 0 && (
                <div className="mt-3 pt-3 border-t border-[#F0F0F0]">
                  <h6 className="text-[12px] font-medium text-[#797979] mb-2">Discount Details:</h6>
                  <div className="space-y-1">
                    {item.adjustments.map((adjustment, adjIndex) => (
                      <div key={adjIndex} className="flex justify-between items-center text-[12px] bg-gray-50 rounded px-2 py-1">
                        <span className="text-gray-700">{adjustment.description || 'Discount'}:</span>
                        <span className="font-medium text-gray-600">
                          -{convertToLocale({ amount: adjustment.amount || 0, currency_code: order.currency_code })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Order Summary Section */}
      <div className="mt-6 bg-white border border-[#F0F0F0] rounded-[10px] p-4">
        <h3 className="text-[16px] font-semibold text-[#222222] mb-4">Order Total</h3>
        
        <div className="space-y-3">
          {/* Items Subtotal */}
          <div className="flex justify-between text-[14px]">
            <span className="text-[#797979]">Items Subtotal:</span>
            <span className="font-medium text-[#222222]">
              {convertToLocale({ 
                amount: order.original_item_subtotal || order.subtotal || 0, 
                currency_code: order.currency_code 
              })}
            </span>
          </div>

          {/* Discount */}
          {((order as any).discount_subtotal || 0) > 0 && (
            <div className="flex justify-between text-[14px] text-gray-600">
              <span>Discount:</span>
              <span className="font-medium">
                -{convertToLocale({ 
                  amount: (order as any).discount_subtotal || 0, 
                  currency_code: order.currency_code 
                })}
              </span>
            </div>
          )}

          {/* After Discount */}
          <div className="flex justify-between text-[14px]">
            <span className="text-[#797979]">After Discount:</span>
            <span className="font-medium text-[#222222]">
              {convertToLocale({ 
                amount: (order.original_item_subtotal || order.subtotal || 0) - ((order as any).discount_subtotal || 0), 
                currency_code: order.currency_code 
              })}
            </span>
          </div>

          {/* Items Tax */}
          <div className="flex justify-between text-[14px]">
            <span className="text-[#797979]">Items Tax:</span>
            <span className="font-medium text-[#222222]">
              {convertToLocale({ 
                amount: order.item_tax_total || 0, 
                currency_code: order.currency_code 
              })}
            </span>
          </div>

          {/* Shipping */}
          <div className="flex justify-between text-[14px]">
            <span className="text-[#797979]">Shipping:</span>
            <span className="font-medium text-[#222222]">
              {convertToLocale({ 
                amount: order.shipping_subtotal || 0, 
                currency_code: order.currency_code 
              })}
            </span>
          </div>

          {/* Shipping Tax */}
          {(order.shipping_tax_total || 0) > 0 && (
            <div className="flex justify-between text-[14px]">
              <span className="text-[#797979]">Shipping Tax:</span>
              <span className="font-medium text-[#222222]">
                {convertToLocale({ 
                  amount: order.shipping_tax_total || 0, 
                  currency_code: order.currency_code 
                })}
              </span>
            </div>
          )}

          {/* Order Total */}
          <div className="flex justify-between text-[16px] font-bold border-t border-[#F0F0F0] pt-3" style={{color: "#000000"}}>
            <span>Order Total:</span>
            <span>{convertToLocale({ 
              amount: order.total || 0, 
              currency_code: order.currency_code 
            })}</span>
          </div>
        </div>
      </div>

      {/* Detailed Tax Breakdown - Collapsible */}
      {/* <div className="mt-4 border-t border-gray-200 bg-gray-50 rounded-lg">
        <div className="px-4 py-3">
          <details className="group">
            <summary className="cursor-pointer text-sm font-medium text-gray-700 hover:text-gray-900 flex items-center justify-between">
              <span>View Detailed Tax Breakdown</span>
              <svg className="w-5 h-5 transform group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </summary>
            <div className="mt-4 space-y-4">
              {order.items.map((item, index) => (
                <div key={index} className="bg-white rounded-lg border p-4">
                  <h5 className="text-sm font-medium text-gray-900 mb-3">{item.title}</h5>
                  
                  {item.tax_lines && item.tax_lines.length > 0 && (
                    <div className="mb-3">
                      <h6 className="text-xs font-medium text-gray-700 mb-2">Tax Breakdown:</h6>
                      <div className="space-y-1">
                        {item.tax_lines.map((taxLine, taxIndex) => {
                          const taxRate = taxLine.rate || 0;
                          const taxAmount = taxLine.total || 0;
                          const formattedTaxAmount = convertToLocale({ 
                            amount: taxAmount, 
                            currency_code: order.currency_code 
                          });

                          return (
                            <div key={taxIndex} className="flex justify-between items-center text-xs bg-gray-50 rounded px-2 py-1">
                              <div className="flex items-center space-x-2">
                                <span className="text-gray-600">{taxLine.description || taxLine.code}:</span>
                                <span className="text-gray-500 bg-white px-1.5 py-0.5 rounded text-xs">
                                  {taxRate.toFixed(1)}%
                                </span>
                              </div>
                              <span className="font-medium text-gray-900">{formattedTaxAmount}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {item.adjustments && item.adjustments.length > 0 && (
                    <div>
                      <h6 className="text-xs font-medium text-gray-700 mb-2">Discount Details:</h6>
                      <div className="space-y-1">
                        {item.adjustments.map((adjustment, adjIndex) => {
                          const adjustmentAmount = adjustment.amount || 0;
                          const formattedAdjustmentAmount = convertToLocale({ 
                            amount: adjustmentAmount, 
                            currency_code: order.currency_code 
                          });

                          return (
                            <div key={adjIndex} className="flex justify-between items-center text-xs bg-green-50 border border-green-200 rounded px-2 py-1">
                              <div className="flex items-center space-x-2">
                                <span className="text-green-700">
                                  {adjustment.description || adjustment.code || 'Discount'}:
                                </span>
                              </div>
                              <span className="font-medium text-green-800">-{formattedAdjustmentAmount}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}

              {order.shipping_methods && order.shipping_methods.length > 0 && order.shipping_methods[0].tax_lines && order.shipping_methods[0].tax_lines.length > 0 && (
                <div className="bg-white rounded-lg border p-4">
                  <h5 className="text-sm font-medium text-gray-900 mb-3">Shipping Tax Breakdown</h5>
                  <div className="space-y-1">
                    {order.shipping_methods[0].tax_lines.map((taxLine, taxIndex) => {
                      const taxRate = taxLine.rate || 0;
                      const taxAmount = taxLine.total || 0;
                      const formattedTaxAmount = convertToLocale({ 
                        amount: taxAmount, 
                        currency_code: order.currency_code 
                      });

                      return (
                        <div key={taxIndex} className="flex justify-between items-center text-xs bg-gray-50 rounded px-2 py-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-gray-600">{taxLine.description || taxLine.code}:</span>
                            <span className="text-gray-500 bg-white px-1.5 py-0.5 rounded text-xs">
                              {taxRate.toFixed(1)}%
                            </span>
                          </div>
                          <span className="font-medium text-gray-900">{formattedTaxAmount}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </details>
        </div>
      </div> */}

    </div>
  );
};
