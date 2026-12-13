import { useState } from 'react'
import { motion } from 'framer-motion'
import { Layers, FileCode2, Cpu, Sparkles, CheckCircle2 } from 'lucide-react'
import { CODE_LAYERS } from '../data/slidesData'
import {
  KEYNOTE_EASE,
  revealLateralItem,
  revealUpItem,
  staggerContainer,
} from '../motion/cinematicMotion'

export default function ArchitectureView() {
  const [selectedId, setSelectedId] = useState('layer-5')
  const active = CODE_LAYERS.find((l) => l.id === selectedId) || CODE_LAYERS[0]

  return (
    <motion.div
      variants={staggerContainer(0.1, 0.08)}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 w-full items-stretch"
    >
      {/* Left: Dual-Version Comparison & Python Generator */}
      <motion.div
        variants={revealLateralItem(26)}
        className="lg:col-span-5 rounded-2xl bg-slate-900/85 border border-sky-400/20 p-4 flex flex-col justify-between gap-3"
      >
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-cyan-300 mb-1.5">
            <FileCode2 className="w-4 h-4" />
            تطابق المنطق البرمجي بين الإصدارين
          </div>
          <h3 className="text-base font-black text-white mb-1.5">
            مولّد <span className="font-mono text-amber-300">build_model.py</span> وإصدارا NetLogo
          </h3>
          <p className="text-xs leading-relaxed text-slate-300">
            يبني المولّد 16 شكلاً متجهياً على شبكة <span className="font-mono">0..300</span>. يتطابق الكود التنفيذي في ملفي المشروع بنسبة{' '}
            <span className="font-mono text-emerald-300 font-bold">100%</span> (<span className="font-mono">1,023</span> سطراً تنفيذياً غير تعليقي، و<span className="font-mono">40</span> إجراءً).
          </p>
        </div>

        <div className="space-y-2">
          <div className="rounded-xl bg-cyan-500/10 border border-cyan-400/40 p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-cyan-300">Spinal_Reflex_Arc_7.0.4.nlogox</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                <CheckCircle2 className="w-3 h-3" /> النشط
              </span>
            </div>
            <div className="text-[11px] text-slate-300 mt-1 leading-relaxed">
              صيغة XML حديثة • 4 تجارب BehaviorSpace مدمجة • الافتراضي: <span className="font-mono">1.15x</span>، شدة <span className="font-mono">10</span>، مظهر <span className="font-mono">داكن عصبي</span>.
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-amber-300">Spinal_Reflex_Arc.nlogo</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                <Cpu className="w-3 h-3" /> 6.3.0
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1 leading-relaxed">
              صيغة `.nlogo` الكلاسيكية • ألوان ARGB • الافتراضي: <span className="font-mono">1.0x</span>، شدة <span className="font-mono">7</span>، مظهر <span className="font-mono">فاتح طبي</span>.
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/70 border border-slate-800 px-3 py-2 flex items-center justify-between text-[11px]">
          <span className="text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            منع تداخل الدورات المتتالية:
          </span>
          <span className="font-mono text-cyan-300">event-id + origin-contact-tick</span>
        </div>
      </motion.div>

      {/* Right: 5 Interactive Layers */}
      <motion.div variants={revealLateralItem(-24)} className="lg:col-span-7 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
          <Layers className="w-4 h-4 text-sky-400" />
          البنية الطبقية في الشيفرة (انقر لاستكشاف السلالات والإجراءات):
        </div>

        <motion.div variants={staggerContainer(0.14, 0.05)} className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {CODE_LAYERS.map((layer) => {
            const isSel = layer.id === selectedId
            return (
              <motion.button
                key={layer.id}
                variants={revealUpItem}
                onClick={() => setSelectedId(layer.id)}
                className={`relative rounded-xl p-2.5 border text-right transition cursor-pointer ${
                  isSel
                    ? 'border-sky-400 text-white shadow-lg shadow-sky-500/10'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                {isSel && (
                  <motion.span
                    layoutId="activeArchLayer"
                    transition={{ duration: 0.35, ease: KEYNOTE_EASE }}
                    className="absolute inset-0 rounded-xl bg-sky-500/20 -z-0"
                  />
                )}
                <div className="relative z-10 font-mono text-xs font-bold text-cyan-300 mb-0.5">{layer.num}</div>
                <div className="relative z-10 text-xs font-bold leading-snug">{layer.name}</div>
              </motion.button>
            )
          })}
        </motion.div>

        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 8, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.32, ease: KEYNOTE_EASE }}
          className="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-4 flex-1 flex flex-col justify-between gap-3"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h4 className="text-base font-extrabold text-white">{active.name}</h4>
              <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border ${active.color}`}>
                {active.eng}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{active.summary}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {active.items.map((sym) => (
              <div
                key={sym}
                className="rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2 font-mono text-[11px] text-sky-200"
              >
                {sym}
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
