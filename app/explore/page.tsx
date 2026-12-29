import type { Metadata } from "next";
import { Suspense } from "react";
import SiteFooter from "@/components/site/footer";
import Explorer from "@/components/site/explorer";
import JsonLd from "@/components/site/json-ld";
import { SITE_URL } from "@/lib/site";

const DESCRIPTION = "Explore every Persona avatar one at a time. Swipe through Doodles, Jellies, Blips, Moods, Gems, Blooms, Planets and Presence, switch palettes and shapes, then download the SVG or copy the code.";

export const metadata: Metadata = { title: "Explore every animated avatar", description: DESCRIPTION, alternates: { canonical: "/explore" } };

export default function ExplorePage() {
  return (
    <>
      <Suspense fallback={<main className="status-page"><p>Loading avatars...</p></main>}>
        <Explorer />
      </Suspense>
      <SiteFooter />
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: SITE_URL }, { "@type": "ListItem", position: 2, name: "Explore", item: `${SITE_URL}/explore` }] }} />
    </>
  );
}
