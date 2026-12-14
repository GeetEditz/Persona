import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import { PersonaProvider } from "persona-avatars";
import JsonLd from "@/components/site/json-ld";
import SiteNav from "@/components/site/site-nav";
import Toaster from "@/components/site/toaster";
import { NPM_URL, REPO_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL, X_URL } from "@/lib/site";
import ThemeProvider from "@/components/site/theme-provider";
import "persona-avatars/styles.css";
import "./tailwind.css";
import "./globals.css";

const ui = Inter({ subsets: ["latin"], variable: "--font-ui" });
const head = Manrope({ subsets: ["latin"], variable: "--font-head" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: professional animated SVG avatars`, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  twitter: { card: "summary_large_image", creator: "@geetmore__" },
};

export const viewport: Viewport = { themeColor: "#000000" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${ui.variable} ${head.variable}`}>
      <body>
        <ThemeProvider>
          {/* styles.css is loaded above, so no avatar carries its own copy of the stylesheet. */}
          <PersonaProvider embedStyles={false}>
            <Toaster>
              <SiteNav />
              {children}
            </Toaster>
          </PersonaProvider>
        </ThemeProvider>
        <JsonLd data={{ "@type": "Organization", name: SITE_NAME, url: SITE_URL, logo: `${SITE_URL}/icon-512.png`, sameAs: [REPO_URL, NPM_URL, X_URL] }} />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
