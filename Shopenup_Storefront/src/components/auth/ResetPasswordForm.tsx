"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useResetPassword } from "@/hooks/password";

function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  showPassword,
  onToggle,
}: {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  showPassword: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="form-group mb-6">
      <label htmlFor={id}>
        {label} <sup>*</sup>
      </label>
      <div className="auth-password-field">
        <input
          type={showPassword ? "text" : "password"}
          id={id}
          name={name}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          minLength={6}
          required
        />
        <button
          type="button"
          className="auth-password-toggle"
          onClick={onToggle}
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function AuthPageShell({
  title,
  breadcrumb,
  children,
}: {
  title: string;
  breadcrumb: string;
  children: ReactNode;
}) {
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
                    {breadcrumb}
                  </li>
                </ol>
                <h2 className="page-header-title">{title}</h2>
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
                <h3 className="title">{title}</h3>
                <div className="my-account-form">{children}</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ResetPasswordFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const token = searchParams.get("token") || "";
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const { mutateAsync: submitResetPassword, isPending } = useResetPassword();

  if (!email || !token) {
    return (
      <AuthPageShell title="Reset Password" breadcrumb="Reset Password">
        <p className="desc mb-4">
          This reset link is invalid or has expired. Please request a new one.
        </p>
        <Link href="/forgot-password" className="btn">
          Request a new link
        </Link>
      </AuthPageShell>
    );
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");

    if (newPassword !== confirmPassword) {
      setMessage("Passwords must match.");
      return;
    }

    if (newPassword.length < 6) {
      setMessage("Password must be at least 6 characters long.");
      return;
    }

    try {
      const result = await submitResetPassword({
        email,
        token,
        new_password: newPassword,
        confirm_new_password: confirmPassword,
      });

      if (result.state === "success") {
        setIsSuccess(true);
        setMessage("Password reset successful. You can log in now.");
      } else {
        setMessage(result.error || "Failed to reset password.");
      }
    } catch {
      setMessage("An unexpected error occurred.");
    }
  };

  return (
    <AuthPageShell title="Reset Password" breadcrumb="Reset Password">
      {isSuccess ? (
        <div className="auth-success-panel">
          <p className="auth-form-success mb-4">{message}</p>
          <button
            type="button"
            className="btn"
            onClick={() => router.push("/account-login")}
          >
            Go to login
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <p className="desc mb-6">
            Enter your new password to complete the reset process.
          </p>
          {message ? (
            <div className="alert alert-danger mb-4">{message}</div>
          ) : null}
          <PasswordField
            id="new_password"
            name="new_password"
            label="New Password"
            value={newPassword}
            onChange={setNewPassword}
            showPassword={showNewPassword}
            onToggle={() => setShowNewPassword((current) => !current)}
          />
          <PasswordField
            id="confirm_new_password"
            name="confirm_new_password"
            label="Confirm Password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            showPassword={showConfirmPassword}
            onToggle={() => setShowConfirmPassword((current) => !current)}
          />
          <div className="form-group d-flex align-items-center mb-6">
            <button type="submit" className="btn" disabled={isPending}>
              {isPending ? "Resetting..." : "Reset password"}
            </button>
          </div>
          <Link href="/account-login" className="lost-password">
            Back to login
          </Link>
        </form>
      )}
    </AuthPageShell>
  );
}

export default function ResetPasswordForm() {
  return (
    <Suspense fallback={<p className="text-center py-5">Loading...</p>}>
      <ResetPasswordFormInner />
    </Suspense>
  );
}
