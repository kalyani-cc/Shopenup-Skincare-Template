import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import BlogDetailView from "@/components/blog/BlogDetailView";

export const metadata: Metadata = {
  title: "Blog Detail",
};

type PageProps = {
  params: { id: string };
};

export default function BlogDetailPage({ params }: PageProps) {
  return (
    <SiteLayout activePath="/blog">
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: "Blog Detail" },
        ]}
      />
      <BlogDetailView articleId={params.id} />
    </SiteLayout>
  );
}
