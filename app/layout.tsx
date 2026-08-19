import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import SessionProvider from "@/components/SessionProvider";
import "./globals.css";

const display = Space_Grotesk({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display" });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "Loadstar — Load Shedding & Power Resilience for Farms",
  description: "Track outages, protect critical zones, and manage backup power for agricultural operations.",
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
