"use client";

import { useEffect, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppContext } from "@/context/AppContext";
import { checkProductAvailability } from "@/lib/shopenup/availability";

type ProductAvailabilityCheckProps = {
  variantIds: string[];
  minQty?: number;
  cartQuantity?: number;
  layout?: "default" | "detail";
  onAvailabilityChange?: (isAvailable: boolean) => void;
  onQuantityChange?: (availableQuantity: number) => void;
};

export default function ProductAvailabilityCheck({
  variantIds,
  minQty = 1,
  cartQuantity = 0,
  layout = "default",
  onAvailabilityChange,
  onQuantityChange,
}: ProductAvailabilityCheckProps) {
  const { pincode: globalPincode } = useAppContext();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["product-availability", globalPincode, variantIds],
    queryFn: async () => {
      if (!globalPincode || globalPincode.length !== 6) {
        return null;
      }

      const response = await checkProductAvailability({
        userPincode: globalPincode,
        variantIds,
        minQty,
      });

      if (!response.success || !response.data) {
        throw new Error(response.error || response.message || "Failed to check availability");
      }

      return response.data;
    },
    enabled: !!globalPincode && globalPincode.length === 6 && variantIds.length > 0,
    retry: false,
  });

  useEffect(() => {
    if (globalPincode && globalPincode.length === 6 && variantIds.length > 0) {
      refetch();
    }
  }, [globalPincode, variantIds.join(","), refetch]);

  const availability = useMemo(() => {
    if (!data?.length) return null;

    const minAvailable = Math.min(...data.map((entry) => entry.available_quantity));
    const allAvailable = data.every((entry) => entry.is_available);
    const anyAvailable = data.some((entry) => entry.is_available);
    const adjustedAvailable =
      minAvailable >= 9999 ? minAvailable : Math.max(0, minAvailable - cartQuantity);

    if (allAvailable) {
      if (adjustedAvailable < 10 && minAvailable < 9999) {
        return {
          status: "available" as const,
          message: `${adjustedAvailable} quantity available`,
          quantity: adjustedAvailable,
        };
      }

      return {
        status: "available" as const,
        message: "Product is available",
        quantity: adjustedAvailable,
      };
    }

    if (anyAvailable) {
      if (adjustedAvailable < 10 && minAvailable < 9999) {
        return {
          status: adjustedAvailable === 0 ? ("unavailable" as const) : ("limited" as const),
          message:
            adjustedAvailable === 0
              ? "Out of stock in your area"
              : `${adjustedAvailable} quantity available`,
          quantity: adjustedAvailable,
        };
      }

      return {
        status: "available" as const,
        message: "Product is available",
        quantity: adjustedAvailable,
      };
    }

    return {
      status: "unavailable" as const,
      message: "Out of stock in your area",
      quantity: 0,
    };
  }, [cartQuantity, data]);

  const rawAvailableQuantity = useMemo(() => {
    if (!data?.length) return null;
    return Math.min(...data.map((entry) => entry.available_quantity));
  }, [data]);

  useEffect(() => {
    if (availability && onAvailabilityChange) {
      const isAvailable =
        availability.status !== "unavailable" && availability.quantity > 0;
      onAvailabilityChange(isAvailable);

      if (onQuantityChange && rawAvailableQuantity !== null) {
        onQuantityChange(rawAvailableQuantity);
      }
    } else if (!availability) {
      onAvailabilityChange?.(true);
      onQuantityChange?.(9999);
    }
  }, [
    availability,
    onAvailabilityChange,
    onQuantityChange,
    rawAvailableQuantity,
  ]);

  if (!globalPincode) {
    return (
      <div
        className={`product-availability-check${layout === "detail" ? " product-availability-check-detail" : ""}`}
      >
        <p className="product-availability-hint mb-0">
          {layout === "detail"
            ? "Set your delivery pincode from the menu to check availability."
            : "Set pincode in menu to check availability."}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`product-availability-check${layout === "detail" ? " product-availability-check-detail" : ""}`}
    >
      <div className="product-availability-row">
        {layout === "detail" ? (
          <span className="product-availability-pincode">
            <i className="fa fa-map-marker" aria-hidden="true" />
            Delivery to <strong>{globalPincode}</strong>
          </span>
        ) : (
          <span className="product-availability-pincode">
            Pincode: <strong>{globalPincode}</strong>
          </span>
        )}

        {isLoading ? (
          <span className="product-availability-badge is-loading">Checking...</span>
        ) : null}

        {availability && !error ? (
          <span
            className={`product-availability-badge is-${availability.status}`}
          >
            {availability.message}
          </span>
        ) : null}

        {error ? (
          <span className="product-availability-badge is-unavailable">
            {error instanceof Error ? error.message : "Availability check failed"}
          </span>
        ) : null}
      </div>
    </div>
  );
}
