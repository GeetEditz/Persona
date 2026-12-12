import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import SiteNav from "@/components/site/site-nav";
import Toaster from "@/components/site/toaster";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import "./globals.css";

const ui = Inter({ subsets: ["latin"], variable: "--font-ui" });
const head = Manrope({ subsets: ["latin"], variable: "--font-head" });

export const metadata: Metadata = {
  title: { default: `${SITE_NAME}: professional animated SVG avatars`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${ui.variable} ${head.variable}`}>
      <body>
        <Toaster>
          <SiteNav />
          {children}
        </Toaster>
      </body>
    </html>
  );
}
