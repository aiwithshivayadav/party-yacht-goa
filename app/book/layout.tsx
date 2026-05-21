import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Book Your Yacht | Party Yacht Goa Online Booking",
  description:
    "Reserve a luxury yacht in Goa in minutes. Choose your yacht, date, guests & occasion. 11 yachts available, starting ₹8,000. Instant WhatsApp confirmation.",
  keywords: [
    "book yacht goa",
    "yacht reservation goa",
    "online yacht booking goa",
    "charter yacht goa online",
    "reserve party yacht goa",
    "yacht booking form goa",
    "instant yacht booking goa",
  ],
  alternates: { canonical: "/book" },
  openGraph: {
    title: "Book Your Yacht | Party Yacht Goa",
    description:
      "Reserve a luxury yacht in Goa in minutes. 11 vessels, starting ₹8,000. Instant WhatsApp confirmation.",
    url: "https://partyyachtgoa.com/book",
    images: [
      {
        url: "/og/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Book a Party Yacht in Goa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Book Your Yacht | Party Yacht Goa",
    description: "11 luxury yachts. Starting ₹8,000. Instant WhatsApp confirmation.",
    images: ["/og/og-image.jpg"],
  },
};

export default function BookLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
