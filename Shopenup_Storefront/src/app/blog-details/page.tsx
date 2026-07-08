import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import BlogDetailsContent from "@/components/pages/BlogDetailsContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function BlogDetailsPage() {
  return (
    <SiteLayout activePath="/blog-details">
      <Breadcrumb items={[{"label":"Home","href":"/"},{"label":"Blog Detail"}]} />
      <BlogDetailsContent />
    </SiteLayout>
  );
}
