"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSetEmail } from "@/hooks/cart";
import { useCustomer } from "@/hooks/customer";
import { useDefaultCountryCode } from "@/hooks/useDefaultCountryCode";
import type { HttpTypes } from "@shopenup/types";
import CheckoutStepShell from "../CheckoutStepShell";

type EmailStepProps = {
  cart: HttpTypes.StoreCart;
  currentStep: string;
};

export default function EmailStep({ cart, currentStep }: EmailStepProps) {
  const router = useRouter();
  const countryCode = useDefaultCountryCode();
  const { data: customer } = useCustomer();
  const { mutateAsync: setEmail, isPending } = useSetEmail();
  const [email, setEmailValue] = useState(cart.email || customer?.email || "");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    try {
      const result = await setEmail({
        email: email.trim(),
        country_code: countryCode,
      });

      if (result?.success) {
        router.push("/product-checkout?step=delivery", { scroll: false });
      } else {
        setError(result?.error || "Failed to save email");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save email");
    }
  };

  return (
    <CheckoutStepShell
      step="email"
      currentStep={currentStep}
      title="Email"
      number={1}
      completed={!!cart.email}
      summary={
        cart.email ? (
          <p className="mb-0">
            <strong>Email:</strong> {cart.email}
          </p>
        ) : null
      }
    >
      <form onSubmit={handleSubmit}>
        <div className="form-group mb-3">
          <label htmlFor="checkout-email">
            Email address <abbr className="required" title="required">*</abbr>
          </label>
          <input
            id="checkout-email"
            type="email"
            className="form-control"
            value={email}
            onChange={(event) => setEmailValue(event.target.value)}
            required
          />
        </div>
        {!customer ? (
          <p className="checkout-guest-note mb-3">
            Already have an account?{" "}
            <Link href="/account-login">Login</Link> or continue as guest.
          </p>
        ) : null}
        {error ? <p className="text-danger">{error}</p> : null}
        <button type="submit" className="btn checkout-continue-btn" disabled={isPending || !email.trim()}>
          {isPending ? "Saving..." : "Continue"}
        </button>
      </form>
    </CheckoutStepShell>
  );
}
