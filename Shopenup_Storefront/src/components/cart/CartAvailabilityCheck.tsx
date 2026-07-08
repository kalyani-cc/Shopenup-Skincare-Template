"use client";

import { useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppContext } from "@/context/AppContext";
import { checkProductAvailability } from "@/lib/shopenup/availability";

type CartAvailabilityCheckProps = {
  cartItems: Array<{ id: string; variant_id?: string | null; quantity: number }>;
  onAvailabilityData?: (
    data: Record<string, { available: number; isAvailable: boolean }>
  ) => void;
};

export default function CartAvailabilityCheck({
  cartItems,
  onAvailabilityData,
}: CartAvailabilityCheckProps) {
  const { pincode: globalPincode } = useAppContext();
  const lastAvailabilityDataRef = useRef("");

  const variantIds = useMemo(
    () =>
      cartItems
        .map((item) => item.variant_id)
        .filter(Boolean)
        .sort() as string[],
    [cartItems]
  );

  const { data, refetch } = useQuery({
    queryKey: ["cart-availability", globalPincode, variantIds],
    queryFn: async () => {
      if (!globalPincode || globalPincode.length !== 6 || variantIds.length === 0) {
        return null;
      }

      const response = await checkProductAvailability({
        userPincode: globalPincode,
        variantIds,
        minQty: 1,
      });

      if (!response.success || !response.data) {
        throw new Error(response.error || "Failed to check availability");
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

  useEffect(() => {
    if (!onAvailabilityData) return;

    const availabilityMap: Record<
      string,
      { available: number; isAvailable: boolean }
    > = {};

    if (data) {
      data.forEach((item) => {
        availabilityMap[item.variant_id] = {
          available: item.available_quantity,
          isAvailable: item.is_available,
        };
      });
    } else if (variantIds.length > 0) {
      variantIds.forEach((variantId) => {
        availabilityMap[variantId] = {
          available: 0,
          isAvailable: false,
        };
      });
    }

    const dataKey = JSON.stringify(availabilityMap);
    if (lastAvailabilityDataRef.current !== dataKey) {
      lastAvailabilityDataRef.current = dataKey;
      onAvailabilityData(availabilityMap);
    }
  }, [data, onAvailabilityData, variantIds]);

  return null;
}
