import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import Breadcrumb from "@/components/layout/Breadcrumb";
import FaqContent from "@/components/pages/FaqContent";

export const metadata: Metadata = {
  title: "Brancy - Cosmetic & Beauty Salon Website Template",
};

export default function FaqPage() {
  return (
    <SiteLayout activePath="/faq">
      <Breadcrumb items={[{"label":"Home","href":"/"},{"label":"Faq"}]} />
      <FaqContent />
    </SiteLayout>
  );
}
