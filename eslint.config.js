import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "next-env.d.ts", "public/**", "packages/avatars/dist/**", "packages/avatars/src/generated/**", "components/*.tsx", "components/motion/**", "components/ui/**", "out/**"] },
  ...coreWebVitals,
  ...typescript,
];

export default config;
