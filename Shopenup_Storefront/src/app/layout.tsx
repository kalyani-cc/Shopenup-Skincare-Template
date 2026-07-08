import type { Metadata } from "next";
import Providers from "@/components/providers/Providers";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Brancy - Cosmetic & Beauty Salon",
    template: "%s | Brancy",
  },
  description:
    "Brancy - Cosmetic & Beauty Salon Website Template for skincare and beauty products.",
  keywords: [
    "bootstrap",
    "ecommerce",
    "beauty",
    "cosmetic shop",
    "beauty products",
    "skincare",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href="/template/template.css" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
