"use client";

import Image from "next/image";
import Link from "next/link";
import type { BlogArticle } from "@/lib/shopenup/blog";
import {
  formatBlogDate,
  getBlogCategory,
  getBlogCategoryStyle,
  getBlogDetailHref,
  getBlogImageUrl,
} from "@/lib/util/blog-helpers";

type BlogPostGridProps = {
  articles: BlogArticle[];
  loading?: boolean;
  error?: string | null;
  emptyMessage?: string;
};

export default function BlogPostGrid({
  articles,
  loading,
  error,
  emptyMessage = "No blog posts available yet.",
}: BlogPostGridProps) {
  if (loading) {
    return (
      <div className="text-center py-5">
        <p>Loading blog posts...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-5">
        <p className="text-danger">{error}</p>
      </div>
    );
  }

  if (!articles.length) {
    return (
      <div className="text-center py-5">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="row mb-n9">
      {articles.map((article, index) => {
        const categoryStyle = getBlogCategoryStyle(index);
        const detailHref = getBlogDetailHref(article);

        return (
          <div key={article.id} className="col-sm-6 col-lg-4 mb-8">
            <div className="post-item">
              <Link href={detailHref} className="thumb blog-post-thumb">
                <Image
                  src={getBlogImageUrl(article)}
                  alt={article.title}
                  fill
                  sizes="(max-width: 576px) 100vw, (max-width: 992px) 50vw, 33vw"
                  className="blog-post-image"
                  unoptimized
                />
              </Link>
              <div className="content">
                <Link
                  href="/blog"
                  className={categoryStyle.className}
                  {...(categoryStyle.bgColor
                    ? { "data-bg-color": categoryStyle.bgColor }
                    : {})}
                >
                  {getBlogCategory(article)}
                </Link>
                <h4 className="title">
                  <Link href={detailHref}>{article.title}</Link>
                </h4>
                <ul className="meta">
                  <li className="author-info">
                    <span>By:</span>
                    <Link href="/blog">{article.author}</Link>
                  </li>
                  <li className="post-date">
                    {formatBlogDate(article.created_at)}
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
