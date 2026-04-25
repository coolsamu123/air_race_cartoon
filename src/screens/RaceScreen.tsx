import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { MuteButton } from '../components/MuteButton'
import { RaceBackground } from '../components/RaceBackground'
import { RaceRunner } from '../components/RaceRunner'
import { useRaceAnimation } from '../hooks/useRaceAnimation'
import { useSound } from '../hooks/useSound'
import { useGameStore } from '../store/gameStore'
import type { RaceInput } from '../utils/raceLogic'

const LANE_HEIGHT = 80 // px
const TRACK_PX = 3200 // total pixel width of the track

export function RaceScreen() {
  const participants = useGameStore(s => s.participants)
  const getScore = useGameStore(s => s.getScore)
  const getLevel = useGameStore(s => s.getLevel)
  const setRaceResults = useGameStore(s => s.setRaceResults)
  const sound = useSound()

  const inputs = useMemo<RaceInput[]>(
    () => participants.map((p, i) => ({ id: p.id, name: p.name, score: getScore(i) })),
    [participants, getScore]
  )

  const handleFinish = useCallback(
    (ranking: Parameters<typeof setRaceResults>[0]) => {
      sound.play('victory')
      setRaceResults(ranking)
    },
    [setRaceResults, sound]
  )

  const { states, notifications, leaderId, allFinished } = useRaceAnimation({
    inputs,
    onFinish: handleFinish,
  })

  // Viewport ref for camera math
  const viewportRef = useRef<HTMLDivElement>(null)
  const [cameraOffset, setCameraOffset] = useState(0)

  // Move camera so leader sits around 65% of viewport (only if track > viewport)
  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const viewportW = el.clientWidth
    if (TRACK_PX <= viewportW) {
      setCameraOffset(0)
      return
    }
    const leader = states.find(s => s.id === leaderId) ?? states[0]
    if (!leader) return
    const leaderX = (leader.position / 100) * (TRACK_PX - 120)
    const desiredCamera = viewportW * 0.65 - leaderX
    const maxOffset = 0
    const minOffset = -(TRACK_PX - viewportW)
    setCameraOffset(Math.max(minOffset, Math.min(maxOffset, desiredCamera)))
  }, [states, leaderId])

  // Ranking for HUD
  const ranking = useMemo(() => {
    return [...states].sort((a, b) => {
      if (a.finished && b.finished) {
        return (a.finishTimeMs ?? 0) - (b.finishTimeMs ?? 0)
      }
      if (a.finished) return -1
      if (b.finished) return 1
      return b.position - a.position
    })
  }, [states])

  const topThree = ranking.slice(0, 3)

  const participantById = useMemo(() => {
    const m = new Map<string, (typeof participants)[number] & { idx: number }>()
    participants.forEach((p, idx) => m.set(p.id, { ...p, idx }))
    return m
  }, [participants])

  return (
    <div
      ref={viewportRef}
      className="relative min-h-screen w-full overflow-hidden bg-[#0F172A]"
    >
      <MuteButton />

      <RaceBackground cameraOffset={cameraOffset} trackPixelWidth={TRACK_PX} />

      {/* track container, translated by camera */}
      <div
        className="absolute left-0 top-[10%] bottom-[8%] gpu"
        style={{
          width: TRACK_PX,
          transform: `translate3d(${cameraOffset}px, 0, 0)`,
        }}
      >
        {/* Lanes */}
        <div className="relative h-full w-full">
          {participants.map((p, laneIdx) => {
            const state = states.find(s => s.id === p.id)
            if (!state) return null
            const top = laneIdx * LANE_HEIGHT
            const level = getLevel(laneIdx)
            return (
              <div
                key={p.id}
                className="absolute left-0 right-0"
                style={{ top, height: LANE_HEIGHT }}
              >
                {/* lane stripe */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(to right, ${p.laneColor}20 0%, ${p.laneColor}10 40%, transparent 100%)`,
                    borderTop: `1px dashed ${p.laneColor}40`,
                  }}
                />
                {/* finish flag */}
                <div
                  className="absolute top-0 bottom-0 flex items-center justify-center"
                  style={{
                    right: 20,
                    width: 24,
                    backgroundImage:
                      'repeating-linear-gradient(45deg, #fff 0 8px, #000 8px 16px)',
                    borderRadius: 4,
                  }}
                />
                <RaceRunner
                  folder={p.avatarFolder}
                  level={level}
                  name={p.name}
                  laneColor={p.laneColor}
                  positionPct={state.position}
                  stepPhase={state.stepPhase}
                  finished={state.finished}
                  laneHeight={LANE_HEIGHT}
                  trackPixelWidth={TRACK_PX}
                />
              </div>
            )
          })}
        </div>
      </div>

      {/* HUD top */}
      <div className="absolute top-4 left-4 z-40 flex flex-col gap-1 rounded-xl border border-white/10 bg-black/40 p-3 backdrop-blur-md">
        <p className="mb-1 font-display text-xs uppercase tracking-[0.3em] text-white/50">
          Classement
        </p>
        {topThree.map((s, i) => {
          const p = participantById.get(s.id)
          if (!p) return null
          return (
            <motion.div
              layout
              key={s.id}
              className="flex items-center gap-2 font-display text-lg tracking-wide text-white"
            >
              <span className="w-6 text-[#F59E0B]">{i + 1}º</span>
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ background: p.laneColor }}
              />
              <span>{s.name}</span>
              {s.finished && <span className="text-[#10B981]">✓</span>}
            </motion.div>
          )
        })}
      </div>

      {/* Floating notifications */}
      <div className="pointer-events-none absolute top-4 right-20 z-40 flex flex-col items-end gap-2">
        <AnimatePresence>
          {notifications.map(n => (
            <motion.div
              key={n.id}
              initial={{ x: 60, opacity: 0, scale: 0.8 }}
              animate={{ x: 0, opacity: 1, scale: 1 }}
              exit={{ x: 60, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className={`rounded-full px-4 py-2 font-display text-sm tracking-wide text-white shadow-lg ${notifClass(
                n.kind
              )}`}
            >
              {n.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {allFinished && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
        >
          <motion.p
            initial={{ scale: 0.3 }}
            animate={{ scale: [0.3, 1.2, 1] }}
            transition={{ duration: 0.6 }}
            className="font-display text-[140px] leading-none tracking-wider bg-gradient-to-r from-[#F59E0B] via-[#EC4899] to-[#7C3AED] bg-clip-text text-transparent"
            style={{ textShadow: '0 0 80px rgba(245,158,11,0.6)' }}
          >
            FINI !
          </motion.p>
        </motion.div>
      )}
    </div>
  )
}

function notifClass(kind: string): string {
  switch (kind) {
    case 'sprint':
      return 'bg-[#10B981]'
    case 'stumble':
      return 'bg-[#ef4444]'
    case 'comeback':
      return 'bg-[#F59E0B] text-[#0f172a]'
    case 'lead':
    default:
      return 'bg-[#7C3AED]'
  }
}
