import type { Metadata } from "next";
import Hero from "@/components/site/hero";
import JsonLd from "@/components/site/json-ld";
import { NPM_URL, REPO_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./home.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <main>
      <Hero />
      <JsonLd
        data={{
          "@type": "SoftwareApplication",
          name: SITE_NAME,
          description: SITE_DESCRIPTION,
          url: SITE_URL,
          applicationCategory: "DeveloperApplication",
          operatingSystem: "Web",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          license: `${REPO_URL}/blob/main/LICENSE`,
          downloadUrl: NPM_URL,
        }}
      />
    </main>
  );
}
