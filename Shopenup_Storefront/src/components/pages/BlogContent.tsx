"use client";

import BlogPostGrid from "@/components/blog/BlogPostGrid";
import { useLatestBlogArticles } from "@/hooks/useBlogArticles";

const BLOG_LIST_LIMIT = 9;

export default function BlogContent() {
  const { articles, loading, error } = useLatestBlogArticles(BLOG_LIST_LIMIT);

  return (
    <>
      <section className="section-space pb-0">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="section-title text-center">
                <h2 className="title">New Posts</h2>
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
    </>
  );
}
