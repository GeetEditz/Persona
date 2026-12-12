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
    fadeOut: [3.7, 4],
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
} as const;

/** The portrait that opens the film. The preset pins the face; the name is fictional. */
export const HERO = { avatar: "samira", name: "Samira Haddad" };
