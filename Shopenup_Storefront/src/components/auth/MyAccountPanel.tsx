"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useCustomer, useSignout } from "@/hooks/customer";
import { useAppContext } from "@/context/AppContext";
import { useDefaultCountryCode } from "@/hooks/useDefaultCountryCode";
import ProfileOrders from "@/modules/profile/components/ProfileOrders";
import ProfileAddresses from "@/modules/profile/components/ProfileAddresses";
import ProfilePasswordReset from "@/modules/profile/components/ProfilePasswordReset";

type AccountTabParam = "orders" | "addresses";

function activateAccountTab(tabId: string) {
  const tabButton = document.getElementById(tabId);
  if (!tabButton || typeof window === "undefined") return;

  const bootstrap = (window as Window & {
    bootstrap?: {
      Tab: {
        getOrCreateInstance: (el: Element) => { show: () => void };
      };
    };
  }).bootstrap;

  if (bootstrap?.Tab) {
    bootstrap.Tab.getOrCreateInstance(tabButton).show();
  } else {
    tabButton.click();
  }
}

export default function MyAccountPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const countryCode = useDefaultCountryCode();
  const { isLoggedIn, isLoading, resetAppState } = useAppContext();
  const { data: customer, isLoading: customerLoading } = useCustomer();
  const { mutate: signout, isPending: signingOut } = useSignout();

  useEffect(() => {
    const tab = searchParams.get("tab") as AccountTabParam | null;
    if (tab === "orders") {
      activateAccountTab("orders-tab");
    } else if (tab === "addresses") {
      activateAccountTab("addresses-tab");
    }
  }, [searchParams]);

  const handleLogout = () => {
    signout(countryCode, {
      onSuccess: async () => {
        await resetAppState();
        router.push("/account-login");
      },
    });
  };

  if (isLoading || customerLoading) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p>Loading account...</p>
        </div>
      </section>
    );
  }

  if (!isLoggedIn || !customer) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p>Please log in to view your account.</p>
          <Link href="/account-login" className="btn mt-3">
            Login
          </Link>
        </div>
      </section>
    );
  }

  const fullName = [customer.first_name, customer.last_name]
    .filter(Boolean)
    .join(" ");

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
                    My Account
                  </li>
                </ol>
                <h2 className="page-header-title">My Account</h2>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="my-account-area section-space">
        <div className="container">
          <div className="row">
            <div className="col-lg-3 col-md-4">
              <div
                className="my-account-tab-menu nav nav-tabs"
                id="nav-tab"
                role="tablist"
              >
                <button
                  className="nav-link active"
                  id="dashboad-tab"
                  data-bs-toggle="tab"
                  data-bs-target="#dashboad"
                  type="button"
                  role="tab"
                  aria-controls="dashboad"
                  aria-selected="true"
                >
                  Dashboard
                </button>
                <button
                  className="nav-link"
                  id="addresses-tab"
                  data-bs-toggle="tab"
                  data-bs-target="#addresses"
                  type="button"
                  role="tab"
                  aria-controls="addresses"
                  aria-selected="false"
                >
                  Addresses
                </button>
                <button
                  className="nav-link"
                  id="orders-tab"
                  data-bs-toggle="tab"
                  data-bs-target="#orders"
                  type="button"
                  role="tab"
                  aria-controls="orders"
                  aria-selected="false"
                >
                  Orders
                </button>
                <button
                  className="nav-link"
                  type="button"
                  disabled={signingOut}
                  onClick={handleLogout}
                >
                  {signingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            </div>
            <div className="col-lg-9 col-md-8">
              <div className="tab-content" id="nav-tabContent">
                <div
                  className="tab-pane fade show active"
                  id="dashboad"
                  role="tabpanel"
                  aria-labelledby="dashboad-tab"
                >
                  <div className="myaccount-content">
                    <h3>Dashboard</h3>
                    <div className="welcome">
                      <p>
                        Hello, <strong>{fullName || customer.email}</strong>
                      </p>
                    </div>
                    <p>
                      From your account dashboard you can view your orders,
                      manage your addresses, and update your account details.
                    </p>
                    <div className="mt-4">
                      <p>
                        <strong>Email:</strong> {customer.email}
                      </p>
                      {customer.phone && (
                        <p>
                          <strong>Phone:</strong> {customer.phone}
                        </p>
                      )}
                    </div>
                    <ProfilePasswordReset />
                  </div>
                </div>

                <div
                  className="tab-pane fade"
                  id="addresses"
                  role="tabpanel"
                  aria-labelledby="addresses-tab"
                >
                  <ProfileAddresses />
                </div>

                <div
                  className="tab-pane fade"
                  id="orders"
                  role="tabpanel"
                  aria-labelledby="orders-tab"
                >
                  <ProfileOrders />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
