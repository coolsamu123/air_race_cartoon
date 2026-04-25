import { useEffect, useRef } from 'react'
import { Howl } from 'howler'
import { useGameStore } from '../store/gameStore'

type SoundKey = 'correct' | 'race-start' | 'victory' | 'background'

const FILES: Record<SoundKey, string> = {
  correct: '/sounds/correct.mp3',
  'race-start': '/sounds/race-start.mp3',
  victory: '/sounds/victory.mp3',
  background: '/sounds/background-music.mp3',
}

const cache = new Map<SoundKey, Howl>()

const missing = new Set<SoundKey>()

function getHowl(key: SoundKey): Howl | null {
  if (missing.has(key)) return null
  const cached = cache.get(key)
  if (cached) return cached
  const howl = new Howl({
    src: [FILES[key]],
    volume: key === 'background' ? 0.3 : 0.7,
    loop: key === 'background',
    html5: key === 'background',
    preload: true,
    onloaderror: () => {
      // File missing in dev — flag it and never retry
      missing.add(key)
      cache.delete(key)
    },
  })
  cache.set(key, howl)
  return howl
}

/** Imperative sound trigger. Sounds respect the global mute state. */
export function useSound() {
  const muted = useGameStore(s => s.muted)
  const mutedRef = useRef(muted)

  useEffect(() => {
    mutedRef.current = muted
    const bg = cache.get('background')
    if (bg) bg.mute(muted)
  }, [muted])

  return {
    play: (key: SoundKey) => {
      if (mutedRef.current) return
      try {
        getHowl(key)?.play()
      } catch {
        /* ignore */
      }
    },
    stop: (key: SoundKey) => {
      try {
        cache.get(key)?.stop()
      } catch {
        /* ignore */
      }
    },
    ensureBackground: () => {
      try {
        const bg = getHowl('background')
        if (!bg) return
        bg.mute(mutedRef.current)
        if (!bg.playing()) bg.play()
      } catch {
        /* ignore */
      }
    },
  }
}
