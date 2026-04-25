import { memo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { avatarUrl } from '../utils/assets'

interface Props {
  folder: string
  level: number
  size?: number
  className?: string
  /** If true, cross-fades between levels when level changes. */
  animated?: boolean
}

function AvatarImpl({ folder, level, size = 200, className = '', animated = false }: Props) {
  const src = avatarUrl(folder, level)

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
