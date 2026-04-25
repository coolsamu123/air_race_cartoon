import { AnimatePresence, motion } from 'framer-motion'
import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { MuteButton } from '../components/MuteButton'
import { questions } from '../data/questions'
import { useSound } from '../hooks/useSound'
import { scoreToLevel, useGameStore } from '../store/gameStore'

export function QuizScreen() {
  const participant = useGameStore(
    s => s.participants[s.currentParticipantIdx]
  )
  const participantIdx = useGameStore(s => s.currentParticipantIdx)
  const qIdx = useGameStore(s => s.currentQuestionIdx)
  const answerQuestion = useGameStore(s => s.answerQuestion)
  const answers = useGameStore(s => s.answers[s.currentParticipantIdx])

  const question = questions[qIdx]
  const currentScore = answers?.slice(0, qIdx).filter(Boolean).length ?? 0
  const progressPct = ((qIdx + 1) / questions.length) * 100

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0F172A] px-4 py-6 md:px-10 md:py-10">
      <MuteButton />

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 20% 0%, rgba(124,58,237,0.3), transparent 50%), radial-gradient(ellipse at 80% 100%, rgba(16,185,129,0.25), transparent 50%)',
        }}
      />

      <div className="relative mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl flex-col">
        <header className="mb-6 md:mb-10">
          <div className="flex items-center justify-between gap-4">
            <p className="font-display text-2xl tracking-wide text-white/80 md:text-3xl">
              {participant.name}
            </p>
            <p className="font-sans text-sm font-semibold uppercase tracking-[0.25em] text-white/60">
              Question {qIdx + 1} / {questions.length}
            </p>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] to-[#7C3AED]"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </div>
        </header>

        <QuestionStage
          key={`${participantIdx}-${qIdx}`}
          questionText={question.text}
          icon={question.icon}
          avatarFolder={participant.avatarFolder}
          currentScore={currentScore}
          onAnswer={answerQuestion}
        />
      </div>
    </div>
  )
}

interface StageProps {
  questionText: string
  icon: string
  avatarFolder: string
  currentScore: number
  onAnswer: (oui: boolean) => void
}

/**
 * Per-question interactive stage. Keyed by participant+question in parent,
 * so local state (phase/lastAnswer/levelBump) resets automatically between questions.
 */
function QuestionStage({
  questionText,
  icon,
  avatarFolder,
  currentScore,
  onAnswer,
}: StageProps) {
  const [phase, setPhase] = useState<'asking' | 'reacting'>('asking')
  const [lastAnswer, setLastAnswer] = useState<boolean | null>(null)
  const [levelBump, setLevelBump] = useState(false)
  const sound = useSound()

  const currentLevel = scoreToLevel(currentScore)
  const displayLevel =
    phase === 'reacting' && lastAnswer
      ? scoreToLevel(currentScore + 1)
      : currentLevel

  const handleAnswer = (oui: boolean) => {
    if (phase !== 'asking') return
    const newScore = currentScore + (oui ? 1 : 0)
    const bumped = scoreToLevel(newScore) > currentLevel
    setLastAnswer(oui)
    setLevelBump(oui && bumped)
    setPhase('reacting')
    if (oui) sound.play('correct')

    setTimeout(() => onAnswer(oui), 1200)
  }

  return (
    <div className="grid flex-1 items-center gap-6 md:grid-cols-[260px_1fr] md:gap-12">
      {/* Avatar */}
      <div className="relative flex justify-center md:justify-start">
        <div className="relative">
          <Avatar folder={avatarFolder} level={displayLevel} size={240} animated />
          <AnimatePresence>
            {levelBump && (
              <motion.div
                key="bump"
                initial={{ y: 0, opacity: 0, scale: 0.6 }}
                animate={{ y: -60, opacity: 1, scale: 1 }}
                exit={{ y: -120, opacity: 0 }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#10B981] px-4 py-2 font-display text-2xl tracking-wide text-white shadow-[0_0_30px_rgba(16,185,129,0.7)]"
              >
                +1 niveau muscle !
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-2 text-center font-display text-lg tracking-wider text-white/50">
            Niveau {displayLevel} / 5
          </p>
        </div>
      </div>

      {/* Question + buttons */}
      <div className="flex flex-col items-center gap-8">
        <motion.div
          initial={{ x: 80, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="flex flex-col items-center gap-4 text-center"
        >
          <div className="text-7xl md:text-8xl">{icon}</div>
          <p className="font-sans text-xl font-semibold leading-snug text-white md:text-3xl">
            {questionText}
          </p>
        </motion.div>

        <div className="grid w-full max-w-2xl grid-cols-2 gap-4">
          <AnswerButton
            variant="oui"
            disabled={phase !== 'asking'}
            flashing={phase === 'reacting' && lastAnswer === true}
            onClick={() => handleAnswer(true)}
          />
          <AnswerButton
            variant="non"
            disabled={phase !== 'asking'}
            flashing={phase === 'reacting' && lastAnswer === false}
            onClick={() => handleAnswer(false)}
          />
        </div>
      </div>
    </div>
  )
}

interface AnswerBtnProps {
  variant: 'oui' | 'non'
  disabled: boolean
  flashing: boolean
  onClick: () => void
}

function AnswerButton({ variant, disabled, flashing, onClick }: AnswerBtnProps) {
  const isOui = variant === 'oui'
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={isOui ? 'Répondre oui' : 'Répondre non'}
      whileHover={disabled ? undefined : { scale: 1.03, y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      animate={flashing ? { scale: [1, 1.1, 1] } : { scale: 1 }}
      transition={{ duration: 0.4 }}
      className={`relative min-h-[96px] rounded-2xl border-2 font-display text-4xl tracking-wider transition-all md:text-5xl ${
        isOui
          ? 'border-[#10B981]/40 bg-gradient-to-br from-[#10B981] to-[#059669] text-white shadow-[0_10px_40px_-10px_rgba(16,185,129,0.5)]'
          : 'border-white/20 bg-white/5 text-white/80 hover:bg-white/10'
      } ${disabled ? 'pointer-events-none opacity-60' : ''}`}
    >
      {isOui ? 'OUI 💪' : 'NON 😬'}
    </motion.button>
  )
}
