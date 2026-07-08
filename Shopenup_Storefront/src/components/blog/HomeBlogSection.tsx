"use client";

import BlogPostGrid from "./BlogPostGrid";
import { useLatestBlogArticles } from "@/hooks/useBlogArticles";

const HOME_BLOG_LIMIT = 3;

export default function HomeBlogSection() {
  const { articles, loading, error } = useLatestBlogArticles(HOME_BLOG_LIMIT);

  return (
    <section className="section-space">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="section-title text-center">
              <h2 className="title">Blog posts</h2>
              <p>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit ut
                aliquam, purus sit amet luctus venenatis
              </p>
            </div>
          </div>
        </div>
        <BlogPostGrid articles={articles} loading={loading} error={error} />
      </div>
    </section>
  );
}
