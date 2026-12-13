import { useState } from 'react'
import { motion } from 'framer-motion'
import { Layers, FileCode2, Cpu, ArrowLeftRight, Sparkles } from 'lucide-react'
import { CODE_LAYERS } from '../data/slidesData'

export default function ArchitectureView() {
  const [selectedId, setSelectedId] = useState('layer-2')
  const active = CODE_LAYERS.find((l) => l.id === selectedId) || CODE_LAYERS[0]

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 w-full items-stretch">
      {/* Left: Python Build Pipeline */}
      <div className="lg:col-span-5 rounded-2xl bg-slate-900/80 border border-sky-400/20 p-5 flex flex-col justify-between gap-4 backdrop-blur-xl">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-cyan-300 mb-2">
            <FileCode2 className="w-4 h-4" />
            مصدر الحقيقة الموحد (Build Pipeline)
          </div>
          <h3 className="text-lg font-extrabold text-white mb-2">
            مولّد <span className="font-mono text-amber-300">build_model.py</span> ثنائي الإصدار
          </h3>
          <p className="text-xs leading-relaxed text-slate-300">
            يبني 16 شكلاً متجهياً تشريحياً على شبكة <span className="font-mono">0..300</span> ويحوّل ألوانها ومنسق واجهاتها تلقائياً ليتوافق مع صيغتي NetLogo 7.0.4 و6.3.0 دون أي تكرار.
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="rounded-xl bg-cyan-500/10 border border-cyan-400/30 p-3 flex items-center justify-between">
            <div>
              <div className="font-mono text-xs font-bold text-cyan-300">Spinal_Reflex_Arc_7.0.4.nlogox</div>
              <div className="text-[11px] text-slate-300 mt-0.5">
                XML حديث + ألوان RGBA + قياسات 40/50/60 + 4 تجارب BehaviorSpace مدمجة
              </div>
            </div>
            <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
          </div>

          <div className="flex justify-center">
            <ArrowLeftRight className="w-4 h-4 text-slate-500 rotate-90" />
          </div>

          <div className="rounded-xl bg-slate-800/70 border border-slate-700 p-3 flex items-center justify-between">
            <div>
              <div className="font-mono text-xs font-bold text-amber-300">Spinal_Reflex_Arc.nlogo</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                صيغة قياسية لـ NetLogo 6.3.0 بترميز ألوان ARGB وأبعاد كلاسيكية
              </div>
            </div>
            <Cpu className="w-4 h-4 text-amber-300 shrink-0" />
          </div>
        </div>
      </div>

      {/* Right: 5 Interactive Layers */}
      <div className="lg:col-span-7 flex flex-col gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
          <Layers className="w-4 h-4 text-sky-400" />
          انقر على أي طبقة معمارية لاستكشاف دوالها وسلالاتها:
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {CODE_LAYERS.map((layer) => {
            const isSel = layer.id === selectedId
            return (
              <button
                key={layer.id}
                onClick={() => setSelectedId(layer.id)}
                className={`rounded-xl p-2.5 border text-right transition relative cursor-pointer ${
                  isSel
                    ? 'bg-sky-500/20 border-sky-400 text-white shadow-lg shadow-sky-500/10'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                }`}
              >
                <div className="font-mono text-xs font-bold text-cyan-300 mb-1">{layer.num}</div>
                <div className="text-xs font-bold leading-snug">{layer.name}</div>
              </button>
            )
          })}
        </div>

        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-5 flex-1 flex flex-col justify-between gap-4"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h4 className="text-base font-extrabold text-white">{active.name}</h4>
              <span className={`text-xs font-mono px-2.5 py-0.5 rounded-full border ${active.color}`}>
                {active.eng}
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{active.summary}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {active.items.map((sym) => (
              <div
                key={sym}
                className="rounded-lg bg-slate-950/80 border border-slate-800 px-3 py-2 font-mono text-xs text-sky-200"
              >
                {sym}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
