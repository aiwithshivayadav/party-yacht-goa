import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { EXPERIENCES, YACHTS, WHATSAPP_BASE } from "@/lib/data";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const BASE = "https://partyyachtgoa.com";

export async function generateStaticParams() {
  return EXPERIENCES.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exp = EXPERIENCES.find((e) => e.slug === slug);
  if (!exp) return {};

  const title = `${exp.title} in Goa | Party Yacht Goa`;
  const description = `${exp.longDescription.slice(0, 155)}...`;
  const ogImage = exp.image.startsWith("/") ? exp.image : `/${exp.image}`;

  return {
    title,
    description,
    keywords: [
      `${exp.title.toLowerCase()} goa`,
      `yacht ${exp.title.toLowerCase()} goa`,
      `${exp.title.toLowerCase()} on boat goa`,
      "party yacht goa",
      "luxury yacht goa",
      "private yacht goa",
    ],
    alternates: { canonical: `/experiences/${slug}` },
    openGraph: {
      title,
      description,
      url: `${BASE}/experiences/${slug}`,
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 800, alt: `${exp.title} on a yacht in Goa` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function ExperienceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exp = EXPERIENCES.find((e) => e.slug === slug);
  if (!exp) notFound();

  const recommendedYachts = YACHTS.filter((y) => exp.bestYachts.includes(y.slug));

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${exp.title} in Goa`,
    description: exp.longDescription,
    provider: {
      "@type": "LocalBusiness",
      name: "Party Yacht Goa",
      url: BASE,
      telephone: "+918960070105",
    },
    offers: {
      "@type": "Offer",
      price: exp.priceFrom.replace(/[₹,]/g, ""),
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
    },
    areaServed: { "@type": "Place", name: "Goa, India" },
    serviceType: "Yacht Charter",
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: BASE },
      { "@type": "ListItem", position: 2, name: "Experiences", item: `${BASE}/experiences` },
      { "@type": "ListItem", position: 3, name: exp.title, item: `${BASE}/experiences/${slug}` },
    ],
  };

  const waMsg = encodeURIComponent(
    `Hi, I'd like to book a ${exp.title} yacht experience in Goa!`
  );
  const waLink = `${WHATSAPP_BASE}?text=${waMsg}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <div style={{ background: "#020408", minHeight: "100vh", color: "#fff" }}>
        <Navbar />

        {/* Hero */}
        <div className="relative h-[60vh] min-h-[420px] flex items-end overflow-hidden">
          <Image
            src={exp.image}
            alt={`${exp.title} on a luxury yacht in Goa`}
            fill
            className="object-cover"
            priority
          />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(to top, #020408 20%, rgba(2,4,8,0.4) 100%)" }}
          />
          <div className="relative z-10 container-luxury pb-14">
            <Link
              href="/experiences"
              className="inline-flex items-center gap-2 text-xs tracking-widest uppercase text-white/50 hover:text-gold mb-6 transition-colors"
              style={{ fontFamily: "var(--font-inter)" }}
            >
              ← All Experiences
            </Link>
            <div
              className="text-xs tracking-[0.3em] uppercase mb-4"
              style={{ color: exp.accent, fontFamily: "var(--font-inter)" }}
            >
              {exp.tag}
            </div>
            <h1
              className="text-5xl md:text-7xl mb-3"
              style={{ fontFamily: "var(--font-cormorant)", fontWeight: 300 }}
            >
              {exp.title}
            </h1>
            <p className="text-white/60 text-lg max-w-xl">{exp.subtitle}</p>
          </div>
        </div>

        {/* Main content */}
        <div className="container-luxury py-20">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
            {/* Left: description */}
            <div className="lg:col-span-2 space-y-10">
              <p
                className="text-white/75 text-xl leading-relaxed"
                style={{ fontFamily: "var(--font-cormorant)", fontWeight: 300, fontSize: "1.25rem" }}
              >
                {exp.longDescription}
              </p>

              {/* What's Included */}
              <div>
                <h2
                  className="text-2xl text-gold mb-6"
                  style={{ fontFamily: "var(--font-cormorant)", fontWeight: 400 }}
                >
                  What&apos;s Included
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {exp.includes.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-white/70">
                      <span className="text-gold mt-0.5 flex-shrink-0">✓</span>
                      <span style={{ fontFamily: "var(--font-inter)", fontSize: "0.9rem" }}>
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended Yachts */}
              {recommendedYachts.length > 0 && (
                <div>
                  <h2
                    className="text-2xl text-gold mb-6"
                    style={{ fontFamily: "var(--font-cormorant)", fontWeight: 400 }}
                  >
                    Recommended Yachts
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {recommendedYachts.map((yacht) => (
                      <Link
                        key={yacht.slug}
                        href={`/yachts/${yacht.slug}`}
                        className="glass-card p-5 hover:border-gold/40 transition-colors group"
                      >
                        <div className="text-white group-hover:text-gold transition-colors font-medium mb-1">
                          {yacht.name}
                        </div>
                        <div className="text-white/40 text-sm">
                          Up to {yacht.capacity} guests · from ₹{yacht.priceFrom.toLocaleString("en-IN")}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: booking card */}
            <div className="space-y-6">
              <div
                className="glass-card p-8 sticky top-28"
                style={{ border: "1px solid rgba(201,169,110,0.2)" }}
              >
                <div
                  className="text-3xl text-gold mb-1"
                  style={{ fontFamily: "var(--font-cormorant)", fontWeight: 300 }}
                >
                  From {exp.priceFrom}
                </div>
                <div className="text-white/40 text-sm mb-6" style={{ fontFamily: "var(--font-inter)" }}>
                  Duration: {exp.duration}
                </div>

                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold w-full text-center mb-4 block"
                >
                  Book via WhatsApp
                </a>
                <Link
                  href="/book"
                  className="block text-center text-white/50 hover:text-gold text-sm tracking-widest uppercase transition-colors py-3"
                  style={{ fontFamily: "var(--font-inter)" }}
                >
                  Online Booking Form →
                </Link>

                <div className="mt-8 pt-6 border-t border-white/10 space-y-3">
                  <div className="text-xs text-white/40 uppercase tracking-wider" style={{ fontFamily: "var(--font-inter)" }}>
                    Also available
                  </div>
                  {EXPERIENCES.filter((e) => e.slug !== slug)
                    .slice(0, 4)
                    .map((other) => (
                      <Link
                        key={other.slug}
                        href={`/experiences/${other.slug}`}
                        className="block text-white/50 hover:text-gold text-sm transition-colors py-1"
                        style={{ fontFamily: "var(--font-inter)" }}
                      >
                        {other.title}
                      </Link>
                    ))}
                  <Link
                    href="/experiences"
                    className="block text-gold/60 hover:text-gold text-xs tracking-wider transition-colors pt-1"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    View all experiences →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
}
