"use client";

import { useRef, useState } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Check, ArrowRight, MapPin, ChevronDown } from "lucide-react";
import Footer from "@/components/Footer";
import { WHATSAPP_NUMBER, waLink } from "@/lib/data";

// ─── Config ───────────────────────────────────────────────────────────────────

const EVENT_OCCASIONS = [
  "Birthday Celebration",
  "Anniversary",
  "Sunset Party",
  "Proposal / Romantic Date",
  "Bachelorette / Bachelor",
  "Friends & Family",
  "College Party",
  "Kitty Party",
  "Team Outing",
  "Office Party",
  "Product Launch",
  "Award Night",
  "Other",
];

const INCLUSIONS = [
  "2-Hour Cruise Sailing",
  "Buffet Dinner",
  "Live DJ & Dance Floor",
  "Décor Setup",
  "MC / Anchor",
  "Games & Entertainment",
  "Scenic Mandovi Views",
];

function buildWaMsg(f: {
  name: string; phone: string; email: string;
  occasion: string; date: string; guests: string; message: string;
}) {
  return `Hi Party Yacht Goa 🛥️\n\nI'd like to make a private event enquiry.\n\n*Name:* ${f.name}\n*Phone:* ${f.phone}\n*Email:* ${f.email || "–"}\n*Occasion:* ${f.occasion || "–"}\n*Date:* ${f.date || "–"}\n*Guests:* ${f.guests || "–"}\n*Notes:* ${f.message || "None"}\n\nPlease share availability and a custom package. Thank you.`;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function EventsPage() {
  return (
    <main style={{ background: "#020408", overflowX: "hidden" }}>
      <HeroSection />
      <IntroStrip />
      <EventTypeSection
        index="01"
        category="Private Celebrations"
        tagline="Intimate moments deserve extraordinary settings."
        occasions={["Birthday Celebration", "Anniversary", "Sunset Party", "Proposal / Romantic Date", "Bachelorette Party"]}
        image="/yachts/mv-krishna/mv-krishna-5.jpeg"
        imageRight={false}
        waText="Hi! I'd like to host a private celebration on your luxury cruise in Goa. Please share details."
      />
      <EventTypeSection
        index="02"
        category="Corporate & Professional"
        tagline="Elevate your team with a venue that commands attention."
        occasions={["Team Outing", "Office Party", "Product Launch", "Award Night", "Client Entertainment"]}
        image="/yachts/mv-krishna/mv-krishna-8.jpeg"
        imageRight={true}
        waText="Hi! I'd like to enquire about a corporate event on your luxury cruise in Goa. Please share details."
      />
      <EventTypeSection
        index="03"
        category="Group & Social"
        tagline="The best stories begin on the water."
        occasions={["Friends & Family", "College Party", "Kitty Party", "Reunion", "Social Gathering"]}
        image="/yachts/mv-krishna/mv-krishna-3.jpeg"
        imageRight={false}
        waText="Hi! I'd like to host a group event on your luxury cruise in Goa. Please share details."
      />
      <InclusionsMarquee />
      <GalleryMosaic />
      <ReservationSection />
      <LocationSection />
      <Footer />
    </main>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function HeroSection() {
  return (
    <section
      className="relative flex flex-col items-center justify-center"
      style={{ minHeight: "100vh", background: "#010306" }}
    >
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          src="/yachts/mv-krishna/mv-krishna-9.jpeg"
          alt="Luxury cruise event on the Mandovi River"
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />
        {/* Multi-layer cinematic overlay */}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(1,3,6,0.55) 0%, rgba(1,3,6,0.3) 40%, rgba(1,3,6,0.75) 75%, rgba(1,3,6,0.97) 100%)" }} />
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 30%, rgba(1,3,6,0.5) 100%)" }} />
      </div>

      {/* Top bar — very minimal */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-8 md:px-14 pt-8 z-10">
        <a href="/" className="flex items-center gap-3">
          <div
            className="w-9 h-9 flex items-center justify-center rounded-full"
            style={{ border: "1px solid rgba(201,169,110,0.35)" }}
          >
            <span
              style={{
                fontFamily: "var(--font-cormorant)",
                fontWeight: 600,
                fontSize: "0.85rem",
                background: "linear-gradient(135deg,#c9a96e,#e8d5a3)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                letterSpacing: "0.05em",
              }}
            >PYG</span>
          </div>
          <span
            className="hidden sm:block text-white/50 text-[10px] tracking-[0.3em] uppercase"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            Party Yacht Goa
          </span>
        </a>
        <a
          href="#reserve"
          className="text-[10px] tracking-[0.25em] uppercase py-2.5 px-6 transition-all duration-300"
          style={{
            fontFamily: "var(--font-inter)",
            color: "rgba(201,169,110,0.9)",
            border: "1px solid rgba(201,169,110,0.25)",
            borderRadius: "1px",
          }}
        >
          Reserve a Date
        </a>
      </div>

      {/* Central content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        {/* Thin decorative line + label */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="flex items-center gap-4 mb-8"
        >
          <div className="h-px w-10" style={{ background: "rgba(201,169,110,0.5)" }} />
          <span
            className="text-[10px] tracking-[0.4em] uppercase"
            style={{ fontFamily: "var(--font-inter)", color: "rgba(201,169,110,0.7)" }}
          >
            An Exclusive Experience
          </span>
          <div className="h-px w-10" style={{ background: "rgba(201,169,110,0.5)" }} />
        </motion.div>

        {/* Main headline */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.45 }}
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "clamp(4rem, 11vw, 10rem)",
            fontWeight: 300,
            lineHeight: 1.0,
            color: "#f0ede8",
            letterSpacing: "-0.01em",
          }}
        >
          Private<br />
          <em
            style={{
              background: "linear-gradient(135deg, #c9a96e 0%, #e8d5a3 50%, #c9a96e 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Events
          </em>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.7 }}
          className="mt-6 text-white/40 max-w-sm"
          style={{ fontFamily: "var(--font-inter)", fontSize: "0.85rem", lineHeight: 1.85, letterSpacing: "0.03em" }}
        >
          Celebrate on the Mandovi River — where the water, the night sky,<br className="hidden md:block" />
          and a luxury cruise become your private venue.
        </motion.p>

        {/* Location chip */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.9 }}
          className="flex items-center gap-2 mt-8"
        >
          <MapPin size={11} style={{ color: "rgba(201,169,110,0.6)" }} />
          <span
            className="text-[10px] tracking-[0.25em] uppercase"
            style={{ fontFamily: "var(--font-inter)", color: "rgba(255,255,255,0.3)" }}
          >
            Santa Monica Jetty · Panjim · Goa
          </span>
        </motion.div>

        {/* CTA */}
        <motion.a
          href="#reserve"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="mt-12 inline-flex items-center gap-3 text-[11px] tracking-[0.25em] uppercase py-4 px-10 transition-all duration-400 hover:gap-5"
          style={{
            fontFamily: "var(--font-inter)",
            background: "linear-gradient(135deg,#c9a96e,#b8923d)",
            color: "#020408",
            fontWeight: 500,
            borderRadius: "1px",
          }}
        >
          Reserve Your Date
          <ArrowRight size={13} />
        </motion.a>
      </div>

      {/* Scroll cue */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.5 }}
      >
        <span
          className="text-[9px] tracking-[0.3em] uppercase"
          style={{ fontFamily: "var(--font-inter)", color: "rgba(255,255,255,0.2)" }}
        >
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ChevronDown size={14} style={{ color: "rgba(201,169,110,0.35)" }} />
        </motion.div>
      </motion.div>
    </section>
  );
}

// ─── Intro Strip ──────────────────────────────────────────────────────────────

function IntroStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  return (
    <section className="py-24 px-6" ref={ref}>
      <div
        className="max-w-4xl mx-auto text-center"
        style={{ borderTop: "1px solid rgba(201,169,110,0.1)", paddingTop: "4rem" }}
      >
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9 }}
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "clamp(1.4rem, 3vw, 2.2rem)",
            fontWeight: 300,
            color: "rgba(240,237,232,0.7)",
            lineHeight: 1.65,
            letterSpacing: "0.01em",
          }}
        >
          A fully private cruise charter on the Mandovi River — your event, your rules, your atmosphere.
          We handle every detail so you are{" "}
          <em style={{ color: "var(--gold)" }}>fully present</em>{" "}
          in the moment.
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-10 mt-14"
        >
          {[
            { num: "200+", label: "Events Hosted" },
            { num: "20–300", label: "Guests Capacity" },
            { num: "2+ hrs", label: "Cruise Duration" },
            { num: "15 min", label: "Response Time" },
          ].map((s) => (
            <div key={s.label} className="flex flex-col items-center gap-1.5">
              <span
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontSize: "2.2rem",
                  fontWeight: 400,
                  background: "linear-gradient(135deg,#c9a96e,#e8d5a3)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                {s.num}
              </span>
              <span
                className="text-white/30 text-[9px] tracking-[0.25em] uppercase"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                {s.label}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── Event Type Section (editorial alternating) ───────────────────────────────

function EventTypeSection({
  index, category, tagline, occasions, image, imageRight, waText,
}: {
  index: string;
  category: string;
  tagline: string;
  occasions: string[];
  image: string;
  imageRight: boolean;
  waText: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-8%" });

  const imgCol = (
    <motion.div
      initial={{ opacity: 0, scale: 1.04 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 1.1, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="relative rounded-2xl overflow-hidden"
      style={{ aspectRatio: "4/5", minHeight: "480px" }}
    >
      <Image
        src={image}
        alt={category}
        fill
        className="object-cover transition-transform duration-700 hover:scale-105"
        sizes="(max-width:768px) 100vw, 45vw"
      />
      <div
        className="absolute inset-0"
        style={{
          background: imageRight
            ? "linear-gradient(to right, rgba(1,3,6,0.4) 0%, transparent 50%)"
            : "linear-gradient(to left, rgba(1,3,6,0.4) 0%, transparent 50%)",
        }}
      />
      {/* Index watermark */}
      <div
        className="absolute bottom-6 right-6 leading-none select-none"
        style={{
          fontFamily: "var(--font-cormorant)",
          fontSize: "5rem",
          fontWeight: 300,
          color: "rgba(201,169,110,0.15)",
        }}
      >
        {index}
      </div>
    </motion.div>
  );

  const textCol = (
    <motion.div
      initial={{ opacity: 0, x: imageRight ? -40 : 40 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.95, delay: 0.15 }}
      className="flex flex-col justify-center py-4"
    >
      {/* Category number */}
      <div className="flex items-center gap-3 mb-6">
        <span
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "0.95rem",
            fontWeight: 400,
            color: "rgba(201,169,110,0.5)",
            letterSpacing: "0.15em",
          }}
        >
          {index}
        </span>
        <div className="h-px flex-1 max-w-[40px]" style={{ background: "rgba(201,169,110,0.25)" }} />
      </div>

      {/* Category title */}
      <h2
        className="mb-4"
        style={{
          fontFamily: "var(--font-cormorant)",
          fontSize: "clamp(2.2rem, 4vw, 3.8rem)",
          fontWeight: 300,
          color: "#f0ede8",
          lineHeight: 1.1,
          letterSpacing: "-0.01em",
        }}
      >
        {category}
      </h2>

      {/* Tagline */}
      <p
        className="mb-10 max-w-xs"
        style={{
          fontFamily: "var(--font-cormorant)",
          fontSize: "1.15rem",
          fontWeight: 300,
          color: "rgba(201,169,110,0.6)",
          fontStyle: "italic",
          lineHeight: 1.6,
        }}
      >
        {tagline}
      </p>

      {/* Occasions list */}
      <div className="flex flex-col gap-3.5 mb-10">
        {occasions.map((occ) => (
          <div key={occ} className="flex items-center gap-3.5">
            <div
              className="w-1 h-1 rounded-full shrink-0"
              style={{ background: "rgba(201,169,110,0.5)" }}
            />
            <span
              style={{
                fontFamily: "var(--font-inter)",
                fontSize: "0.875rem",
                color: "rgba(255,255,255,0.45)",
                letterSpacing: "0.03em",
              }}
            >
              {occ}
            </span>
          </div>
        ))}
      </div>

      {/* CTA */}
      <a
        href={waLink(waText)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-3 text-[11px] tracking-[0.25em] uppercase transition-all duration-300 hover:gap-5 group w-fit"
        style={{
          fontFamily: "var(--font-inter)",
          color: "var(--gold)",
          paddingBottom: "4px",
          borderBottom: "1px solid rgba(201,169,110,0.3)",
        }}
      >
        Enquire About This Event
        <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
      </a>
    </motion.div>
  );

  return (
    <section
      className="py-20 md:py-28"
      style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
      ref={ref}
    >
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {imageRight ? (
            <>
              {textCol}
              {imgCol}
            </>
          ) : (
            <>
              {imgCol}
              {textCol}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── Inclusions Marquee ───────────────────────────────────────────────────────

function InclusionsMarquee() {
  const track = [...INCLUSIONS, ...INCLUSIONS, ...INCLUSIONS];

  return (
    <section
      className="py-10 overflow-hidden"
      style={{
        borderTop: "1px solid rgba(201,169,110,0.08)",
        borderBottom: "1px solid rgba(201,169,110,0.08)",
        background: "rgba(201,169,110,0.02)",
      }}
    >
      <div className="marquee-events">
        {track.map((item, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-4 mx-8 text-xs tracking-[0.2em] uppercase"
            style={{ fontFamily: "var(--font-inter)", color: "rgba(201,169,110,0.45)" }}
          >
            {item}
            <span style={{ color: "rgba(201,169,110,0.2)" }}>✦</span>
          </span>
        ))}
      </div>
    </section>
  );
}

// ─── Gallery Mosaic ───────────────────────────────────────────────────────────

function GalleryMosaic() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-5%" });

  return (
    <section className="py-24 px-6 md:px-12" ref={ref}>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="flex items-center gap-5 mb-12"
        >
          <div className="h-px flex-1 max-w-[60px]" style={{ background: "rgba(201,169,110,0.2)" }} />
          <span
            className="text-[10px] tracking-[0.4em] uppercase"
            style={{ fontFamily: "var(--font-inter)", color: "rgba(201,169,110,0.5)" }}
          >
            On The Cruise
          </span>
          <div className="h-px flex-1" style={{ background: "rgba(201,169,110,0.08)" }} />
        </motion.div>

        {/* Asymmetric mosaic */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4" style={{ gridTemplateRows: "auto" }}>
          {[
            { src: "/yachts/mv-krishna/mv-krishna-4.jpeg", span: "md:col-span-2 md:row-span-2", h: "340px" },
            { src: "/yachts/mv-krishna/mv-krishna-6.jpeg", span: "", h: "160px" },
            { src: "/yachts/mv-krishna/mv-krishna-7.jpeg", span: "", h: "160px" },
            { src: "/yachts/mv-krishna/mv-krishna-2.jpeg", span: "", h: "200px" },
          ].map((img, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: i * 0.1 }}
              className={`relative rounded-xl overflow-hidden ${img.span}`}
              style={{ height: img.h }}
            >
              <Image
                src={img.src}
                alt={`Event on cruise ${i + 1}`}
                fill
                className="object-cover transition-transform duration-700 hover:scale-105"
                sizes="(max-width:768px) 50vw, 33vw"
              />
              <div className="absolute inset-0" style={{ background: "rgba(1,3,6,0.15)" }} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Reservation Section ──────────────────────────────────────────────────────

function ReservationSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-5%" });

  const [form, setForm] = useState({
    name: "", phone: "", email: "",
    occasion: "", date: "", guests: "", message: "",
  });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const today = new Date().toISOString().split("T")[0];
  const set = (k: keyof typeof form) => (v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone) {
      setError("Name and phone are required.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email || undefined,
          phone: form.phone,
          occasion: form.occasion || undefined,
          date: form.date || undefined,
          adults: form.guests ? parseInt(form.guests) : undefined,
          message: form.message || undefined,
          source: "events-luxury",
        }),
      });
    } catch {
      // Silently continue — WhatsApp fallback ensures no lead is lost
    }

    setLoading(false);
    setDone(true);
    setTimeout(() => {
      window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWaMsg(form))}`,
        "_blank"
      );
      // Redirect to thank-you for Google Ads conversion tracking
      window.location.href = "/thank-you";
    }, 400);
  };

  return (
    <section
      id="reserve"
      className="py-28 px-6"
      style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
      ref={ref}
    >
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.9 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-4 mb-7">
            <div className="h-px w-10" style={{ background: "rgba(201,169,110,0.3)" }} />
            <span
              className="text-[10px] tracking-[0.4em] uppercase"
              style={{ fontFamily: "var(--font-inter)", color: "rgba(201,169,110,0.6)" }}
            >
              Private Enquiry
            </span>
            <div className="h-px w-10" style={{ background: "rgba(201,169,110,0.3)" }} />
          </div>

          <h2
            style={{
              fontFamily: "var(--font-cormorant)",
              fontSize: "clamp(2.8rem, 6vw, 5rem)",
              fontWeight: 300,
              color: "#f0ede8",
              lineHeight: 1.1,
              letterSpacing: "-0.01em",
            }}
          >
            Reserve Your<br />
            <em
              style={{
                background: "linear-gradient(135deg,#c9a96e,#e8d5a3)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Date
            </em>
          </h2>

          <p
            className="mt-5 text-white/35"
            style={{ fontFamily: "var(--font-inter)", fontSize: "0.85rem", lineHeight: 1.85 }}
          >
            Share your event details and we will send a fully tailored package —<br className="hidden sm:block" />
            pricing, menu, décor, and availability — within 15 minutes on WhatsApp.
          </p>

          {/* Urgency chip */}
          <div className="inline-flex items-center gap-2 mt-5 px-4 py-2 rounded-full" style={{ background: "rgba(201,169,110,0.07)", border: "1px solid rgba(201,169,110,0.2)" }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: "var(--gold)" }} />
            <span className="text-[10px] tracking-[0.2em] uppercase" style={{ fontFamily: "var(--font-inter)", color: "rgba(201,169,110,0.7)" }}>
              Limited Dates Available This Season
            </span>
          </div>
        </motion.div>

        {/* Form */}
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.form
              key="form"
              onSubmit={handleSubmit}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-7"
            >
              {/* Name + Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <LuxInput label="Full Name *" type="text" value={form.name} onChange={set("name")} placeholder="e.g. Priya Sharma" />
                <LuxInput label="Phone / WhatsApp *" type="tel" value={form.phone} onChange={set("phone")} placeholder="+91 98765 43210" />
              </div>

              <LuxInput label="Email Address" type="email" value={form.email} onChange={set("email")} placeholder="priya@example.com" />

              {/* Occasion */}
              <div>
                <label className="lux-label">Occasion</label>
                <div className="flex flex-wrap gap-2 mt-3">
                  {EVENT_OCCASIONS.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => set("occasion")(o)}
                      className="px-3.5 py-1.5 rounded-full text-xs tracking-wide transition-all duration-200"
                      style={{
                        fontFamily: "var(--font-inter)",
                        background: form.occasion === o ? "rgba(201,169,110,0.15)" : "transparent",
                        border: form.occasion === o ? "1px solid rgba(201,169,110,0.6)" : "1px solid rgba(255,255,255,0.1)",
                        color: form.occasion === o ? "var(--gold)" : "rgba(255,255,255,0.35)",
                      }}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date + Guests */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <LuxInput label="Preferred Date" type="date" value={form.date} onChange={set("date")} min={today} />
                <LuxInput label="Number of Guests" type="number" value={form.guests} onChange={set("guests")} placeholder="e.g. 50" min="1" />
              </div>

              {/* Guest hint */}
              {form.guests && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="px-4 py-3 text-xs"
                  style={{ background: "rgba(201,169,110,0.05)", border: "1px solid rgba(201,169,110,0.12)", borderRadius: "6px", fontFamily: "var(--font-inter)", color: "rgba(201,169,110,0.7)" }}
                >
                  {parseInt(form.guests) <= 30
                    ? "Intimate cruise deck — perfect for a curated private experience."
                    : parseInt(form.guests) <= 80
                    ? "Main cruise deck — full DJ floor, buffet & décor setup."
                    : "Full charter recommended — we handle complete end-to-end production."}
                </motion.div>
              )}

              <LuxInput label="Special Notes" type="text" value={form.message} onChange={set("message")} placeholder="Décor theme, dietary needs, surprise elements..." />

              {error && (
                <p className="text-red-400/70 text-xs" style={{ fontFamily: "var(--font-inter)" }}>{error}</p>
              )}

              {/* Divider */}
              <div className="h-px" style={{ background: "rgba(201,169,110,0.08)" }} />

              <button
                type="submit"
                disabled={loading}
                className="w-full py-5 text-[11px] tracking-[0.3em] uppercase transition-all duration-300 hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-3"
                style={{
                  fontFamily: "var(--font-inter)",
                  background: "linear-gradient(135deg,#c9a96e,#b8923d)",
                  color: "#020408",
                  fontWeight: 600,
                  borderRadius: "1px",
                }}
              >
                {loading ? "Saving…" : (
                  <>
                    <svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 15, height: 15 }}>
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Send Private Enquiry
                  </>
                )}
              </button>

              <p
                className="text-center text-white/20 text-[10px] tracking-wide"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                Your enquiry is saved privately and forwarded to our events team instantly.
              </p>
            </motion.form>
          ) : (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-center flex flex-col items-center gap-6 py-10"
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ background: "rgba(37,211,102,0.1)", border: "1px solid rgba(37,211,102,0.35)" }}
              >
                <Check size={26} style={{ color: "#25D366" }} />
              </div>
              <h3
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontSize: "2.5rem",
                  fontWeight: 300,
                  color: "#f0ede8",
                }}
              >
                Enquiry Received
              </h3>
              <p
                className="text-white/35 max-w-xs text-sm"
                style={{ fontFamily: "var(--font-inter)", lineHeight: 1.85 }}
              >
                Your details are saved. We have opened WhatsApp with your enquiry pre-filled — simply press send and our events team will reply within 15 minutes.
              </p>
              <button
                onClick={() => { setForm({ name: "", phone: "", email: "", occasion: "", date: "", guests: "", message: "" }); setDone(false); }}
                className="text-[10px] tracking-[0.25em] uppercase py-3 px-8 transition-all duration-300 hover:opacity-70"
                style={{ fontFamily: "var(--font-inter)", color: "var(--gold)", border: "1px solid rgba(201,169,110,0.25)" }}
              >
                Submit Another Enquiry
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// ─── Location Section ─────────────────────────────────────────────────────────

function LocationSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-5%" });

  return (
    <section
      className="py-20 px-6"
      style={{ borderTop: "1px solid rgba(201,169,110,0.08)" }}
      ref={ref}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8 }}
        className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-10"
      >
        <div>
          <p
            className="text-white/25 text-[9px] tracking-[0.3em] uppercase mb-2"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            Boarding Point
          </p>
          <h3
            style={{
              fontFamily: "var(--font-cormorant)",
              fontSize: "1.8rem",
              fontWeight: 300,
              color: "rgba(240,237,232,0.7)",
            }}
          >
            Santa Monica Jetty, Panjim — Goa
          </h3>
          <p
            className="mt-2 text-white/25 text-sm"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            Easy access from all major hotels & resorts in North Goa
          </p>
        </div>

        <a
          href={waLink("Hi! I'd like to check availability for a private event on your luxury cruise in Goa.")}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 text-[10px] tracking-[0.25em] uppercase py-4 px-10 transition-all duration-300 hover:opacity-80 shrink-0"
          style={{
            fontFamily: "var(--font-inter)",
            color: "var(--gold)",
            border: "1px solid rgba(201,169,110,0.3)",
            borderRadius: "1px",
          }}
        >
          Check Availability
        </a>
      </motion.div>
    </section>
  );
}

// ─── Input component ──────────────────────────────────────────────────────────

function LuxInput({
  label, type, value, onChange, placeholder, min,
}: {
  label: string; type: string; value: string;
  onChange: (v: string) => void; placeholder?: string; min?: string;
}) {
  return (
    <div>
      <label
        className="lux-label block mb-2.5"
        style={{ fontFamily: "var(--font-inter)", fontSize: "0.65rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)" }}
      >
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        min={min}
        className="w-full px-0 py-3 text-sm outline-none transition-all duration-300"
        style={{
          fontFamily: "var(--font-inter)",
          background: "transparent",
          border: "none",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
          color: "rgba(240,237,232,0.85)",
          colorScheme: "dark",
          borderRadius: "0",
        }}
        onFocus={(e) => { e.target.style.borderBottomColor = "rgba(201,169,110,0.6)"; }}
        onBlur={(e) => { e.target.style.borderBottomColor = "rgba(255,255,255,0.1)"; }}
      />
    </div>
  );
}
