import { MetadataRoute } from "next";
import { YACHTS, EXPERIENCES } from "@/lib/data";
import { BLOG_POSTS } from "@/lib/blog";

const BASE = "https://partyyachtgoa.com";

// Use a fixed launch date — update this only when making significant content changes
const SITE_DATE = new Date("2025-05-21");
const CONTENT_DATE = new Date("2025-05-21");

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE,                      lastModified: SITE_DATE,    changeFrequency: "weekly",  priority: 1.0 },
    { url: `${BASE}/yachts`,          lastModified: CONTENT_DATE, changeFrequency: "weekly",  priority: 0.9 },
    { url: `${BASE}/experiences`,     lastModified: CONTENT_DATE, changeFrequency: "monthly", priority: 0.85 },
    { url: `${BASE}/gallery`,         lastModified: CONTENT_DATE, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/about`,           lastModified: SITE_DATE,    changeFrequency: "yearly",  priority: 0.6 },
    { url: `${BASE}/contact`,         lastModified: SITE_DATE,    changeFrequency: "yearly",  priority: 0.7 },
    { url: `${BASE}/book`,            lastModified: SITE_DATE,    changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/blog`,            lastModified: CONTENT_DATE, changeFrequency: "weekly",  priority: 0.8 },
  ];

  const yachtPages: MetadataRoute.Sitemap = YACHTS.map((yacht) => ({
    url: `${BASE}/yachts/${yacht.slug}`,
    lastModified: CONTENT_DATE,
    changeFrequency: "monthly" as const,
    priority: yacht.highlight ? 0.95 : 0.85,
  }));

  const experiencePages: MetadataRoute.Sitemap = EXPERIENCES.map((exp) => ({
    url: `${BASE}/experiences/${exp.slug}`,
    lastModified: CONTENT_DATE,
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const blogPages: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${BASE}/blog/${post.slug}`,
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticPages, ...yachtPages, ...experiencePages, ...blogPages];
}
