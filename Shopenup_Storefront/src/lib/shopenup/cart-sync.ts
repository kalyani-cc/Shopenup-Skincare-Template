import { HttpTypes } from "@shopenup/types"
import { sdk } from "@lib/config"
import { getAuthHeaders, getCompleteHeaders, setCartId, removeCartId, getCartId } from "@lib/shopenup/cookies"
import { enrichLineItems } from "@lib/util/enrich-line-items"
import Cookies from 'js-cookie'

/**
 * Cart synchronization service for handling cross-device cart management
 * 
 * Flow:
 * 1. User registers → No cart
 * 2. User logs in → Check metadata for cart ID
 * 3. User adds item → Create cart, save to metadata + local storage
 * 4. User logs out → Clear local storage + cookies
 * 5. User logs in again → Get cart ID from metadata, set in local storage
 */

/**
 * Stores cart ID in customer metadata for persistence across sessions
 */
export async function storeCartInCustomerMetadata(cartId: string): Promise<void> {
  try {
    const completeHeaders = await getCompleteHeaders()
    
    await sdk.client.fetch(`/store/customers/me`, {
      method: "POST",
      headers: completeHeaders,
      body: {
        metadata: {
          active_cart_id: cartId,
          cart_created_at: new Date().toISOString()
        }
      }
    })
    
  } catch (error) {
    console.error('Error storing cart in customer metadata:', error)
  }
}
export async function removeCartInCustomerMetadata(): Promise<void> {
  try {
    const completeHeaders = await getCompleteHeaders()
    
    await sdk.client.fetch(`/store/customers/me`, {
      method: "POST",
      headers: completeHeaders,
      body: {
        metadata: {
    
        }
      }
    })
    
  } catch (error) {
    console.error('Error storing cart in customer metadata:', error)
  }
}
/**
 * Gets cart ID from customer metadata
 */
export async function getCartIdFromCustomerMetadata(): Promise<string | null> {
  try {
    const completeHeaders = await getCompleteHeaders()
    
    const customer = await sdk.client
      .fetch<{ customer: HttpTypes.StoreCustomer }>(`/store/customers/me`, {
        headers: completeHeaders,
        cache: "no-store",
      })
      .then(({ customer }) => customer)
      .catch(() => null)

    if (!customer) {
      return null
    }

    const cartId = customer.metadata?.active_cart_id as string
    return cartId || null
  } catch (error) {
    console.error('Error getting cart ID from customer metadata:', error)
    return null
  }
}

/**
 * Removes cart ID from customer metadata
 */
export async function removeCartFromCustomerMetadata(): Promise<void> {
  try {
    const customerToken = Cookies.get('_shopenup_jwt');
    const completeHeaders = await getCompleteHeaders()
    
    // Debug logging
    if(customerToken){
        await sdk.client.fetch(`/store/customers/me`, {
          method: "POST",
          headers: completeHeaders,
          body: {
            metadata: {
              active_cart_id: null,
              cart_created_at: null
            }
          }
        })
    }
    
  } catch (error) {
    console.error('Error removing cart from customer metadata:', error)
  }
}

/**
 * Synchronizes cart on login
 * Flow: Get cart ID from customer metadata → Set in local storage → Load cart
 */
export async function syncCartOnLogin(): Promise<{
  success: boolean
  cart: HttpTypes.StoreCart | null
  message?: string
}> {
  try {
    // Get cart ID from customer metadata
    const cartId = await getCartIdFromCustomerMetadata()
    
    if (cartId) {
      // Set cart ID in local storage and cookies
      await setCartId(cartId)
      
      // Load the cart
      const completeHeaders = await getCompleteHeaders()
      const cart = await sdk.client
        .fetch<HttpTypes.StoreCartResponse>(`/store/carts/${cartId}`, {
          headers: completeHeaders,
          cache: "no-store",
        })
        .then(({ cart }) => cart)
        .catch(() => null)

      if (cart) {
        // Enrich line items if cart has items
        if (cart?.items && cart.items.length && cart.region_id) {
          cart.items = await enrichLineItems(cart.items, cart.region_id)
        }
        
        return {
          success: true,
          cart: cart,
          message: 'Customer cart loaded from metadata'
        }
      } else {
        await removeCartFromCustomerMetadata()
      }
    }

    // No cart found in metadata
    return {
      success: true,
      cart: null,
      message: 'No existing cart found - will create when needed'
    }
  } catch (error) {
    console.error('Error syncing cart on login:', error)
    return {
      success: false,
      cart: null,
      message: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

/**
 * Clears cart data on logout
 * This removes the cart ID from storage and customer metadata
 */
export async function clearCartOnLogout(): Promise<void> {
  try {
    // Remove cart ID from local storage and cookies
    await removeCartId()
    
    // Remove cart ID from customer metadata
    // await removeCartFromCustomerMetadata()
    
  } catch (error) {
    console.error('Error clearing cart on logout:', error)
  }
}

/**
 * Clears cart data after order completion
 * This removes the cart ID from storage and customer metadata so user gets fresh cart
 */
export async function clearCartAfterOrder(): Promise<void> {
  try {
    // Remove cart ID from local storage and cookies
    await removeCartId()
    // Remove cart ID from customer metadata
    await removeCartFromCustomerMetadata()
    
    // Clear auth token after metadata cleanup is complete
    // const { removeAuthToken } = await import('@lib/shopenup/cookies')
    // await removeAuthToken()
    
  } catch (error) {
    console.error('Error clearing cart after order:', error)
  }
}

/**
 * Gets the current cart ID from storage
 */
export async function getCurrentCartId(): Promise<string | null> {
  const cartId = await getCartId()
  return cartId ? cartId : null
}

/**
 * Sets the cart ID in storage
 */
export async function setCurrentCartId(cartId: string): Promise<void> {
  await setCartId(cartId)
}

/**
 * Merges existing customer cart items into a transferred guest cart
 * 
 * After a guest cart is transferred to a customer, they may have a previous cart
 * from an earlier login session. This function:
 * 1. Finds any existing customer carts (excluding the just-transferred one)
 * 2. Merges their items into the transferred cart
 * 3. Deduplicates line items by variant (summing quantities)
 * 4. Marks the old cart as completed to preserve history
 * 5. Returns the final merged cart
 * 
 * This is called server-side via an API endpoint for data consistency.
 * 
 * @param transferredCartId - The cart ID that was just transferred to the customer
 * @returns Merge result with merged cart and details about what was merged
 */
async function mergeExistingCustomerCart(transferredCartId: string): Promise<{
  success: boolean
  cart: HttpTypes.StoreCart | null
  message?: string
  mergeDetails?: {
    previousCartId: string
    itemsMerged: number
    deduplicatedVariants: number
    newVariantsAdded: number
    mergeResults: Array<{
      variantId: string
      quantity: number
      status: string
      reason?: string
    }>
  }
  error?: string
}> {
  try {
    const completeHeaders = await getCompleteHeaders()

    // Call backend merge endpoint
    // This endpoint handles:
    // 1. Finding existing customer carts
    // 2. Merging items with deduplication
    // 3. Marking old cart as completed
    // 4. Returning final merged cart
    const mergeResp = await sdk.client.fetch<{
      cart?: HttpTypes.StoreCart
      message?: string
      merged?: boolean
      mergeDetails?: any
      error?: string
    }>(
      `/store/custom/cart/merge`,
      {
        method: "POST",
        headers: completeHeaders,
        body: {
          transferredCartId,
        },
        cache: "no-store",
      }
    )

    if (!mergeResp.cart) {
      return {
        success: false,
        cart: null,
        message: mergeResp.message || 'No cart returned from merge',
        error: 'no_cart_in_response',
      }
    }

    return {
      success: true,
      cart: mergeResp.cart,
      message: mergeResp.message,
      mergeDetails: mergeResp.mergeDetails,
    }
  } catch (error: any) {
    // Non-blocking: If merge fails, we still have the transferred cart
    // The transferred cart exists and is valid, merge is just an optimization
    console.warn('⚠️ Cart merge failed (non-blocking):', error)

    return {
      success: false,
      cart: null,
      message: 'Merge endpoint unavailable',
      error: error?.message || 'merge_failed',
    }
  }
}

/**
 * Transfers a guest cart to a logged-in customer
 * 
 * This function handles the critical workflow of persisting a guest's cart
 * after they log in. It:
 * 1. Checks if a guest cart exists (cart_id in cookies/localStorage)
 * 2. Validates the cart exists in the backend
 * 3. Uses Medusa's transferCartCustomerWorkflow to transfer ownership
 * 4. Merges any existing customer cart items into the transferred cart
 * 5. Updates local storage with the transferred cart ID
 * 6. Handles edge cases (missing cart, already owned, expired)
 * 
 * @returns Success status, cart data if available, and descriptive messages
 */
export async function transferGuestCartToCustomer(): Promise<{
  success: boolean
  cart: HttpTypes.StoreCart | null
  message?: string
  error?: string
  mergeDetails?: any
}> {
  try {
    // Step 1: Check if guest cart exists before login
    const guestCartId = await getCartId()
    
    if (!guestCartId) {
      // No guest cart to transfer - this is normal for new customers
      return {
        success: true,
        cart: null,
        message: 'No guest cart found to transfer - new customer cart will be created as needed',
      }
    }

    // Step 2: Verify guest cart exists and retrieve it
    const completeHeaders = await getCompleteHeaders()
    let guestCart: HttpTypes.StoreCart | null = null

    try {
      const cartResp = await sdk.client.fetch<HttpTypes.StoreCartResponse>(
        `/store/carts/${guestCartId}`,
        {
          headers: completeHeaders,
          cache: 'no-store',
        }
      )
      guestCart = cartResp.cart
    } catch (error: any) {
      // Cart may have expired or been deleted
      if (error?.status === 404) {
        console.warn(`🛒 Guest cart ${guestCartId} not found (expired or deleted)`)
        // Clear the stale cart ID from storage
        await removeCartId()
        return {
          success: true,
          cart: null,
          message: 'Guest cart expired - will create new customer cart as needed',
        }
      }
      throw error
    }

    if (!guestCart) {
      // Cart endpoint returned null - shouldn't happen but handle gracefully
      await removeCartId()
      return {
        success: true,
        cart: null,
        message: 'Invalid guest cart data - will create new customer cart as needed',
      }
    }

    // Step 3: Check if cart is already owned by this customer (shouldn't happen but verify)
    if (guestCart.customer_id) {
      console.warn(`🛒 Cart ${guestCartId} already has a customer_id: ${guestCart.customer_id}`)
      // Cart is already owned by a customer - just return it
      await setCartId(guestCartId)
      return {
        success: true,
        cart: guestCart,
        message: 'Cart already owned by customer',
      }
    }

    // Step 4: CRITICAL - Prepare guest cart for transfer by merging existing customer carts
    // This MUST happen BEFORE transferCartCustomerWorkflow because:
    // - Medusa allows only one active session cart per customer
    // - transferCartCustomerWorkflow replaces the session cookie with the transferred cart
    // - Any items in old carts would be lost if not merged into guest cart first
    // 
    // The proper flow is:
    // 1. Guest has items in guestCartId
    // 2. Customer authenticates
    // 3. Call /store/custom/cart/prepare-for-transfer to merge old carts → guestCartId
    // 4. Call sdk.store.cart.transferCart to change ownership (Medusa updates session)
    // 5. Final session cart now has items from both guest cart and old customer carts
    let preparedCart = guestCart

    try {
      const prepareResp = await sdk.client.fetch<{
        message?: string
        cart?: HttpTypes.StoreCart
        merged?: boolean
        mergeDetails?: any
        reason?: string
      }>(`/store/custom/cart/prepare-for-transfer`, {
        method: 'POST',
        headers: completeHeaders,
        body: {
          guestCartId: guestCartId,
        },
      })

      if (prepareResp.cart) {
        preparedCart = prepareResp.cart
      }
    } catch (prepareError) {
      console.warn('⚠️ Pre-transfer merge preparation failed (non-blocking):', prepareError)
      // Non-blocking: If prepare fails, proceed with transfer anyway
      // Guest cart is still valid even without merge
    }

    // Step 5: Transfer cart to logged-in customer using Medusa's SDK method
    // The SDK's transferCart method calls transferCartCustomerWorkflow internally
    // At this point, the guest cart has already been merged with any existing customer carts
    try {
      const transferResp = await sdk.store.cart.transferCart(
        guestCartId,
        {}, // Empty body - the workflow determines customer from auth context
        completeHeaders
      )

      if (!transferResp.cart) {
        throw new Error('Transfer response missing cart data')
      }

      const transferredCart = transferResp.cart

      // Step 6: Ensure cart ID is set in storage for persistence
      await setCartId(transferredCart.id)

      // Step 7: Store cart ID in customer metadata for cross-device persistence
      try {
        await storeCartInCustomerMetadata(transferredCart.id)
      } catch (metadataError) {
        console.warn('⚠️ Failed to store transferred cart in metadata:', metadataError)
        // This is not critical - cart is already transferred, just metadata failed
      }

      // Enrich line items if cart has items
      if (transferredCart?.items && transferredCart.items.length && transferredCart.region_id) {
        transferredCart.items = await enrichLineItems(
          transferredCart.items,
          transferredCart.region_id
        )
      }

      return {
        success: true,
        cart: transferredCart,
        message: `Successfully transferred guest cart with ${transferredCart.items?.length || 0} items to customer`,
      }
    } catch (transferError: any) {
      console.error('🛒 Cart transfer failed:', transferError)

      // Handle specific transfer errors
      if (transferError?.status === 404) {
        // Cart no longer exists
        await removeCartId()
        return {
          success: true,
          cart: null,
          message: 'Guest cart no longer exists - will create new customer cart',
          error: 'cart_not_found',
        }
      }

      if (transferError?.status === 409) {
        // Conflict - cart may already be owned by another customer
        await removeCartId()
        return {
          success: true,
          cart: null,
          message: 'Cart cannot be transferred (conflict detected) - will create new customer cart',
          error: 'cart_conflict',
        }
      }

      // For other errors, log but don't fail the login
      // Customer cart will be created on first item addition
      return {
        success: true,
        cart: null,
        message: 'Cart transfer encountered an issue - will create new customer cart as needed',
        error: transferError?.message || 'transfer_failed',
      }
    }
  } catch (error) {
    console.error('🛒 Unexpected error in transferGuestCartToCustomer:', error)
    return {
      success: false,
      cart: null,
      error: error instanceof Error ? error.message : 'Unknown error during cart transfer',
    }
  }
}
