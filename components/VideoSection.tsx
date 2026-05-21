"use client";

import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Play, Pause } from "lucide-react";
import Link from "next/link";

export default function VideoSection() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  const toggle = () => {
    if (!videoRef.current) return;
    if (playing) {
      videoRef.current.pause();
      setPlaying(false);
    } else {
      videoRef.current.play();
      setPlaying(true);
    }
  };

  return (
    <section
      ref={ref}
      id="video"
      className="relative py-28 overflow-hidden"
      style={{ background: "linear-gradient(180deg, #020408 0%, #030810 100%)" }}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* Ambient glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[400px] rounded-full opacity-[0.04] blur-[120px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse, #c9a96e, transparent)" }}
      />

      <div className="container-luxury">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-14"
        >
          <div className="section-label justify-center mb-6">The Experience</div>
          <h2
            className="text-white mb-5"
            style={{
              fontFamily: "var(--font-cormorant)",
              fontSize: "clamp(2.5rem, 5vw, 5rem)",
              fontWeight: 300,
              lineHeight: 1.1,
            }}
          >
            Watch The<br />
            <span className="text-gradient-gold italic">Magic Unfold</span>
          </h2>
          <p
            className="text-white/40 max-w-lg mx-auto"
            style={{ fontFamily: "var(--font-inter)", fontSize: "0.95rem", lineHeight: 1.85 }}
          >
            Over 1,200 parties on the Arabian Sea. See why guests call it the
            best experience of their lives.
          </p>
        </motion.div>

        {/* Video player */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.98 }}
          animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
          transition={{ duration: 0.9, delay: 0.15 }}
          className="relative rounded-2xl overflow-hidden cursor-pointer group max-w-5xl mx-auto"
          style={{ border: "1px solid rgba(201,169,110,0.2)" }}
          onClick={toggle}
        >
          <div className="relative aspect-video bg-[#030810]">
            <video
              ref={videoRef}
              src="/video/malini.mp4"
              className="w-full h-full object-cover"
              loop
              playsInline
              onEnded={() => setPlaying(false)}
            />

            {/* Dark overlay (hidden when playing) */}
            <div
              className="absolute inset-0 transition-opacity duration-500"
              style={{
                background:
                  "linear-gradient(to top, rgba(2,4,8,0.85) 0%, rgba(2,4,8,0.3) 55%, transparent 100%)",
                opacity: playing ? 0 : 1,
                pointerEvents: "none",
              }}
            />

            {/* Play / Pause button */}
            <div
              className={`absolute inset-0 flex items-center justify-center transition-opacity duration-300 ${
                playing ? "opacity-0 group-hover:opacity-100" : "opacity-100"
              }`}
            >
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center backdrop-blur-sm transition-transform duration-300 group-hover:scale-110"
                style={{
                  background: "rgba(201,169,110,0.18)",
                  border: "2px solid rgba(201,169,110,0.55)",
                }}
              >
                {playing ? (
                  <Pause size={26} className="text-gold" />
                ) : (
                  <Play size={26} className="text-gold ml-1" />
                )}
              </div>
            </div>

            {/* Bottom caption (when paused) */}
            {!playing && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute bottom-8 left-8 right-8 pointer-events-none"
              >
                <div
                  className="text-white/50 text-xs tracking-[0.3em] uppercase mb-2"
                  style={{ fontFamily: "var(--font-inter)" }}
                >
                  Party Yacht Goa — Goa, India
                </div>
                <div
                  className="text-white text-2xl md:text-4xl"
                  style={{ fontFamily: "var(--font-cormorant)", fontWeight: 300 }}
                >
                  The Arabian Sea. On Your Terms.
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-12 max-w-5xl mx-auto"
        >
          {[
            { value: "1,200+", label: "Parties Hosted", sub: "Since 2015" },
            { value: "4.9★", label: "Average Rating", sub: "300+ verified guests" },
            { value: "11", label: "Premium Yachts", sub: "Always maintained" },
            { value: "100%", label: "Safety Record", sub: "Licensed & insured" },
          ].map((s) => (
            <div
              key={s.label}
              className="text-center px-4 py-5 rounded-2xl"
              style={{
                background: "rgba(201,169,110,0.04)",
                border: "1px solid rgba(201,169,110,0.12)",
              }}
            >
              <div
                className="text-gradient-gold text-2xl md:text-3xl mb-1"
                style={{ fontFamily: "var(--font-cormorant)", fontWeight: 500 }}
              >
                {s.value}
              </div>
              <div
                className="text-white/70 text-xs font-medium mb-0.5"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                {s.label}
              </div>
              <div
                className="text-white/25 text-[10px]"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                {s.sub}
              </div>
            </div>
          ))}
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-12"
        >
          <Link href="/book" className="btn-gold text-[12px] py-4 px-10">
            Book Your Experience
          </Link>
          <Link
            href="/yachts"
            className="btn-outline-gold text-[12px] py-4 px-10"
          >
            Browse All Yachts
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
