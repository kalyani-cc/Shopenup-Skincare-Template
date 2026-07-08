"use client";



import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { useRouter } from "next/navigation";

import { useQueryClient } from "@tanstack/react-query";

import { useSetShippingAddress } from "@/hooks/cart";

import { useCustomer } from "@/hooks/customer";

import { useAppContext } from "@/context/AppContext";

import { sdk } from "@/lib/config";

import {
  buildCheckoutAvailabilityFromResults,
  checkProductAvailability,
  clearUnavailableProducts,
  saveCheckoutAvailabilityData,
  saveUnavailableProducts,
} from "@/lib/shopenup/availability";

import { getAllIndiaStatesCities, getCitiesByStateCode } from "@/data/india-states-cities";

import type { HttpTypes } from "@shopenup/types";

import CheckoutStepShell from "../CheckoutStepShell";



type AddressStepProps = {

  cart: HttpTypes.StoreCart;

  currentStep: string;

};



type AddressFormValues = {

  first_name: string;

  last_name: string;

  company: string;

  address_1: string;

  address_2: string;

  city: string;

  postal_code: string;

  province: string;

  country_code: string;

  phone: string;

};



const defaultAddress: AddressFormValues = {

  first_name: "",

  last_name: "",

  company: "",

  address_1: "",

  address_2: "",

  city: "",

  postal_code: "",

  province: "",

  country_code: "in",

  phone: "",

};



function getStateName(stateCode?: string | null) {

  if (!stateCode) return "";

  const states = Object.values(getAllIndiaStatesCities());

  return states.find((state) => state.stateCode === stateCode)?.stateName || stateCode;

}



function toFormAddress(

  address: HttpTypes.StoreCustomerAddress | HttpTypes.StoreCartAddress

): AddressFormValues {

  return {

    first_name: address.first_name || "",

    last_name: address.last_name || "",

    company: address.company || "",

    address_1: address.address_1 || "",

    address_2: address.address_2 || "",

    city: address.city || "",

    postal_code: address.postal_code || "",

    province: address.province || "",

    country_code: (address.country_code || "in").toLowerCase(),

    phone: address.phone || "",

  };

}



function addressesMatch(

  saved: HttpTypes.StoreCustomerAddress,

  current: HttpTypes.StoreCartAddress

) {

  return (

    saved.first_name === current.first_name &&

    saved.last_name === current.last_name &&

    saved.address_1 === current.address_1 &&

    (saved.address_2 || "") === (current.address_2 || "") &&

    saved.city === current.city &&

    saved.postal_code === current.postal_code &&

    (saved.country_code || "").toLowerCase() ===

      (current.country_code || "").toLowerCase() &&

    saved.province === current.province &&

    saved.phone === current.phone

  );

}



export default function AddressStep({ cart, currentStep }: AddressStepProps) {

  const router = useRouter();

  const queryClient = useQueryClient();

  const { data: customer } = useCustomer();

  const { setPincode } = useAppContext();

  const { mutateAsync: setShippingAddress, isPending } = useSetShippingAddress();

  const [sameAsBilling, setSameAsBilling] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [unavailableProducts, setUnavailableProducts] = useState<
    Array<{ title: string; variant_id: string }>
  >([]);

  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false);

  const previousPostalCodeRef = useRef<string | null>(
    cart.shipping_address?.postal_code || null
  );

  const [selectedAddressId, setSelectedAddressId] = useState<string | "new" | null>(

    null

  );



  const savedAddresses = customer?.addresses ?? [];

  const useManualForm = !savedAddresses.length || selectedAddressId === "new";



  const [shipping, setShipping] = useState<AddressFormValues>({

    ...defaultAddress,

    ...toFormAddress(cart.shipping_address || defaultAddress),

  });



  const [billing, setBilling] = useState<AddressFormValues>({

    ...defaultAddress,

    ...toFormAddress(cart.billing_address || defaultAddress),

  });



  const states = useMemo(() => Object.values(getAllIndiaStatesCities()), []);

  const shippingCities = useMemo(

    () => getCitiesByStateCode(shipping.province),

    [shipping.province]

  );

  const billingCities = useMemo(

    () => getCitiesByStateCode(billing.province),

    [billing.province]

  );



  useEffect(() => {

    if (selectedAddressId !== null) {

      return;

    }



    if (!savedAddresses.length) {

      setSelectedAddressId("new");

      return;

    }



    const cartAddress = cart.shipping_address;

    if (cartAddress?.address_1) {

      const matchingAddress = savedAddresses.find((address) =>

        addressesMatch(address, cartAddress)

      );



      if (matchingAddress) {

        setSelectedAddressId(matchingAddress.id);

        setShipping(toFormAddress(matchingAddress));

        return;

      }



      setSelectedAddressId("new");

      setShipping(toFormAddress(cartAddress));

      return;

    }



    const defaultAddressEntry =

      savedAddresses.find((address) => address.is_default_shipping) ||

      savedAddresses[0];



    setSelectedAddressId(defaultAddressEntry.id);

    setShipping(toFormAddress(defaultAddressEntry));

  }, [cart.shipping_address, savedAddresses, selectedAddressId]);



  const updateShipping = (field: string, value: string) => {

    setShipping((current) => ({ ...current, [field]: value }));

  };



  const updateBilling = (field: string, value: string) => {

    setBilling((current) => ({ ...current, [field]: value }));

  };



  const handleSelectSavedAddress = (address: HttpTypes.StoreCustomerAddress) => {

    setSelectedAddressId(address.id);

    setShipping(toFormAddress(address));

    setError(null);

  };



  const handleSelectNewAddress = () => {

    setSelectedAddressId("new");

    setShipping({ ...defaultAddress });

    setError(null);

  };



  const handleSubmit = async (event: FormEvent) => {

    event.preventDefault();

    setError(null);



    const payload = sameAsBilling

      ? {

          shipping_address: shipping,

          same_as_billing: "on" as const,

        }

      : {

          shipping_address: shipping,

          same_as_billing: "off" as const,

          billing_address: billing,

        };



    try {

      const result = await setShippingAddress(payload);

      if (!result?.success) {

        setError(result?.error || "Failed to save address");

        return;

      }

      setIsCheckingAvailability(true);

      try {

        const currentPostalCode = shipping.postal_code;

        const previousPostalCode = previousPostalCodeRef.current;

        if (
          previousPostalCode &&
          previousPostalCode !== currentPostalCode &&
          cart.shipping_methods?.length
        ) {
          try {
            await sdk.client.fetch(`/store/carts/${cart.id}/shipping-methods`, {
              method: "DELETE",
            });

            await sdk.client.fetch(`/store/carts/${cart.id}`, {
              method: "POST",
              body: {
                metadata: {
                  ...cart.metadata,
                  selected_shipping_option: null,
                },
              },
            });

            await queryClient.invalidateQueries({ queryKey: ["cart"] });
            await queryClient.invalidateQueries({ queryKey: ["shipping-methods"] });
          } catch {
            // Continue even if clearing shipping fails
          }
        }

        previousPostalCodeRef.current = currentPostalCode;

        if (currentPostalCode.length === 6) {
          setPincode(currentPostalCode);
        }

        const variantIds =
          cart.items
            ?.map((item) => item.variant_id)
            .filter((id): id is string => !!id) || [];

        if (!variantIds.length) {
          router.push("/product-checkout?step=shipping", { scroll: false });
          return;
        }

        const availabilityResponse = await checkProductAvailability({
          userPincode: currentPostalCode,
          variantIds,
          minQty: 1,
        });

        if (availabilityResponse.IsAvailable === false) {
          const unavailableVariantIds =
            availabilityResponse.data
              ?.filter((item) => !item.is_available)
              .map((item) => item.variant_id) || [];

          const unavailableCartItems =
            cart.items?.filter(
              (item) =>
                item.variant_id && unavailableVariantIds.includes(item.variant_id)
            ) || [];

          if (unavailableCartItems.length) {
            const unavailableProductsData = unavailableCartItems.map((item) => ({
              title: item.title || "Unknown Product",
              variant_id: item.variant_id || "",
            }));

            setUnavailableProducts(unavailableProductsData);
            saveUnavailableProducts(unavailableProductsData);
            setError(
              "Some products in your cart are not available for delivery to this pincode."
            );
            return;
          }
        }

        clearUnavailableProducts();
        setUnavailableProducts([]);

        if (availabilityResponse.success && availabilityResponse.data?.length) {
          saveCheckoutAvailabilityData(
            buildCheckoutAvailabilityFromResults(
              availabilityResponse.data,
              currentPostalCode
            )
          );
        } else {
          saveCheckoutAvailabilityData({
            stock_pincode: null,
            stock_location_id: null,
            postal_code: currentPostalCode,
            timestamp: Date.now(),
          });
        }

        router.push("/product-checkout?step=shipping", { scroll: false });

      } finally {

        setIsCheckingAvailability(false);

      }

    } catch (err) {

      setError(err instanceof Error ? err.message : "Failed to save address");

    }

  };



  const renderAddressFields = (

    prefix: string,

    values: AddressFormValues,

    onChange: (field: string, value: string) => void,

    cities: string[]

  ) => (

    <div className="row">

      <div className="col-md-6">

        <div className="form-group">

          <label htmlFor={`${prefix}-first-name`}>First name *</label>

          <input

            id={`${prefix}-first-name`}

            className="form-control"

            value={values.first_name}

            onChange={(event) => onChange("first_name", event.target.value)}

            required

          />

        </div>

      </div>

      <div className="col-md-6">

        <div className="form-group">

          <label htmlFor={`${prefix}-last-name`}>Last name *</label>

          <input

            id={`${prefix}-last-name`}

            className="form-control"

            value={values.last_name}

            onChange={(event) => onChange("last_name", event.target.value)}

            required

          />

        </div>

      </div>

      <div className="col-md-12">

        <div className="form-group">

          <label htmlFor={`${prefix}-address-1`}>Street address *</label>

          <input

            id={`${prefix}-address-1`}

            className="form-control"

            value={values.address_1}

            onChange={(event) => onChange("address_1", event.target.value)}

            required

          />

        </div>

      </div>

      <div className="col-md-12">

        <div className="form-group">

          <label htmlFor={`${prefix}-address-2`}>Apartment, suite, etc.</label>

          <input

            id={`${prefix}-address-2`}

            className="form-control"

            value={values.address_2}

            onChange={(event) => onChange("address_2", event.target.value)}

          />

        </div>

      </div>

      <div className="col-md-6">

        <div className="form-group">

          <label htmlFor={`${prefix}-state`}>State *</label>

          <select

            id={`${prefix}-state`}

            className="form-control"

            value={values.province}

            onChange={(event) => {

              onChange("province", event.target.value);

              onChange("city", "");

            }}

            required

          >

            <option value="">Select state</option>

            {states.map((state) => (

              <option key={state.stateCode} value={state.stateCode}>

                {state.stateName}

              </option>

            ))}

          </select>

        </div>

      </div>

      <div className="col-md-6">

        <div className="form-group">

          <label htmlFor={`${prefix}-city`}>City *</label>

          <select

            id={`${prefix}-city`}

            className="form-control"

            value={values.city}

            onChange={(event) => onChange("city", event.target.value)}

            required

          >

            <option value="">Select city</option>

            {cities.map((city) => (

              <option key={city} value={city}>

                {city}

              </option>

            ))}

          </select>

        </div>

      </div>

      <div className="col-md-6">

        <div className="form-group">

          <label htmlFor={`${prefix}-postal`}>Postcode *</label>

          <input

            id={`${prefix}-postal`}

            className="form-control"

            value={values.postal_code}

            onChange={(event) =>

              onChange("postal_code", event.target.value.replace(/\D/g, "").slice(0, 6))

            }

            required

          />

        </div>

      </div>

      <div className="col-md-6">

        <div className="form-group">

          <label htmlFor={`${prefix}-phone`}>Phone *</label>

          <input

            id={`${prefix}-phone`}

            className="form-control"

            value={values.phone}

            onChange={(event) => onChange("phone", event.target.value)}

            required

          />

        </div>

      </div>

    </div>

  );



  return (

    <CheckoutStepShell

      step="delivery"

      currentStep={currentStep}

      title="Delivery details"

      number={2}

      completed={!!cart.shipping_address?.address_1}

      summary={

        cart.shipping_address?.address_1 ? (

          <p className="mb-0">

            {cart.shipping_address.first_name} {cart.shipping_address.last_name},{" "}

            {cart.shipping_address.address_1}, {cart.shipping_address.city},{" "}

            {cart.shipping_address.postal_code}

          </p>

        ) : null

      }

    >

      <form onSubmit={handleSubmit}>

        <h4 className="checkout-section-title">Shipping address</h4>



        {savedAddresses.length > 0 ? (

          <div className="checkout-option-list">

            {savedAddresses.map((address) => {

              const isSelected = selectedAddressId === address.id;

              const fullName = [address.first_name, address.last_name]

                .filter(Boolean)

                .join(" ");



              return (

                <label

                  key={address.id}

                  className={`checkout-address-card ${isSelected ? "is-selected" : ""}`}

                >

                  <input

                    type="radio"

                    name="shipping-address-selection"

                    checked={isSelected}

                    onChange={() => handleSelectSavedAddress(address)}

                  />

                  <div className="checkout-address-details">

                    <strong>

                      {fullName}

                      {address.is_default_shipping ? (

                        <span className="checkout-address-badge">Default</span>

                      ) : null}

                    </strong>

                    <p>{address.address_1}</p>

                    {address.address_2 ? <p>{address.address_2}</p> : null}

                    <p>

                      {[address.city, getStateName(address.province)]

                        .filter(Boolean)

                        .join(", ")}{" "}

                      {address.postal_code}

                    </p>

                    {address.phone ? <p>{address.phone}</p> : null}

                  </div>

                </label>

              );

            })}



            <label

              className={`checkout-address-card ${

                selectedAddressId === "new" ? "is-selected" : ""

              }`}

            >

              <input

                type="radio"

                name="shipping-address-selection"

                checked={selectedAddressId === "new"}

                onChange={handleSelectNewAddress}

              />

              <div className="checkout-address-details">

                <strong>Use a different address</strong>

                <p>Enter a new delivery address for this order</p>

              </div>

            </label>

          </div>

        ) : null}



        {useManualForm

          ? renderAddressFields("shipping", shipping, updateShipping, shippingCities)

          : null}



        <div className="checkout-box">

          <div className="custom-control custom-checkbox">

            <input

              id="same-as-billing"

              type="checkbox"

              className="custom-control-input"

              checked={sameAsBilling}

              onChange={(event) => setSameAsBilling(event.target.checked)}

            />

            <label className="custom-control-label" htmlFor="same-as-billing">

              Billing address same as shipping

            </label>

          </div>

        </div>



        {!sameAsBilling ? (

          <>

            <h4 className="checkout-section-title">Billing address</h4>

            {renderAddressFields("billing", billing, updateBilling, billingCities)}

          </>

        ) : null}



        {unavailableProducts.length ? (
          <div className="checkout-alert checkout-alert-danger">
            <p className="mb-2">Unavailable products:</p>
            <ul className="mb-0">
              {unavailableProducts.map((product) => (
                <li key={product.variant_id}>{product.title}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {error ? <p className="text-danger">{error}</p> : null}

        <button
          type="submit"
          className="btn checkout-continue-btn"
          disabled={isPending || isCheckingAvailability}
        >

          {isPending || isCheckingAvailability
            ? "Checking availability..."
            : "Continue to shipping"}

        </button>

      </form>

    </CheckoutStepShell>

  );

}

