import { AbsoluteFill, Easing, interpolate } from "remotion";
import { SCENES } from "../config";
import { Cursor } from "../lib/cursor";
import { Face } from "../lib/face";
import { progress, Stage, useSeconds, Words } from "../lib/motion";

const S = SCENES.team;
const FIRST = ["Priya", "Omar", "Sofia", "Kenji", "Zanele", "Daniel", "Fatima", "Lucas", "Hannah", "Arjun", "Chloe", "Tunde", "Elena", "Mateo", "Aisha", "Noah", "Wei", "Nia", "Ravi", "Marta"];
const LAST = ["Nair", "Haddad", "Rossi", "Watanabe", "Dube", "Cohen", "Almeida", "Weber", "Mehta", "Bello", "Petrova", "Silva", "Khan", "Berg", "Zhang", "Okafor", "Iyer"];
const TEAM = Array.from({ length: 60 }, (_, i) => `${FIRST[i % FIRST.length]} ${LAST[(i * 7 + Math.floor(i / FIRST.length)) % LAST.length]}`);

const COLUMNS = 12;
const SIZE = 164;
const CELL = 196;
const WIDTH = COLUMNS * CELL;
const HEIGHT = Math.ceil(TEAM.length / COLUMNS) * CELL;
const FADE = "linear-gradient(to top, black, transparent 70%)";
const unit = (v: number) => Math.max(-1, Math.min(1, v));

/** A wall of different people who all turn to the cursor as it passes. */
export function Team() {
  const t = useSeconds();
  const rise = progress(t, S.rise, Easing.inOut(Easing.sin));
  const sweep = progress(t, S.wave, Easing.inOut(Easing.sin));
  const cursor = { x: interpolate(sweep, [0, 1], [380, WIDTH - 380]), y: HEIGHT * 0.5 - Math.sin(sweep * Math.PI) * 190 };

  const face = (name: string, i: number) => {
    const column = i % COLUMNS;
    const row = Math.floor(i / COLUMNS);
    const x = column * CELL + CELL / 2;
    const y = row * CELL + CELL / 2;
    const delay = S.wave[0] + column * 0.16 + row * 0.05;
    const time = t + i * 0.37;
    return (
      <Face key={i} look={{ name, shape: "circle" }} size={SIZE} style={{ position: "absolute", left: x - SIZE / 2, top: y - SIZE / 2 }}
        controls={{ time }} to={{ time, lookAt: { x: unit((cursor.x - x) / 420), y: unit((cursor.y - y) / 320) } }} weight={progress(t, [delay, delay + 0.45])} />
    );
  };

  return (
    <Stage fadeIn={S.fadeIn} fadeOut={S.fadeOut}>
      <AbsoluteFill style={{ perspective: 2200, overflow: "hidden", height: 880 }}>
        <div style={{ position: "absolute", left: (1920 - WIDTH) / 2, top: -90, width: WIDTH, height: HEIGHT, transform: `translateY(${interpolate(rise, [0, 1], [-200, 40])}px) scale(${interpolate(rise, [0, 1], [1.2, 0.9])}) rotateX(${interpolate(rise, [0, 1], [16, 6])}deg)` }}>
          {TEAM.map(face)}
          {/* The floor: the front row upside down. */}
          <div style={{ position: "absolute", left: 0, top: HEIGHT, width: WIDTH, height: CELL, transform: "scaleY(-1)", opacity: 0.12, maskImage: FADE, WebkitMaskImage: FADE }}>
            <div style={{ position: "absolute", left: 0, top: -(HEIGHT - CELL) }}>
              {TEAM.map((name, i) => (i >= TEAM.length - COLUMNS ? face(name, i) : null))}
            </div>
          </div>
          <Cursor x={cursor.x} y={cursor.y} opacity={progress(t, [1.2, 1.6]) * (1 - progress(t, [4.4, 4.9]))} />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 916 }}>
        <Words text="Built for team pages." at={S.captionAt} size={80} />
      </div>
    </Stage>
  );
}
