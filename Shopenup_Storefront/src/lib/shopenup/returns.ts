import { sdk } from "@lib/config"
import { getAuthHeaders, getCompleteHeaders } from "@lib/shopenup/cookies"
import shopenupError from "@lib/util/shopenup-error"
import { HttpTypes } from "@shopenup/types"
import { boolean } from "yup"

export const listReturnReasons = async () => {
  try {
    const headers = await getCompleteHeaders()
    
    const response = await sdk.client.fetch<HttpTypes.StoreReturnReasonListResponse>(
      `/store/return-reasons`,
      {
        method: "GET",
        headers,
        cache: "force-cache",
      }
    )
    
    return response.return_reasons || []
  } catch (error) {
    shopenupError(error)
    return []
  }
}

export const listOrderReturns = async (orderId: string) => {
  try {
    if (!orderId) {
      return []
    }
    const headers = await getCompleteHeaders()

    // Use Store API directly (same pattern as listReturnReasons)
    const response = await sdk.client.fetch<{ returns: any[] }>(
      `/store/custom/order-returns?order_id=${encodeURIComponent(orderId)}`,
      {
        method: "GET",
        headers,
        cache: "no-store",
      }
    )

    return Array.isArray((response as any).returns) ? (response as any).returns : []
  } catch (error) {
    // Silently fail - returns might not be available via store API
    if (process.env.NODE_ENV === 'development') {
      console.warn('Failed to fetch returns for order (store API):', error)
    }
    return []
  }
}

export const listStockLocations = async (cartId?: string) => {
  try {
    if (!cartId) {
      return []
    }

    // Use Next.js API route to fetch locations server-side (avoids CORS)
    const response = await fetch(`/api/return-locations?cart_id=${encodeURIComponent(cartId)}`, {
      method: 'GET',
      cache: 'no-store',
    })

    if (!response.ok) {
      // If API route fails, return empty array - client will extract from shipping options
      if (process.env.NODE_ENV === 'development') {
        const errorText = await response.text().catch(() => 'Unknown error')
        console.warn(`API route returned ${response.status}:`, errorText)
      }
      return []
    }

    const data = await response.json()
    return data.locations || []
  } catch (error: any) {
    // Silently fail - locations will be extracted from shipping options as fallback
    if (process.env.NODE_ENV === 'development') {
      console.warn('Failed to fetch locations from API route:', error?.message || error)
    }
    return []
  }
}

export const listReturnShippingOptions = async (cartId: string) => {
  try {
    if (!cartId) {
      return []
    }

    const headers = await getCompleteHeaders()
    
    // Fetch all shipping options for the cart, then filter for return options client-side
    // Use direct fetch to avoid boolean type issue with query parameters in SDK
    // Request rules field to check for is_return attribute
    const response = await sdk.client.fetch<HttpTypes.StoreShippingOptionListResponse>(
      `/store/shipping-options`,
      {
        method: "GET",
        query: {
          cart_id: cartId,
          // Note: is_return is filtered client-side to avoid boolean-to-string conversion issue
          fields: '*rules,*service_zone,*service_zone.fulfillment_set,*service_zone.fulfillment_set.location.id,*service_zone.fulfillment_set.location.name',
        },
        headers,
        cache: "force-cache",
      }
    )

    // Filter for return shipping options
    const allOptions = response.shipping_options || []

    const isReturnOption = (option: HttpTypes.StoreCartShippingOption) => {
      const optionAny = option as HttpTypes.StoreCartShippingOption & {
        rules?: Array<{ attribute: string; value: string | boolean; operator?: string }>
        data?: { is_return?: boolean }
      }

      if (optionAny.data?.is_return === true) {
        return true
      }

      if (optionAny.rules && Array.isArray(optionAny.rules) && optionAny.rules.length > 0) {
        return optionAny.rules.some(
          (rule) =>
            rule.attribute === "is_return" &&
            (rule.value === "true" || rule.value === true || rule.value === "True")
        )
      }

      return false
    }

    const returnOptions = allOptions.filter(isReturnOption)
    
    // If filtering by rules resulted in empty array but we have options,
    // return all options (backend will validate)
    if (returnOptions.length === 0 && allOptions.length > 0) {
      if (process.env.NODE_ENV === 'development') {
        console.warn('No return options found by rules, returning all options for backend validation')
      }
      return allOptions
    }
    
    return returnOptions
  } catch (error) {
    shopenupError(error)
    return []
  }
}

export const createReturnRequest = async (
  orderId: string,
  items: Array<{
    id: string
    quantity: number
    return_reason_id?: string
    note?: string
    images?: string[]
  }>,
  returnShippingOptionId: string,
  locationId?: string
): Promise<{
  success: boolean
  error: string | null
  return: any | null
}> => {
  try {
    if (!orderId || !items || !returnShippingOptionId) {
      return {
        success: false,
        error: "Order ID, items, and return shipping option are required",
        return: null,
      }
    }

    const headers = await getCompleteHeaders()

    // Step 1: Create the return request (without images - Medusa core)
    const response = await sdk.client.fetch<HttpTypes.StoreReturnResponse>(
      `/store/returns`,
      {
        method: "POST",
        body: {
          order_id: orderId,
          items: items.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            ...(item.return_reason_id ? { reason_id: item.return_reason_id } : {}),
            ...(item.note ? { note: item.note } : {}),
          })),
          return_shipping: {
            option_id: returnShippingOptionId,
          },
          ...(locationId ? { location_id: locationId } : {}),
        },
        headers,
      }
    )

    // Step 2: Create defect records for items with images (custom table)
    if (response.return && response.return.items) {
      const defectPromises = items
        .filter(item => item.images && item.images.length > 0) // Only items with images
        .flatMap((item) => {
          // Find the corresponding return_item_id from the created return
          const returnItem = response.return.items.find((ri: any) => ri.item_id === item.id);
          if (returnItem && returnItem.id) {
            // Create a defect record for each image
            return item.images!.map(async (imageUrl) => {
              try {
                await sdk.client.fetch(
                  `/store/custom/return-item-defects`,
                  {
                    method: "POST",
                    body: {
                      return_item_id: returnItem.id,
                      defective_quantity: item.quantity,
                      image_url: imageUrl,
                      note: item.note || null,
                    },
                    headers,
                  }
                );
              } catch (defectError: any) {
                console.error(`Failed to create defect for item ${item.id}:`, defectError);
                // Don't fail the entire return if defect creation fails
              }
            });
          }
          return [];
        });

      await Promise.all(defectPromises);
    }

    return {
      success: true,
      error: null,
      return: response.return,
    }
  } catch (error: any) {
    return {
      success: false,
      error: error?.message || "Failed to create return request",
      return: null,
    }
  }
}

export const calculatePriceForShippingOption = async (
  shippingOptionId: string,
  cartId: string
): Promise<{ id: string; amount: number } | null> => {
  try {
    const headers = await getCompleteHeaders()
    
    const response = await sdk.client.fetch<HttpTypes.StoreShippingOptionResponse>(
      `/store/shipping-options/${shippingOptionId}/calculate`,
      {
        method: "POST",
        body: {
          cart_id: cartId,
        },
        headers,
      }
    )

    return {
      id: shippingOptionId,
      amount: response.shipping_option?.amount || 0,
    }
  } catch (error) {
    shopenupError(error)
    return null
  }
}
