import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import BlogContent from "@/components/pages/BlogContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function BlogPage() {
  return (
    <SiteLayout activePath="/blog">
      <Breadcrumb items={[{"label":"Home","href":"/"},{"label":"Blog"}]} />
      <BlogContent />
    </SiteLayout>
  );
}
