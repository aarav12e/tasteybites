import type { StoreSettingsDTO } from "@tasteiy/shared";
import dynamic from "next/dynamic";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { Navbar } from "@/components/layout/Navbar";
import { safeServerFetch } from "@/lib/api";

const CartDrawer = dynamic(
  () => import("@/components/cart/CartDrawer").then((m) => m.CartDrawer),
  { ssr: false }
);

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const { data: settings } = await safeServerFetch<StoreSettingsDTO | null>(
    "/settings",
    null,
    120
  );

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col pb-16 md:pb-0">
      <Navbar settings={settings} />
      <main className="flex-1 min-w-0 w-full">{children}</main>
      <Footer settings={settings} />
      <MobileBottomNav />
      <CartDrawer settings={settings} />
    </div>
  );
}
