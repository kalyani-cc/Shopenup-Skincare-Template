"use client";

const STEPS = [
  { id: "email", label: "Email" },
  { id: "delivery", label: "Address" },
  { id: "shipping", label: "Shipping" },
  { id: "payment", label: "Payment" },
  { id: "review", label: "Review" },
] as const;

type CheckoutProgressProps = {
  currentStep: string;
};

export default function CheckoutProgress({ currentStep }: CheckoutProgressProps) {
  const currentIndex = STEPS.findIndex((step) => step.id === currentStep);

  return (
    <nav className="checkout-progress" aria-label="Checkout progress">
      <ol className="checkout-progress-list">
        {STEPS.map((step, index) => {
          const isActive = step.id === currentStep;
          const isCompleted = currentIndex > index;

          return (
            <li
              key={step.id}
              className={`checkout-progress-item${isActive ? " is-active" : ""}${isCompleted ? " is-completed" : ""}`}
            >
              <span className="checkout-progress-dot">{index + 1}</span>
              <span className="checkout-progress-label">{step.label}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
