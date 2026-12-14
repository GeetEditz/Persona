import { BRAND } from "persona-avatars/core";

export const SITE_NAME = BRAND.name;
export const PACKAGE_NAME = BRAND.packageName;
export const INSTALL_COMMAND = `npm i ${BRAND.packageName}`;
export const SITE_DESCRIPTION = "Professional animated SVG portraits, made from a name or an ID. For team pages, SaaS products and assistants.";
/** The nav pill links here and shows its star count. */
export const REPO_URL: string = process.env.NEXT_PUBLIC_REPO_URL ?? "https://github.com/GeetEditz/Persona";

export const SAMPLE_NAMES = [
  "Priya Nair", "Omar Haddad", "Sofia Rossi", "Kenji Watanabe", "Zanele Dube", "Daniel Cohen",
  "Fatima Zahra", "Lucas Almeida", "Hannah Weber", "Arjun Mehta", "Chloe Martin", "Tunde Bello",
  "Elena Petrova", "Mateo Silva", "Aisha Khan", "Noah Berg", "Wei Zhang", "Nia Johnson",
  "Ravi Iyer", "Marta Kowalska", "Yusuf Demir", "Grace Okafor", "Ines Fernandez", "Sam Carter",
];

export const X_URL = "https://x.com/geetmore__";
/** Fired when the install command is copied, so the mascot can cheer. */
export const COPIED_EVENT = "persona:copied";
/** Sent with the Blips banner element when it opens, and with null when it closes. */
export const BANNER_EVENT = "persona:banner";
/** Sent with the id of the Blip the mascot is standing on, or null. */
export const REACH_EVENT = "persona:reach";
/** Where the site is published: canonical links, the sitemap and structured data are built from it. */
export const SITE_URL: string = process.env.NEXT_PUBLIC_SITE_URL ?? "https://persona.aceternal.in";
export const NPM_URL = `https://www.npmjs.com/package/${PACKAGE_NAME}`;
