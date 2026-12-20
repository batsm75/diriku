import { TabBar } from "@/components/tabbar";

export default function TabsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div className="pb-16">{children}</div>
      <TabBar />
    </>
  );
}
