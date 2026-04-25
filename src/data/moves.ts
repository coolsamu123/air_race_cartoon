import type { MotionProps } from 'framer-motion'

/**
 * Idle athletic movements applied to each character.
 *
 * Every entry is a framer-motion `animate` keyframe set + `transition`
 * duration. The whole sequence is looped infinitely with mirror easing
 * so it feels like a relaxed continuous exercise.
 *
 * Each character gets a distinct movement so the lineup feels alive
 * without being chaotic.
 */
export type MoveKey =
  | 'balance'
  | 'jumpingJack'
  | 'sideStep'
  | 'sideStretch'
  | 'squat'
  | 'march'
  | 'calfRaise'
  | 'jump'
  | 'reachUp'
  | 'stretchUp'

export interface MoveDef {
  /** Human-readable label (used as caption / aria-label). */
  label: string
  /** Keyframe values for framer-motion `animate`. */
  animate: MotionProps['animate']
  /** Loop duration in seconds (one full back-and-forth). */
  duration: number
}

export const MOVES: Record<MoveKey, MoveDef> = {
  balance: {
    label: 'Équilibre',
    animate: {
      x: [0, -3, 0, 3, 0],
      rotate: [0, -2, 0, 2, 0],
    },
    duration: 3.0,
  },
  jumpingJack: {
    label: 'Jumping jack',
    animate: {
      y: [0, -10, 0],
      scale: [1, 1.04, 1],
    },
    duration: 0.8,
  },
  sideStep: {
    label: 'Pas chassés',
    animate: {
      x: [0, -8, 0, 8, 0],
    },
    duration: 1.6,
  },
  sideStretch: {
    label: 'Étirement latéral',
    animate: {
      rotate: [0, -7, 0, 7, 0],
    },
    duration: 2.4,
  },
  squat: {
    label: 'Squat',
    animate: {
      scaleY: [1, 0.9, 1],
      y: [0, 6, 0],
    },
    duration: 1.4,
  },
  march: {
    label: 'Marche sur place',
    animate: {
      y: [0, -5, 0, -5, 0],
      rotate: [0, 2, 0, -2, 0],
    },
    duration: 1.0,
  },
  calfRaise: {
    label: 'Levée de talons',
    animate: {
      y: [0, -3, 0],
      scaleY: [1, 1.04, 1],
    },
    duration: 1.6,
  },
  jump: {
    label: 'Saut',
    animate: {
      y: [0, -16, 0],
      scale: [1, 1.05, 1],
    },
    duration: 1.0,
  },
  reachUp: {
    label: 'Bras vers le haut',
    animate: {
      y: [0, -3, 0],
      scaleY: [1, 1.06, 1],
      rotate: [0, -2, 2, 0],
    },
    duration: 2.0,
  },
  stretchUp: {
    label: 'Étirement',
    animate: {
      scaleY: [1, 1.07, 1],
      y: [0, -4, 0],
    },
    duration: 2.4,
  },
}
