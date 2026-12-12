"use client";

import { useState } from "react";
import { MARK_STATES, PersonaMark, type MarkState, type MarkTheme } from "@persona/avatars/mark";
import type { AvatarMotion } from "@persona/avatars";
import styles from "./pilots.module.css";

const MOTIONS: AvatarMotion[] = ["auto", "always", "hover", "off"];
const SIZES = [128, 28, 16];
const THEMES: MarkTheme[] = ["light", "dark"];

export default function MarkPilot() {
  const [state, setState] = useState<MarkState>("idle");
  const [motion, setMotion] = useState<AvatarMotion>("auto");
  const [interactive, setInteractive] = useState(true);
  const [replay, setReplay] = useState(0);
  const [amplitude, setAmplitude] = useState<number | null>(null);

  const shared = { state, motion, interactive, amplitude: amplitude ?? undefined } as const;

  return (
    <section>
      <h2 className={styles.size}>Persona mark</h2>
      <p className={styles.hint}>Move the pointer, hover the mark, click it (or Tab to it and press Enter).</p>
      <div className={styles.controls}>
        <fieldset className={styles.group}>
          <legend>State</legend>
          {MARK_STATES.map((option) => <button key={option} type="button" aria-pressed={state === option} onClick={() => setState(option)}>{option}</button>)}
        </fieldset>
        <fieldset className={styles.group}>
          <legend>Motion</legend>
          {MOTIONS.map((option) => <button key={option} type="button" aria-pressed={motion === option} onClick={() => setMotion(option)}>{option}</button>)}
        </fieldset>
        <fieldset className={styles.group}>
          <legend>Options</legend>
          <label><input type="checkbox" checked={interactive} onChange={(e) => setInteractive(e.target.checked)} /> interactive</label>
          <button type="button" onClick={() => setReplay((n) => n + 1)}>replay intro</button>
          <label><input type="checkbox" checked={amplitude !== null} onChange={(e) => setAmplitude(e.target.checked ? 0.5 : null)} /> lip sync</label>
          <input type="range" min={0} max={1} step={0.01} aria-label="Amplitude" disabled={amplitude === null} value={amplitude ?? 0} onChange={(e) => setAmplitude(Number(e.target.value))} />
        </fieldset>
      </div>

      {THEMES.map((theme) => (
        <div key={theme} style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: 40, padding: 24, margin: "8px 0", borderRadius: 16, border: "1px solid var(--line)", background: theme === "light" ? "#ffffff" : "#000000", color: theme === "light" ? "#1d1c1f" : "#f2f2f0" }}>
          {SIZES.map((size) => (
            <figure key={size} style={{ display: "grid", justifyItems: "center", gap: 8, margin: 0 }}>
              <PersonaMark key={replay} size={size} theme={theme} intro={replay ? "replay" : false} {...shared} />
              <figcaption style={{ fontSize: 12 }}>{theme} {size}px</figcaption>
            </figure>
          ))}
          <figure style={{ display: "grid", justifyItems: "center", gap: 8, margin: 0 }}>
            <PersonaMark size={128} theme={theme} background />
            <figcaption style={{ fontSize: 12 }}>static, no JavaScript</figcaption>
          </figure>
        </div>
      ))}
    </section>
  );
}
