import { Composition, Series } from "remotion";
import { FPS, SCENES, SIZE } from "./config";
import { Assemble } from "./scenes/Assemble";
import { Code } from "./scenes/Code";
import { ColdOpen } from "./scenes/ColdOpen";
import { EndCard } from "./scenes/EndCard";
import { EveryName } from "./scenes/EveryName";
import { Expressions } from "./scenes/Expressions";
import { Macro } from "./scenes/Macro";
import { Product } from "./scenes/Product";
import { Team } from "./scenes/Team";

const frames = (seconds: number) => Math.round(seconds * FPS);

/** The storyboard, in order. Each shot is also its own composition. */
const SHOTS = [
  ["ColdOpen", ColdOpen, SCENES.coldOpen],
  ["EveryName", EveryName, SCENES.everyName],
  ["Assemble", Assemble, SCENES.assemble],
  ["Macro", Macro, SCENES.macro],
  ["Expressions", Expressions, SCENES.expressions],
  ["Team", Team, SCENES.team],
  ["Product", Product, SCENES.product],
  ["Code", Code, SCENES.code],
  ["EndCard", EndCard, SCENES.end],
] as const;

function Film() {
  return (
    <Series>
      {SHOTS.map(([id, Shot, scene]) => (
        <Series.Sequence key={id} durationInFrames={frames(scene.seconds)}><Shot /></Series.Sequence>
      ))}
    </Series>
  );
}

export function Root() {
  const shared = { fps: FPS, ...SIZE };
  return (
    <>
      {SHOTS.map(([id, Shot, scene]) => <Composition key={id} id={id} component={Shot} durationInFrames={frames(scene.seconds)} {...shared} />)}
      <Composition id="Film" component={Film} durationInFrames={SHOTS.reduce((n, [, , scene]) => n + frames(scene.seconds), 0)} {...shared} />
    </>
  );
}
