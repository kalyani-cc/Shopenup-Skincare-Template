"use client";

import Image from "next/image";
import Link from "next/link";
import type { BlogArticle } from "@/lib/shopenup/blog";
import { useBlogArticle } from "@/hooks/useBlogArticles";
import {
  formatBlogDate,
  getBlogCategory,
  getBlogImageUrl,
} from "@/lib/util/blog-helpers";

type BlogDetailViewProps = {
  articleId: string;
};

function extractParagraphText(
  body: BlogArticle["body"] | string | undefined
): string {
  if (!body) {
    return "";
  }

  if (typeof body === "string") {
    return body.replace(/<[^>]*>/g, "").trim();
  }

  return (
    body.content
      ?.map((block) => {
        const text = block.content?.find(
          (item) => "text" in item && typeof item.text === "string"
        );
        return text && "text" in text ? text.text : "";
      })
      .filter(Boolean)
      .join("\n\n") || ""
  );
}

export default function BlogDetailView({ articleId }: BlogDetailViewProps) {
  const { article, loading, error } = useBlogArticle(articleId);

  if (loading) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p>Loading article...</p>
        </div>
      </section>
    );
  }

  if (error || !article) {
    return (
      <section className="section-space">
        <div className="container text-center">
          <p className="text-danger">{error || "Article not found."}</p>
          <Link href="/blog" className="btn mt-4">
            Back to blog
          </Link>
        </div>
      </section>
    );
  }

  const bodyText = extractParagraphText(article.body);

  return (
    <section className="section-space pb-0">
      <div className="container">
        <div className="blog-detail">
          <h3 className="text-left text-4xl m-5">{article.title}</h3>
          <div className="blog-detail-category">
            <Link href="/blog" className="category m-5">
              {getBlogCategory(article)}
            </Link>
          </div>
          <div className="blog-detail-hero">
            <Image
              src={getBlogImageUrl(article)}
              alt={article.title}
              fill
              sizes="(max-width: 768px) 100vw, 900px"
              className="blog-detail-image"
              unoptimized
            />
          </div>
          <div className="row justify-content-center">
            <div className="col-lg-10">
              <div className="row">
                <div className="col-md-7">
                  <ul className="blog-detail-meta mt-3 mb-3">
                    <li className="meta-admin">{article.author}</li>
                    <li>{formatBlogDate(article.created_at)}</li>
                  </ul>
                </div>
              </div>
              <div className="blog-detail-content">
                {bodyText.split("\n\n").map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
