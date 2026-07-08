import type { Metadata } from "next";
import { Suspense } from "react";
import SiteLayout from "@/components/layout/SiteLayout";
import MyAccountPanel from "@/components/auth/MyAccountPanel";

export const metadata: Metadata = {
  title: "My Account",
};

export default function MyAccountPage() {
  return (
    <SiteLayout activePath="/my-account">
      <Suspense fallback={
        <section className="section-space">
          <div className="container text-center">
            <p>Loading account...</p>
          </div>
        </section>
      }>
        <MyAccountPanel />
      </Suspense>
    </SiteLayout>
  );
}
