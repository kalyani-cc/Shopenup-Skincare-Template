import { useCallback, useEffect, useState } from "react";
import { blogService, type BlogArticle } from "@/lib/shopenup/blog";

type UseBlogArticlesReturn = {
  articles: BlogArticle[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

export function useLatestBlogArticles(limit: number = 3): UseBlogArticlesReturn {
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchArticles = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await blogService.getLatestArticles(limit);
      setArticles(data);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch blog articles";
      setError(errorMessage);
      console.error("Error fetching blog articles:", err);
    } finally {
      setLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    fetchArticles();
  }, [fetchArticles]);

  return {
    articles,
    loading,
    error,
    refetch: fetchArticles,
  };
}

export function useBlogArticle(articleId: string) {
  const [article, setArticle] = useState<BlogArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchArticle = useCallback(async () => {
    if (!articleId) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const byId = await blogService.getArticle(articleId);
      if (byId) {
        setArticle(byId);
        return;
      }

      const bySlug = await blogService.getArticleBySlug(articleId);
      setArticle(bySlug);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch blog article";
      setError(errorMessage);
      console.error("Error fetching blog article:", err);
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    fetchArticle();
  }, [fetchArticle]);

  return {
    article,
    loading,
    error,
    refetch: fetchArticle,
  };
}
