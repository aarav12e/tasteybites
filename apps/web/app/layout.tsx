import type { Metadata } from "next";
import { Caveat, Lora, Playfair_Display, Poppins } from "next/font/google";
import Script from "next/script";
import { Toaster } from "react-hot-toast";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { publicEnv } from "@/lib/env";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-caveat",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(publicEnv.NEXT_PUBLIC_SITE_URL),
  title: {
    default: `${publicEnv.NEXT_PUBLIC_SITE_NAME} — Handmade Thekua, Pedakiya, Tilkut, Lai, Malpua, Nimki & Sev`,
    template: `%s | ${publicEnv.NEXT_PUBLIC_SITE_NAME}`,
  },
  description:
    "Order authentic handmade Desi Ghee Thekua, Khoya Pedakiya, Gaya Tilkut, Murmura Lai, Kesar Malpua, Pua, Ajwain Nimki & Masala Besan Sev.",
  icons: {
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    title: publicEnv.NEXT_PUBLIC_SITE_NAME,
  },
  openGraph: {
    type: "website",
    siteName: publicEnv.NEXT_PUBLIC_SITE_NAME,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="tasteiy"
      className={`${playfair.variable} ${poppins.variable} ${caveat.variable} ${lora.variable}`}
    >
      <body className="min-h-screen bg-base-100 text-base-content antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: "#3B2416",
              color: "#FFF8EC",
              borderRadius: "0.75rem",
            },
          }}
        />
        <CookieBanner />
        <WhatsAppButton />

        {publicEnv.NEXT_PUBLIC_GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${publicEnv.NEXT_PUBLIC_GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${publicEnv.NEXT_PUBLIC_GA_ID}');`}
            </Script>
          </>
        ) : null}

        {publicEnv.NEXT_PUBLIC_META_PIXEL_ID ? (
          <Script id="meta-pixel" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,'script','https://connect.facebook.net/en_US/fbevents.js'); fbq('init', '${publicEnv.NEXT_PUBLIC_META_PIXEL_ID}'); fbq('track', 'PageView');`}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
