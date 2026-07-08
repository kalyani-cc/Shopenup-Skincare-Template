import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  return (
    <SiteLayout activePath="/account-login">
      <ForgotPasswordForm />
    </SiteLayout>
  );
}
