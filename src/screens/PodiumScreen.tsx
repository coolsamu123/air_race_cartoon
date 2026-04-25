import confetti from 'canvas-confetti'
import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Avatar } from '../components/Avatar'
import { MuteButton } from '../components/MuteButton'
import { useGameStore } from '../store/gameStore'

const STEP_HEIGHTS = [220, 280, 160] // [2nd, 1st, 3rd]
const STEP_COLORS = ['#A78BFA', '#F59E0B', '#10B981']
const STEP_LABELS = ['2', '1', '3']
const RANK_ORDER = [1, 0, 2] // visual order: 2nd, 1st, 3rd

export function PodiumScreen() {
  const participants = useGameStore(s => s.participants)
  const raceResults = useGameStore(s => s.raceResults)
  const getLevel = useGameStore(s => s.getLevel)
  const reset = useGameStore(s => s.reset)
  const [showAll, setShowAll] = useState(false)

  useEffect(() => {
    fireConfetti()
    const id = setInterval(fireConfetti, 2400)
    return () => clearInterval(id)
  }, [])

  const topThree = raceResults.slice(0, 3).map(r => ({
    result: r,
    participant: participants.find(p => p.id === r.participantId)!,
    level: getLevel(participants.findIndex(p => p.id === r.participantId)),
  }))

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0F172A] px-4 py-8 md:px-10">
      <MuteButton />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse at 50% 30%, rgba(245,158,11,0.4), transparent 50%), radial-gradient(ellipse at 50% 70%, rgba(124,58,237,0.3), transparent 60%)',
        }}
      />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col items-center justify-between gap-8">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <p className="font-display text-sm uppercase tracking-[0.5em] text-[#F59E0B]">
            Bravo à tous !
          </p>
          <h1 className="mt-2 font-display text-6xl tracking-wide md:text-8xl">
            <span className="bg-gradient-to-r from-[#F59E0B] via-[#EC4899] to-[#7C3AED] bg-clip-text text-transparent">
              Podium
            </span>
          </h1>
        </motion.div>

        {topThree.length > 0 && (
          <div className="flex w-full items-end justify-center gap-4 md:gap-8">
            {RANK_ORDER.map(rank => {
              const entry = topThree[rank]
              if (!entry) return <div key={rank} className="flex-1" />
              const height = STEP_HEIGHTS[rank]
              const color = STEP_COLORS[rank]
              const label = STEP_LABELS[rank]
              return (
                <motion.div
                  key={rank}
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.3 + rank * 0.3 }}
                  className="flex flex-1 max-w-[220px] flex-col items-center gap-3"
                >
                  <motion.div
                    animate={
                      rank === 0
                        ? { y: [0, -12, 0], rotate: [-2, 2, -2] }
                        : {}
                    }
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    <Avatar
                      folder={entry.participant.avatarFolder}
                      level={entry.level}
                      size={rank === 0 ? 180 : 140}
                    />
                  </motion.div>
                  <p className="font-display text-xl tracking-wide text-white md:text-2xl">
                    {entry.participant.name}
                  </p>
                  <div
                    className="relative flex w-full items-center justify-center rounded-t-xl"
                    style={{
                      height,
                      background: `linear-gradient(to bottom, ${color}, ${color}80)`,
                      boxShadow: `0 0 60px -10px ${color}`,
                    }}
                  >
                    <span
                      className="font-display text-7xl tracking-wider text-white md:text-8xl text-stroke"
                    >
                      {label}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}

        <div className="flex flex-col items-center gap-4">
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="max-w-xl text-center font-sans text-base italic text-white/80 md:text-lg"
          >
            « N'oubliez pas : il n'est jamais trop tard pour commencer ! »
          </motion.p>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setShowAll(v => !v)}
              className="rounded-full border border-white/20 bg-white/5 px-6 py-3 font-display tracking-wider text-white/80 hover:bg-white/10"
            >
              {showAll ? 'Masquer' : 'Voir tous les résultats'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="rounded-full bg-gradient-to-r from-[#F59E0B] to-[#EC4899] px-6 py-3 font-display tracking-wider text-white"
            >
              Rejouer 🔁
            </button>
          </div>

          {showAll && (
            <motion.ol
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 grid w-full max-w-lg gap-1 rounded-xl border border-white/10 bg-black/40 p-4 text-left"
            >
              {raceResults.map(r => {
                const p = participants.find(x => x.id === r.participantId)
                if (!p) return null
                return (
                  <li
                    key={r.participantId}
                    className="flex items-center justify-between border-b border-white/10 py-1.5 last:border-b-0"
                  >
                    <span className="flex items-center gap-3 font-display tracking-wide text-white">
                      <span className="w-8 text-[#F59E0B]">{r.position}º</span>
                      <span
                        className="inline-block h-2 w-2 rounded-full"
                        style={{ background: p.laneColor }}
                      />
                      {p.name}
                    </span>
                    <span className="font-sans text-xs text-white/50">
                      {(r.finishTimeMs / 1000).toFixed(2)}s
                    </span>
                  </li>
                )
              })}
            </motion.ol>
          )}
        </div>
      </div>
    </div>
  )
}

function fireConfetti() {
  confetti({
    particleCount: 80,
    spread: 75,
    startVelocity: 45,
    origin: { y: 0.7 },
    colors: ['#F59E0B', '#7C3AED', '#10B981', '#EC4899', '#ffffff'],
  })
}
