import type { BlogArticle } from "@/lib/shopenup/blog";

const PLACEHOLDER_IMAGE = "/images/modal-product.webp";

const CATEGORY_STYLES = [
  { className: "post-category" },
  { className: "post-category post-category-two", bgColor: "#A49CFF" },
  { className: "post-category post-category-three", bgColor: "#9CDBFF" },
] as const;

export function getBlogImageUrl(article: BlogArticle): string {
  return article.thumbnail_image || PLACEHOLDER_IMAGE;
}

export function getBlogCategory(article: BlogArticle): string {
  return article.tags?.[0] || "beauty";
}

export function getBlogDetailHref(article: BlogArticle): string {
  if (article.url_slug) {
    return `/blog/${article.url_slug}`;
  }

  return `/blog/${article.id}`;
}

export function formatBlogDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function getBlogCategoryStyle(index: number) {
  return CATEGORY_STYLES[index % CATEGORY_STYLES.length];
}
