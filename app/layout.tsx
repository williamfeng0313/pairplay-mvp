import type { Metadata } from "next";

import "./globals.css";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductionAnalytics from "@/components/ProductionAnalytics";


/* =========================================================
   Metadata
========================================================= */

export const metadata: Metadata = {
  icons: {
    apple: { url: "/apple-icon.png", type: "image/png", sizes: "180x180" },
    icon: [
      { url: "/favicon-128.png", type: "image/png", sizes: "128x128" },
      { url: "/favicon.ico", type: "image/x-icon", sizes: "16x16 32x32 48x48 64x64 128x128 256x256" },
    ],
  },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      "https://twolumi.com"
  ),

  title: {
    default:
      "Long-Distance Date Ideas & Free Couples Games | TwoLumi",

    template:
      "%s | TwoLumi",
  },

  description:
    "Find free activities for long-distance couples. Plan a virtual date, play online games together or share a daily question across time zones. No signup.",

  openGraph: {
    title:
      "Long-Distance Date Ideas & Free Couples Games | TwoLumi",

    description:
      "Find free activities for long-distance couples. Plan a virtual date, play online games together or share a daily question across time zones. No signup.",

    type:
      "website",
  },
};


/* =========================================================
   Root Layout
========================================================= */

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en">

      <body data-clarity-mask="true">

        <Header />

        {children}

        <Footer />

        <ProductionAnalytics />
      </body>

    </html>
  );
}
