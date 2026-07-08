import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import BlogLeftSidebarContent from "@/components/pages/BlogLeftSidebarContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function BlogLeftSidebarPage() {
  return (
    <SiteLayout activePath="/blog-left-sidebar">
      <Breadcrumb items={[{"label":"Home","href":"/"},{"label":"Blog"}]} />
      <BlogLeftSidebarContent />
    </SiteLayout>
  );
}
