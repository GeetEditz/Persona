import { Composition, Series } from "remotion";
import { FPS, HERO_LOOP, SCENES, SIZES, VERTICAL_CUT } from "./config";
import { Assemble } from "./scenes/Assemble";
import { Code } from "./scenes/Code";
import { ColdOpen } from "./scenes/ColdOpen";
import { EndCard } from "./scenes/EndCard";
import { EveryName } from "./scenes/EveryName";
import { Expressions } from "./scenes/Expressions";
import { HeroLoop } from "./scenes/HeroLoop";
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

const FULL = SHOTS.map(([id, , scene]) => [id, scene.seconds] as const);
const total = (cut: readonly (readonly [string, number])[]) => cut.reduce((n, [, seconds]) => n + frames(seconds), 0);

function Cut({ cut }: { cut: readonly (readonly [string, number])[] }) {
  return (
    <Series>
      {cut.map(([id, seconds]) => {
        const Shot = SHOTS.find((shot) => shot[0] === id)![1];
        return <Series.Sequence key={id} durationInFrames={frames(seconds)}><Shot /></Series.Sequence>;
      })}
    </Series>
  );
}
const Film = () => <Cut cut={FULL} />;
const Vertical = () => <Cut cut={VERTICAL_CUT} />;

export function Root() {
  const shared = { fps: FPS, ...SIZES.wide };
  return (
    <>
      {SHOTS.map(([id, Shot, scene]) => <Composition key={id} id={id} component={Shot} durationInFrames={frames(scene.seconds)} {...shared} />)}
      <Composition id="Film" component={Film} durationInFrames={total(FULL)} {...shared} />
      <Composition id="FilmSquare" component={Film} durationInFrames={total(FULL)} fps={FPS} {...SIZES.square} />
      <Composition id="FilmVertical" component={Vertical} durationInFrames={total(VERTICAL_CUT)} fps={FPS} {...SIZES.vertical} />
      <Composition id="HeroLoop" component={HeroLoop} durationInFrames={frames(HERO_LOOP.seconds)} {...shared} />
    </>
  );
}
