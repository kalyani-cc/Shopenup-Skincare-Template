"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppContext } from "@/context/AppContext";
import { useToast } from "@/components/ui/Toast";
import {
  addWishlistItem,
  ensureCustomerWishlist,
  fetchCustomerWishlist,
  findWishlistItemByProductId,
  getValidWishlistItems,
  isProductInWishlist,
  mapWishlistItemToView,
  removeWishlistItem,
  type Wishlist,
} from "@/lib/shopenup/wishlist";

export function useWishlist() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const {
    isLoggedIn,
    wishlistVersion,
    updateFavouriteCount,
    triggerWishlistRefetch,
  } = useAppContext();

  const query = useQuery({
    queryKey: ["wishlist", wishlistVersion],
    queryFn: fetchCustomerWishlist,
    enabled: isLoggedIn,
    staleTime: 30_000,
  });

  const wishlist = query.data ?? null;

  const items = useMemo(
    () => getValidWishlistItems(wishlist).map(mapWishlistItemToView),
    [wishlist]
  );

  useEffect(() => {
    if (!isLoggedIn) {
      updateFavouriteCount(0);
      return;
    }

    updateFavouriteCount(getValidWishlistItems(wishlist).length);
  }, [isLoggedIn, wishlist, updateFavouriteCount]);

  const refreshWishlist = useCallback(async () => {
    triggerWishlistRefetch();
    await queryClient.invalidateQueries({ queryKey: ["wishlist"] });
  }, [queryClient, triggerWishlistRefetch]);

  const isInWishlist = useCallback(
    (productId: string) => isProductInWishlist(wishlist, productId),
    [wishlist]
  );

  const toggleMutation = useMutation({
    mutationFn: async ({
      productId,
      variantId,
    }: {
      productId: string;
      variantId: string;
    }) => {
      if (!isLoggedIn) {
        throw new Error("LOGIN_REQUIRED");
      }

      const existingItem = findWishlistItemByProductId(wishlist, productId);

      if (existingItem) {
        await removeWishlistItem(existingItem.id);
        return { action: "removed" as const };
      }

      await ensureCustomerWishlist();
      await addWishlistItem(variantId);
      return { action: "added" as const };
    },
    onSuccess: async (result) => {
      await refreshWishlist();
      showToast(
        result.action === "added"
          ? "Item added to wishlist"
          : "Item removed from wishlist",
        "success"
      );
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "LOGIN_REQUIRED") {
        showToast("Please login to manage your wishlist", "info");
        router.push("/account-login");
        return;
      }

      const message =
        error instanceof Error ? error.message : "Wishlist update failed";
      if (message.toLowerCase().includes("already in wishlist")) {
        showToast("Item is already in your wishlist", "info");
        return;
      }

      showToast("Failed to update wishlist", "error");
    },
  });

  const removeMutation = useMutation({
    mutationFn: removeWishlistItem,
    onSuccess: async () => {
      await refreshWishlist();
      showToast("Item removed from wishlist", "success");
    },
    onError: () => {
      showToast("Failed to remove item from wishlist", "error");
    },
  });

  const toggleWishlist = useCallback(
    async ({
      productId,
      variantId,
    }: {
      productId: string;
      variantId?: string | null;
    }) => {
      if (!variantId) {
        showToast("Product variant not found", "error");
        return false;
      }

      if (!isLoggedIn) {
        showToast("Please login to add items to your wishlist", "info");
        router.push("/account-login");
        return false;
      }

      try {
        await toggleMutation.mutateAsync({ productId, variantId });
        return true;
      } catch {
        return false;
      }
    },
    [isLoggedIn, router, showToast, toggleMutation]
  );

  const removeFromWishlist = useCallback(
    async (wishlistItemId: string) => {
      try {
        await removeMutation.mutateAsync(wishlistItemId);
        return true;
      } catch {
        return false;
      }
    },
    [removeMutation]
  );

  return {
    wishlist: wishlist as Wishlist | null,
    items,
    isLoading: query.isLoading,
    isUpdating: toggleMutation.isPending || removeMutation.isPending,
    isInWishlist,
    toggleWishlist,
    removeFromWishlist,
    refreshWishlist,
  };
}
