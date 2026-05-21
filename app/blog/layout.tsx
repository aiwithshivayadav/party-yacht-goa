import type { Metadata } from "next";

export const metadata: Metadata = {
  title: {
    default: "Yacht Charter Blog | Party Yacht Goa",
    template: "%s | Party Yacht Goa Blog",
  },
  description:
    "Expert guides, tips and inspiration for yacht charters in Goa — sunset cruises, birthday parties, bachelor parties, proposal setups and more from Goa's #1 yacht charter team.",
  keywords: [
    "yacht charter goa blog",
    "goa yacht tips",
    "sunset cruise goa guide",
    "birthday party yacht goa",
    "luxury yacht experiences goa",
  ],
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Yacht Charter Blog | Party Yacht Goa",
    description:
      "Expert guides and tips for the best yacht experiences in Goa.",
    images: [{ url: "/og/og-image.jpg", width: 1200, height: 630, alt: "Party Yacht Goa Blog" }],
  },
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
