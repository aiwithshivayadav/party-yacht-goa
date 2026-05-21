import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Yacht Photo Gallery | Real Moments from Party Yacht Goa",
  description:
    "Browse 173+ real photos from luxury yacht charters in Goa — birthday parties, sunset cruises, proposals, bachelor parties, corporate events, DJ nights & more.",
  keywords: [
    "yacht gallery goa",
    "yacht photos goa",
    "party yacht goa pictures",
    "luxury yacht images goa",
    "yacht charter photos goa",
    "boat party photos goa",
    "sunset cruise photos goa",
  ],
  alternates: { canonical: "/gallery" },
  openGraph: {
    title: "Yacht Photo Gallery | Party Yacht Goa",
    description: "173+ real photos from Goa's premier luxury yacht charter service.",
    url: "https://partyyachtgoa.com/gallery",
    images: [
      {
        url: "/yachts/sunset-42/sunset-42-1.jpeg",
        width: 1200,
        height: 800,
        alt: "Sunset 42 luxury yacht party in Goa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yacht Gallery | Party Yacht Goa",
    description: "173+ real photos from Goa's premier yacht charter service.",
    images: ["/yachts/sunset-42/sunset-42-1.jpeg"],
  },
};

export default function GalleryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
