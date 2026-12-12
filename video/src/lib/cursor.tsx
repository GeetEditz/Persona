/** A pointer that cannot be mistaken for a catch-light: a ring around a small centre. */
export function Cursor({ x, y, opacity = 1 }: { x: number; y: number; opacity?: number }) {
  return (
    <svg width={56} height={56} viewBox="0 0 56 56" style={{ position: "absolute", left: x - 28, top: y - 28, opacity }}>
      <circle cx="28" cy="28" r="20" fill="none" stroke="#000000" strokeOpacity="0.35" strokeWidth="7" />
      <circle cx="28" cy="28" r="20" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      <circle cx="28" cy="28" r="4.5" fill="#FFFFFF" />
    </svg>
  );
}
