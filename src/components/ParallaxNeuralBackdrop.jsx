import { motion, useReducedMotion } from 'framer-motion'
import { DEPTH_EASE, KEYNOTE_EASE } from '../motion/cinematicMotion'

export default function ParallaxNeuralBackdrop({ index, total }) {
  const reduced = useReducedMotion()
  const progress = Math.max(0.08, Math.min(1, (index + 1) / Math.max(1, total)))

  // Multi-speed parallax offsets per slide index (bounded safely within -inset-x-[450px])
  const farX = reduced ? 0 : -(index * 16)
  const midX = reduced ? 0 : -(index * 28)
  const nearX = reduced ? 0 : -(index * 42)

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0">
      {/* Layer 1 (Far): Deep Scientific Grid & Ambient Neuro Glows */}
      <motion.div
        animate={{ x: farX }}
        transition={{ duration: 1.15, ease: DEPTH_EASE }}
        className="absolute inset-y-0 -left-[450px] -right-[450px]"
      >
        <div
          className="absolute inset-0 opacity-[0.055]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #38BDF8 1px, transparent 1px), linear-gradient(to bottom, #38BDF8 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
        <div className="absolute -top-36 right-[10%] w-[520px] h-[520px] rounded-full bg-cyan-500/10 blur-[130px]" />
        <div className="absolute -bottom-40 left-[8%] w-[560px] h-[560px] rounded-full bg-indigo-500/14 blur-[140px]" />
      </motion.div>

      {/* Layer 2 (Mid): Continuous SVG Neural Pathway progressing with presentation */}
      <motion.div
        animate={{ x: midX }}
        transition={{ duration: 1.05, ease: KEYNOTE_EASE }}
        className="absolute inset-y-0 -left-[450px] -right-[450px] opacity-25"
      >
        <svg
          viewBox="0 0 1600 900"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <defs>
            <linearGradient id="neuralBgGrad" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FACC15" stopOpacity="0.45" />
              <stop offset="45%" stopColor="#FB923C" stopOpacity="0.45" />
              <stop offset="75%" stopColor="#22D3EE" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#EC4899" stopOpacity="0.45" />
            </linearGradient>
          </defs>

          {/* Faint base track */}
          <path
            d="M1550,240 C1280,220 1180,380 940,360 C700,340 620,520 390,480 C210,450 110,600 -80,580"
            fill="none"
            stroke="#1E293B"
            strokeWidth="2"
            strokeDasharray="6 8"
          />

          {/* Animated progressive neural signal path */}
          <motion.path
            d="M1550,240 C1280,220 1180,380 940,360 C700,340 620,520 390,480 C210,450 110,600 -80,580"
            fill="none"
            stroke="url(#neuralBgGrad)"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: progress }}
            transition={{ duration: reduced ? 0.2 : 1.0, ease: DEPTH_EASE }}
          />

          {/* Secondary ascending branch */}
          <motion.path
            d="M940,360 C840,260 720,160 540,95 C380,45 200,35 40,25"
            fill="none"
            stroke="#EC4899"
            strokeOpacity="0.28"
            strokeWidth="1.6"
            strokeDasharray="4 6"
            initial={false}
            animate={{ pathLength: Math.max(0.15, progress * 0.9) }}
            transition={{ duration: reduced ? 0.2 : 1.15, ease: DEPTH_EASE }}
          />
        </svg>
      </motion.div>

      {/* Layer 3 (Near): Subtle Floating Depth Nodes & Scale Ticks */}
      <motion.div
        animate={{ x: nearX }}
        transition={{ duration: 0.98, ease: KEYNOTE_EASE }}
        className="absolute inset-y-0 -left-[450px] -right-[450px] opacity-20"
      >
        <div className="absolute top-[18%] right-[18%] w-2 h-2 rounded-full bg-yellow-400/70 blur-[1px]" />
        <div className="absolute top-[62%] right-[36%] w-2.5 h-2.5 rounded-full bg-cyan-400/60 blur-[1px]" />
        <div className="absolute top-[30%] left-[26%] w-2 h-2 rounded-full bg-pink-400/60 blur-[1px]" />
        <div className="absolute bottom-[22%] left-[18%] w-1.5 h-1.5 rounded-full bg-amber-300/70" />
      </motion.div>
    </div>
  )
}
