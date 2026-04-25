import { useEffect, useRef, useState } from 'react'
import {
  currentLeaderId,
  finalRanking,
  initRaceState,
  stepRace,
  type RaceInput,
  type RaceNotification,
  type RaceParticipantState,
} from '../utils/raceLogic'

interface UseRaceOptions {
  inputs: RaceInput[]
  onFinish: (ranking: ReturnType<typeof finalRanking>) => void
  notificationsMax?: number
  notificationLifeMs?: number
}

interface RaceHookState {
  states: RaceParticipantState[]
  notifications: RaceNotification[]
  leaderId: string | null
  elapsedMs: number
  allFinished: boolean
}

export function useRaceAnimation({
  inputs,
  onFinish,
  notificationsMax = 4,
  notificationLifeMs = 2600,
}: UseRaceOptions): RaceHookState {
  const [statesCarrier, setStatesCarrier] = useState(() => initRaceState(inputs))
  const [notificationsCarrier, setNotificationsCarrier] = useState<RaceNotification[]>([])
  const [leaderCarrier, setLeaderCarrier] = useState<string | null>(null)
  const [elapsedCarrier, setElapsedCarrier] = useState(0)
  const [allFinished, setAllFinished] = useState(false)

  // Simulation state shared across StrictMode double-invocation
  const statesRef = useRef(statesCarrier)
  const notifsRef = useRef<Array<RaceNotification & { bornMs: number }>>([])
  const leaderRef = useRef<string | null>(null)
  const elapsedRef = useRef(0)
  const finishedRef = useRef(false)
  const seedRef = useRef(0)

  const onFinishRef = useRef(onFinish)
  useEffect(() => {
    onFinishRef.current = onFinish
  }, [onFinish])

  useEffect(() => {
    let raf = 0
    let alive = true
    let lastTs = performance.now()
    let lastPublishTs = 0

    const tick = (ts: number) => {
      if (!alive) return
      const dtMs = Math.min(50, ts - lastTs)
      lastTs = ts
      elapsedRef.current += dtMs

      const { states, notifications, allFinished: done } = stepRace(
        statesRef.current,
        {
          dtMs,
          elapsedMs: elapsedRef.current,
          previousLeaderId: leaderRef.current,
        },
        seedRef.current++
      )

      statesRef.current = states
      leaderRef.current = currentLeaderId(states)

      if (notifications.length) {
        const now = elapsedRef.current
        notifsRef.current = [
          ...notifsRef.current,
          ...notifications.map(n => ({ ...n, bornMs: now })),
        ].slice(-notificationsMax)
      }

      if (notifsRef.current.length) {
        const now = elapsedRef.current
        notifsRef.current = notifsRef.current.filter(
          n => now - n.bornMs < notificationLifeMs
        )
      }

      if (ts - lastPublishTs >= 33) {
        lastPublishTs = ts
        setStatesCarrier(states)
        setNotificationsCarrier(notifsRef.current.slice())
        setLeaderCarrier(leaderRef.current)
        setElapsedCarrier(elapsedRef.current)
      }

      if (done) {
        setStatesCarrier(states)
        setNotificationsCarrier(notifsRef.current.slice())
        setAllFinished(true)
        if (!finishedRef.current) {
          finishedRef.current = true
          const ranking = finalRanking(states)
          setTimeout(() => onFinishRef.current(ranking), 1200)
        }
        return
      }

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
    }
  }, [notificationsMax, notificationLifeMs])

  return {
    states: statesCarrier,
    notifications: notificationsCarrier,
    leaderId: leaderCarrier,
    elapsedMs: elapsedCarrier,
    allFinished,
  }
}
