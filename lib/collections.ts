/** Every avatar collection on the site, grouped once. The navbar menu, the /collections page and the footer all read this. */
export interface Collection {
  href: string;
  name: string;
  count: string;
  blurb: string;
  /** Props for the live preview: which pack draws it and which avatar. */
  /** Four avatars shown when the collection is hovered in the menu, as image API queries. */
  samples: string[];
  preview: { pack: "executive" | "blips" | "moods" | "doodles" | "jellies" | "gems" | "blooms" | "planets" | "presence"; avatar?: string; name?: string };
}

export interface CollectionGroup {
  title: string;
  note: string;
  items: Collection[];
}

export const COLLECTION_GROUPS: CollectionGroup[] = [
  {
    title: "People",
    note: "Faces for the people in your product.",
    items: [
      { href: "/doodles", name: "Doodles", samples: ["pip", "daisy", "pop", "pixel"], count: "40", blurb: "Crayon-drawn characters with a boiling outline.", preview: { pack: "doodles", avatar: "doodles/pip" } },
      { href: "/library", name: "Executive", samples: ["Priya Nair", "Omar Haddad", "Sofia Rossi", "Kenji Watanabe"], count: "Portraits", blurb: "Professional portraits made from a name or an ID.", preview: { pack: "executive", name: "Priya Nair" } },
      { href: "/presence", name: "Presence", samples: ["focus", "review", "deadline", "curious"], count: "16", blurb: "Faces for how work feels, with a status badge.", preview: { pack: "presence", avatar: "focus" } },
    ],
  },
  {
    title: "Characters",
    note: "Playful mascots for assistants, bots and communities.",
    items: [
      { href: "/blips", name: "Blips", samples: ["chatty", "coder", "tally", "tempo"], count: "8", blurb: "Small agents for AI assistants, with states.", preview: { pack: "blips", avatar: "chatty" } },
      { href: "/moods", name: "Moods", samples: ["spark", "quest", "whirl", "deadpan"], count: "80+", blurb: "Animated faces for every feeling.", preview: { pack: "moods", avatar: "spark" } },
      { href: "/jellies", name: "Jellies", samples: ["rascal", "duke", "zap", "plan"], count: "12", blurb: "Glossy blobs with caps, crowns and shields.", preview: { pack: "jellies", avatar: "jellies/rascal" } },
    ],
  },
  {
    title: "Nature and objects",
    note: "Beautiful things, drawn from code.",
    items: [
      { href: "/gems", name: "Gems", samples: ["ruby", "topaz", "emerald", "opal"], count: "20", blurb: "Cut stones that catch the light.", preview: { pack: "gems", avatar: "gems/ruby" } },
      { href: "/blooms", name: "Blooms", samples: ["daisy", "dahlia", "lilo", "cryo"], count: "47", blurb: "Flowers, and flower characters.", preview: { pack: "blooms", avatar: "blooms/daisy" } },
      { href: "/planets", name: "Planets", samples: ["aurelia", "fathom", "dusk", "mirth"], count: "20", blurb: "Worlds with rings, moons and weather.", preview: { pack: "planets", avatar: "planets/aurelia" } },
    ],
  },
];

export const TOOLS = [
  { href: "/explore", name: "Explore", blurb: "Swipe through every avatar, switch styles, then download or copy." },
  { href: "/studio", name: "Studio", blurb: "Build and customise an avatar, then export it." },
  { href: "/docs", name: "Docs", blurb: "Install, props, the image API and recipes." },
];

export const ALL_COLLECTIONS = COLLECTION_GROUPS.flatMap((group) => group.items);

/** The image API query for one sample of a collection. */
export function sampleUrl(item: Collection, sample: string) {
  const { pack } = item.preview;
  const key = pack === "executive" ? `name=${encodeURIComponent(sample)}` : `avatar=${encodeURIComponent(sample)}`;
  return `/api/avatar?pack=${pack}&${key}&motion=always&size=160`;
}
