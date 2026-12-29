"use client";

import Blooms from "persona-avatars/blooms";
import Doodles from "persona-avatars/doodles";
import Gems from "persona-avatars/gems";
import Moods from "persona-avatars/moods";
import Planets from "persona-avatars/planets";
import type { PackKind } from "@/lib/physics-simulation";

const PACKS = { gems: Gems, blooms: Blooms, planets: Planets, moods: Moods, doodles: Doodles } as const;

/** A stone, flower, planet or mood for the headline: it moves, and it follows the pointer. */
export function PackFace({ pack, avatar }: { pack: PackKind; avatar: string }) {
  const Pack = PACKS[pack];
  return (
    <span className="pack-live" data-pack={pack}>
      <Pack avatar={avatar} motion="always" interactive embedStyles={false} size="100%" />
    </span>
  );
}
