"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { Clock, ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";

export default function BlogPage() {
  const [featured, ...rest] = BLOG_POSTS;

  return (
    <div style={{ background: "#020408", minHeight: "100vh" }}>
      <Navbar />
      <PageHero
        label="From The Deck"
        title="Yacht Charter"
        titleGold="Guides & Tips"
        subtitle="Expert advice, experience highlights, and everything you need to know about luxury yacht charters in Goa."
        image="/yachts/sunset-42/sunset-42-1.jpeg"
        height="50vh"
      />

      <section className="py-20">
        <div className="container-luxury">
          {/* Featured post */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-16"
          >
            <div className="section-label mb-6">Featured Article</div>
            <Link href={`/blog/${featured.slug}`} className="group block">
              <div
                className="grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-2xl overflow-hidden"
                style={{ border: "1px solid rgba(201,169,110,0.2)" }}
              >
                <div className="relative aspect-video lg:aspect-auto lg:h-full overflow-hidden">
                  <Image
                    src={featured.image}
                    alt={featured.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#020408]/60" />
                </div>
                <div
                  className="flex flex-col justify-center p-10"
                  style={{ background: "rgba(201,169,110,0.04)" }}
                >
                  <div className="flex items-center gap-3 mb-5">
                    <span
                      className="px-3 py-1 rounded-full text-[10px] tracking-[0.2em] uppercase"
                      style={{
                        fontFamily: "var(--font-inter)",
                        background: "rgba(201,169,110,0.15)",
                        border: "1px solid rgba(201,169,110,0.3)",
                        color: "var(--gold)",
                      }}
                    >
                      {featured.category}
                    </span>
                    <span
                      className="flex items-center gap-1 text-white/30 text-xs"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      <Clock size={11} />
                      {featured.readTime}
                    </span>
                  </div>
                  <h2
                    className="text-white mb-4 group-hover:text-gradient-gold transition-all duration-300"
                    style={{
                      fontFamily: "var(--font-cormorant)",
                      fontSize: "clamp(1.8rem, 3vw, 2.4rem)",
                      fontWeight: 300,
                      lineHeight: 1.2,
                    }}
                  >
                    {featured.title}
                  </h2>
                  <p
                    className="text-white/40 text-sm mb-6"
                    style={{ fontFamily: "var(--font-inter)", lineHeight: 1.8 }}
                  >
                    {featured.excerpt}
                  </p>
                  <div
                    className="flex items-center gap-2 text-gold/70 text-xs tracking-[0.15em] uppercase group-hover:text-gold transition-colors"
                    style={{ fontFamily: "var(--font-inter)" }}
                  >
                    Read Article <ArrowRight size={13} />
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>

          {/* Other posts grid */}
          <div>
            <div className="section-label mb-8">More Articles</div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map((post, i) => (
                <motion.article
                  key={post.slug}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                >
                  <Link href={`/blog/${post.slug}`} className="group block h-full">
                    <div
                      className="rounded-2xl overflow-hidden h-full flex flex-col transition-all duration-300 hover:border-gold/30"
                      style={{
                        background: "rgba(201,169,110,0.03)",
                        border: "1px solid rgba(255,255,255,0.06)",
                      }}
                    >
                      <div className="relative aspect-video overflow-hidden">
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#020408]/60 to-transparent" />
                        <span
                          className="absolute top-4 left-4 px-2.5 py-1 rounded-full text-[9px] tracking-[0.2em] uppercase"
                          style={{
                            fontFamily: "var(--font-inter)",
                            background: "rgba(2,4,8,0.7)",
                            border: "1px solid rgba(201,169,110,0.3)",
                            color: "var(--gold)",
                          }}
                        >
                          {post.category}
                        </span>
                      </div>
                      <div className="p-6 flex flex-col flex-1">
                        <div
                          className="flex items-center gap-1.5 text-white/25 text-xs mb-3"
                          style={{ fontFamily: "var(--font-inter)" }}
                        >
                          <Clock size={10} />
                          {post.readTime}
                        </div>
                        <h3
                          className="text-white mb-3 group-hover:text-gold/90 transition-colors duration-300 flex-1"
                          style={{
                            fontFamily: "var(--font-cormorant)",
                            fontSize: "1.25rem",
                            fontWeight: 400,
                            lineHeight: 1.35,
                          }}
                        >
                          {post.title}
                        </h3>
                        <p
                          className="text-white/30 text-xs mb-5"
                          style={{ fontFamily: "var(--font-inter)", lineHeight: 1.7 }}
                        >
                          {post.excerpt}
                        </p>
                        <div
                          className="flex items-center gap-1.5 text-gold/50 text-[10px] tracking-[0.15em] uppercase group-hover:text-gold transition-colors"
                          style={{ fontFamily: "var(--font-inter)" }}
                        >
                          Read More <ArrowRight size={11} />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </div>
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-20 text-center p-12 rounded-2xl"
            style={{
              background: "rgba(201,169,110,0.05)",
              border: "1px solid rgba(201,169,110,0.15)",
            }}
          >
            <h3
              className="text-white mb-3"
              style={{
                fontFamily: "var(--font-cormorant)",
                fontSize: "clamp(1.8rem, 3vw, 2.5rem)",
                fontWeight: 300,
              }}
            >
              Ready to{" "}
              <span className="text-gradient-gold italic">Set Sail?</span>
            </h3>
            <p
              className="text-white/40 text-sm mb-8 max-w-md mx-auto"
              style={{ fontFamily: "var(--font-inter)", lineHeight: 1.8 }}
            >
              Stop reading and start experiencing. Book your luxury yacht
              charter in Goa today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/book" className="btn-gold text-[12px] py-4 px-10">
                Book Your Yacht
              </Link>
              <Link href="/yachts" className="btn-outline-gold text-[12px] py-4 px-10">
                Browse Fleet
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
