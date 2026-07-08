"use client";

import type { ReactNode } from "react";
import Link from "next/link";

type CheckoutStepShellProps = {
  step: string;
  currentStep: string;
  title: string;
  number: number;
  completed?: boolean;
  summary?: ReactNode;
  children: ReactNode;
};

export default function CheckoutStepShell({
  step,
  currentStep,
  title,
  number,
  completed = false,
  summary,
  children,
}: CheckoutStepShellProps) {
  const isOpen = currentStep === step;

  return (
    <div
      className={`checkout-step-card${isOpen ? " is-open" : ""}${completed ? " is-completed" : ""}`}
    >
      <div className="checkout-step-header">
        <div className="checkout-step-heading">
          <span className="checkout-step-number">{number}</span>
          <h3 className="title mb-0">{title}</h3>
        </div>
        {!isOpen && completed ? (
          <Link
            href={`/product-checkout?step=${step}`}
            className="checkout-step-edit"
            scroll={false}
          >
            Edit
          </Link>
        ) : null}
      </div>

      <div className="checkout-step-body">
        {isOpen ? children : summary ? (
          <div className="checkout-step-summary">{summary}</div>
        ) : null}
      </div>
    </div>
  );
}
