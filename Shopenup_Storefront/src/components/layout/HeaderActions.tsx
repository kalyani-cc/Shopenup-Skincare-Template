"use client";

import Link from "next/link";
import { useAppContext } from "@/context/AppContext";
import { useCartWithSync } from "@/hooks/cart";
import { useWishlist } from "@/hooks/useWishlist";

export default function HeaderActions() {
  const { isLoggedIn, cartItemCount, favouriteCount } = useAppContext();
  useCartWithSync({ enabled: true });
  useWishlist();

  return (
    <div
      className="header-action-group"
      style={{ display: "flex", alignItems: "center", gap: "12px" }}
    >
      <button
        className="header-action-btn"
        type="button"
        style={{ margin: 0 }}
        data-bs-toggle="offcanvas"
        data-bs-target="#AsideOffcanvasSearch"
        aria-controls="AsideOffcanvasSearch"
      >
        <span className="icon">
          <i className="fa fa-search" aria-hidden="true" />
        </span>
      </button>
      <Link
        className="header-action-btn position-relative"
        href={isLoggedIn ? "/product-wishlist" : "/account-login"}
        aria-label="Wishlist"
        style={{ margin: 0 }}
      >
        <span className="icon">
          <i className="fa fa-heart" aria-hidden="true" />
        </span>
        {favouriteCount > 0 ? (
          <span
            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark"
            style={{ fontSize: "10px" }}
          >
            {favouriteCount}
          </span>
        ) : null}
      </Link>
      <button
        className="header-action-btn position-relative"
        type="button"
        style={{ margin: 0 }}
        data-bs-toggle="offcanvas"
        data-bs-target="#AsideOffcanvasCart"
        aria-controls="AsideOffcanvasCart"
      >
        <span className="icon">
          <i className="fa fa-shopping-bag" aria-hidden="true" />
        </span>
        {cartItemCount > 0 ? (
          <span
            className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark"
            style={{ fontSize: "10px" }}
          >
            {cartItemCount}
          </span>
        ) : null}
      </button>
      <Link
        className="header-action-btn"
        href={isLoggedIn ? "/my-account" : "/account-login"}
        style={{ margin: 0 }}
      >
        <span className="icon">
          <i className="fa fa-user" aria-hidden="true" />
        </span>
      </Link>
      <button
        className="header-menu-btn"
        type="button"
        style={{ margin: 0 }}
        data-bs-toggle="offcanvas"
        data-bs-target="#AsideOffcanvasMenu"
        aria-controls="AsideOffcanvasMenu"
      >
        <span />
        <span />
        <span />
      </button>
    </div>
  );
}
