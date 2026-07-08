"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLogin, useSignup } from "@/hooks/customer";
import { useAppContext } from "@/context/AppContext";

export default function AccountLoginForm() {
  const router = useRouter();
  const { setLoggedIn, triggerWishlistRefetch } = useAppContext();
  const { isPending: loginPending, data: loginData, mutate: loginMutate } =
    useLogin();
  const {
    isPending: signupPending,
    data: signupData,
    mutate: signupMutate,
  } = useSignup();
  const [loginError, setLoginError] = useState<string | null>(null);
  const [signupError, setSignupError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoginError(null);
    const formData = new FormData(e.currentTarget);

    loginMutate(
      {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
      },
      {
        onSuccess: (res) => {
          if (res.success) {
            setLoggedIn(true);
            triggerWishlistRefetch();
            router.push("/my-account");
          } else {
            setLoginError(res.message || "Login failed.");
          }
        },
        onError: (err) => {
          setLoginError(err.message || "Login failed.");
        },
      }
    );
  };

  const handleSignup = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSignupError(null);
    const formData = new FormData(e.currentTarget);

    signupMutate(
      {
        email: formData.get("email") as string,
        first_name: formData.get("first_name") as string,
        last_name: formData.get("last_name") as string,
        password: formData.get("password") as string,
        phone: (formData.get("phone") as string) || null,
      },
      {
        onSuccess: (res) => {
          if (res.success) {
            setLoggedIn(true);
            triggerWishlistRefetch();
            router.push("/my-account");
          } else {
            setSignupError(res.error || "Registration failed.");
          }
        },
        onError: (err) => {
          setSignupError(err.message || "Registration failed.");
        },
      }
    );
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
                    Account
                  </li>
                </ol>
                <h2 className="page-header-title">Account</h2>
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
                <h3 className="title">Login</h3>
                <div className="my-account-form">
                  <form onSubmit={handleLogin}>
                    {loginError || (!loginData?.success && loginData?.message) ? (
                      <div className="alert alert-danger mb-4">
                        {loginError || loginData?.message}
                      </div>
                    ) : null}
                    <div className="form-group mb-6">
                      <label htmlFor="login_email">
                        Email Address <sup>*</sup>
                      </label>
                      <input
                        type="email"
                        id="login_email"
                        name="email"
                        required
                      />
                    </div>
                    <div className="form-group mb-6">
                      <label htmlFor="login_pwsd">
                        Password <sup>*</sup>
                      </label>
                      <input
                        type="password"
                        id="login_pwsd"
                        name="password"
                        required
                        minLength={6}
                      />
                    </div>
                    <div className="form-group d-flex align-items-center mb-14">
                      <button type="submit" className="btn" disabled={loginPending}>
                        {loginPending ? "Signing in..." : "Login"}
                      </button>
                    </div>
                    <Link href="/forgot-password" className="lost-password">
                      Lost your Password?
                    </Link>
                  </form>
                </div>
              </div>
            </div>

            <div className="col-lg-6 mb-8">
              <div className="my-account-item-wrap">
                <h3 className="title">Register</h3>
                <div className="my-account-form">
                  <form onSubmit={handleSignup}>
                    {signupError || signupData?.error ? (
                      <div className="alert alert-danger mb-4">
                        {signupError || signupData?.error}
                      </div>
                    ) : null}
                    <div className="form-group mb-6">
                      <label htmlFor="register_first_name">
                        First Name <sup>*</sup>
                      </label>
                      <input
                        type="text"
                        id="register_first_name"
                        name="first_name"
                        required
                      />
                    </div>
                    <div className="form-group mb-6">
                      <label htmlFor="register_last_name">
                        Last Name <sup>*</sup>
                      </label>
                      <input
                        type="text"
                        id="register_last_name"
                        name="last_name"
                        required
                      />
                    </div>
                    <div className="form-group mb-6">
                      <label htmlFor="register_username">
                        Email Address <sup>*</sup>
                      </label>
                      <input
                        type="email"
                        id="register_username"
                        name="email"
                        required
                      />
                    </div>
                    <div className="form-group mb-6">
                      <label htmlFor="register_pwsd">
                        Password <sup>*</sup>
                      </label>
                      <input
                        type="password"
                        id="register_pwsd"
                        name="password"
                        required
                        minLength={6}
                      />
                    </div>
                    <div className="form-group mb-6">
                      <label htmlFor="register_phone">Phone</label>
                      <input type="tel" id="register_phone" name="phone" />
                    </div>
                    <div className="form-group">
                      <p className="desc mb-4">
                        Your personal data will be used to support your
                        experience throughout this website and to manage access
                        to your account.
                      </p>
                      <button
                        type="submit"
                        className="btn"
                        disabled={signupPending}
                      >
                        {signupPending ? "Registering..." : "Register"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
