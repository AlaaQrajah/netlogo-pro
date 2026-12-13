import { useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Microscope, Code2 } from 'lucide-react'
import { ANATOMY_STRUCTURES } from '../data/slidesData'
import {
  diagramPanelReveal,
  revealLateralItem,
  staggerContainer,
  KEYNOTE_EASE,
} from '../motion/cinematicMotion'

export default function AnatomyDiagramSlide() {
  const [selectedId, setSelectedId] = useState('spinal-cord')
  const active = ANATOMY_STRUCTURES.find((a) => a.id === selectedId) || ANATOMY_STRUCTURES[0]

  return (
    <motion.div
      variants={staggerContainer(0.1, 0.08)}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full"
    >
      {/* Interactive Annotated Real NetLogo Render */}
      <motion.div
        variants={diagramPanelReveal}
        className="lg:col-span-7 rounded-2xl bg-slate-900/85 border border-slate-700/80 p-3 flex flex-col gap-2"
      >
        <div className="flex items-center justify-between text-xs px-1">
          <span className="font-bold text-cyan-300 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            انقر على أي معلم تشريحي فوق الصورة الفعلية لـ NetLogo 7.0.4
          </span>
          <span className="font-mono text-[11px] text-slate-400">51 × 37 patches</span>
        </div>

        <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-[#0B1222]">
          <img
            src="/assets/render_v7_dark.png"
            alt="البنية التشريحية في NetLogo 7.0.4"
            className="w-full h-[300px] sm:h-[340px] object-contain"
          />

          {/* Interactive Hotspot Markers with staggered entrance */}
          {ANATOMY_STRUCTURES.map((item, i) => {
            const isSel = item.id === selectedId
            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: isSel ? 1.2 : 1 }}
                transition={{ delay: 0.35 + i * 0.04, duration: 0.4, ease: KEYNOTE_EASE }}
                onClick={() => setSelectedId(item.id)}
                style={{ left: `${item.anchorX}%`, top: `${item.anchorY}%` }}
                title={item.name}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full font-mono text-[11px] font-black flex items-center justify-center transition-colors cursor-pointer border ${
                  isSel
                    ? 'bg-white text-slate-950 border-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.85)] z-20'
                    : 'bg-slate-950/85 text-white border-white/60 hover:bg-slate-800 z-10'
                }`}
              >
                {i + 1}
              </motion.button>
            )
          })}
        </div>
      </motion.div>

      {/* Right: Selector Pills + Detail Card */}
      <motion.div variants={revealLateralItem(-24)} className="lg:col-span-5 flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-1.5">
          {ANATOMY_STRUCTURES.map((item, i) => {
            const isSel = item.id === selectedId
            return (
              <button
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`relative rounded-xl px-2 py-1.5 border text-right text-[11px] transition cursor-pointer flex items-center gap-1.5 ${
                  isSel
                    ? 'bg-cyan-500/20 border-cyan-400 text-white font-bold'
                    : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300">
                  {i + 1}
                </span>
                <span className="truncate">{item.name.split(' (')[0]}</span>
              </button>
            )
          })}
        </div>

        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 8, scale: 0.99 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.32, ease: KEYNOTE_EASE }}
          className="rounded-2xl bg-slate-900/90 border border-slate-700/80 p-4 flex-1 flex flex-col justify-between gap-3"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-black text-white">{active.name}</h3>
              <span
                className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                  active.zone === 'CNS'
                    ? 'bg-sky-500/15 border-sky-400/40 text-sky-300'
                    : 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                }`}
              >
                {active.zone === 'CNS' ? 'الجهاز المركزي CNS' : 'الجهاز الطرفي PNS'}
              </span>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 space-y-1">
              <div className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                <Microscope className="w-3.5 h-3.5" />
                الوظيفة الفيزيولوجية الحيوية
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{active.bioRole}</p>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 space-y-1">
              <div className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                <Code2 className="w-3.5 h-3.5" />
                التمثيل الفعلي في NetLogo 7.0.4
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{active.modelImpl}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-slate-800">
            <div className="rounded-lg bg-slate-950/80 px-2.5 py-1.5">
              <span className="text-slate-400 block text-[10px]">السلالة / الشكل</span>
              <span className="font-mono text-amber-300">{active.breed}</span>
            </div>
            <div className="rounded-lg bg-slate-950/80 px-2.5 py-1.5">
              <span className="text-slate-400 block text-[10px]">الإحداثيات في العالم</span>
              <span className="font-mono text-sky-300">{active.coords}</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
