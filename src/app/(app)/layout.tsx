import type { Metadata } from "next";
import { AppProvider } from "@/lib/store";
import { TabBar } from "@/components/tabbar";

export const metadata: Metadata = {
  title: "Ruang Kerja",
  robots: { index: false, follow: false },
};

export default function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <AppProvider>
      <div className="mx-auto min-h-dvh w-full max-w-3xl px-4 pb-28 pt-6 sm:px-6">
        {children}
      </div>
      <TabBar />
    </AppProvider>
  );
}
