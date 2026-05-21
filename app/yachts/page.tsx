import type { Metadata } from "next";
import YachtsPageClient from "./YachtsPageClient";

export const metadata: Metadata = {
  title: "Luxury Yacht Fleet in Goa | 11 Yachts to Charter | Party Yacht Goa",
  description:
    "Browse our fleet of 11 premium yachts for charter in Goa. From intimate 10-guest vessels to 50-guest party yachts. Sunset cruises, birthday parties, bachelor parties, DJ nights & corporate events. Prices from ₹8,000.",
  keywords: [
    "yacht fleet goa",
    "luxury yachts goa",
    "all yachts goa",
    "yacht hire goa",
    "private boat goa",
    "party yacht fleet goa",
    "charter yacht list goa",
    "best yachts goa",
  ],
  alternates: { canonical: "/yachts" },
  openGraph: {
    title: "Luxury Yacht Fleet in Goa | 11 Yachts | Party Yacht Goa",
    description:
      "11 premium yachts for every occasion — from intimate sunset cruises to 50-guest DJ parties on the Arabian Sea.",
    url: "https://partyyachtgoa.com/yachts",
    images: [
      {
        url: "/og/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Party Yacht Goa luxury fleet — 11 vessels",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Luxury Yacht Fleet in Goa | 11 Yachts",
    description: "11 premium yachts for charter — sunset cruises, parties & corporate events.",
    images: ["/og/og-image.jpg"],
  },
};

export default function YachtsPage() {
  return <YachtsPageClient />;
}
