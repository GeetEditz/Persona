import { BRAND } from "@persona/avatars/core";

export const SITE_NAME = BRAND.name;
export const PACKAGE_NAME = BRAND.packageName;
export const INSTALL_COMMAND = `npm i ${BRAND.packageName}`;
export const SITE_DESCRIPTION = "Professional animated SVG portraits, made from a name or an ID. For team pages, SaaS products and assistants.";
/** Set once the repository is public; the nav shows a GitHub button when it is. */
export const REPO_URL: string = process.env.NEXT_PUBLIC_REPO_URL ?? "";

export const SAMPLE_NAMES = [
  "Priya Nair", "Omar Haddad", "Sofia Rossi", "Kenji Watanabe", "Zanele Dube", "Daniel Cohen",
  "Fatima Zahra", "Lucas Almeida", "Hannah Weber", "Arjun Mehta", "Chloe Martin", "Tunde Bello",
  "Elena Petrova", "Mateo Silva", "Aisha Khan", "Noah Berg", "Wei Zhang", "Nia Johnson",
  "Ravi Iyer", "Marta Kowalska", "Yusuf Demir", "Grace Okafor", "Ines Fernandez", "Sam Carter",
];
