import { sdk } from "@lib/config"
import { HttpTypes } from "@shopenup/types"

// Shipping actions
export const listCartShippingMethods = async function (cartId: string) {
  return sdk.client
    .fetch<HttpTypes.StoreShippingOptionListResponse>(
      `/store/shipping-options`,
      {
        query: { cart_id: cartId },
        next: { tags: ["shipping"] },
        cache: "force-cache",
      }
    )
    .then(({ shipping_options }) => shipping_options)
    .catch(() => {
      return null
    })
}

export const getShiprocketFulfillmentOptions = async function (data: {
  items?: Array<{
    variant_id?: string;
    quantity?: number;
    title?: string;
    sku?: string;
    weight?: number;
    length?: number;
    breadth?: number;
    height?: number;
  }>;
  shipping_address?: {
    address_1?: string;
    address_2?: string;
    city?: string;
    country_code?: string;
    province?: string;
    postal_code?: string;
    phone?: string;
  };
  pickup_address?: {
    address_1?: string;
    city?: string;
    country_code?: string;
    province?: string;
    postal_code?: string;
  };
  stock_pincode?: string; // Stock location postal code from product availability
  stock_location_id?: string; // Stock location ID from product availability
}) {
  return sdk.client
    .fetch<{ success: boolean; options: any[]; error?: string }>(
      `/store/fulfillment-options`,
      {
        method: "POST",
        body: data,
        headers: {
          "Content-Type": "application/json",
        },
        next: { tags: ["shiprocket"] },
        cache: "no-store",
      }
    )
    .then((response) => {
      if (response.success && response.options) {
        return response.options
      }
      return []
    })
    .catch((error) => {
      console.error("Error fetching Shiprocket options:", error)
      return []
    })
}