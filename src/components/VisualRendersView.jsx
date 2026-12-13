import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Sun, Moon, Activity, ShieldAlert, Eye } from 'lucide-react'
import {
  DEPTH_EASE,
  KEYNOTE_EASE,
  diagramPanelReveal,
  revealUpItem,
  staggerContainer,
} from '../motion/cinematicMotion'

const RENDERS = [
  {
    id: 'dark',
    title: 'المظهر الداكن العصبي (العبور عبر العصبون البيني)',
    badge: 'داكن عصبي',
    icon: Moon,
    src: '/assets/render_v7_dark.png',
    details:
      'يعرض لحظة وصول السيال الحسّي إلى القرن الخلفي، توهّج المشبك الخلفي بالوردي/البرتقالي، انتقال السيال عبر العصبون البيني نحو القرن الأمامي، مع تدرّج إضاءة خلف النخاع.',
    points: [
      'أثر السيال (trails) يتلاشى بلطف نحو لون الخلفية الداكنة (#141C30).',
      'بدء تصاعد المسار الوردي للدماغ بالتوازي مع القوس الشوكية.',
      'تُعد هذه السمة هي الافتراضية في Spinal_Reflex_Arc_7.0.4.nlogox.',
    ],
  },
  {
    id: 'light',
    title: 'المظهر الفاتح الطبي (التوصيل الحسّي الوارد)',
    badge: 'فاتح طبي',
    icon: Sun,
    src: '/assets/render_v7_light.png',
    details:
      'تبديل فوري عبر apply-theme إلى خلفية طبية ناصعة (#F8FBFF) مع تكييف ألوان الكبسولات والأسهم وتلاشي ذيل السيال نحو الأبيض لمنع ظهور أي نقاط داكنة.',
    points: [
      'إضاءة سهم التدفق الحسّي العلوي باللون الأصفر عند نشاط المرحلة الحسية.',
      'وضوح تباين الألياف الخضراء والبنفسجية فوق الغلاف البني.',
      'السمة الافتراضية في ملف NetLogo 6.3.0 الكلاسيكي.',
    ],
  },
  {
    id: 'reflex',
    title: 'ذروة الاستجابة الحركية وانقباض العضلة',
    badge: 'انقباض العضلة',
    icon: Activity,
    src: '/assets/render_v7_reflex.png',
    details:
      'لحظة وصول السيال السماوي عبر الجذر الأمامي إلى الوصل العصبي العضلي: تنتفخ العضلة وتقصر (real-muscle-100) وتُزاح كتلة الجلد (+2.3c, -1.7c) بعيداً عن الشوكة.',
    points: [
      'استمرار صعود إشارة الدماغ الوردية ببطء (12% سرعة) بعد بدء السحب.',
      'توهّج سهم الاتجاه الحركي باللون السماوي.',
      'بقاء الليف الحسّي الأخضر متصلاً بالجلد بفضل skin-nerve-anchors.',
    ],
  },
  {
    id: 'lesion',
    title: 'محاكاة انقطاع العصبون البيني (علامة X الحمراء)',
    badge: 'انقطاع البيني',
    icon: ShieldAlert,
    src: '/assets/render_v7_lesion.png',
    details:
      'عند تعطيل مفتاح «عصبون-بيني-سليم» تختفي ألياف العصبون البيني تلقائياً وتظهر علامة X الحمراء عند (-10.55, 0.7) داخل المادة الرمادية، ويتوقف السيال عند القرن الخلفي.',
    points: [
      'عدم انقباض العضلة وبقاء reflex-count = 0.',
      'تنسحب الشوكة للأعلى وتعرض الحالة: «انقطاع العصبون البيني — لا منعكس».',
      'ملاحظة القيد البرمجي: في هذا الوضع لا يُطلَق مسار الدماغ أيضاً.',
    ],
  },
]

export default function VisualRendersView() {
  const [activeId, setActiveId] = useState('dark')
  const active = RENDERS.find((r) => r.id === activeId) || RENDERS[0]

  return (
    <motion.div
      variants={staggerContainer(0.1, 0.08)}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full"
    >
      {/* Selector Column */}
      <motion.div variants={staggerContainer(0.12, 0.06)} className="lg:col-span-4 flex flex-col gap-2.5 justify-between">
        <div className="space-y-2">
          {RENDERS.map((r) => {
            const Icon = r.icon
            const isSel = r.id === activeId
            return (
              <motion.button
                key={r.id}
                variants={revealUpItem}
                onClick={() => setActiveId(r.id)}
                className={`relative w-full rounded-xl p-3 border text-right transition cursor-pointer flex items-start gap-2.5 ${
                  isSel
                    ? 'border-cyan-400 text-white shadow-lg shadow-cyan-500/10'
                    : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {isSel && (
                  <motion.span
                    layoutId="activeRenderCard"
                    transition={{ duration: 0.36, ease: KEYNOTE_EASE }}
                    className="absolute inset-0 rounded-xl bg-cyan-500/15"
                  />
                )}
                <div className={`relative z-10 p-2 rounded-lg shrink-0 ${isSel ? 'bg-cyan-400 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="relative z-10 min-w-0">
                  <div className="text-xs font-extrabold">{r.badge}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{r.title}</div>
                </div>
              </motion.button>
            )
          })}
        </div>

        <motion.div
          key={active.id + '-info'}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: KEYNOTE_EASE }}
          className="rounded-xl bg-slate-900/90 border border-slate-700/80 p-3.5 space-y-2"
        >
          <div className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" />
            تحليل اللقطة المختارة
          </div>
          <p className="text-xs text-slate-200 leading-relaxed">{active.details}</p>
          <ul className="space-y-1 text-[11px] text-slate-300 pt-1">
            {active.points.map((pt) => (
              <li key={pt} className="flex items-start gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </motion.div>

      {/* Main Real NetLogo Screenshot */}
      <motion.div
        variants={diagramPanelReveal}
        className="lg:col-span-8 rounded-2xl bg-slate-900/85 border border-slate-700/80 p-3 flex flex-col justify-between gap-2"
      >
        <div className="flex items-center justify-between text-xs px-1">
          <span className="font-bold text-white">{active.title}</span>
          <span className="font-mono text-[11px] text-slate-400">NetLogo 7.0.4 Render</span>
        </div>
        <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 flex-1 flex items-center justify-center min-h-[340px]">
          <AnimatePresence mode="wait">
            <motion.img
              key={active.id}
              src={active.src}
              alt={active.title}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.42, ease: DEPTH_EASE }}
              className="w-full max-h-[385px] object-contain"
            />
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  )
}
