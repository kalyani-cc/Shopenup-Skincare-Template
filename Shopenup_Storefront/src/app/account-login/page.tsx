import type { Metadata } from "next";
import SiteLayout from "@/components/layout/SiteLayout";
import AccountLoginForm from "@/components/auth/AccountLoginForm";

export const metadata: Metadata = {
  title: "Account Login",
};

export default function AccountLoginPage() {
  return (
    <SiteLayout activePath="/account-login">
      <AccountLoginForm />
    </SiteLayout>
  );
}
