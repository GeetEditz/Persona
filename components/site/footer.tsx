import { ALL_ITEMS } from "@/lib/explore";
import Meadow from "./meadow";

/** Three rows, back to front: many small and faint, fewer and larger toward the viewer. */
const ROWS = [
  { name: "back", count: 18 },
  { name: "mid", count: 13 },
  { name: "front", count: 8 },
] as const;

/** Spread across every collection by stepping through the list, so neighbours rarely match. */
const pick = (row: number, i: number) => ALL_ITEMS[(i * 53 + row * 29 + 7) % ALL_ITEMS.length];

/**
 * The meadow: a full-width scene of characters from every collection, standing in three layers and cropped by the
 * bottom of the page. They sway on their own and rise when the pointer passes beneath them. Drawn as images from the
 * avatar API, so the footer adds no code to the page.
 */
export default function SiteFooter() {
  return (
    <footer className="footer">
      <Meadow>
        {ROWS.map((row, r) => (
          <div key={row.name} className="meadow-row" data-row={row.name}>
            {Array.from({ length: row.count }, (_, i) => {
              const item = pick(r, i);
              // Evenly spaced, nudged a little so it looks planted, and the front row sits between the others.
              const x = (i + (r === 2 ? 0.5 : 0.5 + ((i * 7) % 5 - 2) * 0.06)) / row.count;
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={item.key}
                  src={`/api/avatar?pack=${item.pack}&avatar=${item.id}&motion=always&size=200`}
                  alt=""
                  width={140}
                  height={140}
                  loading="lazy"
                  style={{ "--x": x.toFixed(3), "--i": i } as React.CSSProperties}
                />
              );
            })}
          </div>
        ))}
      </Meadow>
    </footer>
  );
}
