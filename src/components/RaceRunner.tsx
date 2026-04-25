import { memo } from 'react'
import { Avatar } from './Avatar'

interface Props {
  folder: string
  level: number
  name: string
  laneColor: string
  positionPct: number
  stepPhase: number
  finished: boolean
  laneHeight: number
  trackPixelWidth: number
}

function RaceRunnerImpl({
  folder,
  level,
  name,
  laneColor,
  positionPct,
  stepPhase,
  finished,
  laneHeight,
  trackPixelWidth,
}: Props) {
  const x = (positionPct / 100) * (trackPixelWidth - 120)
  // bounce simulates running steps
  const bounce = Math.abs(Math.sin(stepPhase)) * 8
  const tilt = Math.sin(stepPhase) * 4

  return (
    <div
      className="absolute top-0 gpu"
      style={{
        transform: `translate3d(${x}px, 0, 0)`,
        width: 120,
        height: laneHeight,
      }}
    >
      <div
        className="relative h-full w-full"
        style={{
          transform: `translate3d(0, ${-bounce}px, 0) rotate(${tilt}deg)`,
          transformOrigin: 'center bottom',
        }}
      >
        <p
          className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 font-display text-xs tracking-wider text-white shadow-md"
          style={{ top: 0, background: laneColor }}
        >
          {name}
        </p>
        <div
          className="absolute bottom-2 left-1/2 h-3 w-16 -translate-x-1/2 rounded-[50%] bg-black/50 blur-sm"
        />
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2">
          <Avatar folder={folder} level={level} size={96} />
        </div>
        {finished && (
          <div
            className="absolute -top-2 left-1/2 -translate-x-1/2 animate-pulse rounded-full bg-[#F59E0B] px-2 py-1 text-xs font-black text-[#0f172a]"
          >
            ✓ ARRIVÉ
          </div>
        )}
      </div>
    </div>
  )
}

export const RaceRunner = memo(RaceRunnerImpl)
