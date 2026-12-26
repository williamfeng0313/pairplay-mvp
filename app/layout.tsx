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
      "TwoLumi — Online Games for Couples",

    template:
      "%s | TwoLumi",
  },

  description:
    "Free online games, questions and quizzes for couples. No signup, no download — just play together.",

  openGraph: {
    title:
      "TwoLumi — Online Games for Couples",

    description:
      "Free online games, questions and quizzes for couples. No signup, no download.",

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