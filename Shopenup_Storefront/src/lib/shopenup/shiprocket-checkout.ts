import type { HttpTypes } from "@shopenup/types";
import type { CheckoutAvailabilityData } from "@/lib/shopenup/availability";

export type ShiprocketFulfillmentOption = {
  id: string;
  name: string;
  amount: number;
  displayLabel?: string;
  data?: {
    courier_company_id?: string;
    courier_name?: string;
    rate?: number;
    estimated_delivery_days?: number;
    is_recommended?: boolean;
  };
};

function isIndianPostOption(option: ShiprocketFulfillmentOption) {
  const courierName = option.data?.courier_name || "";
  const courierCompanyId = String(option.data?.courier_company_id || "").toLowerCase();

  return (
    courierName.toLowerCase().includes("indian post") ||
    courierName.toLowerCase().includes("india post") ||
    courierName.toLowerCase().includes("post office") ||
    courierName.toLowerCase().includes("indianpost") ||
    courierCompanyId.includes("indian_post") ||
    courierCompanyId.includes("india_post") ||
    courierCompanyId.includes("indianpost")
  );
}

export function filterShiprocketShippingMethods(
  methods: HttpTypes.StoreCartShippingOption[] | null | undefined,
  availabilityData: CheckoutAvailabilityData | null
) {
  return (
    methods?.filter((method) => {
      const isShiprocket =
        method.provider_id === "shiprocket_shiprocket" ||
        method.provider_id === "shiprocket";

      if (!isShiprocket) return false;

      if (availabilityData?.stock_location_id) {
        const methodStockLocationId = (
          method as HttpTypes.StoreCartShippingOption & {
            service_zone?: { fulfillment_set?: { location?: { id?: string } } };
          }
        )?.service_zone?.fulfillment_set?.location?.id;

        return methodStockLocationId === availabilityData.stock_location_id;
      }

      return true;
    }) ?? []
  );
}

export function normalizeShiprocketOptions(
  options: ShiprocketFulfillmentOption[]
): ShiprocketFulfillmentOption[] {
  const filteredOptions = options.filter((option) => !isIndianPostOption(option));

  const sortedByPrice = [...filteredOptions].sort((a, b) => {
    const priceA = a.amount || a.data?.rate || 0;
    const priceB = b.amount || b.data?.rate || 0;
    return priceA - priceB;
  });

  const recommendedOption =
    filteredOptions.find(
      (option) =>
        option.displayLabel === "Recommended by Shiprocket" ||
        option.data?.is_recommended === true
    ) || sortedByPrice[0];

  const lowestOption = sortedByPrice[0];
  const highestOption = sortedByPrice[sortedByPrice.length - 1];

  const relabeledOptions = filteredOptions.map((option) => {
    if (option.id === recommendedOption?.id) {
      return { ...option, displayLabel: "Recommended by Shiprocket" };
    }

    if (option.id === lowestOption?.id && option.id !== recommendedOption?.id) {
      return { ...option, displayLabel: "Lowest Price" };
    }

    if (
      option.id === highestOption?.id &&
      option.id !== recommendedOption?.id &&
      option.id !== lowestOption?.id
    ) {
      return { ...option, displayLabel: "Highest Price" };
    }

    return option;
  });

  const finalOptions: ShiprocketFulfillmentOption[] = [];

  if (recommendedOption) {
    finalOptions.push(
      relabeledOptions.find((option) => option.id === recommendedOption.id) ||
        recommendedOption
    );
  }

  if (
    lowestOption &&
    lowestOption.id !== recommendedOption?.id &&
    finalOptions.length < 3
  ) {
    finalOptions.push(
      relabeledOptions.find((option) => option.id === lowestOption.id) ||
        lowestOption
    );
  }

  if (
    highestOption &&
    highestOption.id !== recommendedOption?.id &&
    highestOption.id !== lowestOption?.id &&
    finalOptions.length < 3
  ) {
    finalOptions.push(
      relabeledOptions.find((option) => option.id === highestOption.id) ||
        highestOption
    );
  }

  for (const option of sortedByPrice) {
    if (finalOptions.length >= 3) break;
    if (!finalOptions.some((entry) => entry.id === option.id)) {
      finalOptions.push(option);
    }
  }

  return finalOptions;
}

export function getShiprocketChoice(
  displayLabel: string
): "recommended" | "highest" | "lowest" {
  if (displayLabel.includes("Highest")) return "highest";
  if (displayLabel.includes("Lowest")) return "lowest";
  return "recommended";
}

export function buildShiprocketShippingData(
  option: ShiprocketFulfillmentOption,
  availabilityData: CheckoutAvailabilityData | null,
  shippingOptionId: string
) {
  const priceInRupees = option.amount || option.data?.rate || 0;
  const displayLabel = option.displayLabel || option.data?.courier_name || "";

  return {
    shiprocket_price: Math.round(priceInRupees * 100),
    shiprocket_choice: getShiprocketChoice(displayLabel),
    courier_company_id: option.data?.courier_company_id,
    courier_company_name: option.data?.courier_name,
    stock_location_id: availabilityData?.stock_location_id,
    stock_location_name: availabilityData?.stock_location_name,
    stock_pincode: availabilityData?.stock_pincode,
    shipping_option_id: shippingOptionId,
  };
}
