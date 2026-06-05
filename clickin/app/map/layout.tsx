import { Home2BottomNav } from "@/components/home2/bottom-nav";

export const metadata = {
  title: "Map - ClickIn",
  description: "Discover nearby shops and canteens on ClickIn.",
};

export default function MapLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F8F9FC] relative pb-[100px]">
      <main className="h-full">
        {children}
      </main>
      <Home2BottomNav />
    </div>
  );
}
