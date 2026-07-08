"use client";

import { useWishlist } from "@/hooks/useWishlist";

type WishlistButtonProps = {
  productId: string;
  variantId?: string | null;
  className?: string;
  activeClassName?: string;
  ariaLabel?: string;
};

export default function WishlistButton({
  productId,
  variantId,
  className = "product-action-btn action-btn-wishlist",
  activeClassName = "is-active",
  ariaLabel,
}: WishlistButtonProps) {
  const { isInWishlist, toggleWishlist, isUpdating } = useWishlist();
  const active = isInWishlist(productId);

  return (
    <button
      type="button"
      className={`${className}${active ? ` ${activeClassName}` : ""}`}
      aria-label={ariaLabel || (active ? "Remove from wishlist" : "Add to wishlist")}
      disabled={isUpdating}
      onClick={async (event) => {
        event.preventDefault();
        event.stopPropagation();
        await toggleWishlist({ productId, variantId });
      }}
    >
      <i className={active ? "fa fa-heart" : "fa fa-heart-o"} aria-hidden="true" />
    </button>
  );
}
