// Every timing in the film lives here. Seconds; change one number to retime a shot.
export const FPS = 60;

/** Layouts are designed at 1080p; the 4K master renders the same compositions at scale 2. */
export const SIZE = { width: 1920, height: 1080 };

export const SCENES = {
  coldOpen: {
    seconds: 4,
    avatarFadeIn: [0.2, 1.3],
    /** Lids lift, then one quick blink. */
    eyesOpen: [1.7, 2.0],
    blinkAt: 2.45,
    /** A small smile once it has looked at you. */
    smile: [2.9, 3.65],
    smileTo: 0.6,
    /** The push-in ends here; shot 2 starts from the same framing. */
    endScale: 1.06,
  },
  everyName: { seconds: 5, pull: [0, 2.2], first: 1.8, second: 2.8, fadeOut: [4.6, 5] },
  assemble: {
    seconds: 6,
    fadeIn: [0, 0.3],
    typing: [0.4, 1.5],
    enter: 1.8,
    /** Layers arrive one after another, back to front. */
    layers: { from: 2.0, stagger: 0.14, each: 0.35 },
    smile: [4.2, 4.8],
    captionAt: 3.7,
    fadeOut: [5.6, 6],
  },
  macro: {
    seconds: 6,
    fadeIn: [0, 0.5],
    captionAt: 1.0,
    /**
     * The cursor circles the eyes through forehead, temples and cheeks, as [seconds, degrees]:
     * 120 left cheek, 180 left temple, 270 forehead, 360 right temple, 420 right cheek.
     */
    cursor: [[0.6, 120], [1.8, 180], [3.0, 270], [4.2, 360], [5.2, 420]],
    fadeOut: [5.6, 6],
  },
  expressions: { seconds: 6, fadeIn: [0, 0.4], switches: [1.2, 2.2, 3.2], captionAt: 3.6, fadeOut: [5.6, 6] },
  team: {
    seconds: 7,
    fadeIn: [0, 0.6],
    rise: [0, 7],
    /** The virtual cursor crosses the grid, and the glances follow it. */
    wave: [1.6, 4.2],
    captionAt: 3.6,
    fadeOut: [6.6, 7],
  },
  product: {
    seconds: 5,
    fadeIn: [0, 0.4],
    /** Press the squircle button, open the palettes, pick ocean. */
    shapeAt: 1.5,
    menuAt: 2.5,
    paletteAt: 3.2,
    captionAt: 3.4,
    fadeOut: [4.6, 5],
  },
  code: { seconds: 5, fadeIn: [0, 0.4], install: [0.4, 1.3], usage: [1.6, 2.8], avatarAt: 2.9, blinkAt: 3.7, captionAt: 3.3, fadeOut: [4.6, 5] },
  end: { seconds: 6, markAt: 0.3, wordAt: 1.5, urlAt: 2.1, fadeOut: [5.6, 6] },
} as const;

/** The portrait that opens the film. The preset pins the face; the name is fictional. */
export const HERO = { avatar: "samira", name: "Samira Haddad" };
export const TYPED_NAME = "Priya Nair";
export const SITE_HOST = "persona.aceternal.in";

/** Frame sizes of the three cuts, designed at 1080p. */
export const SIZES = { wide: SIZE, square: { width: 1080, height: 1080 }, vertical: { width: 1080, height: 1920 } };

/** The short vertical cut: shots and how long each is kept, about 30 seconds in all. */
export const VERTICAL_CUT = [["ColdOpen", 4], ["EveryName", 5], ["Assemble", 6], ["Macro", 6], ["Team", 7], ["EndCard", 4]] as const;

/** The website hero background: the team wall, seamless. */
export const HERO_LOOP = { seconds: 9, blend: 1 };
