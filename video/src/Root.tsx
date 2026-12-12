import { Composition, Series } from "remotion";
import { FPS, SCENES, SIZE } from "./config";
import { ColdOpen } from "./scenes/ColdOpen";
import { Macro } from "./scenes/Macro";

const frames = (seconds: number) => Math.round(seconds * FPS);

/** Shots 1 and 4 back to back, for the first review. */
function Review() {
  return (
    <Series>
      <Series.Sequence durationInFrames={frames(SCENES.coldOpen.seconds)}><ColdOpen /></Series.Sequence>
      <Series.Sequence durationInFrames={frames(SCENES.macro.seconds)}><Macro /></Series.Sequence>
    </Series>
  );
}

export function Root() {
  const shared = { fps: FPS, ...SIZE };
  return (
    <>
      <Composition id="ColdOpen" component={ColdOpen} durationInFrames={frames(SCENES.coldOpen.seconds)} {...shared} />
      <Composition id="Macro" component={Macro} durationInFrames={frames(SCENES.macro.seconds)} {...shared} />
      <Composition id="Review" component={Review} durationInFrames={frames(SCENES.coldOpen.seconds + SCENES.macro.seconds)} {...shared} />
    </>
  );
}
