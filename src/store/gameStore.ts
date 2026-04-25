import { create } from 'zustand'
import { participants as initialParticipants, type Participant } from '../data/participants'
import { questions } from '../data/questions'

export type Screen = 'loading' | 'select' | 'quiz' | 'transition' | 'race' | 'podium'

export interface RaceResult {
  participantId: string
  finishTimeMs: number
  position: number // 1 = winner
}

interface GameState {
  screen: Screen
  participants: Participant[]
  /** Index of the participant currently answering the quiz. */
  currentParticipantIdx: number
  /** Index of the current question for the active participant (0..9). */
  currentQuestionIdx: number
  /** answers[participantIdx][questionIdx] = true (oui) / false (non). */
  answers: (boolean | undefined)[][]
  /** Final rank from race, ordered by finish time (0 = winner). */
  raceResults: RaceResult[]
  muted: boolean

  // actions
  setScreen: (s: Screen) => void
  setParticipants: (p: Participant[]) => void
  startQuizFor: (participantIdx: number) => void
  answerQuestion: (oui: boolean) => void
  setRaceResults: (r: RaceResult[]) => void
  toggleMute: () => void
  reset: () => void
  /** Demo mode: skip select + quiz with random scores, go straight to transition. */
  fillDemoScores: () => void
  /** Trigger transition from select hub when all participants have finished. */
  startRace: () => void

  // selectors
  getScore: (participantIdx: number) => number
  getLevel: (participantIdx: number, upToQuestion?: number) => number
  isParticipantDone: (participantIdx: number) => boolean
  areAllDone: () => boolean
}

function emptyAnswers(count: number): (boolean | undefined)[][] {
  return Array.from({ length: count }, () => Array(questions.length).fill(undefined))
}

/** Muscle level 1..5 based on score (0..10). */
export function scoreToLevel(score: number): number {
  if (score >= 9) return 5
  if (score >= 7) return 4
  if (score >= 5) return 3
  if (score >= 3) return 2
  return 1
}

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'loading',
  participants: initialParticipants,
  currentParticipantIdx: 0,
  currentQuestionIdx: 0,
  answers: emptyAnswers(initialParticipants.length),
  raceResults: [],
  muted: false,

  setScreen: screen => set({ screen }),

  setParticipants: p =>
    set({
      participants: p,
      answers: emptyAnswers(p.length),
    }),

  startQuizFor: idx => {
    const { answers } = get()
    // reset answers for this participant in case they replay
    const next = answers.map(row => [...row])
    next[idx] = Array(questions.length).fill(undefined)
    set({
      answers: next,
      currentParticipantIdx: idx,
      currentQuestionIdx: 0,
      screen: 'quiz',
    })
  },

  answerQuestion: oui => {
    const { answers, currentParticipantIdx, currentQuestionIdx } = get()
    const next = answers.map(row => [...row])
    next[currentParticipantIdx][currentQuestionIdx] = oui

    const isLastQuestion = currentQuestionIdx === questions.length - 1

    if (!isLastQuestion) {
      set({ answers: next, currentQuestionIdx: currentQuestionIdx + 1 })
      return
    }

    // back to hub for next participant
    set({ answers: next, screen: 'select' })
  },

  startRace: () => set({ screen: 'transition' }),

  setRaceResults: raceResults => set({ raceResults, screen: 'podium' }),

  toggleMute: () => set(s => ({ muted: !s.muted })),

  reset: () => {
    const { participants } = get()
    set({
      screen: 'select',
      currentParticipantIdx: 0,
      currentQuestionIdx: 0,
      answers: emptyAnswers(participants.length),
      raceResults: [],
    })
  },

  fillDemoScores: () => {
    const { participants } = get()
    const demo: (boolean | undefined)[][] = participants.map(() =>
      Array.from({ length: questions.length }, () => Math.random() < 0.55)
    )
    // Ensure some spread so the race is visually varied
    demo[0] = Array.from({ length: questions.length }, (_, i) => i < 2) // score 2 (level 1)
    demo[participants.length - 1] = Array.from(
      { length: questions.length },
      (_, i) => i < 9
    ) // score 9 (level 5)
    set({
      answers: demo,
      screen: 'transition',
      currentParticipantIdx: 0,
      currentQuestionIdx: 0,
    })
  },

  getScore: idx => {
    const { answers } = get()
    return (answers[idx] ?? []).filter(Boolean).length
  },

  getLevel: (idx, upToQuestion) => {
    const { answers } = get()
    const row = answers[idx] ?? []
    const slice = upToQuestion !== undefined ? row.slice(0, upToQuestion + 1) : row
    return scoreToLevel(slice.filter(Boolean).length)
  },

  isParticipantDone: idx => {
    const { answers } = get()
    const row = answers[idx] ?? []
    return row.length === questions.length && row.every(a => a !== undefined)
  },

  areAllDone: () => {
    const { participants } = get()
    return participants.every((_, i) => get().isParticipantDone(i))
  },
}))
