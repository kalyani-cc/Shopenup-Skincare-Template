"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useForgotPassword } from "@/hooks/password";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [emailError, setEmailError] = useState("");
  const { mutateAsync: submitForgotPassword, isPending } = useForgotPassword();

  const validateEmail = (value: string) => {
    if (!value.trim()) {
      setEmailError("Email is required");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setEmailError("Please enter a valid email address");
      return false;
    }

    setEmailError("");
    return true;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateEmail(email)) {
      return;
    }

    setEmailError("");

    try {
      const result = await submitForgotPassword({ email: email.trim() });

      if (result.state === "success") {
        setSubmittedEmail(email.trim());
        setIsSubmitted(true);
        setEmail("");
      } else {
        setEmailError(result.error || "Failed to send reset email.");
      }
    } catch {
      setEmailError("An unexpected error occurred. Please try again.");
    }
  };

  return (
    <>
      <section
        className="page-header-area pt-10 pb-9"
        data-bg-color="#FFF3DA"
      >
        <div className="container">
          <div className="row">
            <div className="col-md-5">
              <div className="page-header-st3-content text-center text-md-start">
                <ol className="breadcrumb justify-content-center justify-content-md-start">
                  <li className="breadcrumb-item">
                    <Link href="/" className="text-dark">
                      Home
                    </Link>
                  </li>
                  <li
                    className="breadcrumb-item active text-dark"
                    aria-current="page"
                  >
                    Forgot Password
                  </li>
                </ol>
                <h2 className="page-header-title">Forgot Password</h2>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container">
          <div className="row mb-n8">
            <div className="col-lg-6 mb-8">
              <div className="my-account-item-wrap">
                <h3 className="title">Reset your password</h3>
                <div className="my-account-form">
                  {!isSubmitted ? (
                    <form onSubmit={handleSubmit}>
                      <p className="desc mb-6">
                        Enter your email address and we&apos;ll send you a link
                        to reset your password.
                      </p>
                      {emailError ? (
                        <div className="alert alert-danger mb-4">{emailError}</div>
                      ) : null}
                      <div className="form-group mb-6">
                        <label htmlFor="forgot_email">
                          Email Address <sup>*</sup>
                        </label>
                        <input
                          type="email"
                          id="forgot_email"
                          value={email}
                          onChange={(event) => {
                            setEmail(event.target.value);
                            if (emailError) setEmailError("");
                          }}
                          onBlur={() => {
                            if (email.trim()) validateEmail(email);
                          }}
                          placeholder="Enter your email address"
                          disabled={isPending}
                          required
                        />
                      </div>
                      <div className="form-group d-flex align-items-center mb-6">
                        <button type="submit" className="btn" disabled={isPending}>
                          {isPending ? "Sending..." : "Send reset link"}
                        </button>
                      </div>
                      <Link href="/account-login" className="lost-password">
                        Back to login
                      </Link>
                    </form>
                  ) : (
                    <div className="auth-success-panel">
                      <h4 className="auth-success-title">Check your email</h4>
                      <p className="desc mb-4">
                        We&apos;ve sent a password reset link to{" "}
                        <strong>{submittedEmail}</strong>. Please check your
                        inbox and spam folder.
                      </p>
                      <p className="desc mb-6">
                        Didn&apos;t receive the email?{" "}
                        <button
                          type="button"
                          className="auth-inline-link"
                          onClick={() => {
                            setIsSubmitted(false);
                            setEmail(submittedEmail);
                            setEmailError("");
                          }}
                        >
                          Try again
                        </button>
                      </p>
                      <Link href="/account-login" className="lost-password">
                        Back to login
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
