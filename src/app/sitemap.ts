import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_SITE_URL || "https://diriku.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const publik: [string, number, "weekly" | "monthly"][] = [
    ["", 1, "weekly"],
    ["/syarat", 0.6, "monthly"],
    ["/privasi", 0.6, "monthly"],
    ["/bantuan", 0.8, "monthly"],
    ["/daftar", 0.9, "monthly"],
    ["/masuk", 0.5, "monthly"],
  ];

  return publik.map(([path, priority, changeFrequency]) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  }));
}
