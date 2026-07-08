import { HttpTypes } from "@shopenup/types"
import { z } from "zod"
import { PaymentMethod } from "@stripe/stripe-js"
import { sdk } from "@lib/config"
import shopenupError from "@lib/util/shopenup-error"
import { enrichLineItems } from "@lib/util/enrich-line-items"
import {
  getCartId,
  getAuthHeaders,
  setCartId,
  getCompleteHeaders,
  removeCartId,
  setAuthToken,
  clearAllCartData
} from "@lib/shopenup/cookies"
import { getRegion } from "@lib/shopenup/regions"
import { addressesFormSchema } from "@/hooks/cart"

// Client-side compatible revalidation function
const revalidateTag = (_tag: string) => {
  // In client-side context, we'll trigger a page refresh or use other methods
  if (typeof window !== 'undefined') {
    // Optionally trigger a page refresh or use other client-side cache invalidation
  }
}

// Client-side compatible redirect function

export async function retrieveCart(skipEnrichment: boolean = false) {
  // First, check if user is logged in
  const authHeaders = await getAuthHeaders()
  const isLoggedIn = 'authorization' in authHeaders && authHeaders.authorization


  if (isLoggedIn) {
    // User is logged in - get cart ID from local storage
    const cartId = await getCartId()

    if (cartId) {
      // Try to fetch cart using stored cart ID
      const completeHeaders = await getCompleteHeaders()
      const cart = await sdk.client
        .fetch<HttpTypes.StoreCartResponse>(`/store/carts/${cartId}`, {
          headers: completeHeaders,
          cache: "no-store",
        })
        .then(({ cart }) => cart)
        .catch((error) => {
          console.error('🛒 Error fetching cart by ID:', error)
          return null
        })

      if (cart) {
        // Only enrich line items if not skipping enrichment (e.g., when displaying cart)
        if (!skipEnrichment && cart?.items && cart.items.length && cart.region_id) {
          cart.items = await enrichLineItems(cart.items, cart.region_id)
        }
        
        // If cart region doesn't have countries, fetch region separately with countries
        if (cart.region && (!cart.region.countries || cart.region.countries.length === 0)) {
          try {
            const { retrieveRegion } = await import('./regions')
            const fullRegion = await retrieveRegion(cart.region_id as string)
            if (fullRegion && fullRegion.countries) {
              cart.region.countries = fullRegion.countries
            }
          } catch (error) {
            console.warn('🛒 Could not fetch region with countries:', error)
          }
        }
        
        return cart
      }
    }

    // No cart found in storage - return null (cart will be created when user adds item)
    return null
  }

  // User is not logged in - use cart ID approach
  return await retrieveCartById(skipEnrichment)
}

// Helper function to retrieve cart by ID (for guest users)
async function retrieveCartById(skipEnrichment: boolean = false) {
  const cartId = await getCartId()

  if (!cartId) {
    return null
  }
  
  const cart = await sdk.client
    .fetch<HttpTypes.StoreCartResponse>(`/store/carts/${cartId}`, {
      next: { tags: ["cart"] },
      headers: { ...(await getCompleteHeaders()) },
      cache: "no-store",
    })
    .then(({ cart }) => {
      return cart
    })
    .catch((error) => {
      console.error('🛒 Error fetching cart by ID:', error)
      return null
    })

  if (cart) {
    if (!skipEnrichment && cart?.items && cart.items.length && cart.region_id) {
      cart.items = await enrichLineItems(cart.items, cart.region_id)
    }
    
    // If cart region doesn't have countries, fetch region separately with countries
    if (cart.region && (!cart.region.countries || cart.region.countries.length === 0)) {
      try {
        const { retrieveRegion } = await import('./regions')
        const fullRegion = await retrieveRegion(cart.region_id as string)
        if (fullRegion && fullRegion.countries) {
          cart.region.countries = fullRegion.countries
        }
      } catch (error) {
        console.warn('🛒 Could not fetch region with countries:', error)
      }
    }
  // Only enrich line items if not skipping enrichment (e.g., when displaying cart)
  // if (!skipEnrichment && cart?.items && cart.items.length && cart.region_id) {
  //   cart.items = await enrichLineItems(cart.items, cart.region_id)
  }
  
  return cart
}

export async function getCartQuantity() {
  // Skip enrichment for quantity calculation - we only need item quantities
  const cart = await retrieveCart(true)

  if (!cart || !cart.items || !cart.items.length) {
    return 0
  }

  return cart.items.reduce((acc, item) => acc + item.quantity, 0)
}

export async function getOrSetCart(input: unknown) {
  if (typeof input !== "string") {
    throw new Error("Invalid input when retrieving cart")
  }

  const countryCode = input

  // First, check if user is logged in
  const authHeaders = await getAuthHeaders()
  const isLoggedIn = 'authorization' in authHeaders && authHeaders.authorization

  if (isLoggedIn) {
    // User is logged in - get or create customer cart
    try {
      
      // Try to get existing customer cart (skip enrichment for performance)
      let cart = await retrieveCart(true)
      
      // Get region once and cache it
      const region = await getRegion(countryCode)
      if (!region) {
        throw new Error(`Region not found for country code: ${countryCode}`)
      }
      
      if (!cart) {
        // Create a new cart for the customer
        const region = await getRegion(countryCode)
        if (!region) {
          throw new Error(`Region not found for country code: ${countryCode}`)
        }
        
        const completeHeaders = await getCompleteHeaders()
        const cartResp = await sdk.store.cart.create(
          { region_id: region.id },
          {},
          completeHeaders
        )
        cart = cartResp.cart
        await setCartId(cart.id)
        
        // Store the cart ID in customer metadata for persistence across sessions
        try {
          const { storeCartInCustomerMetadata } = await import('./cart-sync')
          await storeCartInCustomerMetadata(cart.id)
        } catch (error) {
          console.warn('🛒 getOrSetCart - failed to store cart ID in customer metadata:', error)
        }
        
        revalidateTag("cart")
      } else if (cart.region_id !== (await getRegion(countryCode))?.id) {
        // Update region if different
        const region = await getRegion(countryCode)
        if (region) {
          await sdk.store.cart.update(
            cart.id,
            { region_id: region.id },
            {},
            await getCompleteHeaders()
          )
          revalidateTag("cart")
        }
      }
      
      return cart
    } catch (error) {
      console.error('🛒 getOrSetCart - error in logged-in flow:', error)
      // Fall back to guest cart approach
    }
  }

  // User is not logged in - use guest cart approach
  let cart = await retrieveCart()
  const region = await getRegion(countryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  if (!cart) {
    const cartResp = await sdk.store.cart.create(
      { region_id: region.id },
      {},
      await getCompleteHeaders()
    )
    cart = cartResp.cart

    await setCartId(cart.id)
    revalidateTag("cart")
  }

  if (cart && cart?.region_id !== region.id) {
    await sdk.store.cart.update(
      cart.id,
      { region_id: region.id },
      {},
      await getCompleteHeaders()
    )
    revalidateTag("cart")
  }

  return cart
}

async function updateCart(data: HttpTypes.StoreUpdateCart) {
  try {
    const cartId = await getCartId()
    if (!cartId) {
      throw new Error("No existing cart found, please create one before updating")
    }

    const { cart } = await sdk.store.cart.update(
      cartId,
      data,
      {},
      await getCompleteHeaders()
    )
    revalidateTag("cart")
    return cart
  } catch (error) {
    return shopenupError(error)
  }
}

export async function addToCart({
  variantId,
  quantity,
  countryCode,
}: {
  variantId: unknown
  quantity: unknown
  countryCode: unknown
}) {

  if (typeof variantId !== "string") {
    throw new Error("Missing variant ID when adding to cart")
  }

  if (!variantId || variantId.trim() === '') {
    throw new Error("Invalid variant ID: cannot be empty")
  }

  if (
    typeof quantity !== "number" ||
    quantity < 1 ||
    !Number.isSafeInteger(quantity)
  ) {
    throw new Error("Missing quantity when adding to cart")
  }

  if (typeof countryCode !== "string") {
    throw new Error("Missing country code when adding to cart")
  }

  const cart = await getOrSetCart(countryCode)
  if (!cart) {
    throw new Error("Error retrieving or creating cart")
  }


  try {
    await sdk.store.cart
      .createLineItem(
        cart.id,
        {
          variant_id: variantId,
          quantity,
        },
        {},
        await getCompleteHeaders()
      )
    
    revalidateTag("cart")
    return await retrieveCart(true)
  } catch (error) {
    shopenupError(error)
  }
}

export async function updateLineItem({
  lineId,
  quantity,
}: {
  lineId: unknown
  quantity: unknown
}) {
  if (typeof lineId !== "string") {
    throw new Error("Missing lineItem ID when updating line item")
  }

  if (
    typeof quantity !== "number" ||
    quantity < 1 ||
    !Number.isSafeInteger(quantity)
  ) {
    throw new Error("Missing quantity when updating line item")
  }

  const cartId = await getCartId()
  if (!cartId) {
    throw new Error("Missing cart ID when updating line item")
  }

  await sdk.store.cart
      .updateLineItem(cartId, lineId, { quantity }, {}, await getCompleteHeaders())
    .then(() => {
      revalidateTag("cart")
    })
    .catch(shopenupError)
}

export async function deleteLineItem(lineId: unknown , itemsCount?: number) {
  if (typeof lineId !== "string") {
    throw new Error("Missing lineItem ID when deleting line item")
  }

  const cartId = await getCartId()
  if (!cartId) {
    throw new Error("Missing cart ID when deleting line item")
  }

    // Use passed itemsCount to check if this is the last item (avoids unnecessary API call)
    const isLastItem = itemsCount === 1

  await sdk.store.cart
    .deleteLineItem(cartId, lineId, await getCompleteHeaders())
    .then(async () => {
      revalidateTag("cart")
      
      // If this was the last item, clear all checkout data
      if (isLastItem) {
        try {
          // Remove shipping methods first
          await updateCart({
            shipping_address: {
              first_name: "",
              last_name: "",
              company: "",
              address_1: "",
              address_2: "",
              city: "",
              postal_code: "",
              province: "",
              country_code: "",
              phone: "",
            },
            billing_address: {
              first_name: "",
              last_name: "",
              company: "",
              address_1: "",
              address_2: "",
              city: "",
              postal_code: "",
              province: "",
              country_code: "",
              phone: "",
            },
            // email: "",
            promo_codes: []
          })
          revalidateTag("shipping")
          revalidateTag("payment")
        } catch (error) {
          console.warn('Failed to clear checkout data after removing last item:', error)
        }
      }
    })
    .catch(shopenupError)
  revalidateTag("cart")
}

export async function setShippingMethod({
  cartId,
  shippingMethodId,
  data,
}: {
  cartId: unknown
  shippingMethodId: unknown
  data?: Record<string, any>
}) {
  if (typeof cartId !== "string") {
    throw new Error("Missing cart ID when setting shipping method")
  }

  if (typeof shippingMethodId !== "string") {
    throw new Error("Missing shipping method ID when setting shipping method")
  }

  return sdk.store.cart
    .addShippingMethod(
      cartId,
      { option_id: shippingMethodId, data },
      {},
      await getCompleteHeaders()
    )
    .then(() => {
      revalidateTag("cart")
    })
    .catch(shopenupError)
}

export async function setPaymentMethod(
  session_id: string,
  token: string | null | undefined
) {
  await sdk.client
    .fetch("/store/custom/stripe/set-payment-method", {
      method: "POST",
      body: { session_id, token },
    })
    .then((resp) => {
      revalidateTag("cart")
      return resp
    })
    .catch(shopenupError)
}

export async function getPaymentMethod(id: string) {
  return await sdk.client
    .fetch<PaymentMethod>(`/store/custom/stripe/get-payment-method/${id}`)
    .then((resp: PaymentMethod) => {
      return resp
    })
    .catch(shopenupError)
}

export async function initiatePaymentSession(provider_id: unknown) {
  
  // Skip enrichment for payment initiation - we only need cart structure, not product details
  const cart = await retrieveCart(true)

  if (!cart) {
    throw new Error("Can't initiate payment without cart")
  }

  // Validate cart has required fields for payment
  if (!cart.email) {
    throw new Error("Cart must have email before initiating payment")
  }
  
  if (!cart.shipping_address || !cart.billing_address) {
    throw new Error("Cart must have shipping and billing addresses before initiating payment")
  }
  
  if (!cart.shipping_methods || cart.shipping_methods.length === 0) {
    throw new Error("Cart must have shipping method selected before initiating payment")
  }

  if (typeof provider_id !== "string") {
    throw new Error("Invalid payment provider")
  }

  try {
    const response = await sdk.store.payment
      .initiatePaymentSession(
        cart,
        {
          provider_id,
        },
        {},
        await getCompleteHeaders()
      )
    
    revalidateTag("cart")
    return response
  } catch (error) {
    throw shopenupError(error)
  }
}

export async function applyPromotions(codes: string[]) {
  try {
    const cartId = await getCartId()
    if (!cartId) {
      throw new Error("No existing cart found")
    }

    await updateCart({ promo_codes: codes })
    revalidateTag("cart")
  } catch (error) {
    shopenupError(error)
  }
}

export async function setEmail({
  email,
  country_code,
}: {
  email: string
  country_code: string
}) {
  try {
    const cartId = await getCartId()
    if (!cartId) {
      return {
        success: false,
        error: "No existing cart found when setting email",
      }
    }

    
    const countryCode = z.string().min(2).safeParse(country_code)
    if (!countryCode.success) {
      return { success: false, error: "Invalid country code" }
    }

    await updateCart({ email })

    return { success: true, error: null }
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Could not set email",
    }
  }
}

export async function setAddresses(
  formData: z.infer<typeof addressesFormSchema>
) {
  try {
    if (!formData) {
      throw new Error("No form data found when setting addresses")
    }
    const cartId = await getCartId()
    if (!cartId) {
      throw new Error("No existing cart found when setting addresses")
    }
    const currentCart = await retrieveCart()
    const newPostalCode = String(formData.shipping_address?.postal_code || "")
    const currentPostalCode = currentCart?.shipping_address?.postal_code || ""
    
    // Check if postal code or other key address fields have changed
    const addressChanged = currentCart?.shipping_address && (
      newPostalCode !== currentPostalCode ||
      String(formData.shipping_address?.city || "") !== String(currentCart.shipping_address.city || "") ||
      String(formData.shipping_address?.province || "") !== String(currentCart.shipping_address.province || "") ||
      String(formData.shipping_address?.country_code || "") !== String(currentCart.shipping_address.country_code || "") ||
      String(formData.shipping_address?.address_1 || "") !== String(currentCart.shipping_address.address_1 || "")
    )
    
    // Ensure all fields are strings, not null
    const sanitizeAddress = (address: Record<string, unknown>): HttpTypes.StoreAddAddress => ({
      first_name: String(address.first_name || ""),
      last_name: String(address.last_name || ""),
      company: String(address.company || ""),
      address_1: String(address.address_1 || ""),
      address_2: String(address.address_2 || ""),
      city: String(address.city || ""),
      postal_code: String(address.postal_code || ""),
      province: String(address.province || ""),
      country_code: String(address.country_code || ""),
      phone: String(address.phone || ""),
    })
    const updateData = {
      shipping_address: sanitizeAddress(formData.shipping_address),
      billing_address: sanitizeAddress(
        formData.same_as_billing === "on"
          ? formData.shipping_address
          : formData.billing_address
      ),
    }
    await updateCart(updateData)
    revalidateTag("shipping")
    return { success: true, error: null }
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Could not set addresses",
    }
  }
}

export async function clearCheckoutData() {
  try {
    const cartId = await getCartId()
    if (!cartId) {
      return { success: true, error: null }
    }

    // Clear addresses by setting them to empty values
    await updateCart({
      shipping_address: {
        first_name: "",
        last_name: "",
        company: "",
        address_1: "",
        address_2: "",
        city: "",
        postal_code: "",
        province: "",
        country_code: "",
        phone: "",
      },
      billing_address: {
        first_name: "",
        last_name: "",
        company: "",
        address_1: "",
        address_2: "",
        city: "",
        postal_code: "",
        province: "",
        country_code: "",
        phone: "",
      },
      promo_codes: [] 
    })

    // Clear email
    // await updateCart({ email: "" })

    // // Clear promo codes
    // await updateCart({ promo_codes: [] })

    revalidateTag("cart")
    revalidateTag("shipping")
    revalidateTag("payment")
    
    return { success: true, error: null }
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Could not clear checkout data",
    }
  }
}

export async function clearCart() {
  try {
    const cartId = await getCartId()
    if (!cartId) {
      return { success: true, error: null }
    }

    const completeHeaders = await getCompleteHeaders()
    
         try {
          const { removeCartFromCustomerMetadata } = await import('./cart-sync')
          await removeCartFromCustomerMetadata()
        } catch (error) {
          console.warn('🛒 getOrSetCart - failed to store cart ID in customer metadata:', error)
        }
    // Fetch cart items directly from API (faster than full retrieveCart with enrichment)
    let cartItems: { id: string }[] = []
    try {
      const cartResponse = await sdk.client.fetch<{ cart: { items?: { id: string }[] } }>(
        `/store/carts/${cartId}?fields=items.id`,
        { headers: completeHeaders, cache: "no-store" }
      )
      cartItems = cartResponse.cart?.items || []
    } catch {
      // Cart might not exist, that's ok
      return { success: true, error: null }
    }

    // Delete all line items
    if (cartItems && cartItems.length > 0) {
      const completeHeaders = await getCompleteHeaders()
      
      // Delete all line items in parallel
      await Promise.all(
        cartItems.map(item =>
          sdk.store.cart.deleteLineItem(cartId, item.id, completeHeaders)
        )
      )
    }

    // Delete all line items in parallel (fire and forget pattern for speed)

    // Skip clearing addresses - the cart is now empty which is the main goal
    // Addresses can remain for convenience if user adds items again

    revalidateTag("cart")
    revalidateTag("shipping")
    revalidateTag("payment")
    
    // Remove cart ID from cookies and localStorage so a new cart will be created next time
    await removeCartId()
    
    return { success: true, error: null }
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Could not clear cart",
    }
  }
}

export async function placeOrder() {
  const cartId = await getCartId()
  if (!cartId) {
    throw new Error("No existing cart found when placing an order")
  }

  // First, retrieve the cart to validate it has all required fields
  const cart = await retrieveCart()
  if (!cart) {
    throw new Error("Could not retrieve cart for order placement")
  }

  // Debug: Log cart details for shipping validation

  // Clean up cart by removing items with invalid variants
  if (cart.items && cart.items.length > 0) {
    const invalidItems = cart.items.filter(item => 
      !item.variant || !item.variant.id || !item.variant.product_id
    )
    
    if (invalidItems.length > 0) {
      
      // Remove invalid items
      for (const item of invalidItems) {
        try {
          await sdk.store.cart.deleteLineItem(cart.id, item.id, await getCompleteHeaders())
        } catch (error) {
          console.warn(`Failed to remove invalid cart item ${item.id}:`, error)
        }
      }
      
      // Revalidate cart after cleanup
      revalidateTag("cart")
      
      // Check if cart is now empty (skip enrichment - we only need to check if items exist)
      const updatedCart = await retrieveCart(true)
      if (!updatedCart || !updatedCart.items || updatedCart.items.length === 0) {
        throw new Error("Cart is empty after removing invalid items. Please add valid products to your cart.")
      }
    }
  }

  // Validate required fields before placing order
  if (!cart.email) {
    throw new Error("Email is required to place an order")
  }

  if (!cart.shipping_address?.address_1) {
    throw new Error("Shipping address is required to place an order")
  }

  if (!cart.shipping_methods || cart.shipping_methods.length === 0) {
    throw new Error("Shipping method is required to place an order")
  }

  if (!cart.payment_collection) {
    throw new Error("Payment method is required to place an order")
  }

  if (!cart.items || cart.items.length === 0) {
    throw new Error("Cart must contain items to place an order")
  }

  // Validate payment collection has active sessions
  if (cart.payment_collection?.payment_sessions) {
    const activeSessions = cart.payment_collection.payment_sessions.filter(
      (session: any) => session.status === 'authorized' || session.status === 'pending'
    )
    if (activeSessions.length === 0) {
      throw new Error("No active payment session found. Please complete payment setup.")
    }
  }

  // Validate that all cart items have required fields
  for (const item of cart.items) {
    if (!item.variant_id) {
      throw new Error("All cart items must have a valid variant ID")
    }
    if (!item.quantity || item.quantity <= 0) {
      throw new Error("All cart items must have a valid quantity")
    }
    if (!item.variant || !item.variant.id) {
      throw new Error(`Cart item ${item.id} is missing variant data`)
    }
    if (!item.variant.product_id) {
      throw new Error(`Cart item ${item.id} variant is missing product ID`)
    }
  }


  try {
    // Preserve auth token before cart completion
    const authHeadersBeforeComplete = await getAuthHeaders()
    const authToken = 'authorization' in authHeadersBeforeComplete ? authHeadersBeforeComplete.authorization.replace('Bearer ', '') : null
    
    // Backup auth token to localStorage as additional safety
    if (authToken && typeof window !== 'undefined') {
      localStorage.setItem('_shopenup_jwt_backup', authToken)
    }
    
    // Validate cart state one more time before completion
    const finalCartCheck = await retrieveCart()
    if (!finalCartCheck) {
      throw new Error("Cart validation failed. Please refresh and try again.")
    }
    
    // Add a small delay to show loading state
    if (typeof window !== 'undefined') {
      // Dispatch custom event to show loading progress
      window.dispatchEvent(new CustomEvent('order-processing', { 
        detail: { step: 'Completing your order...' } 
      }))
    }
    
    const completeHeaders = await getCompleteHeaders()
    
    const cartRes = await sdk.store.cart
      .complete(cartId, {}, await getCompleteHeaders())
      .then(async (cartRes) => {
        
        // Dispatch event to show completion progress
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('order-processing', { 
            detail: { step: 'Order completed successfully!' } 
          }))
        }
        
        // // Restore auth token if it was cleared by backend (non-blocking)
        // if (authToken) {
        //   // Use requestAnimationFrame to ensure this doesn't block navigation
        //   requestAnimationFrame(async () => {
        //     const authHeadersAfterComplete = await getAuthHeaders()
        //     if (!('authorization' in authHeadersAfterComplete) || !authHeadersAfterComplete.authorization) {
        //       await setAuthToken(authToken)
        //       // Clean up backup token
        //       if (typeof window !== 'undefined') {
        //         localStorage.removeItem('_shopenup_jwt_backup')
        //       }
        //     }
        //   })
        // }
        
        revalidateTag("cart")
        revalidateTag("orders")
        return cartRes
      })
      .catch((completeError: any) => {
        // Log the raw error structure for debugging
        if (process.env.NODE_ENV === 'development') {
          console.error('Raw cart.complete error:', {
            error: completeError,
            errorType: typeof completeError,
            errorConstructor: completeError?.constructor?.name,
            keys: completeError ? Object.keys(completeError) : [],
            status: completeError?.status,
            message: completeError?.message,
            response: completeError?.response,
            data: completeError?.data,
            body: completeError?.body,
            stack: completeError?.stack
          })
        }
        // Re-throw to be caught by outer catch block
        throw completeError
      })

    if (cartRes?.type === "order") {
      // Only clear cart ID, preserve auth token for metadata cleanup
      try {
        const order = cartRes.order
        const shippingMethod = cart.shipping_methods?.[0]
        
        if (shippingMethod) {
          // Get shipping data from shipping method or cart metadata
          const shippingData = shippingMethod.data as any
          const cartShippingMetadata = (cart.metadata as any)?.selected_shipping_option
          
          // Extract courier_company_id and charge
          const courier_company_id = 
            shippingData?.courier_company_id || 
            shippingData?.courier_id ||
            cartShippingMetadata?.courier_company_id
          
          const charge = 
            shippingData?.rate || 
            shippingMethod.amount ||
            cartShippingMetadata?.rate ||
            cartShippingMetadata?.amount ||
            0
          
          // Update order metadata with shipping data if we have courier_company_id
          if (courier_company_id && order?.id) {
            await sdk.client.fetch(`/store/orders/${order.id}`, {
              method: "POST",
              headers: await getCompleteHeaders(),
              body: JSON.stringify({
                metadata: {
                  ...(order.metadata || {}),
                  courier_company_id: courier_company_id,
                  courier_id: courier_company_id, // Alias for compatibility
                  shipping_charge: charge,
                  shiprocket_courier_company_id: courier_company_id,
                  shiprocket_shipping_charge: charge,
                  ...(shippingData?.courier_name && {
                    shiprocket_courier_name: shippingData.courier_name,
                  }),
                },
              }),
            })
            
          }
        }
      } catch (metadataError: any) {
        console.warn("[Order] Failed to store shipping metadata in order:", metadataError)
        // Don't fail order creation if metadata update fails
      }
      await removeCartId()
      return cartRes
    } else if (cartRes?.type === "cart") {
      if (cartRes.cart.payment_collection?.payment_sessions) {
        const failedSessions = cartRes.cart.payment_collection.payment_sessions.filter(
          (session: any) => session.status === 'error' || !session.data || Object.keys(session.data).length === 0
        )
        if (failedSessions.length > 0) {
          throw new Error('Payment sessions failed. Please try again with a different payment method.')
        }
      }
      
      throw new Error('Order completion failed. Cart was not converted to order. Please check payment status.')
    } else {
      throw new Error('Unexpected response from order completion')
    }

  } catch (error: any) {
    
    // Log error details for debugging (only in development)
    if (process.env.NODE_ENV === 'development') {
      console.error('Cart completion error:', {
        message: error?.message,
        status: error?.status,
        statusText: error?.statusText,
        response: error?.response,
        data: error?.data,
        body: error?.body,
        cartId,
        errorType: error?.constructor?.name,
        // Check for FetchError specific properties
        cause: error?.cause,
        url: error?.url,
        request: error?.request,
        // Check all enumerable properties
        allKeys: error ? Object.keys(error) : [],
        fullError: error
      })
    }
    
    // Extract error message from various possible locations
    let errorMessage = 'An unknown error occurred'
    let statusCode: number | undefined
    
    // Check if it's a FetchError (from SDK)
    const isFetchError = error?.constructor?.name === 'FetchError' || error instanceof Error && 'status' in error
    
    // Check different error structures
    if (error?.response?.data?.message) {
      errorMessage = error.response.data.message
      statusCode = error.response.status
    } else if (error?.response?.data) {
      errorMessage = typeof error.response.data === 'string' 
        ? error.response.data 
        : error.response.data.message || JSON.stringify(error.response.data)
      statusCode = error.response.status
    } else if (error?.data?.message) {
      errorMessage = error.data.message
      statusCode = error.status
    } else if (error?.data) {
      errorMessage = typeof error.data === 'string' 
        ? error.data 
        : error.data.message || JSON.stringify(error.data)
      statusCode = error.status
    } else if (error?.statusText && error.statusText !== 'Internal Server Error') {
      // Use statusText if it provides more information
      errorMessage = error.statusText
      statusCode = error.status
    } else if (error?.cause?.message) {
      // FetchError might have cause property
      errorMessage = error.cause.message
      statusCode = error.status
    } else if (error?.message) {
      errorMessage = error.message
      statusCode = error.status
    }
    
    // Handle HTTP errors
    if (statusCode === 500 || error?.status === 500 || error?.response?.status === 500) {
      // Provide more helpful message for 500 errors
      // The backend error (22P05) suggests character encoding issues
      const userMessage = errorMessage.includes('unknown error') || errorMessage.includes('An unknown error occurred')
        ? 'A server error occurred while processing your order. This may be due to special characters in your address or contact information. Please check your shipping address, remove any special characters (like emojis or unusual symbols), and try again. If the problem persists, please contact support.'
        : `Order completion failed: ${errorMessage}. Please try again or contact support if the issue persists.`
      throw new Error(userMessage)
    }
    
    // Handle inventory error specifically
    if (error instanceof Error && error.message && error.message.includes('not stocked at location')) {
      throw new Error('Order completion failed due to inventory configuration. Please contact support or try again later.')
    }
    
    // Handle validation errors
    if (statusCode === 400 || error?.status === 400 || error?.response?.status === 400) {
      throw new Error(`Order completion failed: ${errorMessage}. Please check your cart and try again.`)
    }
    
    // Handle other HTTP errors
    if (statusCode || error?.status) {
      throw new Error(`Order completion failed (${statusCode || error.status}): ${errorMessage}. Please try again.`)
    }
    
    throw shopenupError(error)
  }
}

/**
 * Updates the countryCode param and revalidate the regions cache
 * @param countryCode
 * @param currentPath
 * @param redirectCallback Optional callback function to handle redirection
 */
export async function updateRegion(
  countryCode: string, 
  currentPath: string, 
  redirectCallback?: (url: string) => void
) {
  if (typeof countryCode !== "string") {
    throw new Error("Invalid country code")
  }

  if (typeof currentPath !== "string") {
    throw new Error("Invalid current path")
  }

  const cartId = await getCartId()
  const region = await getRegion(countryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  if (cartId) {
    await updateCart({ region_id: region.id })
    revalidateTag("cart")
  }

  revalidateTag("regions")
  revalidateTag("products")

  const redirectUrl = `/${countryCode}${currentPath}`
  
  // If redirect callback is provided, use it for client-side navigation
  if (redirectCallback) {
    redirectCallback(redirectUrl)
  } else {
    // Use Next.js router for client-side navigation without page reload
    if (typeof window !== 'undefined') {
      // Dynamic import to avoid SSR issues
      import('next/router').then(({ default: router }) => {
        router.push(redirectUrl)
      }).catch(() => {
        // Fallback to history API if Next.js router is not available
        window.history.pushState({}, '', redirectUrl)
        window.dispatchEvent(new PopStateEvent('popstate'))
      })
    }
  }
}