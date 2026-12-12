import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Caveat, Inter, Manrope } from "next/font/google";
import SiteNav from "@/components/site/site-nav";
import Toaster from "@/components/site/toaster";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import ThemeProvider from "@/components/site/theme-provider";
import "persona-avatars/styles.css";
import "./tailwind.css";
import "./globals.css";

const ui = Inter({ subsets: ["latin"], variable: "--font-ui" });
const head = Manrope({ subsets: ["latin"], variable: "--font-head" });
const hand = Caveat({ subsets: ["latin"], variable: "--font-hand" });

export const metadata: Metadata = {
  title: { default: `${SITE_NAME}: professional animated SVG avatars`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  twitter: { card: "summary_large_image", creator: "@geetmore__" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${ui.variable} ${head.variable} ${hand.variable}`}>
      <body>
        <ThemeProvider>
          <Toaster>
            <SiteNav />
            {children}
          </Toaster>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
