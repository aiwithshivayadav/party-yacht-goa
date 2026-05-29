"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { CheckCircle, Phone, MessageCircle, ArrowRight, Anchor, Star } from "lucide-react";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export default function ThankYouPage() {
  const firedRef = useRef(false);

  useEffect(() => {
    // Fire Google Ads conversion — once only
    if (!firedRef.current && typeof window !== "undefined" && window.gtag) {
      window.gtag("event", "conversion", {
        send_to: "AW-18196973416",
        value: 1.0,
        currency: "INR",
      });
      firedRef.current = true;
    }
  }, []);

  const YACHTS = [
    { name: "Sunset 42", slug: "sunset-42", price: "₹29,000", img: "/yachts/sunset-42/sunset-42-1.jpeg" },
    { name: "Orca",      slug: "orca",      price: "₹24,500", img: "/yachts/orca/orca-1.jpeg"           },
    { name: "Polaris",   slug: "polaris",   price: "₹35,000", img: "/yachts/polaris/polaris-1.jpeg"     },
  ];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#06060f" }}>

      {/* ── Ambient background ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full opacity-[0.07] blur-[120px]"
          style={{ background: "radial-gradient(circle, #c9a96e, transparent)" }} />
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] rounded-full opacity-[0.04] blur-[100px]"
          style={{ background: "radial-gradient(circle, #3b82f6, transparent)" }} />
        {/* Floating particles */}
        {[...Array(12)].map((_, i) => (
          <motion.div key={i}
            className="absolute w-1 h-1 rounded-full"
            style={{ background: "#c9a96e", left: `${10 + i * 8}%`, top: `${20 + (i % 4) * 20}%`, opacity: 0.3 }}
            animate={{ y: [-8, 8, -8], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>

      {/* ── Navbar mini ── */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-5"
        style={{ borderBottom: "1px solid rgba(201,169,110,0.08)" }}>
        <Link href="/" className="flex items-center gap-2.5 group">
          <Image src="/logo.png" alt="Party Yacht Goa" width={44} height={44}
            className="rounded-full object-cover" />
          <span className="text-white text-sm font-medium tracking-[0.15em] uppercase hidden sm:block"
            style={{ fontFamily: "var(--font-inter)" }}>
            Party Yacht Goa
          </span>
        </Link>
        <a href="tel:+918960070105"
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-[12px] font-medium transition-all hover:opacity-80"
          style={{ background: "rgba(201,169,110,0.12)", border: "1px solid rgba(201,169,110,0.25)", color: "#c9a96e", fontFamily: "var(--font-inter)" }}>
          <Phone size={13} /> +91 89600 70105
        </a>
      </nav>

      {/* ── Main content ── */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-16">

        {/* Success icon */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="mb-8 relative"
        >
          <div className="w-24 h-24 rounded-full flex items-center justify-center"
            style={{ background: "rgba(201,169,110,0.1)", border: "2px solid rgba(201,169,110,0.35)" }}>
            <CheckCircle size={44} style={{ color: "#c9a96e" }} strokeWidth={1.5} />
          </div>
          {/* Pulse rings */}
          <motion.div className="absolute inset-0 rounded-full"
            style={{ border: "2px solid rgba(201,169,110,0.2)" }}
            animate={{ scale: [1, 1.4], opacity: [0.6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }} />
          <motion.div className="absolute inset-0 rounded-full"
            style={{ border: "2px solid rgba(201,169,110,0.1)" }}
            animate={{ scale: [1, 1.7], opacity: [0.4, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, delay: 0.4 }} />
        </motion.div>

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center max-w-xl mb-4"
        >
          <p className="text-[11px] tracking-[0.3em] uppercase mb-3"
            style={{ color: "#c9a96e", fontFamily: "var(--font-inter)" }}>
            Enquiry Received
          </p>
          <h1 className="text-white mb-4"
            style={{ fontFamily: "var(--font-cormorant)", fontSize: "clamp(36px, 6vw, 54px)", fontWeight: 300, lineHeight: 1.1 }}>
            Thank You!<br />
            <span style={{ color: "#c9a96e" }}>We're on it.</span>
          </h1>
          <p className="text-[15px] leading-relaxed"
            style={{ color: "rgba(255,255,255,0.45)", fontFamily: "var(--font-inter)" }}>
            Your enquiry has been received. Our team will reach out on WhatsApp within
            <strong style={{ color: "rgba(255,255,255,0.7)" }}> 15 minutes</strong> with availability and a custom quote.
          </p>
        </motion.div>

        {/* Gold divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="w-24 h-px mb-10"
          style={{ background: "linear-gradient(90deg, transparent, #c9a96e, transparent)" }}
        />

        {/* What happens next */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="w-full max-w-lg mb-10"
        >
          <div className="rounded-2xl p-6"
            style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-[11px] tracking-[0.2em] uppercase mb-4"
              style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>
              What happens next
            </p>
            {[
              { step: "01", text: "Our team reviews your enquiry details" },
              { step: "02", text: "We check availability for your date & yacht" },
              { step: "03", text: "You receive a personalised quote on WhatsApp" },
              { step: "04", text: "Confirm with 50% advance — your date is locked!" },
            ].map((item, i) => (
              <motion.div key={item.step}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="flex items-start gap-4 mb-4 last:mb-0"
              >
                <span className="text-[11px] font-bold shrink-0 mt-0.5"
                  style={{ color: "#c9a96e", fontFamily: "var(--font-inter)", letterSpacing: "0.05em" }}>
                  {item.step}
                </span>
                <span className="text-[13px]"
                  style={{ color: "rgba(255,255,255,0.55)", fontFamily: "var(--font-inter)", lineHeight: 1.5 }}>
                  {item.text}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex flex-col sm:flex-row gap-3 mb-14"
        >
          <a href="https://wa.me/918960070105?text=Hi%2C%20I%20just%20submitted%20an%20enquiry%20and%20want%20to%20confirm%20my%20booking!"
            target="_blank" rel="noopener noreferrer"
            className="flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-[13px] font-medium transition-all hover:scale-[1.02]"
            style={{ background: "#25d366", color: "#fff", fontFamily: "var(--font-inter)" }}>
            <MessageCircle size={15} /> Chat on WhatsApp
          </a>
          <Link href="/yachts"
            className="flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-[13px] font-medium transition-all hover:opacity-80"
            style={{ background: "rgba(201,169,110,0.12)", border: "1px solid rgba(201,169,110,0.3)", color: "#c9a96e", fontFamily: "var(--font-inter)" }}>
            <Anchor size={15} /> Explore Fleet
          </Link>
          <Link href="/"
            className="flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl text-[13px] font-medium transition-all hover:opacity-80"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.5)", fontFamily: "var(--font-inter)" }}>
            Back to Home <ArrowRight size={13} />
          </Link>
        </motion.div>

        {/* Popular yachts */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="w-full max-w-2xl"
        >
          <p className="text-center text-[11px] tracking-[0.25em] uppercase mb-5"
            style={{ color: "rgba(255,255,255,0.2)", fontFamily: "var(--font-inter)" }}>
            While you wait — explore our top yachts
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {YACHTS.map((y, i) => (
              <motion.div key={y.slug}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 + i * 0.1 }}
              >
                <Link href={`/yachts/${y.slug}`}
                  className="block rounded-xl overflow-hidden group transition-all hover:scale-[1.02]"
                  style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
                  <div className="relative h-28 overflow-hidden">
                    <Image src={y.img} alt={y.name} fill className="object-cover transition-transform duration-500 group-hover:scale-110" />
                    <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(6,6,15,0.7), transparent)" }} />
                  </div>
                  <div className="px-3 py-2.5" style={{ background: "rgba(255,255,255,0.02)" }}>
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-medium text-white" style={{ fontFamily: "var(--font-cormorant)" }}>{y.name}</span>
                      <span className="text-[11px]" style={{ color: "#c9a96e", fontFamily: "var(--font-inter)" }}>{y.price}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Star size={9} fill="#c9a96e" style={{ color: "#c9a96e" }} />
                      <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.3)", fontFamily: "var(--font-inter)" }}>4.9 · View details</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </main>

      {/* ── Footer strip ── */}
      <footer className="relative z-10 py-5 text-center"
        style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}>
        <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.18)", fontFamily: "var(--font-inter)" }}>
          © 2025 Party Yacht Goa · Panaji Marina, Goa ·{" "}
          <a href="tel:+918960070105" style={{ color: "rgba(201,169,110,0.5)" }}>+91 89600 70105</a>
        </p>
      </footer>

    </div>
  );
}
