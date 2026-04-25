import { memo } from 'react'

interface Props {
  cameraOffset: number
  trackPixelWidth: number
}

/**
 * Parallax SVG backdrop. Uses 3 layers at different scroll speeds.
 * cameraOffset is the camera's translateX in pixels (negative when moved right).
 */
function RaceBackgroundImpl({ cameraOffset, trackPixelWidth }: Props) {
  const layer1 = cameraOffset * 0.15 // far
  const layer2 = cameraOffset * 0.45 // mid
  const layer3 = cameraOffset * 0.85 // near
  const bgWidth = trackPixelWidth + 1200

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* sky */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, #1e1b4b 0%, #4c1d95 35%, #831843 70%, #f59e0b 100%)',
        }}
      />

      {/* distant mountains */}
      <svg
        className="absolute bottom-[18%] h-[40%]"
        style={{ transform: `translate3d(${layer1}px, 0, 0)`, width: bgWidth, left: 0 }}
        viewBox={`0 0 ${bgWidth} 300`}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="mtn1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <path
          d={mountainPath(bgWidth, 300, 6, 0.45)}
          fill="url(#mtn1)"
          opacity="0.8"
        />
      </svg>

      {/* clouds mid */}
      <svg
        className="absolute top-[10%] h-[30%]"
        style={{ transform: `translate3d(${layer2}px, 0, 0)`, width: bgWidth, left: 0 }}
        viewBox={`0 0 ${bgWidth} 200`}
        preserveAspectRatio="none"
      >
        {cloudPositions(bgWidth).map(([cx, cy, r], i) => (
          <g key={i} opacity="0.3">
            <circle cx={cx} cy={cy} r={r} fill="#f1f5f9" />
            <circle cx={cx + r * 0.8} cy={cy + r * 0.2} r={r * 0.8} fill="#f1f5f9" />
            <circle cx={cx - r * 0.8} cy={cy + r * 0.3} r={r * 0.7} fill="#f1f5f9" />
          </g>
        ))}
      </svg>

      {/* near hills */}
      <svg
        className="absolute bottom-[10%] h-[25%]"
        style={{ transform: `translate3d(${layer3}px, 0, 0)`, width: bgWidth, left: 0 }}
        viewBox={`0 0 ${bgWidth} 200`}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="mtn2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6d28d9" />
            <stop offset="100%" stopColor="#312e81" />
          </linearGradient>
        </defs>
        <path d={mountainPath(bgWidth, 200, 12, 0.55)} fill="url(#mtn2)" />
      </svg>

      {/* ground gradient */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[10%]"
        style={{
          background: 'linear-gradient(to bottom, rgba(15,23,42,0.3), rgba(15,23,42,0.95))',
        }}
      />
    </div>
  )
}

function mountainPath(width: number, height: number, peaks: number, jitter: number): string {
  const points: [number, number][] = []
  const step = width / peaks
  for (let i = 0; i <= peaks; i++) {
    const x = i * step
    const seed = Math.sin(i * 1.37) * 0.5 + 0.5
    const y = height * (0.1 + (1 - seed) * jitter)
    points.push([x, y])
  }
  const d =
    `M 0 ${height} ` +
    points.map(([x, y], i) => (i === 0 ? `L ${x} ${y}` : `L ${x} ${y}`)).join(' ') +
    ` L ${width} ${height} Z`
  return d
}

function cloudPositions(width: number): Array<[number, number, number]> {
  const clouds: Array<[number, number, number]> = []
  const count = Math.ceil(width / 260)
  for (let i = 0; i < count; i++) {
    const x = i * 260 + (Math.sin(i * 7.13) * 80)
    const y = 30 + ((i * 37) % 80)
    const r = 18 + ((i * 11) % 14)
    clouds.push([x, y, r])
  }
  return clouds
}

export const RaceBackground = memo(RaceBackgroundImpl)
