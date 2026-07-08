import { sdk } from "@/lib/config";

export type AvailabilityResult = {
  variant_id: string;
  location_id?: string;
  location_name?: string;
  stock_pincode?: string;
  stock_location_id?: string;
  stock_location_pincode?: string;
  stock_location_name?: string;
  available_quantity: number;
  is_available: boolean;
};

export type CheckoutAvailabilityData = {
  stock_pincode: string | null;
  stock_location_id: string | null;
  stock_location_name?: string | null;
  postal_code: string;
  timestamp: number;
};

const CHECKOUT_AVAILABILITY_KEY = "checkout_availability_data";
const UNAVAILABLE_PRODUCTS_KEY = "unavailable_products";
const AVAILABILITY_TTL_MS = 10 * 60 * 1000;

export async function checkProductAvailability(params: {
  userPincode: string;
  variantIds: string[];
  minQty?: number;
}) {
  return sdk.client.fetch<{
    success: boolean;
    IsAvailable?: boolean;
    data: AvailabilityResult[];
    pincode: string;
    error?: string;
  }>("/store/product-availability", {
    method: "POST",
    body: {
      user_pincode: params.userPincode,
      variant_ids: params.variantIds,
      min_qty: params.minQty ?? 1,
    },
  });
}

export function saveCheckoutAvailabilityData(data: CheckoutAvailabilityData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CHECKOUT_AVAILABILITY_KEY, JSON.stringify(data));
}

export function getCheckoutAvailabilityData(): CheckoutAvailabilityData | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(CHECKOUT_AVAILABILITY_KEY);
    if (!stored) return null;

    const data = JSON.parse(stored) as CheckoutAvailabilityData;
    if (Date.now() - data.timestamp >= AVAILABILITY_TTL_MS) {
      localStorage.removeItem(CHECKOUT_AVAILABILITY_KEY);
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

export function saveUnavailableProducts(
  products: Array<{ title: string; variant_id: string }>
) {
  if (typeof window === "undefined") return;
  localStorage.setItem(
    UNAVAILABLE_PRODUCTS_KEY,
    JSON.stringify({ products, timestamp: Date.now() })
  );
}

export function getUnavailableProducts():
  | Array<{ title: string; variant_id: string }>
  | null {
  if (typeof window === "undefined") return null;

  try {
    const stored = localStorage.getItem(UNAVAILABLE_PRODUCTS_KEY);
    if (!stored) return null;

    const data = JSON.parse(stored) as {
      products: Array<{ title: string; variant_id: string }>;
      timestamp: number;
    };

    if (Date.now() - data.timestamp >= AVAILABILITY_TTL_MS) {
      localStorage.removeItem(UNAVAILABLE_PRODUCTS_KEY);
      return null;
    }

    return data.products;
  } catch {
    return null;
  }
}

export function clearUnavailableProducts() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(UNAVAILABLE_PRODUCTS_KEY);
}

export function buildCheckoutAvailabilityFromResults(
  results: AvailabilityResult[],
  postalCode: string
): CheckoutAvailabilityData {
  const firstResult = results[0];
  return {
    stock_pincode:
      firstResult?.stock_location_pincode || firstResult?.stock_pincode || null,
    stock_location_id:
      firstResult?.stock_location_id || firstResult?.location_id || null,
    stock_location_name:
      firstResult?.stock_location_name || firstResult?.location_name || null,
    postal_code: postalCode,
    timestamp: Date.now(),
  };
}
