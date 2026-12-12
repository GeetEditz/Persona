"use client";

import { useEffect, useState } from "react";
import { Avatar, type AvatarMotion, type AvatarShape, type AvatarState } from "@persona/avatars";
import catalog from "@persona/avatars/catalog";
import styles from "./pilots.module.css";

const STATES: AvatarState[] = ["idle", "talking", "thinking", "listening", "happy"];
const MOTIONS: AvatarMotion[] = ["auto", "always", "hover", "off"];
const SHAPES: AvatarShape[] = ["circle", "squircle", "square"];
const SIZES = [320, 96, 40, 24];

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (value: T) => void }) {
  return (
    <fieldset className={styles.group}>
      <legend>{label}</legend>
      {options.map((option) => (
        <button key={option} type="button" aria-pressed={value === option} onClick={() => onChange(option)}>
          {option}
        </button>
      ))}
    </fieldset>
  );
}

export default function Pilots() {
  const [state, setState] = useState<AvatarState>("idle");
  const [motion, setMotion] = useState<AvatarMotion>("auto");
  const [shape, setShape] = useState<AvatarShape>("circle");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [lipSync, setLipSync] = useState(false);
  const [amplitude, setAmplitude] = useState(0);
  const [seed, setSeed] = useState("Maria Mitchell");
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const shared = { state, motion, shape, interactive: true, title: true, amplitude: lipSync ? amplitude : undefined } as const;

  return (
    <main className="shell">
      <h1>Pilot avatars</h1>
      <p className={styles.hint}>Move the pointer, hover a face, click it (or Tab to it and press Enter). Blinks, glances, smiles and the glasses glint are on their own timers.</p>
      {reduced && motion === "auto" && <p className={styles.warning}>Your system asks for reduced motion, so “auto” is still. Choose “always” to preview movement.</p>}

      <div className={styles.controls}>
        <Choice label="State" options={STATES} value={state} onChange={setState} />
        <Choice label="Motion" options={MOTIONS} value={motion} onChange={setMotion} />
        <Choice label="Shape" options={SHAPES} value={shape} onChange={setShape} />
        <Choice label="Theme" options={["light", "dark"] as const} value={theme} onChange={setTheme} />
        <fieldset className={styles.group}>
          <legend>Lip sync</legend>
          <label>
            <input type="checkbox" checked={lipSync} onChange={(e) => setLipSync(e.target.checked)} /> amplitude
          </label>
          <input type="range" min={0} max={1} step={0.01} value={amplitude} disabled={!lipSync} aria-label="Amplitude" onChange={(e) => setAmplitude(Number(e.target.value))} />
        </fieldset>
      </div>

      {SIZES.map((size) => (
        <section key={size}>
          <h2 className={styles.size}>{size}px</h2>
          <div className={styles.row}>
            {catalog.map((entry) => (
              <figure key={entry.id}>
                <Avatar avatar={entry.id} name={entry.name} size={size} {...shared} />
                {size >= 96 && <figcaption>{entry.id}</figcaption>}
              </figure>
            ))}
          </div>
        </section>
      ))}

      <section>
        <h2 className={styles.size}>Composed from a name</h2>
        <label className={styles.seed}>
          Name <input value={seed} onChange={(e) => setSeed(e.target.value)} />
        </label>
        <div className={styles.row}>
          {["", " 2", " 3", " 4", " 5", " 6"].map((suffix) => (
            <figure key={suffix}>
              <Avatar name={seed + suffix} size={120} {...shared} />
              <figcaption>{seed + suffix}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
}
