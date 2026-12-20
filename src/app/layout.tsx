import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { ServiceWorkerRegister } from "@/components/sw-register";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://diriku.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Diriku — Kenali dirimu, nyalakan lagi semangat berubah",
    template: "%s · Diriku",
  },
  description:
    "Diriku adalah teman kecil untuk pengenalan diri dan psikologi: asesmen singkat, jadwal harian yang disusun AI, kebiasaan versi 2 menit, alasan terbesar Anda, dan pendamping yang tidak menghakimi. Bukan diagnosis, bukan terapi.",
  keywords: [
    "pengenalan diri",
    "asesmen kepribadian",
    "Big Five",
    "RIASEC",
    "jadwal harian AI",
    "pelacak kebiasaan",
    "streak kebiasaan",
    "jurnal mood",
    "motivasi berubah",
    "langkah kecil",
    "aplikasi pengembangan diri",
    "Diriku",
  ],
  applicationName: "Diriku",
  authors: [{ name: "Diriku" }],
  category: "health & fitness",
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.png", sizes: "64x64", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: siteUrl,
    siteName: "Diriku",
    title: "Diriku — Kenali dirimu, nyalakan lagi semangat berubah",
    description:
      "Asesmen pengenalan diri, jadwal harian yang disusun AI, kebiasaan versi 2 menit, dan pendamping yang tidak menghakimi. Gratis, privat, bisa dipasang sebagai PWA.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Diriku — Kenali dirimu, nyalakan lagi semangat berubah",
    description:
      "Asesmen pengenalan diri, jadwal harian yang disusun AI, kebiasaan versi 2 menit, dan pendamping yang tidak menghakimi.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  appleWebApp: {
    capable: true,
    title: "Diriku",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a1a14" },
    { media: "(prefers-color-scheme: light)", color: "#f3efe4" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" data-theme="dark" suppressHydrationWarning>
      <body className="grain antialiased">
        {children}
        <ServiceWorkerRegister />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("diriku.theme");if(t)document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`,
          }}
        />
      </body>
    </html>
  );
}
