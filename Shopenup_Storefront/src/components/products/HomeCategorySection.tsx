"use client";

import { useCategories } from "@/hooks/useShopenupProducts";
import CategoryGrid from "./CategoryGrid";

const HOME_CATEGORY_LIMIT = 6;

export default function HomeCategorySection() {
  const { categories, loading } = useCategories();
  const topLevelCategories = categories
    .filter((category) => !category.parentId)
    .slice(0, HOME_CATEGORY_LIMIT);

  return (
    <CategoryGrid categories={topLevelCategories} loading={loading} />
  );
}
