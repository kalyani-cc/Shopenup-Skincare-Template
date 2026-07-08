import { HttpTypes } from "@shopenup/types"

export type ItemWithDeliveryStatus = HttpTypes.StoreOrderLineItem & {
  deliveredQuantity: number
  returnableQuantity: number
  isDelivered: boolean
  isReturnable: boolean
}

export const calculateReturnableQuantity = (item: HttpTypes.StoreOrderLineItem): number => {
  const deliveredQuantity = item.detail?.delivered_quantity || 0
  const returnRequestedQuantity = item.detail?.return_requested_quantity || 0
  const returnReceivedQuantity = item.detail?.return_received_quantity || 0
  const writtenOffQuantity = item.detail?.written_off_quantity || 0

  return Math.max(
    0,
    deliveredQuantity - returnRequestedQuantity - returnReceivedQuantity - writtenOffQuantity
  )
}

export const isItemReturnable = (item: HttpTypes.StoreOrderLineItem): boolean => {
  return calculateReturnableQuantity(item) > 0
}

export const hasReturnableItems = (order: HttpTypes.StoreOrder): boolean => {
  // First check if any items have returnable quantity based on detail
  const hasReturnableBasedOnDetail = order.items?.some(isItemReturnable) || false
  
  // Fallback: If order is delivered and has items, but detail is not available,
  // still consider it returnable (the return page will handle the actual check)
  if (!hasReturnableBasedOnDetail && order.fulfillment_status?.toLowerCase() === 'delivered' && order.items && order.items.length > 0) {
    // Check if any items have detail data - if not, assume returnable
    const hasDetailData = order.items.some(item => item.detail !== undefined)
    if (!hasDetailData) {
      return true // Show return button, let the return page handle validation
    }
  }
  
  return hasReturnableBasedOnDetail
}

export const enhanceItemsWithReturnStatus = (
  items: HttpTypes.StoreOrderLineItem[],
  orderFulfillmentStatus?: string | null
): ItemWithDeliveryStatus[] => {
  const isDelivered = orderFulfillmentStatus?.toLowerCase() === 'delivered'
  
  return items.map((item) => {
    const deliveredQuantity = item.detail?.delivered_quantity || 0
    const hasDetailData = item.detail !== undefined
    
    // If order is delivered but detail data is missing, assume item is returnable
    // This handles cases where the detail field isn't populated yet
    let returnableQuantity = calculateReturnableQuantity(item)
    
    if (isDelivered && !hasDetailData && returnableQuantity === 0) {
      // If order is delivered but no detail data, assume the full quantity is returnable
      // The backend will validate this when the return is submitted
      returnableQuantity = item.quantity
    }
    
    // If order is delivered, mark as returnable (backend will validate)
    // This ensures items show up even if detail data isn't perfect
    const shouldBeReturnable = isDelivered || returnableQuantity > 0

    return {
      ...item,
      deliveredQuantity: hasDetailData ? deliveredQuantity : (isDelivered ? item.quantity : 0),
      returnableQuantity: returnableQuantity > 0 ? returnableQuantity : (isDelivered && !hasDetailData ? item.quantity : 0),
      isDelivered: isDelivered || deliveredQuantity > 0,
      isReturnable: shouldBeReturnable,
    }
  })
}
