import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact & Book | Party Yacht Goa",
  description:
    "Book a luxury yacht charter in Goa. Call, WhatsApp, or fill the form. We operate daily 8am–10pm from Panaji Marina. Instant confirmation. Phone: +91 89600 70105.",
  keywords: [
    "contact party yacht goa",
    "book yacht goa",
    "yacht booking inquiry goa",
    "whatsapp yacht goa",
    "party yacht goa phone number",
    "yacht charter inquiry goa",
    "panaji marina yacht booking",
  ],
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact Party Yacht Goa | Book a Luxury Yacht",
    description:
      "Reach us on WhatsApp, call, or fill the form. We operate daily 8am–10pm from Panaji Marina, Goa. Fast response guaranteed.",
    url: "https://partyyachtgoa.com/contact",
    images: [
      {
        url: "/og/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Contact Party Yacht Goa",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Party Yacht Goa | Book a Luxury Yacht",
    description: "WhatsApp, call, or fill the form. Daily 8am–10pm. +91 89600 70105.",
    images: ["/og/og-image.jpg"],
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
