import type { Metadata } from "next";

import "./globals.css";

import Header from "@/components/Header";
import AnnouncementBar from "@/components/AnnouncementBar";
import Footer from "@/components/Footer";
import ProductionAnalytics from "@/components/ProductionAnalytics";


/* =========================================================
   Metadata
========================================================= */

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      "https://twolumi.com"
  ),

  title: {
    default:
      "Free Online Games for Couples | TwoLumi",

    template:
      "%s | TwoLumi",
  },

  description:
    "Play free couples games on one screen or two phones. Share a private room code, try a quiz or solve an escape room together. No signup or download.",

  openGraph: {
    title:
      "Free Online Games for Couples | TwoLumi",

    description:
      "Play free couples games on one screen or two phones. Share a private room code, try a quiz or solve an escape room together. No signup or download.",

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
        <AnnouncementBar />

        <Header />

        {children}

        <Footer />

        <ProductionAnalytics />
      </body>

    </html>
  );
}