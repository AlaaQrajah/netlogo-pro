import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronRight, ChevronLeft, Code2, Activity } from 'lucide-react'
import { REFLEX_STAGES } from '../data/slidesData'
import { KEYNOTE_EASE, revealUpItem, staggerContainer } from '../motion/cinematicMotion'

const COLOR_MAP = {
  amber: 'border-amber-400/50 bg-amber-500/15 text-amber-300',
  yellow: 'border-yellow-400/50 bg-yellow-500/15 text-yellow-300',
  orange: 'border-orange-400/50 bg-orange-500/15 text-orange-300',
  pink: 'border-pink-400/50 bg-pink-500/15 text-pink-300',
  cyan: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300',
  rose: 'border-rose-400/50 bg-rose-500/15 text-rose-300',
}

export default function ReflexStagesTimeline() {
  const [stepIdx, setStepIdx] = useState(0)
  const stage = REFLEX_STAGES[stepIdx]

  return (
    <motion.div
      variants={staggerContainer(0.1, 0.06)}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-3.5 w-full"
    >
      {/* Animated Neural Signal Progress Ribbon */}
      <motion.div variants={revealUpItem} className="relative h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-l from-amber-400 via-orange-400 to-cyan-400 rounded-full"
          animate={{ width: `${((stepIdx + 1) / REFLEX_STAGES.length) * 100}%` }}
          transition={{ duration: 0.55, ease: KEYNOTE_EASE }}
        />
      </motion.div>

      {/* 9-Stage Horizontal Selector */}
      <motion.div
        variants={staggerContainer(0.12, 0.035)}
        className="grid grid-cols-3 sm:grid-cols-9 gap-1.5"
      >
        {REFLEX_STAGES.map((st, idx) => {
          const isSel = idx === stepIdx
          return (
            <motion.button
              key={st.step}
              variants={revealUpItem}
              onClick={() => setStepIdx(idx)}
              className={`relative rounded-xl p-2 border text-right transition cursor-pointer flex flex-col justify-between gap-1 ${
                isSel
                  ? COLOR_MAP[st.color]
                  : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
              }`}
            >
              <span className="font-mono text-xs font-black">{st.step}</span>
              <span className="text-[11px] font-bold leading-tight line-clamp-2">{st.title}</span>
            </motion.button>
          )
        })}
      </motion.div>

      {/* Detailed Split Card for Active Stage */}
      <motion.div
        key={stage.step}
        initial={{ opacity: 0, y: 10, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.36, ease: KEYNOTE_EASE }}
        className="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <span
              className={`font-mono text-lg font-black px-3 py-1 rounded-xl border ${COLOR_MAP[stage.color]}`}
            >
              {stage.step}
            </span>
            <div>
              <h3 className="text-lg font-black text-white">{stage.title}</h3>
              <span className="text-xs text-slate-400">{stage.phase}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              disabled={stepIdx === 0}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 disabled:opacity-35 flex items-center gap-1 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" /> السابق
            </button>
            <button
              onClick={() => setStepIdx((i) => Math.min(REFLEX_STAGES.length - 1, i + 1))}
              disabled={stepIdx === REFLEX_STAGES.length - 1}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 disabled:opacity-35 flex items-center gap-1 cursor-pointer"
            >
              التالي <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-slate-950/70 border border-emerald-400/25 p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
              <Activity className="w-4 h-4" />
              الفيزيولوجيا الحيوية في هذه المحطة
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{stage.bioSummary}</p>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-cyan-400/25 p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-extrabold text-cyan-300">
                <Code2 className="w-4 h-4" />
                التنفيذ الفعلي في NetLogo
              </span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-amber-300">
                {stage.proc}
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{stage.codeSummary}</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
