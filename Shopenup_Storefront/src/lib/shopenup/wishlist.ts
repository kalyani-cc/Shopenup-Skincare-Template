import { sdk } from "@/lib/config";
import { getCompleteHeaders } from "./cookies";

export type WishlistProduct = {
  id: string;
  title: string;
  description?: string;
  status?: string;
  thumbnail?: string;
  images?: { url: string }[];
};

export type WishlistVariant = {
  id: string;
  title?: string;
  prices?: { amount: number }[];
  product: WishlistProduct;
};

export type WishlistItem = {
  id: string;
  product_variant: WishlistVariant;
};

export type Wishlist = {
  id: string;
  items: WishlistItem[];
};

export type WishlistProductView = {
  wishlistItemId: string;
  productId: string;
  variantId: string;
  title: string;
  description?: string;
  imageUrl: string;
  price: number;
  inStock: boolean;
};

export function getValidWishlistItems(wishlist?: Wishlist | null): WishlistItem[] {
  return (
    wishlist?.items?.filter(
      (item) => item.product_variant && item.product_variant.product
    ) ?? []
  );
}

export function mapWishlistItemToView(item: WishlistItem): WishlistProductView {
  const variant = item.product_variant;
  const product = variant.product;

  return {
    wishlistItemId: item.id,
    productId: product.id,
    variantId: variant.id,
    title: product.title || variant.title || "Product",
    description: product.description,
    imageUrl:
      product.thumbnail ||
      product.images?.[0]?.url ||
      "/images/modal-product.webp",
    price: variant.prices?.[0]?.amount ?? 0,
    inStock: product.status !== "draft",
  };
}

function getWishlistErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== "object") {
    return undefined;
  }

  const err = error as {
    status?: number;
    type?: string;
    response?: { status?: number };
  };

  if (typeof err.status === "number") {
    return err.status;
  }

  if (typeof err.response?.status === "number") {
    return err.response.status;
  }

  if (err.type === "not_found") {
    return 404;
  }

  return undefined;
}

export async function createCustomerWishlist(): Promise<Wishlist | null> {
  const headers = await getCompleteHeaders();

  if (!headers.authorization) {
    return null;
  }

  const response = await sdk.client.fetch<{ wishlist: Wishlist }>(
    "/store/customers/me/wishlists",
    {
      method: "POST",
      headers,
    }
  );

  return response.wishlist ?? null;
}

export async function fetchCustomerWishlist(): Promise<Wishlist | null> {
  const headers = await getCompleteHeaders();

  if (!headers.authorization) {
    return null;
  }

  try {
    const response = await sdk.client.fetch<{ wishlist: Wishlist }>(
      "/store/customers/me/wishlists",
      { headers }
    );

    return response.wishlist ?? null;
  } catch (error) {
    const status = getWishlistErrorStatus(error);

    if (status === 401) {
      return null;
    }

    if (status === 404) {
      // First-time customers have no wishlist yet; create an empty one.
      try {
        return await createCustomerWishlist();
      } catch (createError) {
        if (getWishlistErrorStatus(createError) === 401) {
          return null;
        }
        throw createError;
      }
    }

    throw error;
  }
}

export async function ensureCustomerWishlist(): Promise<Wishlist | null> {
  const existing = await fetchCustomerWishlist();
  return existing;
}

export async function addWishlistItem(variantId: string): Promise<void> {
  const headers = await getCompleteHeaders();

  await sdk.client.fetch("/store/customers/me/wishlists/items", {
    method: "POST",
    body: { variant_id: variantId },
    headers,
  });
}

export async function removeWishlistItem(itemId: string): Promise<void> {
  const headers = await getCompleteHeaders();

  await sdk.client.fetch(`/store/customers/me/wishlists/items/${itemId}`, {
    method: "DELETE",
    headers,
  });
}

export function findWishlistItemByProductId(
  wishlist: Wishlist | null | undefined,
  productId: string
): WishlistItem | undefined {
  return getValidWishlistItems(wishlist).find(
    (item) => item.product_variant.product.id === productId
  );
}

export function isProductInWishlist(
  wishlist: Wishlist | null | undefined,
  productId: string
): boolean {
  return Boolean(findWishlistItemByProductId(wishlist, productId));
}
