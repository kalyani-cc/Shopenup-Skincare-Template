"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { twJoin } from "tailwind-merge"
import compareAddresses from "@lib/util/compare-addresses"
import { SubmitButton } from "@modules/common/components/submit-button"
import BillingAddress from "@modules/checkout/components/billing_address"
import ErrorMessage from "@modules/checkout/components/error-message"
import ShippingAddress from "@modules/checkout/components/shipping-address"
import { Button } from "@components/Button"
import { Form } from "@components/Forms"
import { z } from "zod"
import { useCustomer } from "hooks/customer"
import { useSetShippingAddress } from "hooks/cart"
import { StoreCart } from "@shopenup/types"
import { sdk } from "@lib/config"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

const addressesFormSchema = z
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

const Addresses = ({ cart }: { cart: StoreCart }) => {
  const searchParams = useSearchParams()
  const router = useRouter()

  const isOpen = searchParams?.get("step") === "delivery"

  const [sameAsBilling, setSameAsBilling] = React.useState(true)
  const [unavailableProducts, setUnavailableProducts] = React.useState<Array<{ title: string; variant_id: string }>>([])
  const previousPostalCodeRef = React.useRef<string | null>(null)

  const { data: customer } = useCustomer()
  const queryClient = useQueryClient()

  React.useEffect(() => { 
    if (cart?.shipping_address && cart?.billing_address) {
      setSameAsBilling(
        compareAddresses(cart.shipping_address, cart.billing_address)
      )
    }
    
    // Initialize previous postal code reference
    if (cart?.shipping_address?.postal_code) {
      previousPostalCodeRef.current = cart.shipping_address.postal_code
    }
  }, [cart?.billing_address, cart?.shipping_address])

  const toggleSameAsBilling = React.useCallback(() => {
    setSameAsBilling((prev) => !prev)
  }, [setSameAsBilling])

  const { mutate, isPending, data } = useSetShippingAddress()
  const [isCheckingAvailability, setIsCheckingAvailability] = React.useState(false)

  // Helper function to check if country is India (case-insensitive)
  const isIndia = (countryCode: string | undefined | null): boolean => {
    if (!countryCode) return false;
    return countryCode.toUpperCase() === 'IN';
  };

  // Validation functions
  const validatePhoneNumber = (phone: string) => {
    // Indian phone number validation: +91 followed by 10 digits, or 10 digits starting with 6-9
    const phoneRegex = /^(\+91[6-9]\d{9}|[6-9]\d{9})$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
  };

  const validatePostalCode = (postalCode: string, countryCode: string | undefined | null): boolean => {
    const trimmed = postalCode.trim();
    
    if (!trimmed) return false;
    
    if (isIndia(countryCode)) {
      // Indian postal code: exactly 6 digits, cannot start with 0
      // Must be all digits, first digit must be 1-9
      if (trimmed.length !== 6) return false;
      // Check if all characters are digits
      if (!/^\d+$/.test(trimmed)) return false;
      // Check if first digit is not 0
      return /^[1-9]\d{5}$/.test(trimmed);
    }
    // For other countries, basic validation (3-10 alphanumeric characters)
    return /^[a-zA-Z0-9]{3,10}$/.test(trimmed);
  };

  const validateName = (name: string) => {
    // Name should start with a letter and contain only letters, spaces, hyphens, apostrophes
    // Minimum 2 characters, maximum 50 characters
    const nameRegex = /^[a-zA-Z][a-zA-Z\s'-]{1,49}$/;
    return nameRegex.test(name.trim());
  };

  const onSubmit = async (values: z.infer<typeof addressesFormSchema>) => {
    const errors: string[] = [];
    // Validate shipping address
    const shipping = values.shipping_address;
    
    if (!shipping.first_name?.trim()) {
      errors.push('First name is required');
    } else if (!validateName(shipping.first_name)) {
      errors.push('Invalid first name format');
    }
    
    if (!shipping.last_name?.trim()) {
      errors.push('Last name is required');
    } else if (!validateName(shipping.last_name)) {
      errors.push('Invalid last name format');
    }
    
    if (!shipping.address_1?.trim()) {
      errors.push('Street address is required');
    }
    
    if (!shipping.country_code) {
      errors.push('Country is required');
    }
    
    if (!shipping.province?.trim()) {
      errors.push('State/Province is required');
    }
    
    if (isIndia(shipping.country_code) && !shipping.city?.trim()) {
      errors.push('City is required for India');
    }
    
    if (!shipping.postal_code?.trim()) {
      errors.push(isIndia(shipping.country_code) ? 'PIN code is required' : 'Postal code is required');
    } else if (!validatePostalCode(shipping.postal_code, shipping.country_code)) {
      errors.push(isIndia(shipping.country_code) 
        ? 'Please enter a valid 6-digit PIN code (cannot start with 0)' 
        : 'Please enter a valid postal code (3-10 alphanumeric characters)');
    }
    
    if (!shipping.phone?.trim()) {
      errors.push('Phone number is required');
    } else if (!validatePhoneNumber(shipping.phone)) {
      errors.push('Please enter a valid phone number (e.g., +91XXXXXXXXXX or XXXXXXXXXX)');
    }
    
    // Validate billing address if different from shipping
    if (values.same_as_billing === "off" && 'billing_address' in values) {
      const billing = (values as { billing_address: Record<string, unknown> }).billing_address;
      
      if (!billing.first_name || !String(billing.first_name).trim()) {
        errors.push('Billing first name is required');
      } else if (!validateName(String(billing.first_name))) {
        errors.push('Invalid billing first name format');
      }
      
      if (!billing.last_name || !String(billing.last_name).trim()) {
        errors.push('Billing last name is required');
      } else if (!validateName(String(billing.last_name))) {
        errors.push('Invalid billing last name format');
      }
      
      if (!billing.address_1 || !String(billing.address_1).trim()) {
        errors.push('Billing street address is required');
      }
      
      if (!billing.country_code) {
        errors.push('Billing country is required');
      }
      
      if (!billing.province || !String(billing.province).trim()) {
        errors.push('Billing state/province is required');
      }
      
      if (isIndia(String(billing.country_code)) && (!billing.city || !String(billing.city).trim())) {
        errors.push('Billing city is required for India');
      }
      
      if (!billing.postal_code || !String(billing.postal_code).trim()) {
        errors.push(isIndia(String(billing.country_code)) ? 'Billing PIN code is required' : 'Billing postal code is required');
      } else if (!validatePostalCode(String(billing.postal_code), String(billing.country_code))) {
        errors.push(isIndia(String(billing.country_code))
          ? 'Please enter a valid billing 6-digit PIN code (cannot start with 0)'
          : 'Please enter a valid billing postal code (3-10 alphanumeric characters)');
      }
      
      if (!billing.phone || !String(billing.phone).trim()) {
        errors.push('Billing phone number is required');
      } else if (!validatePhoneNumber(String(billing.phone))) {
        errors.push('Please enter a valid billing phone number (e.g., +91XXXXXXXXXX or XXXXXXXXXX)');
      }
    }
    
    // If there are validation errors, prevent submission
    if (errors.length > 0) {
      // Show first error as toast
      toast.error(errors[0]);
      // Prevent form submission
      return;
    }
    
    // All validations passed, proceed with submission
    mutate(values, {
      onSuccess: async (data) => {
        if (isOpen && data.success) {
          // Check product availability before proceeding to shipping
          setIsCheckingAvailability(true)
          
          try {
            // Check if pincode has changed - if so, clear shipping method
            const currentPostalCode = values.shipping_address.postal_code
            const previousPostalCode = previousPostalCodeRef.current
            
            if (previousPostalCode && previousPostalCode !== currentPostalCode && cart.shipping_methods && cart.shipping_methods.length > 0) {
              // Clear shipping methods by calling DELETE API
              try {
                // Delete all shipping methods using the new API endpoint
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
                console.warn('[Addresses] ⚠️ Failed to clear shipping method:', clearError)
                // Continue anyway - the address update might still clear shipping methods
              }
            }
            
            // Update previous postal code reference
            previousPostalCodeRef.current = currentPostalCode
            
            // Get variant IDs from cart items
            const variantIds = cart?.items
              ?.map((item) => item.variant_id)
              .filter((id): id is string => !!id) || []
            
            if (variantIds.length === 0) {
              // No items in cart, proceed directly
              router.push("/checkout?step=shipping", { scroll: false })
              return
            }
            
            // Call product availability API
            const availabilityResponse = await sdk.client.fetch<{
              success: boolean;
              IsAvailable: boolean;
              data: Array<{
                variant_id: string;
                available_quantity: number;
                is_available: boolean;
                location_id?: string;
                location_name?: string;
                stock_pincode?: string;
                stock_location_id?: string;
                stock_location_pincode?: string;
                stock_location_name?: string;
              }>;
              pincode: string;
              error?: string;
            }>('/store/product-availability', {
              method: 'POST',
              body: {
                user_pincode: values.shipping_address.postal_code,
                variant_ids: variantIds,
                min_qty: 1,
              },
            });
            
            // Check if products are available
            if (!availabilityResponse.IsAvailable) {
              // Find unavailable products
              const unavailableProducts = availabilityResponse.data?.filter(
                (item) => !item.is_available
              ) || [];
              
              // Get unavailable variant IDs
              const unavailableVariantIds = unavailableProducts.map(item => item.variant_id);
              
              // Find cart items with unavailable variants
              const unavailableCartItems = cart?.items?.filter(
                (item) => item.variant_id && unavailableVariantIds.includes(item.variant_id)
              ) || [];
              
              // Store unavailable products to display in error card
              if (unavailableCartItems.length > 0) {
                // Store unavailable products for display
                const unavailableProductsData = unavailableCartItems.map(item => ({
                  title: item.title || 'Unknown Product',
                  variant_id: item.variant_id || '',
                }))
                setUnavailableProducts(unavailableProductsData)
                
                // Store in localStorage so shipping component can check it
                if (typeof window !== 'undefined') {
                  localStorage.setItem('unavailable_products', JSON.stringify({
                    products: unavailableProductsData,
                    timestamp: Date.now(),
                  }))
                }
                
                // Show error toast notification with 23 seconds duration
                toast.error(
                  `Some products are not available in stock for your location`,
                  {
                    description: unavailableCartItems.map(item => `• ${item.title}`).join('\n') + '\n\nPlease remove these products from your cart and try again.',
                    duration: 23000, // 23 seconds
                  }
                );
                
                // Don't proceed to shipping - show error card instead
                return;
              } else {
                // Clear unavailable products if all are available
                setUnavailableProducts([])
                // Clear from localStorage
                if (typeof window !== 'undefined') {
                  localStorage.removeItem('unavailable_products')
                }
              }
            }
            
            if (availabilityResponse.success && availabilityResponse.data && availabilityResponse.data.length > 0) {
              // Find the first available stock location (or use the first result)
              const firstResult = availabilityResponse.data[0]
              const stockPincode = firstResult.stock_location_pincode || firstResult.stock_pincode
              const stockLocationId = firstResult.stock_location_id || firstResult.location_id
              const stockLocationName = firstResult.stock_location_name || firstResult.location_name
              
              // Save availability data to localStorage for shipping component
              if (typeof window !== 'undefined') {
                localStorage.setItem('checkout_availability_data', JSON.stringify({
                  stock_pincode: stockPincode,
                  stock_location_id: stockLocationId,
                  stock_location_name: stockLocationName,
                  postal_code: values.shipping_address.postal_code,
                  timestamp: Date.now(),
                }))
                // Clear unavailable products since all products are now available
                localStorage.removeItem('unavailable_products')
                setUnavailableProducts([])
              }
              
            } else {
              console.warn('[Addresses] ⚠️ Product availability check failed or no data')
              // Still proceed, but without stock location data
              if (typeof window !== 'undefined') {
                localStorage.setItem('checkout_availability_data', JSON.stringify({
                  stock_pincode: null,
                  stock_location_id: null,
                  postal_code: values.shipping_address.postal_code,
                  timestamp: Date.now(),
                }))
                // Clear unavailable products if check failed (assume available)
                localStorage.removeItem('unavailable_products')
                setUnavailableProducts([])
              }
            }
            
            // Navigate to shipping step
            router.push("/checkout?step=shipping", { scroll: false })
          } catch (error) {
            console.error('[Addresses] ❌ Error checking product availability:', error)
            // Still proceed to shipping even if availability check fails
            router.push("/checkout?step=shipping", { scroll: false })
          } finally {
            setIsCheckingAvailability(false)
          }
        }
      },
    })
  }
  if (!cart) {
    return null
  }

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
            2. Delivery details
          </p>
        </div>
        {!isOpen && cart?.shipping_address && (
          <Button
            variant="link"
            onPress={() => {
              router.push("/checkout?step=delivery")
            }}
             className={"text-gray-900"}
             isDisabled={false}
          >
            Change
          </Button>
        )}
      </div>
      {isOpen ? (
        <Form
          schema={addressesFormSchema}
          onSubmit={onSubmit}
          formProps={{
            id: `email`,
          }}
          defaultValues={
            sameAsBilling
              ? {
                  shipping_address: cart?.shipping_address || {
                    first_name: "",
                    last_name: "",
                    company: "",
                    province: "",
                    city: "",
                    postal_code: "",
                    country_code: "",
                    address_1: "",
                    address_2: "",
                    phone: "",
                  },
                  same_as_billing: "on",
                }
              : {
                  shipping_address: cart?.shipping_address || {
                    first_name: "",
                    last_name: "",
                    company: "",
                    province: "",
                    city: "",
                    postal_code: "",
                    country_code: "",
                    address_1: "",
                    address_2: "",
                    phone: "",
                  },
                  same_as_billing: "off",
                  billing_address: cart?.billing_address || {
                    first_name: "",
                    last_name: "",
                    company: "",
                    province: "",
                    city: "",
                    postal_code: "",
                    country_code: "",
                    address_1: "",
                    address_2: "",
                    phone: "",
                  },
                }
          }
        >
          {({ watch }) => {
            const shippingData = watch("shipping_address")
            const isDisabled =
              !customer?.addresses?.length &&
              !Object.values(shippingData).some((value) => value)
            return (
              <>
                <ShippingAddress
                  customer={customer || null}
                  checked={sameAsBilling}
                  onChange={toggleSameAsBilling}
                  cart={cart}
                />

                {!sameAsBilling && (
                  <BillingAddress 
                  cart={cart} 
                  customer={customer || null}
                  shippingAddress={shippingData}
                />
                )}

                <div className="flex items-center justify-start mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
                  <SubmitButton
                    className="bg-gray-900 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors w-fit sm:w-auto"
                    isLoading={isPending || isCheckingAvailability}
                    isDisabled={isDisabled  || isCheckingAvailability || unavailableProducts.length > 0}
                  >
                     {isCheckingAvailability ? 'Checking availability...' : unavailableProducts.length > 0 ? 'Products Unavailable' : 'Next'}
                  </SubmitButton>
                </div>
                <ErrorMessage error={data?.error} />
                {/* Error Card for Unavailable Products - Shown after Next button when form is open */}
                {unavailableProducts.length > 0 && (
                  <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 mb-6 mt-6 shadow-md">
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
                          The following products are not available in stock for your location:
                        </p>
                        <ul className="list-disc list-inside space-y-1 mb-4 text-red-800">
                          {unavailableProducts.map((product, index) => (
                            <li key={index} className="text-sm">
                              {product.title}
                            </li>
                          ))}
                        </ul>
                        <p className="text-red-700 text-sm mb-4">
                          Please remove these products from your cart and try again.
                        </p>
                        <Button
                          onPress={() => {
                            router.push("/cart")
                          }}
                          className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
                        >
                          Go to Cart
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )
          }}
        </Form>
      ) : cart?.shipping_address ? (
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          {/* Header with Change button */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <span className="text-gray-900">📍</span>
              Delivery Address
            </h3>
            <Button
              variant="outline"
              size="sm"
              onPress={() => {
                router.push("/checkout?step=delivery")
              }}
              className="text-gray-900 border-gray-200 hover:bg-gray-50 hover:border-gray-300"
            >
              Change Address
            </Button>
          </div>

          {/* Address Display */}
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-gray-900 text-sm font-medium">
                    {cart.shipping_address.first_name?.[0]?.toUpperCase() || 'A'}
                  </span>
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-2">
                    {[
                      cart.shipping_address.first_name,
                      cart.shipping_address.last_name,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  </h4>
                  <div className="text-gray-800 space-y-1">
                    <p>
                      {[
                        cart.shipping_address.address_1,
                        cart.shipping_address.address_2,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    <p>
                      {[cart.shipping_address.city, cart.shipping_address.province]
                        .filter(Boolean)
                        .join(", ")} {cart.shipping_address.postal_code}
                    </p>
                    <p className="font-medium">
                      {cart.shipping_address.country_code?.toUpperCase()}
                    </p>
                    {cart.shipping_address.phone && (
                      <p className="text-sm text-gray-600">
                        📞 {cart.shipping_address.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Billing Address */}
            {sameAsBilling || cart.billing_address ? (
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-blue-600 text-sm font-medium">💳</span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 mb-2">Billing Address</h4>
                    <div className="text-gray-800">
                      {sameAsBilling ? (
                        <p className="text-gray-900 font-medium">Same as delivery address</p>
                      ) : (
                        <div className="space-y-1">
                          <p>
                            {[
                              cart.billing_address?.first_name,
                              cart.billing_address?.last_name,
                            ]
                              .filter(Boolean)
                              .join(" ")}
                          </p>
                          <p>
                            {[
                              cart.billing_address?.address_1,
                              cart.billing_address?.address_2,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                          <p>
                            {[
                              cart.billing_address?.city,
                              cart.billing_address?.province,
                            ]
                              .filter(Boolean)
                              .join(", ")} {cart.billing_address?.postal_code}
                          </p>
                          <p className="font-medium">
                            {cart.billing_address?.country_code?.toUpperCase()}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
      
      {/* Error Card for Unavailable Products - Shown between Next button and Shipping section */}
      {!isOpen && unavailableProducts.length > 0 && (
        <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6 mb-6 mt-6 shadow-md">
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
                The following products are not available in stock for your location:
              </p>
              <ul className="list-disc list-inside space-y-1 mb-4 text-red-800">
                {unavailableProducts.map((product, index) => (
                  <li key={index} className="text-sm">
                    {product.title}
                  </li>
                ))}
              </ul>
              <p className="text-red-700 text-sm mb-4">
                Please remove these products from your cart and try again.
              </p>
              <Button
                onPress={() => {
                  router.push("/cart")
                }}
                className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700 transition-colors"
              >
                Go to Cart
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Addresses