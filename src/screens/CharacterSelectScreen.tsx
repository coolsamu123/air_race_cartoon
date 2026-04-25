import { motion } from 'framer-motion'
import { useGameStore } from '../store/gameStore'
import { Avatar } from '../components/Avatar'
import { MuteButton } from '../components/MuteButton'
import { useSound } from '../hooks/useSound'

export function CharacterSelectScreen() {
  const participants = useGameStore(s => s.participants)
  const startQuizFor = useGameStore(s => s.startQuizFor)
  const fillDemoScores = useGameStore(s => s.fillDemoScores)
  const startRace = useGameStore(s => s.startRace)
  const isParticipantDone = useGameStore(s => s.isParticipantDone)
  const areAllDone = useGameStore(s => s.areAllDone)
  const getLevel = useGameStore(s => s.getLevel)
  const sound = useSound()

  const allDone = areAllDone()

  const primeAudio = () => sound.ensureBackground()

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0F172A] px-4 py-6 md:px-10 md:py-10">
      <motion.div
        className="pointer-events-none absolute inset-0"
        animate={{ backgroundPosition: ['0% 0%', '100% 100%'] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear', repeatType: 'reverse' }}
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, rgba(124,58,237,0.25), transparent 40%), radial-gradient(circle at 80% 70%, rgba(16,185,129,0.2), transparent 40%)',
          backgroundSize: '200% 200%',
        }}
      />

      <MuteButton />

      <div className="relative mx-auto max-w-7xl">
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-6 text-center md:mb-10"
        >
          <h1 className="font-display text-5xl tracking-wide md:text-7xl">
            <span className="bg-gradient-to-r from-[#F59E0B] to-[#EC4899] bg-clip-text text-transparent">
              Choisis
            </span>{' '}
            ton personnage
          </h1>
          <p className="mt-2 text-sm text-white/60 md:text-base">
            Chacun son tour. Tape sur ta carte pour commencer ton quiz.
          </p>
        </motion.header>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
          {participants.map((p, idx) => {
            const done = isParticipantDone(idx)
            // Default presentation pose is level 2 (lean) — once the
            // participant finishes the quiz, show their earned level.
            const level = done ? getLevel(idx) : 2
            return (
              <motion.button
                key={p.id}
                type="button"
                onClick={() => {
                  if (done) return
                  primeAudio()
                  startQuizFor(idx)
                }}
                disabled={done}
                aria-label={done ? `${p.name} terminé` : `Commencer le quiz pour ${p.name}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                whileHover={done ? undefined : { scale: 1.06, y: -4 }}
                whileTap={done ? undefined : { scale: 0.97 }}
                className={`group relative flex flex-col items-center gap-2 rounded-2xl border p-3 backdrop-blur-sm transition-colors ${
                  done
                    ? 'cursor-default border-[#10B981]/60 bg-[#10B981]/10'
                    : 'cursor-pointer border-white/10 bg-white/5 hover:border-[#F59E0B]/60 hover:bg-white/10'
                }`}
              >
                <div
                  className="absolute -inset-0.5 rounded-2xl opacity-0 blur transition-opacity duration-300 group-hover:opacity-70"
                  style={{
                    background: `linear-gradient(135deg, ${p.laneColor}, transparent 70%)`,
                  }}
                />
                <div className="relative">
                  <Avatar
                    folder={p.avatarFolder}
                    level={level}
                    size={140}
                    move={done ? undefined : p.move}
                    staticPose={done ? undefined : p.staticPose}
                  />
                  {done && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#10B981] text-xl font-black text-white shadow-lg"
                    >
                      ✓
                    </motion.div>
                  )}
                </div>
                <div className="relative text-center">
                  <p className="font-display text-xl tracking-wide text-white">{p.name}</p>
                  {done && (
                    <p className="text-xs font-semibold text-[#10B981]">
                      Niveau {level} / 5
                    </p>
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>

        <div className="mt-8 flex flex-col items-center gap-4">
          {allDone ? (
            <motion.button
              type="button"
              onClick={() => {
                primeAudio()
                startRace()
              }}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="rounded-full bg-gradient-to-r from-[#F59E0B] via-[#EC4899] to-[#7C3AED] px-10 py-5 font-display text-3xl tracking-wider text-white shadow-[0_10px_40px_-10px_rgba(245,158,11,0.6)]"
            >
              Lancer la course 🏁
            </motion.button>
          ) : (
            <p className="text-xs uppercase tracking-[0.3em] text-white/40">
              {participants.filter((_, i) => isParticipantDone(i)).length} / {participants.length}{' '}
              terminé
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              primeAudio()
              fillDemoScores()
            }}
            className="text-xs uppercase tracking-[0.2em] text-white/40 underline-offset-4 hover:text-white/70 hover:underline"
          >
            Mode démo (skip)
          </button>
        </div>
      </div>
    </div>
  )
}
