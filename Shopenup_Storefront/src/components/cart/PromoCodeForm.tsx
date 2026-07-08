"use client";

import { FormEvent } from "react";
import type { HttpTypes } from "@shopenup/types";
import { usePromoCode } from "@/hooks/usePromoCode";

type PromoCodeFormProps = {
  cart: HttpTypes.StoreCart;
  layout?: "cart" | "checkout" | "offcanvas";
};

function AppliedPromo({
  label,
  code,
  onRemove,
  isPending,
}: {
  label: string;
  code?: string | null;
  onRemove: () => void;
  isPending: boolean;
}) {
  return (
    <div className="promo-applied-card">
      <div className="promo-applied-info">
        <span className="promo-applied-label">{label}</span>
        {code ? <span className="promo-applied-code">Code: {code}</span> : null}
      </div>
      <button
        type="button"
        className="promo-remove-btn"
        onClick={onRemove}
        disabled={isPending}
      >
        Remove
      </button>
    </div>
  );
}

function PromoMessages({
  success,
  error,
}: {
  success: string | null;
  error: string | null;
}) {
  return (
    <>
      {success ? <p className="promo-message promo-message-success">{success}</p> : null}
      {error ? <p className="promo-message promo-message-error">{error}</p> : null}
    </>
  );
}

export default function PromoCodeForm({
  cart,
  layout = "cart",
}: PromoCodeFormProps) {
  const {
    code,
    setCode,
    error,
    success,
    activePromotion,
    isPending,
    applyCode,
    removePromotion,
    getPromotionLabel,
  } = usePromoCode(cart);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await applyCode(code);
  };

  if (layout === "checkout") {
    return (
      <div className="coupon-accordion">
        <div className="card">
          <h3>
            <i className="fa fa-tag" aria-hidden="true" />
            Have a coupon? Click here to enter your code
          </h3>
          <div className="card-body">
            <div className="apply-coupon-wrap">
              {activePromotion ? (
                <AppliedPromo
                  label={getPromotionLabel(activePromotion)}
                  code={activePromotion.code}
                  onRemove={removePromotion}
                  isPending={isPending}
                />
              ) : (
                <>
                  <p>If you have a coupon code, please apply it below.</p>
                  <form onSubmit={handleSubmit}>
                    <div className="row g-2 align-items-stretch">
                      <div className="col-md-8">
                        <div className="form-group">
                          <input
                            type="text"
                            className="form-control"
                            placeholder="Coupon code"
                            value={code}
                            onChange={(event) => setCode(event.target.value)}
                          />
                        </div>
                      </div>
                      <div className="col-md-4">
                        <button
                          type="submit"
                          className="btn-coupon w-100"
                          disabled={isPending || !code.trim()}
                        >
                          {isPending ? "Applying..." : "Apply coupon"}
                        </button>
                      </div>
                    </div>
                  </form>
                </>
              )}
              <PromoMessages success={success} error={error} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (layout === "offcanvas") {
    return (
      <div className="promo-code-offcanvas mb-3">
        {activePromotion ? (
          <AppliedPromo
            label={getPromotionLabel(activePromotion)}
            code={activePromotion.code}
            onRemove={removePromotion}
            isPending={isPending}
          />
        ) : (
          <form onSubmit={handleSubmit} className="promo-code-offcanvas-form">
            <input
              type="text"
              className="form-control"
              placeholder="Coupon code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
            <button
              type="submit"
              className="btn-coupon"
              disabled={isPending || !code.trim()}
            >
              {isPending ? "..." : "Apply"}
            </button>
          </form>
        )}
        <PromoMessages success={success} error={error} />
      </div>
    );
  }

  return (
    <div className="coupon-wrap">
      <h3 className="title">Coupon</h3>
      {activePromotion ? (
        <AppliedPromo
          label={getPromotionLabel(activePromotion)}
          code={activePromotion.code}
          onRemove={removePromotion}
          isPending={isPending}
        />
      ) : (
        <>
          <p className="desc">
            If you have a coupon code, please apply it below.
          </p>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              className="form-control"
              placeholder="Coupon code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
            />
            <button
              type="submit"
              className="btn-coupon"
              disabled={isPending || !code.trim()}
            >
              {isPending ? "Applying..." : "Apply coupon"}
            </button>
          </form>
        </>
      )}
      <PromoMessages success={success} error={error} />
    </div>
  );
}
