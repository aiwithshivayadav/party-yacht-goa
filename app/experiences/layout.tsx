import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Yacht Experiences in Goa | Sunset Cruises, Parties & More",
  description:
    "8 curated yacht experiences in Goa — sunset cruises, birthday parties, bachelor parties, proposals, couple dates, DJ nights, corporate events & fireworks. Starting ₹8,000.",
  keywords: [
    "yacht experiences goa",
    "sunset cruise goa",
    "birthday party yacht goa",
    "bachelor party boat goa",
    "proposal yacht goa",
    "corporate yacht event goa",
    "dj yacht party goa",
    "couple yacht date goa",
    "fireworks yacht goa",
    "private yacht experience goa",
  ],
  alternates: { canonical: "/experiences" },
  openGraph: {
    title: "Yacht Experiences in Goa | Party Yacht Goa",
    description:
      "8 curated yacht experiences — sunset cruises, birthday parties, proposals, bachelor parties & more. Starting ₹8,000 on the Arabian Sea.",
    url: "https://partyyachtgoa.com/experiences",
    images: [
      {
        url: "/og/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Luxury yacht experiences in Goa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yacht Experiences in Goa | Party Yacht Goa",
    description: "Sunset cruises, birthday parties, proposals & more on the Arabian Sea.",
    images: ["/og/og-image.jpg"],
  },
};

export default function ExperiencesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
