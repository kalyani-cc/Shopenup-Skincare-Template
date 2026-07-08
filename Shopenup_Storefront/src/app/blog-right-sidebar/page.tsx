import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import BlogRightSidebarContent from "@/components/pages/BlogRightSidebarContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function BlogRightSidebarPage() {
  return (
    <SiteLayout activePath="/blog-right-sidebar">
      <Breadcrumb items={[{"label":"Home","href":"/"},{"label":"Blog"}]} />
      <BlogRightSidebarContent />
    </SiteLayout>
  );
}
