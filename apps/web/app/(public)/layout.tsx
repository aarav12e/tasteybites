import type { StoreSettingsDTO } from "@tasteiy/shared";
import { Footer } from "@/components/ui/Footer";
import { Navbar } from "@/components/ui/Navbar";
import { safeServerFetch } from "@/lib/api";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const { data: settings } = await safeServerFetch<StoreSettingsDTO | null>(
    "/settings",
    null,
    120
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar settings={settings} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
    </div>
  );
}
