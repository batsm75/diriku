import Link from "next/link";
import { TabBar } from "@/components/tabbar";

export default function TabsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div className="pb-16">{children}</div>

      {/* tombol mengambang ke pendamping AI — bisa diakses dari semua tab */}
      <Link
        href="/chat"
        aria-label="Buka pendamping AI"
        className="fixed bottom-24 right-4 z-40 grid h-14 w-14 place-items-center rounded-full transition-transform duration-500 hover:-translate-y-1 active:scale-95"
        style={{
          background: "var(--accent)",
          color: "var(--accent-ink)",
          boxShadow: "0 16px 32px -14px color-mix(in srgb, var(--accent) 60%, transparent)",
        }}
      >
        <span
          aria-hidden="true"
          className="breathe pointer-events-none absolute inset-0 rounded-full"
          style={{
            boxShadow: "0 0 0 0 color-mix(in srgb, var(--accent) 45%, transparent)",
          }}
        />
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M20.5 12c0 4.1-3.8 7.4-8.5 7.4-1.2 0-2.4-.2-3.4-.6L4 20.5l1.4-3.9C4.2 15.4 3.5 13.8 3.5 12c0-4.1 3.8-7.4 8.5-7.4s8.5 3.3 8.5 7.4Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </Link>

      <TabBar />
    </>
  );
}
