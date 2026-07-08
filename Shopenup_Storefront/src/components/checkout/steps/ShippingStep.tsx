"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCartShippingMethods, useSetShippingMethod } from "@/hooks/cart";
import { getShiprocketFulfillmentOptions } from "@/lib/shopenup/fulfillment";
import {
  getCheckoutAvailabilityData,
  getUnavailableProducts,
} from "@/lib/shopenup/availability";
import {
  buildShiprocketShippingData,
  filterShiprocketShippingMethods,
  normalizeShiprocketOptions,
  type ShiprocketFulfillmentOption,
} from "@/lib/shopenup/shiprocket-checkout";
import { convertToLocale } from "@/lib/util/money";
import { sdk } from "@/lib/config";
import type { HttpTypes } from "@shopenup/types";
import CheckoutStepShell from "../CheckoutStepShell";

type ShippingStepProps = {
  cart: HttpTypes.StoreCart;
  currentStep: string;
};

export default function ShippingStep({ cart, currentStep }: ShippingStepProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [hasUnavailableProducts, setHasUnavailableProducts] = useState(false);
  const { data: shippingMethods } = useCartShippingMethods(cart.id);
  const { mutateAsync: setShippingMethod, isPending } = useSetShippingMethod({
    cartId: cart.id,
  });

  const availabilityData = useMemo(() => {
    if (currentStep !== "shipping") return null;
    return getCheckoutAvailabilityData();
  }, [currentStep, cart.shipping_address?.postal_code]);

  const shiprocketMethods = useMemo(
    () => filterShiprocketShippingMethods(shippingMethods, availabilityData),
    [availabilityData, shippingMethods]
  );

  const shiprocketMethod = shiprocketMethods[0];

  const cartItemsSignature = useMemo(() => {
    if (!cart.items?.length) return "";
    return cart.items
      .map((item) => `${item.variant_id}-${item.quantity}`)
      .sort()
      .join(",");
  }, [cart.items]);

  const fulfillmentRequestData = useMemo(() => {
    if (!cart.items?.length || !cart.shipping_address) {
      return null;
    }

    return {
      items: cart.items.map((item) => ({
        variant_id: item.variant_id,
        quantity: item.quantity,
        title: item.title,
      })),
      shipping_address: {
        address_1: cart.shipping_address.address_1,
        address_2: cart.shipping_address.address_2,
        city: cart.shipping_address.city,
        country_code: cart.shipping_address.country_code,
        province: cart.shipping_address.province,
        postal_code: cart.shipping_address.postal_code,
        phone: cart.shipping_address.phone,
      },
      stock_pincode: availabilityData?.stock_pincode || undefined,
      stock_location_id: availabilityData?.stock_location_id || undefined,
    };
  }, [availabilityData, cart]);

  const { data: shiprocketOptions = [], isLoading } = useQuery<
    ShiprocketFulfillmentOption[]
  >({
    queryKey: [
      "shiprocket-fulfillment-options",
      cart.id,
      cart.shipping_address?.postal_code,
      availabilityData?.stock_pincode,
      availabilityData?.stock_location_id,
      cartItemsSignature,
    ],
    queryFn: async () => {
      if (!fulfillmentRequestData) {
        return [];
      }

      const options = (await getShiprocketFulfillmentOptions(
        fulfillmentRequestData
      )) as ShiprocketFulfillmentOption[];

      return normalizeShiprocketOptions(options);
    },
    enabled:
      currentStep === "shipping" &&
      !!fulfillmentRequestData &&
      !!shiprocketMethod &&
      !hasUnavailableProducts,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });

  const standardOptions =
    shippingMethods?.filter(
      (method) =>
        method.provider_id !== "shiprocket_shiprocket" &&
        method.provider_id !== "shiprocket"
    ) ?? [];

  const displayOptions = useMemo(() => {
    if (shiprocketOptions.length > 0 && shiprocketMethod) {
      return shiprocketOptions.map((option) => ({
        id: option.id,
        label:
          option.displayLabel ||
          option.data?.courier_name ||
          option.name ||
          "Shipping",
        amount: option.amount || option.data?.rate || 0,
        type: "shiprocket" as const,
        raw: option,
        shippingOptionId: shiprocketMethod.id,
      }));
    }

    return standardOptions.map((option) => ({
      id: option.id,
      label: option.name,
      amount: option.amount || 0,
      type: "standard" as const,
      shippingOptionId: option.id,
    }));
  }, [shiprocketMethod, shiprocketOptions, standardOptions]);

  useEffect(() => {
    const unavailable = getUnavailableProducts();
    setHasUnavailableProducts(!!unavailable?.length);
  }, [currentStep]);

  useEffect(() => {
    if (!selectedOptionId && displayOptions[0]) {
      setSelectedOptionId(displayOptions[0].id);
    }
  }, [displayOptions, selectedOptionId]);

  useEffect(() => {
    if (!shiprocketOptions.length || !cart.shipping_methods?.length) {
      return;
    }

    const metadataOption = cart.metadata?.selected_shipping_option as
      | { fulfillment_option_id?: string }
      | undefined;

    if (metadataOption?.fulfillment_option_id) {
      const matchingOption = shiprocketOptions.find(
        (option) => option.id === metadataOption.fulfillment_option_id
      );
      if (matchingOption) {
        setSelectedOptionId(matchingOption.id);
        return;
      }
    }

    const savedShippingMethod = cart.shipping_methods[0];
    const savedCourierData = savedShippingMethod.data as {
      courier_company_id?: string;
    };
    const savedCourierId = savedCourierData?.courier_company_id;

    if (!savedCourierId) {
      return;
    }

    const matchingOption = shiprocketOptions.find(
      (option) =>
        option.data?.courier_company_id === savedCourierId ||
        String(option.data?.courier_company_id) === String(savedCourierId)
    );

    if (matchingOption) {
      setSelectedOptionId(matchingOption.id);
    }
  }, [cart.metadata, cart.shipping_methods, shiprocketOptions]);

  const formatAmount = (amount: number) =>
    convertToLocale({
      amount,
      currency_code: cart.currency_code || "inr",
      locale: "en-IN",
    });

  const handleContinue = async () => {
    const selected = displayOptions.find((option) => option.id === selectedOptionId);
    if (!selected?.shippingOptionId) {
      setError("Please select a shipping method");
      return;
    }

    setError(null);

    try {
      if (selected.type === "shiprocket" && selected.raw) {
        const shippingData = buildShiprocketShippingData(
          selected.raw,
          availabilityData,
          selected.shippingOptionId
        );

        try {
          await sdk.client.fetch(
            `/store/shipping-options/${selected.shippingOptionId}/calculate`,
            {
              method: "POST",
              body: {
                cart_id: cart.id,
                data: shippingData,
              },
            }
          );
        } catch {
          // Continue even if calculate fails
        }

        await setShippingMethod({
          shippingMethodId: selected.shippingOptionId,
          data: {
            ...shippingData,
            courier_response: selected.raw,
          },
        });

        try {
          await sdk.client.fetch(`/store/carts/${cart.id}`, {
            method: "POST",
            body: {
              metadata: {
                ...cart.metadata,
                selected_shipping_option: {
                  fulfillment_option_id: selected.raw.id,
                  courier_company_id: selected.raw.data?.courier_company_id,
                  courier_name: selected.raw.data?.courier_name,
                  amount: selected.raw.amount || selected.raw.data?.rate || 0,
                  cart_items_signature: cartItemsSignature,
                  postal_code: cart.shipping_address?.postal_code,
                },
              },
            },
          });
          await queryClient.invalidateQueries({ queryKey: ["cart"] });
        } catch {
          // Metadata persistence is optional
        }
      } else {
        await setShippingMethod({
          shippingMethodId: selected.shippingOptionId,
        });
      }

      router.push("/product-checkout?step=payment", { scroll: false });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to set shipping method");
    }
  };

  const unavailableProducts = getUnavailableProducts();

  return (
    <CheckoutStepShell
      step="shipping"
      currentStep={currentStep}
      title="Shipping method"
      number={3}
      completed={!!cart.shipping_methods?.length}
      summary={
        cart.shipping_methods?.[0] ? (
          <p className="mb-0">
            {cart.shipping_methods[0].name} —{" "}
            {formatAmount(cart.shipping_methods[0].amount || 0)}
          </p>
        ) : null
      }
    >
      {hasUnavailableProducts && unavailableProducts?.length ? (
        <div className="checkout-alert checkout-alert-danger">
          <p className="mb-2">
            Some products are not available for delivery to your pincode.
          </p>
          <ul className="mb-0">
            {unavailableProducts.map((product) => (
              <li key={product.variant_id}>{product.title}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {isLoading ? <p className="checkout-loading-text">Loading shipping options...</p> : null}
      {!isLoading && !displayOptions.length && !hasUnavailableProducts ? (
        <p className="checkout-loading-text">
          No shipping methods available for your address.
        </p>
      ) : null}
      <div className="checkout-option-list">
        {displayOptions.map((option) => (
          <label
            key={option.id}
            className={`checkout-option-card${selectedOptionId === option.id ? " is-selected" : ""}`}
          >
            <input
              type="radio"
              name="shipping-option"
              checked={selectedOptionId === option.id}
              onChange={() => setSelectedOptionId(option.id)}
            />
            <span className="checkout-option-label">{option.label}</span>
            <strong className="checkout-option-price">{formatAmount(option.amount)}</strong>
          </label>
        ))}
      </div>
      {error ? <p className="text-danger">{error}</p> : null}
      <button
        type="button"
        className="btn checkout-continue-btn"
        disabled={isPending || !displayOptions.length || hasUnavailableProducts}
        onClick={handleContinue}
      >
        {isPending ? "Saving..." : "Continue to payment"}
      </button>
    </CheckoutStepShell>
  );
}
