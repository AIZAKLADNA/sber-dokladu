import { TopBar } from "@/components/TopBar";
import { TabNav } from "@/components/TabNav";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-[440px] flex-col gap-3.5 px-3.5 py-3.5 md:max-w-[680px] md:gap-[18px] md:px-6 md:py-6">
      <TopBar />
      <TabNav />
      {children}
    </main>
  );
}
