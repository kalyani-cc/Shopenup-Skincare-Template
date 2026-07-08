"use client";

import { useState } from "react";
import { useRequestPasswordReset } from "@/hooks/password";

export default function ProfilePasswordReset() {
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const { mutateAsync: requestReset, isPending } = useRequestPasswordReset();

  const handleReset = async () => {
    setMessage("");
    setIsSuccess(false);

    try {
      const result = await requestReset();

      if (result.success) {
        setIsSuccess(true);
        setMessage(
          "We have sent an email with instructions on how to change your password."
        );
      } else {
        setMessage(result.error || "Failed to send reset email.");
      }
    } catch {
      setMessage("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <div className="profile-password-reset mt-4 pt-4 border-top">
      <h4 className="mb-2">Password</h4>
      <p className="mb-3">
        Change your password to keep your account secure. We&apos;ll email you a
        secure reset link.
      </p>
      <button
        type="button"
        className="account-btn account-btn-outline"
        onClick={handleReset}
        disabled={isPending}
      >
        {isPending ? "Sending..." : "Reset password"}
      </button>
      {message ? (
        <p
          className={`mt-3 mb-0 ${
            isSuccess ? "auth-form-success" : "auth-form-error"
          }`}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
