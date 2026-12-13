import { motion } from 'framer-motion'
import { FlaskConical, Calculator } from 'lucide-react'
import { BEHAVIORSPACE_EXPERIMENTS, SPEED_SWEEP_VERIFIED } from '../data/slidesData'
import {
  KEYNOTE_EASE,
  DEPTH_EASE,
  revealLateralItem,
  revealUpItem,
  staggerContainer,
} from '../motion/cinematicMotion'

export default function BehaviorSpaceView() {
  return (
    <motion.div
      variants={staggerContainer(0.1, 0.08)}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full"
    >
      {/* Left: 4 XML BehaviorSpace Experiments */}
      <motion.div variants={staggerContainer(0.12, 0.07)} className="lg:col-span-6 flex flex-col gap-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-cyan-300 flex items-center gap-1.5">
            <FlaskConical className="w-4 h-4" />
            التجارب الأربع المدمجة في Spinal_Reflex_Arc_7.0.4.nlogox
          </span>
        </div>

        <div className="space-y-2">
          {BEHAVIORSPACE_EXPERIMENTS.map((exp) => (
            <motion.div
              key={exp.name}
              variants={revealUpItem}
              className="rounded-xl bg-slate-900/85 border border-slate-700/80 p-3 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-white">{exp.name}</span>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-300">
                  timeLimit = {exp.timeLimit} ticks
                </span>
              </div>
              <div className="text-[11px] text-slate-400">{exp.setupNote}</div>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {exp.metrics.map((m) => (
                  <span
                    key={m.label}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-cyan-200"
                  >
                    {m.label}: <strong className="text-white">{m.val}</strong>
                  </span>
                ))}
              </div>
              <div className="text-[11px] text-emerald-300">{exp.insight}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Right: Speed Comparison Bars + Exact Math Derivation */}
      <motion.div variants={revealLateralItem(-26)} className="lg:col-span-6 flex flex-col gap-3">
        <div className="rounded-2xl bg-slate-900/85 border border-sky-400/20 p-4 space-y-3 flex-1">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-white">مقارنة زمن المنعكس مقابل وصول الدماغ</h3>
            <span className="font-mono text-[11px] text-cyan-300">0.45 ms / tick</span>
          </div>

          <div className="space-y-2.5">
            {SPEED_SWEEP_VERIFIED.map((row, rIdx) => (
              <div key={row.label} className="space-y-1">
                <div className="flex flex-wrap justify-between text-[11px] gap-1">
                  <span className="font-bold text-white">{row.label}</span>
                  <span className="text-slate-400">{row.note}</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] w-14 text-cyan-300">المنعكس</span>
                    <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(row.reflex / 100) * 100}%` }}
                        transition={{ duration: 0.9, delay: 0.25 + rIdx * 0.08, ease: DEPTH_EASE }}
                        className="h-full bg-gradient-to-l from-cyan-400 to-sky-500 rounded-full"
                      />
                    </div>
                    <span className="font-mono text-[11px] w-16 text-left text-cyan-200">{row.reflex} ms</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] w-14 text-pink-300">الدماغ</span>
                    <div className="flex-1 h-2.5 rounded-full bg-slate-800 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${((row.brain || row.brainActual) / 100) * 100}%` }}
                        transition={{ duration: 1.0, delay: 0.32 + rIdx * 0.08, ease: KEYNOTE_EASE }}
                        className={`h-full rounded-full ${
                          row.brain
                            ? 'bg-gradient-to-l from-pink-400 to-fuchsia-500'
                            : 'bg-pink-500/40 border border-dashed border-pink-400'
                        }`}
                      />
                    </div>
                    <span className="font-mono text-[11px] w-16 text-left text-pink-200">
                      {row.brain ? `${row.brain} ms` : '0 (94.95*)'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/80 border border-amber-400/25 p-3 text-xs text-slate-300 space-y-1">
          <div className="font-bold text-amber-300 flex items-center gap-1.5">
            <Calculator className="w-3.5 h-3.5" />
            الاشتقاق الرياضي الدقيق من الإحداثيات
          </div>
          <p className="text-[11px] leading-relaxed">
            أطوال المسارات الهندسية: الحسّي <span className="font-mono text-white">34.04</span> + البيني{' '}
            <span className="font-mono text-white">4.05</span> + الحركي <span className="font-mono text-white">34.05</span> ≈{' '}
            <span className="font-mono text-cyan-300">72.14</span> رقعة، ومسار الدماغ <span className="font-mono text-white">11.03</span>{' '}
            رقعة بسرعة <span className="font-mono text-pink-300">0.12×</span>. تُصفَّر الخطوة المتبقية عند المشبكين، لذا يبلغ الفارق الزمني{' '}
            <span className="font-mono text-emerald-300">20.7 – 23.4 ms</span> لصالح القوس الشوكية.
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}
