import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_SITE_URL || "https://diriku.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/beranda",
          "/jadwal",
          "/evaluasi",
          "/pengaturan",
          "/onboarding",
          "/hasil",
          "/chat",
          "/laporan",
        ],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
