import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password",
};

export default function ResetPasswordPage() {
  return (
    <SiteLayout activePath="/account-login">
      <ResetPasswordForm />
    </SiteLayout>
  );
}
