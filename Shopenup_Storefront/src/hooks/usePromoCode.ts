"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useApplyPromotions } from "@/hooks/cart";
import type { HttpTypes } from "@shopenup/types";

type StorePromotion = NonNullable<HttpTypes.StoreCart["promotions"]>[number];

export function usePromoCode(cart: HttpTypes.StoreCart) {
  const applyPromotions = useApplyPromotions();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [code, setCode] = useState("");

  const promotions = cart.promotions ?? [];
  const activePromotion = promotions.length > 0 ? promotions[0] : null;

  useEffect(() => {
    if (!activePromotion) {
      setError(null);
      setSuccess(null);
    }
  }, [activePromotion]);

  const getPromotionLabel = (promotion: StorePromotion) => {
    const method = promotion.application_method;

    if (method?.type === "percentage") {
      return `${method.value}% off applied!`;
    }

    if (method?.type === "fixed") {
      return `₹${method.value} off applied!`;
    }

    return "Discount applied!";
  };

  const applyCode = async (rawCode: string) => {
    const enteredCode = rawCode.trim();
    if (!enteredCode) {
      return;
    }

    setError(null);
    setSuccess(null);

    const prevCount = promotions.length;
    const codes = promotions
      .filter((promotion) => promotion.code !== undefined)
      .map((promotion) => promotion.code!);
    codes.push(enteredCode);

    try {
      await applyPromotions.mutateAsync(codes);
      await new Promise((resolve) => setTimeout(resolve, 800));

      const newCart = await queryClient.fetchQuery<HttpTypes.StoreCart>({
        queryKey: ["cart"],
      });

      const newPromotions = newCart?.promotions ?? [];
      const codeApplied = newPromotions.some(
        (promotion) => promotion.code === enteredCode
      );

      if (newPromotions.length === prevCount || !codeApplied) {
        setError(
          "Invalid or non-applicable discount code. Please check the code and try again."
        );
        setSuccess(null);
        return;
      }

      setError(null);
      setSuccess("Discount code applied successfully!");
      setCode("");
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "Invalid or non-applicable discount code";
      setError(message);
    }
  };

  const removePromotion = async () => {
    setError(null);
    setSuccess(null);
    await applyPromotions.mutateAsync([]);
  };

  return {
    code,
    setCode,
    error,
    success,
    activePromotion,
    promotions,
    isPending: applyPromotions.isPending,
    applyCode,
    removePromotion,
    getPromotionLabel,
  };
}
