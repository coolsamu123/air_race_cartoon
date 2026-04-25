import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { MuteButton } from '../components/MuteButton'
import { useSound } from '../hooks/useSound'
import { useGameStore } from '../store/gameStore'

const COUNTDOWN_VALUES = ['3', '2', '1', 'GO !']

export function TransitionScreen() {
  const participants = useGameStore(s => s.participants)
  const getLevel = useGameStore(s => s.getLevel)
  const setScreen = useGameStore(s => s.setScreen)
  const sound = useSound()

  const [stage, setStage] = useState<'reveal' | 'countdown'>('reveal')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const t = setTimeout(() => setStage('countdown'), 2400)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (stage !== 'countdown') return
    if (tick === 0) {
      sound.play('race-start')
    }
    if (tick >= COUNTDOWN_VALUES.length) {
      const t = setTimeout(() => setScreen('race'), 200)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setTick(tick + 1), 900)
    return () => clearTimeout(t)
  }, [stage, tick, sound, setScreen])

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0F172A] px-6 py-10">
      <MuteButton />

      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={{
          background: [
            'radial-gradient(circle at 30% 40%, rgba(124,58,237,0.5), transparent 60%)',
            'radial-gradient(circle at 70% 60%, rgba(245,158,11,0.5), transparent 60%)',
            'radial-gradient(circle at 30% 40%, rgba(124,58,237,0.5), transparent 60%)',
          ],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      <AnimatePresence mode="wait">
        {stage === 'reveal' && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 flex flex-col items-center gap-8"
          >
            <h1 className="text-center font-display text-5xl tracking-wide text-white md:text-7xl">
              Que la{' '}
              <span className="bg-gradient-to-r from-[#F59E0B] via-[#EC4899] to-[#7C3AED] bg-clip-text text-transparent">
                course
              </span>{' '}
              commence !
            </h1>

            <div className="flex flex-wrap items-end justify-center gap-3 md:gap-5">
              {participants.map((p, idx) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.15 + idx * 0.06 }}
                  className="flex flex-col items-center"
                >
                  <Avatar
                    folder={p.avatarFolder}
                    level={getLevel(idx)}
                    size={100}
                    move={p.move}
                    staticPose={p.staticPose}
                  />
                  <p className="mt-1 font-display text-sm tracking-wide text-white/80">
                    {p.name}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {stage === 'countdown' && tick < COUNTDOWN_VALUES.length && (
          <motion.div
            key={`tick-${tick}`}
            initial={{ scale: 0.2, opacity: 0, rotate: -20 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 2.2, opacity: 0, rotate: 10 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="relative z-10"
          >
            <p
              className={`font-display text-[180px] leading-none md:text-[280px] ${
                COUNTDOWN_VALUES[tick] === 'GO !'
                  ? 'bg-gradient-to-r from-[#10B981] to-[#F59E0B] bg-clip-text text-transparent'
                  : 'text-white'
              }`}
              style={{ textShadow: '0 0 80px rgba(245,158,11,0.6)' }}
            >
              {COUNTDOWN_VALUES[tick]}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
