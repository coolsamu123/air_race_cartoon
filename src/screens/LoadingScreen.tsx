import { motion } from 'framer-motion'

interface Props {
  loaded: number
  total: number
}

export function LoadingScreen({ loaded, total }: Props) {
  const pct = total === 0 ? 0 : Math.round((loaded / total) * 100)

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-[#0F172A]">
      <motion.div
        className="absolute inset-0 opacity-60"
        initial={{ backgroundPosition: '0% 0%' }}
        animate={{ backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        style={{
          backgroundImage:
            'radial-gradient(ellipse at 20% 30%, rgba(124,58,237,0.35), transparent 50%), radial-gradient(ellipse at 80% 70%, rgba(16,185,129,0.25), transparent 50%), radial-gradient(ellipse at 50% 50%, rgba(245,158,11,0.18), transparent 60%)',
          backgroundSize: '200% 200%',
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-10 px-6">
        <motion.h1
          className="font-display text-7xl md:text-9xl tracking-wide select-none"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: [0.95, 1.02, 0.95], opacity: 1 }}
          transition={{
            opacity: { duration: 0.6 },
            scale: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
          }}
        >
          <span className="bg-gradient-to-r from-[#F59E0B] via-[#EC4899] to-[#7C3AED] bg-clip-text text-transparent">
            MUSCLE
          </span>
          <span className="text-white">RACE</span>
        </motion.h1>

        <div className="flex w-[min(420px,80vw)] flex-col items-center gap-3">
          <div className="h-3 w-full overflow-hidden rounded-full bg-white/10 backdrop-blur-sm">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-[#10B981] via-[#F59E0B] to-[#7C3AED]"
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            />
          </div>
          <p className="font-sans text-sm tracking-wider text-white/70">
            {loaded} / {total} · {pct}%
          </p>
        </div>

        <motion.p
          className="font-sans text-xs uppercase tracking-[0.4em] text-white/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          Échauffement en cours…
        </motion.p>
      </div>
    </div>
  )
}
