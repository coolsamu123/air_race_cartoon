import { memo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { avatarUrl } from '../utils/assets'
import type { MoveKey } from '../data/moves'

interface Props {
  folder: string
  level: number
  size?: number
  className?: string
  /** If true, cross-fades between levels when level changes. */
  animated?: boolean
  /**
   * Athletic idle move. When `move` is set together with `staticPose`,
   * the chosen frame from movements/<move>/frame-XX.webp is rendered
   * as a still image (no animation, no fallback CSS transform).
   * When `move` is set without `staticPose`, no movement effect is
   * applied — we keep the regular level image.
   */
  move?: MoveKey
  /** 1..10 — which still frame from the move sequence to display. */
  staticPose?: number
  /** Stagger seed (legacy — now unused; kept for backwards compat). */
  moveDelay?: number
}

function frameUrl(folder: string, move: MoveKey, frameIdx: number): string {
  const n = String(frameIdx + 1).padStart(2, '0')
  // Vite's BASE_URL is set in vite.config.ts (`/musclerace/` in prod, `/` in dev).
  return `${import.meta.env.BASE_URL}avatars/${folder}/movements/${move}/frame-${n}.webp`
}

function AvatarImpl({
  folder,
  level,
  size = 200,
  className = '',
  animated = false,
  move,
  staticPose,
}: Props) {
  // When `move` and `staticPose` are both set, render that exact still
  // frame as the avatar image. Falls through to the regular level-N
  // image otherwise.
  const useStillPose = move && staticPose !== undefined
  const src = useStillPose
    ? frameUrl(folder, move!, staticPose! - 1)
    : avatarUrl(folder, level)

  if (!animated) {
    return (
      <img
        src={src}
        width={size}
        height={(size / 200) * 260}
        alt=""
        draggable={false}
        className={className}
        style={{ imageRendering: 'auto' }}
      />
    )
  }

  return (
    <div
      className={`relative ${className}`}
      style={{ width: size, height: (size / 200) * 260 }}
    >
      <AnimatePresence mode="popLayout">
        <motion.img
          key={`${folder}-${level}`}
          src={src}
          width={size}
          height={(size / 200) * 260}
          alt=""
          draggable={false}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="absolute inset-0"
        />
      </AnimatePresence>
    </div>
  )
}

export const Avatar = memo(AvatarImpl)
