/** Shared easing — smooth deceleration */
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const motionPresets = {
  /** Message / card entrance */
  enterSpring: {
    type: "spring" as const,
    stiffness: 190,
    damping: 26,
    mass: 0.88,
  },
  /** Avatars, small UI */
  popSpring: {
    type: "spring" as const,
    stiffness: 260,
    damping: 22,
    mass: 0.75,
  },
  /** Height / width changes while text streams */
  layoutSmooth: {
    type: "tween" as const,
    duration: 0.42,
    ease: EASE_OUT,
  },
  /** Panels, empty state */
  fadeUp: {
    duration: 0.55,
    ease: EASE_OUT,
  },
} as const;
