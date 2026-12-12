import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import { continueRender, delayRender } from "remotion";

export const COLORS = { black: "#000000", white: "#FFFFFF", grey: "#86868B" };

/** The site's two faces, loaded from node_modules so renders need no network. */
export const FONTS = {
  title: "'Manrope Variable', sans-serif",
  text: "'Inter Variable', sans-serif",
};

const handle = delayRender("fonts");
Promise.all([document.fonts.load("600 64px 'Manrope Variable'"), document.fonts.load("500 64px 'Inter Variable'")]).then(
  () => continueRender(handle),
);
