import type { Product, ProductCategory } from "@/lib/shopenup/product";
import { getBackendUrl, rewriteBackendAssetUrl } from "@/lib/backend-url";

const PLACEHOLDER_IMAGE = "/images/modal-product.webp";
const CATEGORY_IMAGE_EXTENSIONS = ["webp", "png", "jpg", "jpeg"] as const;
const LOCAL_CATEGORY_DIR = "/images/home page/category";

function resolveBackendCategoryImage(image: string): string {
  if (image.startsWith("http")) {
    return rewriteBackendAssetUrl(image);
  }

  const url = `${getBackendUrl()}${image.startsWith("/") ? "" : "/"}${image}`;
  return rewriteBackendAssetUrl(url);
}

function getLocalCategoryImagePaths(name: string): string[] {
  const trimmed = name.trim();
  if (!trimmed) {
    return [];
  }

  const slug = trimmed.toLowerCase().replace(/\s+/g, "-");
  const names = [trimmed, slug];

  const dirs = [LOCAL_CATEGORY_DIR, encodeURI(LOCAL_CATEGORY_DIR)];

  return dirs.flatMap((dir) =>
    names.flatMap((baseName) =>
      CATEGORY_IMAGE_EXTENSIONS.flatMap((ext) => [
        `${dir}/${baseName}.${ext}`,
        `${dir}/${encodeURIComponent(baseName)}.${ext}`,
      ])
    )
  );
}

export function getCategoryImageCandidates(
  category: ProductCategory
): string[] {
  const candidates: string[] = [];

  if (category.image) {
    candidates.push(resolveBackendCategoryImage(category.image));
  }

  candidates.push(...getLocalCategoryImagePaths(category.name));
  candidates.push(PLACEHOLDER_IMAGE);

  return [...new Set(candidates)];
}

export function getCategoryImageUrl(category: ProductCategory): string {
  return getCategoryImageCandidates(category)[0];
}

export function getProductImageUrl(product: Product): string {
  let url: string | undefined;

  if (product.thumbnail) {
    url = product.thumbnail;
  } else {
    const first = product.images?.[0];
    if (typeof first === "string") {
      url = first;
    } else if (first && typeof first === "object" && "url" in first && first.url) {
      url = first.url;
    }
  }

  if (url) {
    return rewriteBackendAssetUrl(url);
  }

  return PLACEHOLDER_IMAGE;
}

export function getProductVariantId(product: Product): string | undefined {
  return product.variants?.[0]?.id;
}

export function formatProductPrice(amount: number): string {
  return `₹${amount.toFixed(2)}`;
}
