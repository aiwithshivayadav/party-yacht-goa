"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import { BLOG_POSTS } from "@/lib/blog";

export default function BlogPreview() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10%" });

  // Show only 3 most recent posts
  const posts = BLOG_POSTS.slice(0, 3);

  return (
    <section
      ref={ref}
      id="blog"
      className="relative py-28 overflow-hidden"
      style={{ background: "linear-gradient(180deg, #0a1628 0%, #020408 100%)" }}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      <div className="container-luxury">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
        >
          <div>
            <div className="section-label mb-5">From The Deck</div>
            <h2
              className="text-white"
              style={{
                fontFamily: "var(--font-cormorant)",
                fontSize: "clamp(2.2rem, 4vw, 4rem)",
                fontWeight: 300,
                lineHeight: 1.1,
              }}
            >
              Guides &{" "}
              <span className="text-gradient-gold italic">Inspiration</span>
            </h2>
          </div>
          <Link
            href="/blog"
            className="flex items-center gap-2 text-gold/60 text-xs tracking-[0.2em] uppercase hover:text-gold transition-colors shrink-0"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            View All Articles <ArrowRight size={12} />
          </Link>
        </motion.div>

        {/* Post cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <motion.article
              key={post.slug}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.1 + i * 0.12 }}
            >
              <Link href={`/blog/${post.slug}`} className="group block h-full">
                <div
                  className="rounded-2xl overflow-hidden h-full flex flex-col transition-all duration-300 hover:border-gold/30"
                  style={{
                    background: "rgba(201,169,110,0.03)",
                    border: "1px solid rgba(255,255,255,0.06)",
                  }}
                >
                  {/* Image */}
                  <div className="relative aspect-video overflow-hidden">
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#020408]/50 to-transparent" />
                    <span
                      className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[9px] tracking-[0.2em] uppercase"
                      style={{
                        fontFamily: "var(--font-inter)",
                        background: "rgba(2,4,8,0.75)",
                        border: "1px solid rgba(201,169,110,0.3)",
                        color: "var(--gold)",
                      }}
                    >
                      {post.category}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-6 flex flex-col flex-1">
                    <div
                      className="flex items-center gap-1.5 text-white/25 text-[10px] mb-3"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      <Clock size={10} />
                      {post.readTime}
                    </div>
                    <h3
                      className="text-white/90 mb-3 group-hover:text-gold/90 transition-colors duration-300 flex-1"
                      style={{
                        fontFamily: "var(--font-cormorant)",
                        fontSize: "1.2rem",
                        fontWeight: 400,
                        lineHeight: 1.35,
                      }}
                    >
                      {post.title}
                    </h3>
                    <p
                      className="text-white/30 text-xs mb-5 line-clamp-2"
                      style={{ fontFamily: "var(--font-inter)", lineHeight: 1.7 }}
                    >
                      {post.excerpt}
                    </p>
                    <div
                      className="flex items-center gap-1.5 text-gold/40 text-[10px] tracking-[0.15em] uppercase group-hover:text-gold transition-colors"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      Read Article <ArrowRight size={10} />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
