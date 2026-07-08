"use client";

import {
  FormEvent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAppContext } from "@/context/AppContext";

type PincodeInputProps = {
  compact?: boolean;
  className?: string;
};

export default function PincodeInput({
  compact = false,
  className = "",
}: PincodeInputProps) {
  const { pincode, setPincode } = useAppContext();
  const queryClient = useQueryClient();
  const [pincodeInput, setPincodeInput] = useState(pincode || "");

  useEffect(() => {
    setPincodeInput(pincode || "");
  }, [pincode]);

  const submitPincode = useCallback(
    (value: string) => {
      const cleaned = value.replace(/\D/g, "").slice(0, 6);
      if (cleaned.length !== 6) {
        return false;
      }

      setPincode(cleaned);
      setPincodeInput(cleaned);

      queryClient.invalidateQueries({ queryKey: ["product-availability"] });
      queryClient.invalidateQueries({ queryKey: ["cart-availability"] });
      queryClient.invalidateQueries({
        queryKey: ["shiprocket-fulfillment-options"],
      });

      return true;
    },
    [queryClient, setPincode]
  );

  const handleChange = (value: string) => {
    const cleaned = value.replace(/\D/g, "").slice(0, 6);
    setPincodeInput(cleaned);

    if (cleaned.length === 6) {
      submitPincode(cleaned);
    }
  };

  const handleSubmit = (event?: FormEvent) => {
    event?.preventDefault();
    submitPincode(pincodeInput);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSubmit();
    }
  };

  return (
    <form
      className={`header-pincode${compact ? " header-pincode-compact" : ""}${className ? ` ${className}` : ""}`}
      onSubmit={handleSubmit}
    >
      <input
        type="text"
        inputMode="numeric"
        maxLength={6}
        value={pincodeInput}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Pincode"
        aria-label="Delivery pincode"
        className="header-pincode-input"
      />
      <button
        type="submit"
        className="header-pincode-btn"
        disabled={pincodeInput.length !== 6}
        aria-label="Set delivery pincode"
      >
        Check
      </button>
    </form>
  );
}
