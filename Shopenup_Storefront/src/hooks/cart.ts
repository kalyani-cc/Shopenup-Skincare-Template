import React from "react"
import {
  addToCart,
  applyPromotions,
  clearCheckoutData,
  clearCart,
  deleteLineItem,
  getCartQuantity,
  getPaymentMethod,
  initiatePaymentSession,
  placeOrder,
  retrieveCart,
  setAddresses,
  setEmail,
  setPaymentMethod,
  setShippingMethod,
  updateLineItem,
  updateRegion,
} from "@lib/shopenup/cart"
import { listCartShippingMethods } from "@lib/shopenup/fulfillment"
import { listCartPaymentMethods } from "@lib/shopenup/payment"
import { HttpTypes } from "@shopenup/types"
import {
  useMutation,
  UseMutationOptions,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { z } from "zod"
import { useAppContext } from "@context/AppContext"

export const useCart = ({ enabled }: { enabled: boolean }) => {
  return useQuery({
    queryKey: ["cart"],
    queryFn: async () => {
      // When displaying cart, we want enrichment (skipEnrichment = false)
      const res = await retrieveCart(false)
      return res
    },
    enabled,
    retry: 3, // Retry up to 3 times
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
    // Reduce refetch frequency to avoid CORS issues
    refetchOnWindowFocus: false,
    // Reduce refetch interval to every 5 minutes instead of 30 seconds
    refetchInterval: 300000,
    // Cache for 2 minutes to reduce API calls
    staleTime: 120000,
    // Enable refetch on mount to ensure we get fresh data
    refetchOnMount: true,
    // Refetch when the component becomes visible again
    refetchOnReconnect: true,
  })
}

// Custom hook that ensures cart count is always synchronized with context
export const useCartWithSync = ({ enabled }: { enabled: boolean }) => {
  const { updateCartCount } = useAppContext()
  const cartQuery = useCart({ enabled })
  
  // Update context whenever cart data changes
  React.useEffect(() => {
    if (updateCartCount) {
      if (cartQuery.data?.items) {
        const count = cartQuery.data.items.reduce((sum, item) => sum + item.quantity, 0)
        updateCartCount(count)
      } else {
        // Cart is empty or null, set count to 0
        updateCartCount(0)
      }
    }
  }, [cartQuery.data, updateCartCount])
  
  return cartQuery
}

export const useCartQuantity = () => {
  return useQuery({
    queryKey: ["cart", "cart-quantity"],
    queryFn: async () => {
      const res = await getCartQuantity()
      return res
    },

  })
}

export const useCartShippingMethods = (cartId: string) => {
  return useQuery({
    queryKey: ['shipping-methods', cartId],
    queryFn: async () => {
      const res = await listCartShippingMethods(cartId)
      return res
    },
    enabled: !!cartId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (garbage collection time)
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    retry: 2,
    // Add network mode to prevent duplicate requests
    networkMode: 'online',
    // Add structural sharing to prevent unnecessary re-renders
    structuralSharing: true,
  })
}

export const useCartPaymentMethods = (regionId: string) => {
  return useQuery({
    queryKey: ['payment-methods', regionId],
    queryFn: async () => {
      const res = await listCartPaymentMethods(regionId)
      return res
    },
    retry: (failureCount, error) => {
      console.error('🔄 Payment methods query retry:', failureCount, error)
      return failureCount < 2
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  })
}

export const useUpdateLineItem = (
  options?: UseMutationOptions<
    void,
    Error,
    { lineId: string; quantity: number },
    unknown
  >
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: ["cart-update-line-item"],
    mutationFn: async (payload: { lineId: string; quantity: number }) => {
      const response = await updateLineItem({
        lineId: payload.lineId,
        quantity: payload.quantity,
      })
      return response
    },
    onSuccess: async function (...args) {
      await queryClient.invalidateQueries({
        exact: false,
        queryKey: ["cart"],
      })

      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}

export const useDeleteLineItem = (
  options?: UseMutationOptions<void, Error, { lineId: string; itemsCount?: number }, unknown>
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["cart-delete-line-item"],
    mutationFn: async (payload: { lineId: string; itemsCount?: number }) => {
      const response = await deleteLineItem(payload.lineId, payload.itemsCount)

      return response
    },
    onSuccess: async function (...args) {
      await queryClient.invalidateQueries({
        exact: false,
        queryKey: ["cart"],
      })

      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}

type AddLineItemContext = {
  previousCart: unknown
}

export const useAddLineItem = (
  options?: UseMutationOptions<
    HttpTypes.StoreCart | null | undefined,
    Error,
    { variantId: string; quantity: number; countryCode: string | undefined },
    AddLineItemContext
  >
) => {
  const queryClient = useQueryClient()
  const { updateCartCount } = useAppContext()

  return useMutation({
    mutationKey: ["cart-add-line-item"],
    mutationFn: async (payload: {
      variantId: string
      quantity: number
      countryCode: string | undefined
    }) => {
      const response = await addToCart({ ...payload })

      return response
    },
    onMutate: async (payload): Promise<AddLineItemContext> => {
      // Cancel any outgoing refetches to avoid overwriting optimistic update
      await queryClient.cancelQueries({ queryKey: ["cart"] })

      // Snapshot the previous cart value
      const previousCart = queryClient.getQueryData<HttpTypes.StoreCart>(["cart"])

      // Optimistically update the cart query data immediately
      // This will trigger useCartWithSync to update the count in real-time
      const currentCart = queryClient.getQueryData<HttpTypes.StoreCart>(["cart"])
      
      if (currentCart) {
        // Check if item with this variant already exists
        const existingItemIndex = currentCart.items?.findIndex(
          (item) => item.variant_id === payload.variantId
        ) ?? -1

        let optimisticItems: HttpTypes.StoreCartLineItem[]
        
        if (existingItemIndex >= 0 && currentCart.items) {
          // Item exists - increase quantity
          optimisticItems = [...currentCart.items]
          optimisticItems[existingItemIndex] = {
            ...optimisticItems[existingItemIndex],
            quantity: (optimisticItems[existingItemIndex].quantity || 0) + payload.quantity,
          }
        } else {
          // New item - add to cart
          optimisticItems = [
            ...(currentCart.items || []),
            {
              id: `temp-${Date.now()}`, // Temporary ID
              variant_id: payload.variantId,
              quantity: payload.quantity,
              unit_price: 0, // Will be updated on refetch
            } as HttpTypes.StoreCartLineItem,
          ]
        }
        
        // Create optimistic cart
        const optimisticCart: HttpTypes.StoreCart = {
          ...currentCart,
          items: optimisticItems,
        }
        
        // Update the query cache with optimistic cart
        // This triggers useCartWithSync immediately, updating the count in real-time
        queryClient.setQueryData<HttpTypes.StoreCart>(["cart"], optimisticCart)
      } else {
        // No cart yet - just update the count optimistically
        // The cart will be created by the API call
        if (updateCartCount) {
          updateCartCount(payload.quantity)
        }
      }

      // Return context with the snapshotted value
      return { previousCart: previousCart || null }
    },
    onError: (err, payload, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousCart !== null && context?.previousCart !== undefined) {
        queryClient.setQueryData<HttpTypes.StoreCart>(["cart"], context.previousCart as HttpTypes.StoreCart)
      } else {
        // If there was no previous cart, remove the optimistic cart
        queryClient.setQueryData(["cart"], null)
      }
      
      // Roll back cart count to previous value
      if (updateCartCount) {
        if (context?.previousCart) {
          const previousCart = context.previousCart as HttpTypes.StoreCart | null
          const previousCount = previousCart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0
          updateCartCount(previousCount)
        } else {
          updateCartCount(0)
        }
      }
      
      options?.onError?.(err, payload, context)
    },
    onSuccess: async function (cart, ...args) {
      if (cart) {
        queryClient.setQueryData<HttpTypes.StoreCart>(["cart"], cart)
        if (updateCartCount && cart.items) {
          const count = cart.items.reduce((sum, item) => sum + item.quantity, 0)
          updateCartCount(count)
        }
      }

      await queryClient.invalidateQueries({
        exact: false,
        queryKey: ["cart"],
      })
      
      await options?.onSuccess?.(cart, ...args)
    },
    ...options,
  })
}

export const useSetShippingMethod = (
  { cartId }: { cartId: string },
  options?: UseMutationOptions<
    void,
    Error,
    { shippingMethodId: string; data?: Record<string, any> },
    unknown
  >
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: ["shipping-update", cartId],
    mutationFn: async ({ shippingMethodId, data }) => {
      const response = await setShippingMethod({
        cartId,
        shippingMethodId,
        data,
      })

      return response
    },
    onSuccess: async function (...args) {
      // Use debounced invalidation to prevent rapid API calls
      debouncedCartInvalidation(queryClient)
      
      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}


export const useClearCheckoutData = (
  options?: UseMutationOptions<
    { success: boolean; error: string | null },
    Error,
    void,
    unknown
  >
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: ["clear-checkout-data"],
    mutationFn: async () => {
      const response = await clearCheckoutData()
      return response
    },
    onSuccess: async function (...args) {
      // Invalidate all cart-related queries
      await queryClient.invalidateQueries({ queryKey: ["cart"] })
      await queryClient.invalidateQueries({ queryKey: ["shipping-methods"] })
      await queryClient.invalidateQueries({ queryKey: ["payment-methods"] })
      
      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}

type ClearCartContext = {
  previousCart: HttpTypes.StoreCart | null
}

export const useClearCart = (
  options?: UseMutationOptions<
    { success: boolean; error: string | null },
    Error,
    void,
    ClearCartContext
  >
) => {
  const queryClient = useQueryClient()
  const { updateCartCount } = useAppContext()
  
  return useMutation({
    mutationKey: ["clear-cart"],
    mutationFn: async () => {
      const response = await clearCart()
      return response
    },
    onMutate: async (): Promise<ClearCartContext> => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["cart"] })
      
      // Snapshot the previous cart
      const previousCart = queryClient.getQueryData<HttpTypes.StoreCart>(["cart"]) || null
      
      // Optimistically update the cart to empty immediately
      if (previousCart) {
        queryClient.setQueryData<HttpTypes.StoreCart>(["cart"], {
          ...previousCart,
          items: [],
        })
      }
      
      // Update cart count to 0 immediately
      if (updateCartCount) {
        updateCartCount(0)
      }
      
      return { previousCart }
    },
    onError: (err, _, context) => {
      // Roll back to previous cart on error
      if (context?.previousCart) {
        queryClient.setQueryData<HttpTypes.StoreCart>(["cart"], context.previousCart)
        // Restore cart count
        if (updateCartCount && context.previousCart.items) {
          const count = context.previousCart.items.reduce((sum, item) => sum + item.quantity, 0)
          updateCartCount(count)
        }
      }
      options?.onError?.(err, undefined, context)
    },
    onSuccess: async function (...args) {
      // Invalidate queries in parallel (non-blocking)
      queryClient.invalidateQueries({ queryKey: ["cart"] })
      queryClient.invalidateQueries({ queryKey: ["shipping-methods"] })
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] })
      
      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}

export const addressesFormSchema = z
  .object({
    shipping_address: z.object({
      first_name: z.string().min(1),
      last_name: z.string().min(1),
      company: z.string().optional().nullable(),
      address_1: z.string().min(1),
      address_2: z.string().optional().nullable(),
      city: z.string().min(1),
      postal_code: z.string().min(1),
      province: z.string().optional().nullable(),
      country_code: z.string().min(2),
      phone: z.string().optional().nullable(),
    }),
  })
  .and(
    z.discriminatedUnion("same_as_billing", [
      z.object({
        same_as_billing: z.literal("on"),
      }),
      z.object({
        same_as_billing: z.literal("off").optional(),
        billing_address: z.object({
          first_name: z.string().min(1),
          last_name: z.string().min(1),
          company: z.string().optional().nullable(),
          address_1: z.string().min(1),
          address_2: z.string().optional().nullable(),
          city: z.string().min(1),
          postal_code: z.string().min(1),
          province: z.string().optional().nullable(),
          country_code: z.string().min(2),
          phone: z.string().optional().nullable(),
        }),
      }),
    ])
  )

export const useSetShippingAddress = (
  options?: UseMutationOptions<
    { success: boolean; error: string | null },
    Error,
    z.infer<typeof addressesFormSchema>,
    unknown
  >
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["shipping-address-update"],
    mutationFn: async (payload) => {
      const response = await setAddresses(payload)
      return response
    },
    onSuccess: async function (...args) {
      // Immediately invalidate shipping-related queries when address changes
      // This ensures shipping methods are refreshed after removal
      queryClient.invalidateQueries({ queryKey: ["cart"] })
      queryClient.invalidateQueries({ queryKey: ["shipping-methods"] })
      queryClient.invalidateQueries({ queryKey: ["shiprocket-options"] })
      queryClient.invalidateQueries({ queryKey: ["payment-methods"] })
      
      // Use debounced invalidation to prevent rapid API calls
      debouncedCartInvalidation(queryClient)
      
      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}

// Debounced cart invalidation to prevent rapid API calls during step navigation
let cartInvalidationTimeout: NodeJS.Timeout | null = null
const debouncedCartInvalidation = (queryClient: any) => {
  if (cartInvalidationTimeout) {
    clearTimeout(cartInvalidationTimeout)
  }
  cartInvalidationTimeout = setTimeout(() => {
    queryClient.invalidateQueries({
      exact: false,
      queryKey: ["cart"],
    })
  }, 500) // 500ms delay to batch multiple step changes
}

export const useSetEmail = (
  options?: UseMutationOptions<
    { success: boolean; error: string | null },
    Error,
    { email: string; country_code: string },
    unknown
  >
) => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["set-email"],
    mutationFn: async (payload) => {
      const response = await setEmail(payload)
      return response
    },
    onSuccess: async function (...args) {
      // Use debounced invalidation to prevent rapid API calls
      debouncedCartInvalidation(queryClient)
      
      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}

export const useInitiatePaymentSession = (
  options?: UseMutationOptions<
    HttpTypes.StorePaymentCollectionResponse,
    Error,
    {
      providerId: string
    },
    unknown
  >
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: ["initiate-payment"],
    mutationFn: async (payload: { providerId: string }) => {
      const response = await initiatePaymentSession(payload.providerId)

      return response
    },
    onSuccess: async function (...args) {
      await queryClient.invalidateQueries({
        exact: false,
        queryKey: ["cart"],
      })

      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}

export const useSetPaymentMethod = (
  options?: UseMutationOptions<
    void,
    Error,
    { sessionId: string; token: string | null | undefined },
    unknown
  >
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: ["set-payment"],
    mutationFn: async (payload) => {
      await setPaymentMethod(payload.sessionId, payload.token)
    },
    onSuccess: async function (...args) {
      await queryClient.invalidateQueries({
        exact: false,
        queryKey: ["cart"],
      })

      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}

export const useGetPaymentMethod = (id: string | undefined) => {
  return useQuery({
    queryKey: ["payment", id],
    queryFn: async () => {
      if (!id) {
        return null
      }
      const res = await getPaymentMethod(id)
      return res
    },
  })
}

export const usePlaceOrder = (
  options?: UseMutationOptions<
    | {
        type: "cart"
        cart: HttpTypes.StoreCart
        error: {
          message: string
          name: string
          type: string
        }
      }
    | {
        type: "order"
        order: HttpTypes.StoreOrder
      }
    | null,
    Error,
    null,
    unknown
  >
) => {
  const queryClient = useQueryClient()
  const { updateCartCount } = useAppContext()
  
  return useMutation({
    mutationKey: ["place-order"],
    mutationFn: async () => {
      const response = await placeOrder()
      return response
    },
    ...options,
    onSuccess: async function (...args) {
      // Clear cart data from storage and metadata after successful order
      try {
        const { clearCartAfterOrder } = await import('@lib/shopenup/cart-sync')
        await clearCartAfterOrder()
      } catch (error) {
        console.warn('⚠️ Failed to clear cart data after order:', error)
      }
      
      // Invalidate cart queries to trigger refetch
      await queryClient.invalidateQueries({
        exact: false,
        queryKey: ["cart"],
      })
      
      // Explicitly set cart count to 0 after successful order
      if (updateCartCount) {
        updateCartCount(0)
      }

      if (options?.onSuccess) {
        try {
          await options.onSuccess(...args)
        } catch {
        }
      }
    },
  })
}

export const useApplyPromotions = (
  options?: UseMutationOptions<void, Error, string[], unknown>
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: ["apply-promotion"],
    mutationFn: async (payload) => {
      const response = await applyPromotions(payload)

      return response
    },
    onSuccess: async function (...args) {
      await queryClient.invalidateQueries({
        exact: false,
        queryKey: ["cart"],
      })

      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}

export const useUpdateRegion = (
  options?: UseMutationOptions<
    void,
    Error,
    { countryCode: string; currentPath: string },
    unknown
  >
) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationKey: ["update-region"],
    mutationFn: async ({ countryCode, currentPath }) => {
      await updateRegion(countryCode, currentPath)
    },
    onSuccess: async function (...args) {
      await queryClient.invalidateQueries({
        exact: false,
        queryKey: ["cart"],
      })
      await queryClient.invalidateQueries({
        exact: false,
        queryKey: ["regions"],
      })
      await queryClient.invalidateQueries({
        exact: false,
        queryKey: ["products"],
      })

      await options?.onSuccess?.(...args)
    },
    ...options,
  })
}
