"use client";

import { useMemo, useState } from "react";
import Avatar, { PRESENCE, buildPresenceStylesheet } from "persona-avatars/presence";
import AvatarDialog, { useDialogHash, type DialogPack } from "./avatar-dialog";
import "./presence-gallery.css";

// One copy for every face on the page.
const CSS = buildPresenceStylesheet();

const packFor = (badge: boolean): DialogPack => ({
  key: "presence",
  title: "Presence",
  page: "/presence",
  items: PRESENCE.map(({ id, name, meaning, colour }) => ({ id, name, colour, note: meaning })),
  value: (id) => `presence/${id}`,
  importPath: "persona-avatars/presence",
  corePath: "persona-avatars/presence/core",
  renderFn: "renderPresenceSvg",
  jsx: badge ? "" : " badge={false}",
  query: badge ? "" : "&badge=false",
  render: (id, size) => <Avatar avatar={`presence/${id}`} size={size} badge={badge} motion="always" embedStyles={false} />,
});

/** All sixteen, with a switch for the status badge. Click one to open it. */
export function PresenceGallery() {
  const [badge, setBadge] = useState(true);
  const pack = useMemo(() => packFor(badge), [badge]);
  const [open, setOpen] = useDialogHash(pack);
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
            <button type="button" className="presence-face" aria-label={`Open ${name}`} onClick={() => setOpen(id)}>
              <Avatar avatar={`presence/${id}`} size="100%" embedStyles={false} badge={badge} />
            </button>
            <strong>{name}</strong>
            <span>{meaning}</span>
          </li>
        ))}
      </ul>
      <AvatarDialog pack={pack} openId={open} onChange={setOpen} />
    </>
  );
}
