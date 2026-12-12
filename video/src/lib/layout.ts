import { useVideoConfig } from "remotion";

/** Which cut is being drawn. `pick` chooses the value laid out for it. */
export function useLayout() {
  const { width, height } = useVideoConfig();
  const kind = width > height ? "wide" : width === height ? "square" : "vertical";
  const pick = <T,>(wide: T, square: T, vertical: T): T => (kind === "wide" ? wide : kind === "square" ? square : vertical);
  return { width, height, kind, pick };
}
