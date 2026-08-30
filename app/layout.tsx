import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import SessionProvider from "@/components/SessionProvider";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Loadstar — Load Shedding & Power Resilience for Farms",
    template: "%s · Loadstar",
  },
  description:
    "Track outages, protect critical zones, and manage backup power for agricultural operations.",
  applicationName: "Loadstar",
  openGraph: {
    title: "Loadstar — Load Shedding & Power Resilience",
    description:
      "Track outages as they happen, protect the zones that matter most, and prove what the power is costing you.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D1117",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

// Every page here depends on a live session and live database data — never static.
// This also avoids a NextAuth v4 build-time crash ("Invalid URL") that happens when
// Next.js tries to prerender pages that touch auth before NEXTAUTH_URL is available.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
