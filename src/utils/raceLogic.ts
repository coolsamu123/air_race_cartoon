export const TRACK_LENGTH = 100
const MIN_SPEED = 7 // pts / s — score 0
const MAX_SPEED = 14 // pts / s — score 10

export type RaceEventKind = 'stumble' | 'sprint' | 'comeback'

export interface RaceEvent {
  kind: RaceEventKind
  untilMs: number
  /** Multiplier applied while active. */
  multiplier: number
}

export interface RaceParticipantState {
  id: string
  name: string
  score: number
  /** 0..TRACK_LENGTH */
  position: number
  baseSpeed: number
  events: RaceEvent[]
  finished: boolean
  finishTimeMs: number | null
  /** For bounce/step animation phase. */
  stepPhase: number
}

export interface RaceNotification {
  id: string
  participantId: string
  text: string
  kind: RaceEventKind | 'lead'
}

export interface RaceInput {
  id: string
  name: string
  score: number
}

/** Score → base speed (points / second). Slight curve so weak players still arrive. */
export function calculateBaseSpeed(score: number): number {
  const t = Math.min(10, Math.max(0, score)) / 10
  const curved = 0.3 + t * 0.7 // 0.3 … 1.0
  return MIN_SPEED + (MAX_SPEED - MIN_SPEED) * curved
}

export function initRaceState(inputs: RaceInput[]): RaceParticipantState[] {
  return inputs.map(p => ({
    id: p.id,
    name: p.name,
    score: p.score,
    position: 0,
    baseSpeed: calculateBaseSpeed(p.score),
    events: [],
    finished: false,
    finishTimeMs: null,
    stepPhase: Math.random() * Math.PI * 2,
  }))
}

interface StepResult {
  states: RaceParticipantState[]
  notifications: RaceNotification[]
  allFinished: boolean
}

/** Applies current events to compute effective speed multiplier. */
function activeMultiplier(events: RaceEvent[], elapsedMs: number): number {
  let m = 1
  for (const e of events) {
    if (e.untilMs > elapsedMs) m *= e.multiplier
  }
  return m
}

interface StepContext {
  elapsedMs: number
  dtMs: number
  previousLeaderId: string | null
}

/**
 * Advance the race by dtMs. Returns new state + optional notifications.
 * All randomness lives here — `previousLeaderId` lets callers detect lead changes.
 */
export function stepRace(
  states: RaceParticipantState[],
  ctx: StepContext,
  notificationSeed: number
): StepResult {
  const { elapsedMs, dtMs, previousLeaderId } = ctx
  const notifications: RaceNotification[] = []
  const dtS = dtMs / 1000

  const next = states.map(s => {
    if (s.finished) return s

    // Purge expired events
    const events = s.events.filter(e => e.untilMs > elapsedMs)

    // Random chance of new event (per frame, scaled to dt)
    // Use small per-second rates so events feel sparse but meaningful
    const inFinal20 = s.position > TRACK_LENGTH * 0.8
    const hasActive = events.length > 0

    if (!hasActive) {
      // Sprint — score ≥ 7, mostly in final stretch
      if (s.score >= 7 && inFinal20 && Math.random() < dtS * 1.2) {
        events.push({ kind: 'sprint', untilMs: elapsedMs + 1500, multiplier: 1.5 })
        notifications.push({
          id: `${s.id}-sprint-${elapsedMs}`,
          participantId: s.id,
          text: `${s.name} fait un sprint final !`,
          kind: 'sprint',
        })
      } else if (s.score <= 3 && Math.random() < dtS * 0.5) {
        // Stumble — weak players only
        events.push({ kind: 'stumble', untilMs: elapsedMs + 900, multiplier: 0.35 })
        notifications.push({
          id: `${s.id}-stumble-${elapsedMs}`,
          participantId: s.id,
          text: `${s.name} a trébuché !`,
          kind: 'stumble',
        })
      } else if (s.score >= 4 && s.score <= 6 && Math.random() < dtS * 0.25) {
        // Comeback — mid players get a surprise boost
        events.push({ kind: 'comeback', untilMs: elapsedMs + 1800, multiplier: 1.4 })
        notifications.push({
          id: `${s.id}-come-${elapsedMs}`,
          participantId: s.id,
          text: `${s.name} revient en force !`,
          kind: 'comeback',
        })
      }
    }

    // Per-frame noise so races feel alive
    const noise = 1 + (Math.random() - 0.5) * 0.25
    const mult = activeMultiplier(events, elapsedMs) * noise

    const delta = s.baseSpeed * mult * dtS
    let position = s.position + delta

    let finished = false
    let finishTimeMs: number | null = s.finishTimeMs
    if (position >= TRACK_LENGTH) {
      position = TRACK_LENGTH
      finished = true
      finishTimeMs = elapsedMs
    }

    return {
      ...s,
      position,
      events,
      finished,
      finishTimeMs,
      stepPhase: s.stepPhase + dtS * (6 + s.baseSpeed * 0.4),
    }
  })

  // Detect lead change
  const ranked = [...next]
    .filter(s => !s.finished)
    .sort((a, b) => b.position - a.position)
  const leader = ranked[0]?.id ?? null
  if (leader && previousLeaderId && leader !== previousLeaderId) {
    const who = next.find(s => s.id === leader)
    if (who) {
      notifications.push({
        id: `lead-${leader}-${notificationSeed}`,
        participantId: who.id,
        text: `${who.name} prend la tête !`,
        kind: 'lead',
      })
    }
  }

  return {
    states: next,
    notifications,
    allFinished: next.every(s => s.finished),
  }
}

/** Build sorted final results (winner first). Unfinished placed by position. */
export function finalRanking(states: RaceParticipantState[]) {
  const sorted = [...states].sort((a, b) => {
    if (a.finished && b.finished) {
      return (a.finishTimeMs ?? 0) - (b.finishTimeMs ?? 0)
    }
    if (a.finished) return -1
    if (b.finished) return 1
    return b.position - a.position
  })
  return sorted.map((s, i) => ({
    participantId: s.id,
    finishTimeMs: s.finishTimeMs ?? 0,
    position: i + 1,
  }))
}

export function currentLeaderId(states: RaceParticipantState[]): string | null {
  const active = states.filter(s => !s.finished)
  if (active.length === 0) {
    return states.reduce<RaceParticipantState | null>((best, s) => {
      if (!best) return s
      if ((s.finishTimeMs ?? Infinity) < (best.finishTimeMs ?? Infinity)) return s
      return best
    }, null)?.id ?? null
  }
  return active.reduce((leader, s) => (s.position > leader.position ? s : leader)).id
}
