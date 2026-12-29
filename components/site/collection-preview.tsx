import Blips from "persona-avatars/blips";
import Blooms from "persona-avatars/blooms";
import Doodles from "persona-avatars/doodles";
import Gems from "persona-avatars/gems";
import Jellies from "persona-avatars/jellies";
import Moods from "persona-avatars/moods";
import Planets from "persona-avatars/planets";
import Presence from "persona-avatars/presence";
import { Avatar } from "persona-avatars";
import type { Collection } from "@/lib/collections";

/** A small live specimen of a collection, drawn on the server. */
export default function CollectionPreview({ preview, size = 96, interactive = false }: { preview: Collection["preview"]; size?: number; interactive?: boolean }) {
  const { pack, avatar, name } = preview;
  const common = { size, motion: "always" as const, ...(interactive ? { interactive: true } : {}) };
  switch (pack) {
    case "executive": return <Avatar name={name} size={size} motion="always" {...(interactive ? { interactive: true } : {})} />;
    case "blips": return <Blips avatar={avatar} {...common} />;
    case "moods": return <Moods avatar={avatar} {...common} />;
    case "doodles": return <Doodles avatar={avatar} {...common} />;
    case "jellies": return <Jellies avatar={avatar} {...common} />;
    case "gems": return <Gems avatar={avatar} {...common} />;
    case "blooms": return <Blooms avatar={avatar} {...common} />;
    case "planets": return <Planets avatar={avatar} {...common} />;
    case "presence": return <Presence avatar={avatar} {...common} />;
  }
}
