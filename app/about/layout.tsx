import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Party Yacht Goa | 10+ Years of Luxury Yacht Charters",
  description:
    "Meet the team behind Goa's #1 yacht charter service. 10+ years, 500+ voyages, 11 premium yachts, 4.9★ rating. Professional crew, safety-first approach. Discover our story.",
  keywords: [
    "about party yacht goa",
    "goa yacht company",
    "luxury yacht charter company goa",
    "best yacht charter goa",
    "yacht charter history goa",
    "professional yacht crew goa",
    "trusted yacht company goa",
  ],
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About Party Yacht Goa | 10+ Years of Luxury Charters",
    description:
      "Goa's most trusted yacht charter company. 11 premium vessels, 500+ voyages, 4.9★ rating. Born on the Arabian Sea in 2014.",
    url: "https://partyyachtgoa.com/about",
    images: [
      {
        url: "/og/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Party Yacht Goa — Luxury Yacht Charters since 2014",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Party Yacht Goa | 10+ Years of Luxury Charters",
    description: "Goa's #1 yacht charter. 11 premium vessels, 500+ voyages, 4.9★ rating.",
    images: ["/og/og-image.jpg"],
  },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
