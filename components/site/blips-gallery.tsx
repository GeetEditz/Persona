"use client";

import { useState } from "react";
import { BLIPS, BLIP_STATES, type BlipState } from "persona-avatars/blips";
import { Blip } from "./blip";
import { useCopy } from "./toaster";
import "./blips-gallery.css";

/** All eight, with one switch for what they are doing. */
export function BlipsGallery() {
  const [state, setState] = useState<BlipState>("idle");
  const copy = useCopy();
  return (
    <>
      <div className="blips-states" role="group" aria-label="State">
        {BLIP_STATES.map((option) => (
          <button key={option} type="button" aria-pressed={state === option} onClick={() => setState(option)}>
            {option}
          </button>
        ))}
      </div>
      <ul className="blips-grid">
        {BLIPS.map(({ id, name, agent }) => (
          <li key={id}>
            {/* Remounted on each change, so one-off animations (happy, error) play again. */}
            <Blip key={state} id={id} state={state} />
            <strong>{name}</strong>
            <span>{agent}</span>
            <div>
              <button type="button" onClick={() => copy(`<Avatar avatar="blips/${id}" state="${state}" interactive />`, `${name} code`)}>
                Copy code
              </button>
              <a href={`/api/avatar?avatar=blips/${id}&state=${state}&size=512&download=1`} download>
                SVG
              </a>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
