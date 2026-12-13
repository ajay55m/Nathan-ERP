import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { ChatWidget } from "@/components/chat/chat-widget";
import { ContactFab } from "@/components/layout/contact-fab";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { CompareTray } from "@/components/shop/compare-tray";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { site } from "@/lib/site";
import "./globals.css";

const body = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const display = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${site.name} – Home Appliances & Electricals in Thuckalay`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  keywords: [
    "Nathan Agencies",
    "Thuckalay",
    "Kanyakumari",
    "home appliances",
    "AC dealer",
    "TV showroom",
    "refrigerator",
    "washing machine",
  ],
  openGraph: {
    title: site.name,
    description: site.description,
    locale: "en_IN",
    type: "website",
  },
};

export const viewport: Viewport = {
  // Matches --primary in globals.css (metadata can't read CSS variables).
  themeColor: "#c8102e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <TooltipProvider>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer />
          <CompareTray />
          <ContactFab />
          <ChatWidget />
          <Toaster position="top-center" closeButton duration={3000} />
        </TooltipProvider>
      </body>
    </html>
  );
}
