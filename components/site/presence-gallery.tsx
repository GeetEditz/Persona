"use client";

import { useState } from "react";
import Avatar, { PRESENCE, buildPresenceStylesheet } from "persona-avatars/presence";
import { useCopy } from "./toaster";
import "./presence-gallery.css";

// One copy for every face on the page.
const CSS = buildPresenceStylesheet();

/** All sixteen, with a switch for the status badge. */
export function PresenceGallery() {
  const [badge, setBadge] = useState(true);
  const copy = useCopy();
  return (
    <>
      <style href="persona-presence" precedence="default">{CSS}</style>
      <div className="presence-tools" role="group" aria-label="Options">
        <button type="button" aria-pressed={badge} onClick={() => setBadge((on) => !on)}>
          Status badge
        </button>
      </div>
      <ul className="presence-grid">
        {PRESENCE.map(({ id, name, meaning }) => (
          <li key={id}>
            <span className="presence-face">
              <Avatar avatar={`presence/${id}`} size="100%" embedStyles={false} badge={badge} />
            </span>
            <strong>{name}</strong>
            <span>{meaning}</span>
            <div>
              <button type="button" onClick={() => copy(`<Avatar avatar="presence/${id}" />`, `${name} code`)}>
                Copy code
              </button>
              <a href={`/api/avatar?avatar=presence/${id}&size=512&badge=${badge}&download=1`} download>
                SVG
              </a>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
