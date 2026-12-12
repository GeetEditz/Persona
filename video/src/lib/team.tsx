import { Cursor } from "./cursor";
import { Face } from "./face";

const FIRST = ["Priya", "Omar", "Sofia", "Kenji", "Zanele", "Daniel", "Fatima", "Lucas", "Hannah", "Arjun", "Chloe", "Tunde", "Elena", "Mateo", "Aisha", "Noah", "Wei", "Nia", "Ravi", "Marta"];
const LAST = ["Nair", "Haddad", "Rossi", "Watanabe", "Dube", "Cohen", "Almeida", "Weber", "Mehta", "Bello", "Petrova", "Silva", "Khan", "Berg", "Zhang", "Okafor", "Iyer"];
/** Sixty fictional people. */
const TEAM = Array.from({ length: 60 }, (_, i) => `${FIRST[i % FIRST.length]} ${LAST[(i * 7 + Math.floor(i / FIRST.length)) % LAST.length]}`);

export const CELL = 196;
const SIZE = 164;
const FADE = "linear-gradient(to top, black, transparent 70%)";
const unit = (v: number) => Math.max(-1, Math.min(1, v));

export const wallSize = (columns: number) => ({ width: columns * CELL, height: Math.ceil(TEAM.length / columns) * CELL });

interface Props {
  t: number;
  columns: number;
  cursor: { x: number; y: number };
  cursorOpacity: number;
  /** How far a face, at its place in the wall, has turned from its own glance to the cursor. */
  turned: (x: number, y: number) => number;
}

/** The wall of people, with its floor reflection and the cursor they watch. */
export function Wall({ t, columns, cursor, cursorOpacity, turned }: Props) {
  const { width, height } = wallSize(columns);
  const face = (name: string, i: number) => {
    const x = (i % columns) * CELL + CELL / 2;
    const y = Math.floor(i / columns) * CELL + CELL / 2;
    const time = t + i * 0.37;
    return (
      <Face key={i} look={{ name, shape: "circle" }} size={SIZE} style={{ position: "absolute", left: x - SIZE / 2, top: y - SIZE / 2 }}
        controls={{ time }} to={{ time, lookAt: { x: unit((cursor.x - x) / 420), y: unit((cursor.y - y) / 320) } }} weight={turned(x, y)} />
    );
  };
  return (
    <>
      {TEAM.map(face)}
      {/* The floor: the front row upside down. */}
      <div style={{ position: "absolute", left: 0, top: height, width, height: CELL, transform: "scaleY(-1)", opacity: 0.12, maskImage: FADE, WebkitMaskImage: FADE }}>
        <div style={{ position: "absolute", left: 0, top: -(height - CELL) }}>
          {TEAM.map((name, i) => (i >= TEAM.length - columns ? face(name, i) : null))}
        </div>
      </div>
      <Cursor x={cursor.x} y={cursor.y} opacity={cursorOpacity} />
    </>
  );
}
