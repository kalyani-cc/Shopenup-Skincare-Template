"use client"

import React, { useEffect, useState, useMemo, useCallback, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { twJoin } from "tailwind-merge"
import { convertToLocale } from "@lib/util/money"
import ErrorMessage from "@modules/checkout/components/error-message"
import { Button } from "@components/Button"
import {
  UiRadio,
  UiRadioBox,
  UiRadioGroup,
  UiRadioLabel,
} from "@components/ui/Radio"
import { UiCheckboxCard } from "@components/ui/Checkbox"
import { useCartShippingMethods, useSetShippingMethod } from "hooks/cart"
import { StoreCart } from "@shopenup/types"
import { getShiprocketFulfillmentOptions } from "@lib/shopenup/fulfillment"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { sdk } from "@lib/config"

interface FulfillmentOption {
  id: string
  name: string
  amount: number
  data: {
    courier_company_id: string
    courier_name: string
    estimated_delivery_days: number
    rate: number
    is_recommended?: boolean
  }
  displayLabel?: string
}

const Shipping = ({ cart }: { cart: StoreCart }) => {
  const [error, setError] = useState<string | null>(null)
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null)
  const [hasUnavailableProducts, setHasUnavailableProducts] = useState(false)
  const searchParams = useSearchParams()
  const router = useRouter()
  const queryClient = useQueryClient()

  const isOpen = searchParams ? searchParams.get("step") === "shipping" : false

 // Check for unavailable products from localStorage
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('unavailable_products')
        if (stored) {
          const data = JSON.parse(stored)
          // Check if data is still valid (less than 10 minutes old)
          if (Date.now() - data.timestamp < 10 * 60 * 1000) {
            setHasUnavailableProducts(data.products && data.products.length > 0)
          } else {
            setHasUnavailableProducts(false)
            localStorage.removeItem('unavailable_products')
          }
        } else {
          setHasUnavailableProducts(false)
        }
      } catch {
        setHasUnavailableProducts(false)
      }
    }
  }, [isOpen])

  // Reset selected option if shipping methods are cleared (e.g., due to pincode change)
  React.useEffect(() => {
    if (!cart.shipping_methods || cart.shipping_methods.length === 0) {
      setSelectedOptionId(null)
    }
  }, [cart.shipping_methods])
  const { data: availableShippingMethods } = useCartShippingMethods(cart.id)
  const availabilityData = useMemo(() => {
    // if (typeof window === 'undefined') return null
    try {
      const stored = localStorage.getItem('checkout_availability_data')
      if (stored) {
        const data = JSON.parse(stored)
        // Check if data is still valid (less than 10 minutes old)
        if (Date.now() - data.timestamp < 10 * 60 * 1000) {
          return data
        }
      }
      return null
    } catch {
      return null
    }
  }, [isOpen])
  // Find the dynamic Shiprocket shipping option filtered by stock_location_id from product availability
  const dynamicShippingOption = availableShippingMethods?.filter(
    (method) => {
      const isShiprocket = method.provider_id === "shiprocket_shiprocket" || method.provider_id === "shiprocket"
      if (!isShiprocket) return false
      
      // If we have stock_location_id from product availability, filter by it
      if (availabilityData?.stock_location_id) {
        const methodStockLocationId = (method as any)?.service_zone.fulfillment_set.location.id
        return methodStockLocationId === availabilityData.stock_location_id
      }
      
      // If no stock_location_id in availability data, return all Shiprocket options
      return true
    }
  )

   const { mutateAsync: setShippingMethodAsync, mutate: setShippingMethod, isPending } = useSetShippingMethod(
    { cartId: cart.id },
    {
      onSuccess: () => {
        setError(null)
      },
      onError: (err) => {
        setError(err.message || "Failed to set shipping method")
      }
    }
  )

  // Get availability data from localStorage


  // Prepare items for fulfillment options API
  const fulfillmentRequestData = useMemo(() => {
    if (!cart?.items || !cart?.shipping_address) return null

    const items = cart.items.map((item) => ({
      variant_id: item.variant_id,
      quantity: item.quantity,
      weight: (item.variant?.product as any)?.weight,
      title: item.title,
      sku: (item.variant?.product as any)?.sku,
    }))

    return {
      items,
      shipping_address: {
        address_1: cart.shipping_address.address_1,
        address_2: cart.shipping_address.address_2,
        city: cart.shipping_address.city,
        country_code: cart.shipping_address.country_code,
        province: cart.shipping_address.province,
        postal_code: cart.shipping_address.postal_code,
        phone: cart.shipping_address.phone,
      },
      stock_pincode: availabilityData?.stock_pincode,
      stock_location_id: availabilityData?.stock_location_id,
    }
  }, [cart, availabilityData])

  // Track cart items signature to detect changes
  const cartItemsSignature = useMemo(() => {
    if (!cart?.items) return ''
    return cart.items.map(item => `${item.variant_id}-${item.quantity}`).sort().join(',')
  }, [cart?.items])
  
  // Track previous items signature
  const [previousItemsSignature, setPreviousItemsSignature] = useState<string>('')
  
  // Track postal code to detect address changes (similar to address change logic)
  const currentPostalCode = cart?.shipping_address?.postal_code || ''
  const [previousPostalCode, setPreviousPostalCode] = useState<string>('')
  const addressChanged = currentPostalCode !== previousPostalCode && previousPostalCode !== ''
  
  // Track if shipping method was previously set
  const hasShippingMethod = cart?.shipping_methods && cart.shipping_methods.length > 0
  const itemsChanged = cartItemsSignature !== previousItemsSignature && previousItemsSignature !== ''
  
  // Combined flag: either items or address changed
  const shouldClearShipping = itemsChanged || addressChanged

  // Fetch Shiprocket fulfillment options
  // Include cart items signature in query key to refetch when items change
  const { data: shiprocketOptions, isLoading: isLoadingOptions, error: optionsError } = useQuery<FulfillmentOption[]>({
    queryKey: [
      'shiprocket-fulfillment-options', 
      cart.id, 
      cart.shipping_address?.postal_code, 
      availabilityData?.stock_pincode,
      cartItemsSignature // Include items signature to detect changes
    ],
    queryFn: async () => {
      if (!fulfillmentRequestData) return []
      const options = await getShiprocketFulfillmentOptions(fulfillmentRequestData)
      
      // Filter out Indian Post from options
      const filteredOptions = (options as FulfillmentOption[]).filter(option => {
        const courierName = option.data?.courier_name || ''
        const courierCompanyId = String(option.data?.courier_company_id || '').toLowerCase()
        const isIndianPost = courierName.toLowerCase().includes('indian post') || 
                            courierName.toLowerCase().includes('india post') ||
                            courierName.toLowerCase().includes('post office') ||
                            courierName.toLowerCase().includes('indianpost') ||
                            courierCompanyId.includes('indian_post') ||
                            courierCompanyId.includes('india_post') ||
                            courierCompanyId.includes('indianpost')
        
       
        
        return !isIndianPost
      })
      
      if (filteredOptions.length !== (options as FulfillmentOption[]).length) {
       
      }
      
      // Sort by price to ensure correct labeling
      const sortedByPrice = [...filteredOptions].sort((a, b) => {
        const priceA = a.amount || a.data?.rate || 0
        const priceB = b.amount || b.data?.rate || 0
        return priceA - priceB
      })
      
      // Re-label options to ensure we have Recommended, Lowest, and Highest
      // Take top 3 options (or all if less than 3)
      const topOptions = sortedByPrice.slice(0, 3)
      
      // Find recommended option (by displayLabel or is_recommended flag)
      const recommendedOption = filteredOptions.find(opt => 
        opt.displayLabel === "Recommended by Shiprocket" || 
        opt.data?.is_recommended === true
      ) || topOptions[0] // Fallback to first option if no recommended found
      
      // Find lowest and highest from filtered options
      const lowestOption = sortedByPrice[0] // First after sorting (lowest price)
      const highestOption = sortedByPrice[sortedByPrice.length - 1] // Last after sorting (highest price)
      
      // Re-label the options
      const relabeledOptions = filteredOptions.map(option => {
        // If this is the recommended option, keep it as recommended
        if (option.id === recommendedOption.id) {
          return {
            ...option,
            displayLabel: "Recommended by Shiprocket"
          }
        }
        
        // If this is the lowest (and not recommended), label as Lowest
        if (option.id === lowestOption.id && option.id !== recommendedOption.id) {
          return {
            ...option,
            displayLabel: "Lowest Price"
          }
        }
        
        // If this is the highest (and not recommended), label as Highest
        if (option.id === highestOption.id && option.id !== recommendedOption.id) {
          return {
            ...option,
            displayLabel: "Highest Price"
          }
        }
        
        // Keep existing label or default
        return option
      })
      
      // Ensure we return exactly 3 options if available, prioritizing: Recommended, Lowest, Highest
      const finalOptions: FulfillmentOption[] = []
      
      // Add recommended first
      if (recommendedOption) {
        finalOptions.push(relabeledOptions.find(opt => opt.id === recommendedOption.id) || recommendedOption)
      }
      
      // Add lowest (if not already added as recommended)
      if (lowestOption && lowestOption.id !== recommendedOption.id && finalOptions.length < 3) {
        finalOptions.push(relabeledOptions.find(opt => opt.id === lowestOption.id) || lowestOption)
      }
      
      // Add highest (if not already added)
      if (highestOption && highestOption.id !== recommendedOption.id && highestOption.id !== lowestOption.id && finalOptions.length < 3) {
        finalOptions.push(relabeledOptions.find(opt => opt.id === highestOption.id) || highestOption)
      }
      
      // Fill remaining slots with next cheapest options
      for (const option of sortedByPrice) {
        if (finalOptions.length >= 3) break
        if (!finalOptions.some(opt => opt.id === option.id)) {
          finalOptions.push(option)
        }
      }
      
      
      
      return finalOptions
    },
    enabled: isOpen && !!fulfillmentRequestData && !!cart.shipping_address?.postal_code && !!dynamicShippingOption && dynamicShippingOption.length > 0,
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 1,
  })


  // Set selected option from cart - check metadata first, then match by courier data
  // BUT: Skip restoration if items or address changed (we'll auto-select recommended instead)
  useEffect(() => {
    if (!shiprocketOptions || shiprocketOptions.length === 0) {
      return
    }

    // If items or address changed, don't restore old selection - let auto-select handle it
    if (shouldClearShipping) {
      return
    }

    // Priority 1: Check cart metadata for selected shipping option
    const metadataOption = cart.metadata?.selected_shipping_option as any
    if (metadataOption?.fulfillment_option_id) {
      const matchingOption = shiprocketOptions.find(
        (option) => option.id === metadataOption.fulfillment_option_id
      )
      
      if (matchingOption) {
        setSelectedOptionId(matchingOption.id)
        return
      }
    }

    // Priority 2: Check if cart has a shipping method and match by courier data
    const savedShippingMethod = cart.shipping_methods?.[0]
    if (!savedShippingMethod) {
      return
    }

    // Get courier data from saved shipping method
    const savedCourierData = savedShippingMethod.data as any
    const savedCourierId = savedCourierData?.courier_company_id || savedCourierData?.courier_id

    if (!savedCourierId) {
      // If no courier ID, try to match by shipping_option_id (for non-shiprocket methods)
      if (savedShippingMethod.shipping_option_id) {
        setSelectedOptionId(savedShippingMethod.shipping_option_id)
      }
      return
    }

    // Find matching fulfillment option by courier_company_id
    const matchingOption = shiprocketOptions.find(
      (option) => 
        option.data?.courier_company_id === savedCourierId ||
        String(option.data?.courier_company_id) === String(savedCourierId)
    )

    if (matchingOption) {
      setSelectedOptionId(matchingOption.id)
    } else {
    }
  }, [cart.shipping_methods, cart.metadata, shiprocketOptions, shouldClearShipping, itemsChanged, addressChanged, previousPostalCode, currentPostalCode])

  useEffect(() => {
    setError(null)
  }, [isOpen])
  
  const handleSubmit = () => {
    if (!selectedOptionId) {
      setError("Please select a shipping option")
      return
    }
    router.push("/checkout?step=payment", { scroll: false })
  }

  const handleSelectOption = useCallback(async (option: FulfillmentOption) => {
    if (!dynamicShippingOption || dynamicShippingOption.length === 0) {
      setError("Shipping option not available. Please refresh the page.")
      return
    }
    setSelectedOptionId(option.id)
    setError(null)
    
    // Use the dynamic shipping option ID from the regular shipping methods (use first matching option)
    const shippingOptionId = dynamicShippingOption[0]?.id
    
    // Determine rupee amount (try multiple sources)
    const priceInRupees =
      option.amount ||
      option.data?.rate ||
      0

    // Convert to paise (smallest currency unit)
    const priceInPaise = Math.round(priceInRupees * 100)

    // Determine choice label based on displayLabel
    let choice: "recommended" | "highest" | "lowest" = "recommended"
    const displayLabel = option.displayLabel || ""
    if (displayLabel.includes("Highest")) {
      choice = "highest"
    } else if (displayLabel.includes("Lowest")) {
      choice = "lowest"
    } else if (displayLabel.includes("Recommended")) {
      choice = "recommended"
    }

    // Get product availability data from localStorage
    const productAvailability = availabilityData

    // Build shipping data according to the required structure
    const shippingData: Record<string, any> = {
      shiprocket_price: priceInPaise,
      shiprocket_choice: choice,
      courier_company_id: option.data?.courier_company_id,
      courier_company_name: option.data?.courier_name,
      stock_location_id: productAvailability?.stock_location_id,
      stock_location_name: productAvailability?.stock_location_name,
      stock_pincode: productAvailability?.stock_pincode,
    }

    // Add the shipping_option_id so backend knows which option to tie the price to
    const payloadForCalc = {
      ...shippingData,
      shipping_option_id: shippingOptionId,
    }

    // Call calculate endpoint first (Medusa recommended flow)
    try {

      await sdk.client.fetch(
        `/store/shipping-options/${shippingOptionId}/calculate`,
        {
          method: "POST",
          body: {
            cart_id: cart.id,
            data: payloadForCalc,
          },
        }
      )

    } catch (calcError: any) {
      // Log but continue to attempt to add shipping method (fallback)
      console.warn("[Shipping] Calculate API failed, will try to add shipping method anyway", calcError)
    }

    // Try adding the shipping method
    try {
      await setShippingMethodAsync({
        shippingMethodId: shippingOptionId,
        data: {
          ...shippingData,
          shipping_option_id: shippingOptionId,
          courier_response: option, // keep raw option for debugging if backend accepts it
        },
      })

        // Store selected shipping option details in cart metadata for persistence
        // Also store cart items signature and postal code to detect changes later
        try {
          const selectedOptionMetadata = {
            fulfillment_option_id: option.id,
            courier_company_id: option.data?.courier_company_id,
            courier_name: option.data?.courier_name,
            rate: option.data?.rate,
            amount: option.amount,
            estimated_delivery_days: option.data?.estimated_delivery_days,
            displayLabel: option.displayLabel,
            is_recommended: option.data?.is_recommended,
            selected_at: new Date().toISOString(),
          }

          // Calculate current cart items signature
          const currentItemsSig = cart?.items 
            ? cart.items.map(item => `${item.variant_id}-${item.quantity}`).sort().join(',')
            : ''

          await sdk.client.fetch(`/store/carts/${cart.id}`, {
            method: "POST",
            body: {
              metadata: {
                ...cart.metadata,
                selected_shipping_option: selectedOptionMetadata,
                stock_location_id: productAvailability?.stock_location_id,
                cart_items_signature: currentItemsSig, // Store to detect changes
                shipping_postal_code: cart.shipping_address?.postal_code || '', // Store to detect address changes
              },
            },
          })

      } catch (metadataError: any) {
        console.warn("[Shipping] Failed to store shipping option in metadata:", metadataError)
        // Don't fail the whole operation if metadata update fails
      }
      
      // Wait a bit for backend to process the shipping method
      await new Promise(resolve => setTimeout(resolve, 300))
      
      // Immediately invalidate and refetch cart to update totals
      await queryClient.invalidateQueries({ queryKey: ["cart"] })
      await queryClient.refetchQueries({ queryKey: ["cart"] })
      
    } catch (error: any) {
      console.error("[Shipping] Failed to add shipping method:", error)
      setError(error.message || "Failed to set shipping method")
    }
  }, [dynamicShippingOption, availabilityData, cart.id, cart.metadata, setShippingMethodAsync, queryClient])

  // Auto-select recommended option when cart items or address change and rates are recalculated
  useEffect(() => {
    // Only auto-select if:
    // 1. Shipping step is open
    // 2. Items or address changed
    // 3. New options are loaded
    // 4. No shipping method is currently set (check cart directly)
    // 5. No option is currently selected (or was just cleared)
    if (
      !isOpen ||
      !shouldClearShipping ||
      !shiprocketOptions ||
      shiprocketOptions.length === 0 ||
      (cart.shipping_methods && cart.shipping_methods.length > 0)
    ) {
      return
    }

    // Don't auto-select if user has manually selected something after items changed
    // But allow if selectedOptionId is null (was cleared)
    if (selectedOptionId) {
      // Check if this is a manual selection by checking if it matches any option
      const currentOption = shiprocketOptions.find(opt => opt.id === selectedOptionId)
      if (currentOption) {
        // User manually selected, don't override
        return
      }
    }

    // Find the recommended option
    const recommendedOption = shiprocketOptions.find(
      (option) => 
        option.displayLabel === "Recommended by Shiprocket" ||
        option.data?.is_recommended === true
    )

    if (recommendedOption) {
      // Automatically select and apply the recommended option
      handleSelectOption(recommendedOption)
    }
  }, [shiprocketOptions, shouldClearShipping, isOpen, cart.shipping_methods, selectedOptionId, cartItemsSignature, previousItemsSignature, handleSelectOption, itemsChanged, addressChanged, previousPostalCode, currentPostalCode])

  // Initialize previous signatures when shipping step opens for the first time
  // Also check if cart items changed since shipping method was set (by comparing with stored metadata)
  useEffect(() => {
    if (!isOpen) return

    // Get stored cart items signature from metadata (set when shipping method was selected)
    const storedItemsSignature = cart.metadata?.cart_items_signature as string | undefined
    const storedPostalCode = cart.metadata?.shipping_postal_code as string | undefined

    // If we have a shipping method, check if items or address changed
    if (hasShippingMethod) {
      // Check if items changed by comparing with stored signature
      const itemsChangedSinceShippingSet = storedItemsSignature && storedItemsSignature !== cartItemsSignature
      // Check if address changed by comparing with stored postal code
      const addressChangedSinceShippingSet = storedPostalCode && storedPostalCode !== currentPostalCode

      if (itemsChangedSinceShippingSet || addressChangedSinceShippingSet) {
        // Set previous signatures to stored values to trigger clearing
        if (itemsChangedSinceShippingSet && storedItemsSignature && !previousItemsSignature) {
          setPreviousItemsSignature(storedItemsSignature)
        }
        if (addressChangedSinceShippingSet && storedPostalCode && !previousPostalCode) {
          setPreviousPostalCode(storedPostalCode)
        }
      } else {
        // Initialize previous signatures if not set
        if (!previousItemsSignature && cartItemsSignature) {
          setPreviousItemsSignature(cartItemsSignature)
        }
        if (!previousPostalCode && currentPostalCode) {
          setPreviousPostalCode(currentPostalCode)
        }
      }
    } else {
      // No shipping method, just initialize
      if (!previousItemsSignature && cartItemsSignature) {
        setPreviousItemsSignature(cartItemsSignature)
      }
      if (!previousPostalCode && currentPostalCode) {
        setPreviousPostalCode(currentPostalCode)
      }
    }
  }, [isOpen, cart.metadata, hasShippingMethod, cartItemsSignature, currentPostalCode, previousItemsSignature, previousPostalCode])

  // Clear shipping selection when cart items or address change (similar to address change logic)
  useEffect(() => {
    // Must be on shipping step to clear
    if (!isOpen) {
      return
    }

    // If items or address changed AND there's a shipping method, clear it
    if (!shouldClearShipping || !hasShippingMethod) {
      // Update previous signatures even if we don't clear
      if (cartItemsSignature) {
        setPreviousItemsSignature(cartItemsSignature)
      }
      if (currentPostalCode) {
        setPreviousPostalCode(currentPostalCode)
      }
      return
    }

    // Clear selected option state immediately
    setSelectedOptionId(null)

    // Update previous signatures first to prevent loops
    setPreviousItemsSignature(cartItemsSignature)
    setPreviousPostalCode(currentPostalCode)

    // Clear shipping methods by calling DELETE API (same as address change)
    const clearShippingMethods = async () => {
      try {
        // Delete all shipping methods using the DELETE API endpoint
        const deleteResponse = await sdk.client.fetch<{
          success: boolean;
          cart_id: string;
          removed: string[];
          error?: string;
        }>(`/store/carts/${cart.id}/shipping-methods`, {
          method: "DELETE",
        })

        if (deleteResponse.success) {
          // Update cart metadata to clear selected shipping option
          await sdk.client.fetch(`/store/carts/${cart.id}`, {
            method: "POST",
            body: {
              metadata: {
                ...cart.metadata,
                selected_shipping_option: null,
              },
            },
          })
          
          // Reset local state
          setSelectedOptionId(null)
          
          // Invalidate cart queries to refresh totals without shipping
          await queryClient.invalidateQueries({ queryKey: ["cart"] })
          await queryClient.invalidateQueries({ queryKey: ["shipping-methods"] })
          
          // Wait a bit for backend to process
          await new Promise(resolve => setTimeout(resolve, 300))
          
          // Refetch cart to get updated totals without shipping
          await queryClient.refetchQueries({ queryKey: ["cart"] })
          
        } else {
          throw new Error(deleteResponse.error || 'Failed to remove shipping methods')
        }
      } catch (clearError: any) {
        console.warn('[Shipping] ⚠️ Failed to clear shipping method:', clearError)
        // Reset local state anyway
        setSelectedOptionId(null)
        setError("Cart items or address changed. Please select a shipping option again.")
      }
    }

    clearShippingMethods()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartItemsSignature, hasShippingMethod, isOpen, previousItemsSignature, currentPostalCode, previousPostalCode, shouldClearShipping])

  return (
    <>
      <div className="flex justify-between mb-6 md:mb-8 border-t border-grayscale-200 pt-8 mt-8">
        <div>
          <p
            className={twJoin(
              "transition-fontWeight duration-75 text-gray-900 font-semibold",
              isOpen && "font-semibold"
            )}
          >
            3. Shipping
          </p>
        </div>
        {!isOpen &&
          cart?.shipping_address &&
          cart?.billing_address &&
          cart?.email && (
            <Button
              variant="link"
              onPress={() => {
                router.push("/checkout?step=shipping", { scroll: false })
              }}
               className={"text-gray-900"}
               isDisabled={hasUnavailableProducts}
            >
              Change
            </Button>
          )}
      </div>
      {isOpen ? (
                <div>
          {/* Show error message if products are unavailable */}
          {hasUnavailableProducts && (
            <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 mb-6 shadow-md">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-red-900 mb-2">
                    ⚠️ Product Availability Alert
                  </h3>
                  <p className="text-red-800 mb-3">
                    Some products in your cart are not available for your shipping address. Please go back and change your shipping address or remove unavailable products from your cart.
                  </p>
                  <div className="flex gap-3">
                    <Button
                      onPress={() => {
                        router.push("/checkout?step=delivery")
                      }}
                      className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
                    >
                      Change Address
                    </Button>
                    <Button
                      onPress={() => {
                        router.push("/cart")
                      }}
                      variant="outline"
                      className="border-red-600 text-red-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-red-50 transition-colors"
                    >
                      Go to Cart
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {!dynamicShippingOption || dynamicShippingOption.length === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <p className="text-yellow-800 text-sm">
                Shipping options are being configured. Please wait...
              </p>
            </div>
          ) : isLoadingOptions ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#000000] mx-auto mb-2"></div>
                <p className="text-gray-600 text-sm">Loading shipping options...</p>
              </div>
            </div>
          ) : optionsError ? (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-red-800 text-sm">
                Failed to load shipping options. Please try again.
              </p>
            </div>
          ) : !shiprocketOptions || shiprocketOptions.length === 0 ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <p className="text-yellow-800 text-sm">
                No shipping options available for your location. Please contact us for further assistance.
              </p>
            </div>
        ) : (
          <div>
            <div className="flex flex-col gap-4 mb-8">
             {shiprocketOptions.map((option) => {
                // Match by fulfillment option ID or by courier_company_id if shipping method is saved
                const savedShippingMethod = cart.shipping_methods?.[0]
                const savedCourierData = savedShippingMethod?.data as any
                const savedCourierId = savedCourierData?.courier_company_id || savedCourierData?.courier_id
                
                const isSelected = selectedOptionId === option.id || 
                  (savedCourierId && (
                    option.data?.courier_company_id === savedCourierId ||
                    String(option.data?.courier_company_id) === String(savedCourierId)
                  ))
                return (
                  <UiCheckboxCard
                    key={option.id}
                    isSelected={isSelected}
                    onPress={() => !hasUnavailableProducts && handleSelectOption(option)}
                    isDisabled={hasUnavailableProducts}
                   className={`transition-all duration-300 hover:scale-[1.02] cursor-pointer ${
                      isSelected ? 'ring-2 ring-[#000000]/20 bg-[#000000]/5' : ''
                    } ${hasUnavailableProducts ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col">
                          <h3 className="font-semibold text-gray-900 text-lg">
                             {option.displayLabel || option.name}
                          </h3>
                           {/* {option.data.is_recommended && (
                              <span className="bg-[#000000] text-white text-xs px-2 py-0.5 rounded-full">
                                Recommended
                              </span>
                            )} */}
                          {/* <p className="text-sm text-gray-600">
                            {option.name === 'Standard Shipping' ? 'Standard delivery service' : 'Express delivery service'}
                          </p> */}
                          {option.data.estimated_delivery_days > 0 && (
                            <p className="text-sm text-gray-600 mt-1">
                              {option.data.estimated_delivery_days} to {option.data.estimated_delivery_days + 1} days
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">🚚</span>
                        <div className="text-right">
                          <div className="font-semibold text-gray-900 text-lg">
                            {convertToLocale({
                              amount: option.amount,
                              currency_code: cart?.currency_code || 'INR',
                            })}
                          </div>
                        </div>
                        {isSelected && (
                          <div className="w-2 h-2 bg-gray-900 rounded-full"></div>
                        )}
                      </div>
                    </div>
                  </UiCheckboxCard>
                )
              })}
            </div>
            </div>
        )}
            <ErrorMessage error={error} />

            <Button
              onPress={handleSubmit}
              isLoading={isPending}
              isDisabled={!selectedOptionId || isPending || hasUnavailableProducts || !cart.shipping_methods || cart.shipping_methods.length === 0}
              className={"bg-gray-900 text-white px-2 xl:px-3 py-1 xl:py-2 rounded-md text-xs xl:text-sm font-medium hover:bg-gray-800 transition-colors"}
            >
               {hasUnavailableProducts 
              ? 'Products Unavailable' 
              : (!cart.shipping_methods || cart.shipping_methods.length === 0) 
                ? 'Please Select Shipping' 
                : 'Next'}
            </Button>
          </div>
        )
       : null}
      {!isOpen && cart && cart.shipping_methods && cart.shipping_methods.length > 0 && (
        <ul className="flex max-sm:flex-col flex-wrap gap-y-2 gap-x-28">
          <li className="text-grayscale-500">Shipping : </li>
          <li className="text-grayscale-600 ml-2">
            Shipping method selected
          </li>
        </ul>
      )}
    </>
  )
}

export default Shipping
