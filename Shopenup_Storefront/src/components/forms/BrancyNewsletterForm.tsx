"use client";

import { FormEvent, useEffect, useState } from "react";
import { subscribeToNewsletter } from "@/lib/shopenup/contact";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type BrancyNewsletterFormProps = {
  inputId?: string;
  placeholder?: string;
};

export default function BrancyNewsletterForm({
  inputId = "newsletter-email",
  placeholder = "enter your email",
}: BrancyNewsletterFormProps) {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(false), 30000);
    return () => clearTimeout(timer);
  }, [success]);

  useEffect(() => {
    if (!error) return;
    const timer = setTimeout(() => setError(""), 30000);
    return () => clearTimeout(timer);
  }, [error]);

  useEffect(() => {
    if (!emailError) return;
    const timer = setTimeout(() => setEmailError(""), 5000);
    return () => clearTimeout(timer);
  }, [emailError]);

  const validateEmail = (value: string) => {
    if (!value.trim()) {
      setEmailError("Email is required");
      return false;
    }

    if (!EMAIL_REGEX.test(value)) {
      setEmailError("Please enter a valid email address");
      return false;
    }

    setEmailError("");
    return true;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!validateEmail(email)) {
      document.getElementById(inputId)?.focus();
      return;
    }

    setIsSubmitting(true);
    setSuccess(false);

    try {
      const response = await subscribeToNewsletter(email);

      if (response.success) {
        setSuccess(true);
        setEmail("");
        setEmailError("");
      } else {
        setError(response.error || "Failed to subscribe");
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to subscribe. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="newsletter-form">
      <form onSubmit={handleSubmit}>
        <input
          id={inputId}
          type="email"
          className={`form-control${emailError ? " is-invalid" : ""}`}
          placeholder={placeholder}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (emailError) setEmailError("");
          }}
          onBlur={() => {
            if (email.trim()) validateEmail(email);
          }}
          disabled={isSubmitting}
          required
        />
        <button
          className="btn-submit"
          type="submit"
          disabled={isSubmitting}
          aria-label={isSubmitting ? "Subscribing" : "Subscribe to newsletter"}
        >
          <i className={`fa ${isSubmitting ? "fa-spinner fa-spin" : "fa-paper-plane"}`} />
        </button>
      </form>
      {emailError ? (
        <p className="newsletter-form-message newsletter-form-message-error">{emailError}</p>
      ) : null}
      {success ? (
        <p className="newsletter-form-message newsletter-form-message-success">
          Successfully subscribed! Check your email.
        </p>
      ) : null}
      {error ? (
        <p className="newsletter-form-message newsletter-form-message-error">{error}</p>
      ) : null}
    </div>
  );
}
