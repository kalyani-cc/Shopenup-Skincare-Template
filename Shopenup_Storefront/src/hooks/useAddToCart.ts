"use client";

import { useCallback, useState } from "react";
import { useAddLineItem } from "@/hooks/cart";
import { useDefaultCountryCode } from "@/hooks/useDefaultCountryCode";
import { useToast } from "@/components/ui/Toast";

type AddToCartOptions = {
  variantId: string;
  quantity?: number;
  productId?: string;
};

export function useAddToCart() {
  const countryCode = useDefaultCountryCode();
  const { showToast } = useToast();
  const { mutateAsync: addLineItem, isPending } = useAddLineItem();
  const [addingKey, setAddingKey] = useState<string | null>(null);

  const addToCart = useCallback(
    async ({ variantId, quantity = 1, productId }: AddToCartOptions) => {
      const trackingKey = productId || variantId;

      if (addingKey === trackingKey) {
        return false;
      }

      if (!variantId) {
        showToast("Product variant not found.", "error");
        return false;
      }

      setAddingKey(trackingKey);

      try {
        await addLineItem({
          variantId,
          quantity,
          countryCode,
        });

        showToast("Item added to cart", "success");
        return true;
      } catch (error) {
        console.error("Error adding to cart:", error);
        showToast("Failed to add item to cart. Please try again.", "error");
        return false;
      } finally {
        setAddingKey(null);
      }
    },
    [addingKey, addLineItem, countryCode, showToast]
  );

  const isAdding = (key: string) => addingKey === key || isPending;

  return {
    addToCart,
    isAdding,
  };
}
