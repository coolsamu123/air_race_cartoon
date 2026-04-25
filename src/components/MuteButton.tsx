import { useGameStore } from '../store/gameStore'

export function MuteButton() {
  const muted = useGameStore(s => s.muted)
  const toggleMute = useGameStore(s => s.toggleMute)

  return (
    <button
      type="button"
      onClick={toggleMute}
      aria-label={muted ? 'Activer le son' : 'Couper le son'}
      className="fixed top-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-xl backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/15"
    >
      {muted ? '🔇' : '🔊'}
    </button>
  )
}
