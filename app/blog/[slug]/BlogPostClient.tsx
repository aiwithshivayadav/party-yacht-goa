"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Clock, ArrowLeft, ArrowRight } from "lucide-react";
import { BLOG_POSTS, type BlogPost } from "@/lib/blog";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// Very simple markdown-like renderer — handles ## headings, **bold**, tables, ---
function renderContent(content: string) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // H2
    if (line.startsWith("## ")) {
      elements.push(
        <h2
          key={i}
          className="text-white mt-10 mb-4"
          style={{
            fontFamily: "var(--font-cormorant)",
            fontSize: "clamp(1.5rem, 2.5vw, 2rem)",
            fontWeight: 400,
            borderBottom: "1px solid rgba(201,169,110,0.15)",
            paddingBottom: "0.5rem",
          }}
        >
          {line.slice(3)}
        </h2>
      );
      i++;
      continue;
    }

    // HR
    if (line.startsWith("---")) {
      elements.push(
        <hr
          key={i}
          className="my-10"
          style={{ borderColor: "rgba(201,169,110,0.15)" }}
        />
      );
      i++;
      continue;
    }

    // Table (detect by |)
    if (line.startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        tableLines.push(lines[i]);
        i++;
      }
      const rows = tableLines.filter((l) => !l.match(/^\|[-| ]+\|$/));
      elements.push(
        <div key={`table-${i}`} className="overflow-x-auto my-6">
          <table
            className="w-full text-sm"
            style={{ fontFamily: "var(--font-inter)" }}
          >
            <tbody>
              {rows.map((row, ri) => {
                const cells = row
                  .split("|")
                  .slice(1, -1)
                  .map((c) => c.trim());
                const isHeader = ri === 0;
                return (
                  <tr
                    key={ri}
                    style={{
                      borderBottom: "1px solid rgba(255,255,255,0.05)",
                      background: isHeader
                        ? "rgba(201,169,110,0.06)"
                        : "transparent",
                    }}
                  >
                    {cells.map((cell, ci) => {
                      const Tag = isHeader ? "th" : "td";
                      return (
                        <Tag
                          key={ci}
                          className="px-4 py-2.5 text-left"
                          style={{
                            color: isHeader
                              ? "rgba(201,169,110,0.9)"
                              : "rgba(255,255,255,0.6)",
                            fontWeight: isHeader ? 500 : 400,
                          }}
                        >
                          {cell}
                        </Tag>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Bullet list
    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith("- ")) {
        items.push(lines[i].slice(2));
        i++;
      }
      elements.push(
        <ul key={`ul-${i}`} className="space-y-2 my-5 pl-4">
          {items.map((item, ii) => (
            <li
              key={ii}
              className="text-white/60 text-sm flex items-start gap-2"
              style={{ fontFamily: "var(--font-inter)", lineHeight: 1.8 }}
            >
              <span
                className="mt-2 w-1 h-1 rounded-full shrink-0"
                style={{ background: "var(--gold)" }}
              />
              <span dangerouslySetInnerHTML={{ __html: parseLine(item) }} />
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\d+\. /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\. /, ""));
        i++;
      }
      elements.push(
        <ol key={`ol-${i}`} className="space-y-3 my-5 pl-4">
          {items.map((item, ii) => (
            <li
              key={ii}
              className="text-white/60 text-sm flex items-start gap-3"
              style={{ fontFamily: "var(--font-inter)", lineHeight: 1.8 }}
            >
              <span
                className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-medium text-[#020408]"
                style={{ background: "var(--gold)", marginTop: "2px" }}
              >
                {ii + 1}
              </span>
              <span dangerouslySetInnerHTML={{ __html: parseLine(item) }} />
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Empty line
    if (line.trim() === "") {
      i++;
      continue;
    }

    // Normal paragraph
    elements.push(
      <p
        key={i}
        className="text-white/60 text-sm mb-4"
        style={{ fontFamily: "var(--font-inter)", lineHeight: 1.9 }}
        dangerouslySetInnerHTML={{ __html: parseLine(line) }}
      />
    );
    i++;
  }

  return elements;
}

// Parse inline markdown: **bold**, [link](url)
function parseLine(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong style="color:rgba(255,255,255,0.85);font-weight:500">$1</strong>')
    .replace(
      /\[(.+?)\]\((https?:\/\/[^\)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:var(--gold);text-decoration:underline;text-underline-offset:3px">$1</a>'
    )
    .replace(
      /\[(.+?)\]\(\/([^\)]*)\)/g,
      '<a href="/$2" style="color:var(--gold);text-decoration:underline;text-underline-offset:3px">$1</a>'
    );
}

interface Props {
  post: BlogPost;
}

export default function BlogPostClient({ post }: Props) {
  const currentIndex = BLOG_POSTS.findIndex((p) => p.slug === post.slug);
  const prevPost = currentIndex > 0 ? BLOG_POSTS[currentIndex - 1] : null;
  const nextPost =
    currentIndex < BLOG_POSTS.length - 1 ? BLOG_POSTS[currentIndex + 1] : null;

  return (
    <div style={{ background: "#020408", minHeight: "100vh" }}>
      <Navbar />

      {/* Hero image */}
      <div className="relative h-[55vh] min-h-[380px] overflow-hidden">
        <Image
          src={post.image}
          alt={post.title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#020408] via-[#020408]/60 to-[#020408]/20" />

        <div className="absolute bottom-0 left-0 right-0 container-luxury pb-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span
                className="px-3 py-1 rounded-full text-[10px] tracking-[0.2em] uppercase"
                style={{
                  fontFamily: "var(--font-inter)",
                  background: "rgba(201,169,110,0.15)",
                  border: "1px solid rgba(201,169,110,0.3)",
                  color: "var(--gold)",
                }}
              >
                {post.category}
              </span>
              <span
                className="flex items-center gap-1.5 text-white/40 text-xs"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                <Clock size={11} />
                {post.readTime}
              </span>
              <span
                className="text-white/25 text-xs"
                style={{ fontFamily: "var(--font-inter)" }}
              >
                {new Date(post.publishedAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
            <h1
              className="text-white"
              style={{
                fontFamily: "var(--font-cormorant)",
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                fontWeight: 300,
                lineHeight: 1.15,
                maxWidth: "700px",
              }}
            >
              {post.title}
            </h1>
          </motion.div>
        </div>
      </div>

      {/* Content */}
      <section className="py-16">
        <div className="container-luxury">
          <div className="max-w-2xl mx-auto">
            {/* Back link */}
            <Link
              href="/blog"
              className="flex items-center gap-2 text-white/30 text-xs tracking-[0.15em] uppercase mb-10 hover:text-gold transition-colors"
              style={{ fontFamily: "var(--font-inter)" }}
            >
              <ArrowLeft size={13} />
              All Articles
            </Link>

            {/* Article body */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              {/* Excerpt lead */}
              <p
                className="text-white/70 text-base mb-8 pb-8"
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontSize: "1.2rem",
                  fontStyle: "italic",
                  fontWeight: 400,
                  lineHeight: 1.7,
                  borderBottom: "1px solid rgba(201,169,110,0.15)",
                }}
              >
                {post.excerpt}
              </p>

              {renderContent(post.content)}
            </motion.div>

            {/* CTA box */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-14 p-8 rounded-2xl text-center"
              style={{
                background: "rgba(201,169,110,0.05)",
                border: "1px solid rgba(201,169,110,0.2)",
              }}
            >
              <h3
                className="text-white mb-2"
                style={{
                  fontFamily: "var(--font-cormorant)",
                  fontSize: "1.8rem",
                  fontWeight: 300,
                }}
              >
                Ready to{" "}
                <span className="text-gradient-gold italic">Book Your Yacht?</span>
              </h3>
              <p
                className="text-white/40 text-sm mb-6"
                style={{ fontFamily: "var(--font-inter)", lineHeight: 1.8 }}
              >
                11 premium yachts available. Starting ₹8,000. WhatsApp
                confirmation in 15 minutes.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link href="/book" className="btn-gold text-[12px] py-3.5 px-8">
                  Book Now
                </Link>
                <Link href="/yachts" className="btn-outline-gold text-[12px] py-3.5 px-8">
                  Explore Yachts
                </Link>
              </div>
            </motion.div>

            {/* Prev / Next */}
            {(prevPost || nextPost) && (
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {prevPost ? (
                  <Link
                    href={`/blog/${prevPost.slug}`}
                    className="group flex flex-col gap-1 p-5 rounded-xl transition-all duration-300 hover:border-gold/30"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <span
                      className="flex items-center gap-1.5 text-white/25 text-[10px] tracking-[0.15em] uppercase"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      <ArrowLeft size={10} /> Previous
                    </span>
                    <span
                      className="text-white/60 text-sm group-hover:text-gold transition-colors"
                      style={{ fontFamily: "var(--font-cormorant)", fontWeight: 400, lineHeight: 1.4 }}
                    >
                      {prevPost.title}
                    </span>
                  </Link>
                ) : (
                  <div />
                )}
                {nextPost && (
                  <Link
                    href={`/blog/${nextPost.slug}`}
                    className="group flex flex-col gap-1 p-5 rounded-xl transition-all duration-300 hover:border-gold/30 text-right"
                    style={{
                      background: "rgba(255,255,255,0.02)",
                      border: "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <span
                      className="flex items-center gap-1.5 justify-end text-white/25 text-[10px] tracking-[0.15em] uppercase"
                      style={{ fontFamily: "var(--font-inter)" }}
                    >
                      Next <ArrowRight size={10} />
                    </span>
                    <span
                      className="text-white/60 text-sm group-hover:text-gold transition-colors"
                      style={{ fontFamily: "var(--font-cormorant)", fontWeight: 400, lineHeight: 1.4 }}
                    >
                      {nextPost.title}
                    </span>
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
