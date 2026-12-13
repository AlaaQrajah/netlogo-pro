import { useEffect, useState, useCallback } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import {
  ChevronRight,
  ChevronLeft,
  Maximize2,
  Minimize2,
  LayoutGrid,
  BookOpenText,
  GraduationCap,
  Microscope,
  FlaskConical,
  AlertTriangle,
  CheckCircle2,
  HelpCircle,
  Sparkles,
  Rocket,
  X,
} from 'lucide-react'
import {
  SLIDES_META,
  BIO_VS_MODEL,
  DEFENSE_QA,
} from './data/slidesData'
import {
  KEYNOTE_EASE,
  DEPTH_EASE,
  SLIDE_ARCHETYPE,
  getSlideStageVariants,
  staggerContainer,
  revealUpItem,
  revealLateralItem,
  diagramPanelReveal,
} from './motion/cinematicMotion'
import ParallaxNeuralBackdrop from './components/ParallaxNeuralBackdrop'
import AnatomyDiagramSlide from './components/AnatomyDiagramSlide'
import ReflexStagesTimeline from './components/ReflexStagesTimeline'
import InteractiveReflexLab from './components/InteractiveReflexLab'
import VisualRendersView from './components/VisualRendersView'
import BehaviorSpaceView from './components/BehaviorSpaceView'
import ArchitectureView from './components/ArchitectureView'

function DefenseQaPanel() {
  const [openIdx, setOpenIdx] = useState(0)
  return (
    <motion.div variants={staggerContainer(0.14, 0.06)} initial="hidden" animate="visible" className="space-y-2">
      {DEFENSE_QA.map((item, idx) => {
        const isOpen = idx === openIdx
        return (
          <motion.div
            key={item.q}
            variants={revealUpItem}
            className={`rounded-xl border transition-colors ${
              isOpen
                ? 'bg-slate-900/95 border-cyan-400/50'
                : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
            }`}
          >
            <button
              onClick={() => setOpenIdx(idx)}
              className="w-full px-3.5 py-2.5 text-right flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="text-xs font-extrabold text-white flex items-center gap-2">
                <HelpCircle className={`w-4 h-4 shrink-0 ${isOpen ? 'text-cyan-400' : 'text-slate-500'}`} />
                {item.q}
              </span>
              <span className="font-mono text-[10px] text-slate-400 shrink-0">
                {isOpen ? 'مفتوح' : 'عرض'}
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: KEYNOTE_EASE }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-3 pt-1.5 text-xs text-slate-300 leading-relaxed border-t border-slate-800/80">
                    {item.a}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )
      })}
    </motion.div>
  )
}

function PresentationDeck() {
  // Pair index + direction atomically so rapid clicks never desync exit direction
  const [{ index, direction }, setNav] = useState({ index: 0, direction: 1 })
  const [showNotes, setShowNotes] = useState(false)
  const [showGrid, setShowGrid] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const reducedMotion = useReducedMotion()
  const total = SLIDES_META.length
  const current = SLIDES_META[index]
  const archetype = SLIDE_ARCHETYPE[current.id] || 'anatomy'
  const stageVariants = getSlideStageVariants(archetype, reducedMotion)

  const goNext = useCallback(() => {
    setNav((prev) => {
      if (prev.index >= total - 1) return prev
      return { index: prev.index + 1, direction: 1 }
    })
  }, [total])

  const goPrev = useCallback(() => {
    setNav((prev) => {
      if (prev.index <= 0) return prev
      return { index: prev.index - 1, direction: -1 }
    })
  }, [])

  const jumpTo = useCallback((target) => {
    setNav((prev) => ({
      index: target,
      direction: target >= prev.index ? 1 : -1,
    }))
    setShowGrid(false)
  }, [])

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {})
    } else {
      document.exitFullscreen?.().catch(() => {})
    }
  }, [])

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  useEffect(() => {
    const handleKey = (e) => {
      const tag = e.target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'ArrowLeft' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowRight' || e.key === 'PageUp') {
        e.preventDefault()
        goPrev()
      } else if (e.key === 'g' || e.key === 'G') {
        e.preventDefault()
        setShowGrid((v) => !v)
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        setShowNotes((v) => !v)
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault()
        toggleFullscreen()
      } else if (e.key === 'Escape') {
        setShowGrid(false)
        setShowNotes(false)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [goNext, goPrev, toggleFullscreen])

  const renderSlideBody = () => {
    switch (current.id) {
      case 'hero':
        return (
          <motion.div
            variants={staggerContainer(0.08, 0.08)}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
          >
            <div className="lg:col-span-7 space-y-5 text-right">
              <motion.div
                variants={revealUpItem}
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-bold"
              >
                <Sparkles className="w-3.5 h-3.5" />
                عرض أكاديمي لمشروع المحاكاة — NetLogo 7.0.4 (النشط) &amp; 6.3.0
              </motion.div>

              <motion.h1
                variants={revealUpItem}
                className="text-3xl sm:text-5xl font-black leading-tight text-white"
              >
                القوس الانعكاسية الشوكية
                <span className="block text-xl sm:text-3xl font-extrabold mt-2 text-amber-300">
                  تحليل فيزيولوجي ومعماري لمحاكاة الفعل المنعكس
                </span>
              </motion.h1>

              <motion.p
                variants={revealUpItem}
                className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl"
              >
                دراسة وتوثيق علمي وبرمجي لنموذج{' '}
                <span className="font-mono text-cyan-300">Spinal_Reflex_Arc_7.0.4.nlogox</span>: كيف تستجيب القوس الشوكية للمنبّه المؤلم، وكيف نُقارن بدقة بين الفيزيولوجيا الحقيقية والتبسيطات الخوارزمية في النموذج.
              </motion.p>

              {/* Animated Neural Arc Divider */}
              <motion.div variants={revealUpItem} className="w-full max-w-md h-4">
                <svg viewBox="0 0 360 16" className="w-full h-full">
                  <motion.path
                    d="M355,8 C270,2 210,14 140,8 C80,3 35,12 5,8"
                    fill="none"
                    stroke="url(#heroSignal)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2, delay: 0.35, ease: DEPTH_EASE }}
                  />
                  <defs>
                    <linearGradient id="heroSignal" x1="100%" y1="0%" x2="0%" y2="0%">
                      <stop offset="0%" stopColor="#FACC15" />
                      <stop offset="50%" stopColor="#FB923C" />
                      <stop offset="100%" stopColor="#22D3EE" />
                    </linearGradient>
                  </defs>
                </svg>
              </motion.div>

              <motion.div
                variants={staggerContainer(0.28, 0.06)}
                className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1"
              >
                {[
                  { label: 'زمن المنعكس (1.0x)', val: '33.3 ms', sub: '74 خطوة', col: 'text-cyan-300' },
                  { label: 'إدراك الدماغ (1.0x)', val: '56.7 ms', sub: '126 خطوة', col: 'text-pink-400' },
                  { label: 'افتراضي 7.0.4 (1.15x)', val: '28.35 ms', sub: 'مقابل 49.05 ms', col: 'text-amber-300' },
                  { label: 'الهندسة البرمجية', val: '17 / 40', sub: 'سلالة / إجراءً', col: 'text-emerald-300' },
                ].map((stat) => (
                  <motion.div
                    key={stat.label}
                    variants={revealUpItem}
                    className="rounded-xl bg-slate-900/80 border border-slate-700/80 p-3"
                  >
                    <div className={`text-xl font-black font-mono ${stat.col}`}>{stat.val}</div>
                    <div className="text-[11px] font-bold text-slate-200 mt-0.5">{stat.label}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{stat.sub}</div>
                  </motion.div>
                ))}
              </motion.div>
            </div>

            <motion.div
              variants={diagramPanelReveal}
              className="lg:col-span-5 rounded-2xl bg-slate-900/85 border border-slate-700/80 p-3 space-y-2 shadow-2xl"
            >
              <img
                src="/assets/render_v7_dark.png"
                alt="معاينة NetLogo 7.0.4"
                className="w-full h-[270px] object-contain rounded-xl bg-slate-950"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
                <span>لقطة فعلية من بيئة NetLogo 7.0.4</span>
                <button
                  onClick={() => jumpTo(4)}
                  className="text-cyan-300 font-bold hover:underline cursor-pointer"
                >
                  فتح المختبر التفاعلي ←
                </button>
              </div>
            </motion.div>
          </motion.div>
        )

      case 'anatomy':
        return <AnatomyDiagramSlide />

      case 'mechanism':
        return <ReflexStagesTimeline />

      case 'fidelity':
        return (
          <motion.div
            variants={staggerContainer(0.1, 0.08)}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-3 w-full"
          >
            <motion.div
              variants={revealUpItem}
              className="rounded-xl bg-rose-500/10 border border-rose-400/35 px-4 py-2.5 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-200 leading-relaxed">
                <strong className="text-rose-300">تنبيه منهجي حاسم (مسار الدماغ):</strong> في الكود الفعلي (
                <span className="font-mono text-amber-300">move-impulses</span>)، يُطلَق السيال الصاعد للدماغ بشرط{' '}
                <span className="font-mono text-white">if stage = &quot;sensory&quot; and عصبون-بيني-سليم</span>. أي أن تعطيل العصبون البيني يوقف إشارة الدماغ في المحاكاة الحالية.{' '}
                <strong className="text-white">هذا قيد تنفيذي في الشيفرة وليس قاعدة بيولوجية</strong>؛ إذ تصعد سبل الألم الحقيقية عبر السبيل الشوكي المهادي باستقلال عن العصبون البيني المنعكسي.
              </div>
            </motion.div>

            <motion.div variants={staggerContainer(0.18, 0.07)} className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {BIO_VS_MODEL.map((row) => (
                <motion.div
                  key={row.aspect}
                  variants={revealUpItem}
                  className="rounded-2xl bg-slate-900/85 border border-slate-700/80 p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
                    <h3 className="text-sm font-black text-white">{row.aspect}</h3>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                        row.tagColor === 'rose'
                          ? 'bg-rose-500/15 border-rose-400/40 text-rose-300'
                          : row.tagColor === 'amber'
                          ? 'bg-amber-500/15 border-amber-400/40 text-amber-300'
                          : row.tagColor === 'cyan'
                          ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-300'
                          : 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                      }`}
                    >
                      {row.tag}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs leading-relaxed">
                    <div className="rounded-lg bg-emerald-950/35 border border-emerald-500/20 p-2.5">
                      <span className="font-bold text-emerald-300 block mb-0.5">الفيزيولوجيا الحيوية الحقيقية:</span>
                      <span className="text-slate-200">{row.biology}</span>
                    </div>
                    <div className="rounded-lg bg-cyan-950/30 border border-cyan-500/20 p-2.5">
                      <span className="font-bold text-cyan-300 block mb-0.5">التنفيذ الفعلي في NetLogo 7.0.4:</span>
                      <span className="text-slate-300">{row.netlogo}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )

      case 'interactive-lab':
        return <InteractiveReflexLab />

      case 'visual-renders':
        return <VisualRendersView />

      case 'behaviorspace':
        return <BehaviorSpaceView />

      case 'architecture':
        return <ArchitectureView />

      case 'pedagogy-roadmap':
        return (
          <motion.div
            variants={staggerContainer(0.1, 0.08)}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full"
          >
            {/* Pedagogical Use */}
            <motion.div variants={staggerContainer(0.12, 0.07)} className="lg:col-span-6 space-y-3">
              <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                <GraduationCap className="w-4 h-4" />
                القيمة التعليمية والتطبيق العملي في القاعة والمختبر
              </div>

              {[
                {
                  icon: GraduationCap,
                  title: 'الشرح الصفي التفاعلي (وضع «شرح تدريجي»)',
                  desc: 'يوقف المحاكاة تلقائياً عند 4 محطات دقيقة (تنبيه المستقبلات في الجلد، المعالجة في العصبون البيني، خروج السيال الحركي عبر الجذر الأمامي، وانقباض العضلة) عبر متابعة الخطوة.',
                  col: 'text-amber-300',
                },
                {
                  icon: Microscope,
                  title: 'الاستكشاف العلمي واختبار الفرضيات',
                  desc: 'يمكّن الطالب من مقارنة «دون عتبة الألم» مع «انقطاع العصبون البيني» ومراقبة الفرق الفوري في الرسمين البيانيين وفي حركة العضلة والجلد.',
                  col: 'text-emerald-300',
                },
                {
                  icon: FlaskConical,
                  title: 'البحث الكمي عبر BehaviorSpace',
                  desc: 'يسمح بتكرار مسح المعاملات آلياً (مثل سرعة السيال من 0.6x إلى 1.6x) وتصدير الجداول الزمنية للمقارنة الإحصائية.',
                  col: 'text-cyan-300',
                },
              ].map((u) => {
                const Icon = u.icon
                return (
                  <motion.div
                    key={u.title}
                    variants={revealUpItem}
                    className="rounded-xl bg-slate-900/85 border border-slate-700/80 p-3.5 flex items-start gap-3"
                  >
                    <div className="p-2 rounded-lg bg-slate-800 border border-slate-700 shrink-0">
                      <Icon className={`w-4 h-4 ${u.col}`} />
                    </div>
                    <div>
                      <h3 className="text-xs font-extrabold text-white mb-1">{u.title}</h3>
                      <p className="text-xs text-slate-300 leading-relaxed">{u.desc}</p>
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>

            {/* Scientific & Technical Future Roadmap */}
            <motion.div
              variants={revealLateralItem(-26)}
              className="lg:col-span-6 rounded-2xl bg-slate-900/85 border border-emerald-400/20 p-4 flex flex-col justify-between gap-3"
            >
              <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                <Rocket className="w-4 h-4" />
                تحسينات علمية وبرمجية مقترحة للإصدار القادم
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    tag: 'أولوية علمية 1',
                    title: 'فصل مسار الدماغ عن سلامة العصبون البيني',
                    desc: 'إطلاق brain-spawns بمجرد وصول السيال الحسي للقرن الخلفي حتى لو كان العصبون البيني المنعكسي مقطوعاً، ليظل المريض يدرك الألم رغم غياب السحب.',
                  },
                  {
                    tag: 'أولوية علمية 2',
                    title: 'تمثيل شدة المنبّه بتكرار النبضات (Frequency Coding)',
                    desc: 'إطلاق سلسلة نبضات بسعة ثابتة يزداد ترددها مع شدة المنبه بدلاً من زيادة السعة (70 + شدة × 3)، التزاماً بمبدأ الكل أو لا شيء.',
                  },
                  {
                    tag: 'أولوية فيزيولوجية 3',
                    title: 'التأخير المشبكي، المايلين، والتثبيط المتبادل',
                    desc: 'إضافة زمن انتظار حقيقي عند المشبكين، ومعامل توصيل قافز (Saltatory Conduction)، وعضلة باسطة معاكسة.',
                  },
                  {
                    tag: 'أولوية تقنية 4',
                    title: 'تحسين التفاعل المباشر والنشر على NetLogo Web',
                    desc: 'تفعيل النقر المباشر بالماوس على الجلد لإحداث الوخز وتصدير نسخة متوافقة مع المتصفحات.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-white">{item.title}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300">
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )

      case 'defense-closing':
        return (
          <motion.div
            variants={staggerContainer(0.14, 0.1)}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start w-full"
          >
            <div className="lg:col-span-7 space-y-2.5">
              <motion.div variants={revealUpItem} className="text-xs font-bold text-cyan-300">
                أسئلة المناقشة العلمية والبرمجية المتوقعة وإجاباتها الموثقة:
              </motion.div>
              <DefenseQaPanel />
            </div>

            <motion.div
              variants={diagramPanelReveal}
              className="lg:col-span-5 rounded-2xl bg-slate-900/85 border border-amber-400/25 p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  دليل التشغيل المباشر للنموذج الأصلي
                </div>
                <h3 className="text-base font-black text-white">
                  ملف التشغيل النشط:{' '}
                  <span className="font-mono text-cyan-300 block text-sm mt-1">
                    Spinal_Reflex_Arc_7.0.4.nlogox
                  </span>
                </h3>
                <ol className="space-y-1.5 text-xs text-slate-300 list-decimal list-inside pt-1">
                  <li>افتح الملف في بيئة <span className="font-mono text-white">NetLogo 7.0.4</span>.</li>
                  <li>اضغط <strong className="text-white">«إعادة التهيئة»</strong> (<span className="font-mono text-amber-300">setup</span>).</li>
                  <li>فعّل <strong className="text-white">«تشغيل / إيقاف»</strong> (<span className="font-mono text-amber-300">go</span>).</li>
                  <li>اضغط <strong className="text-white">«وخز بالشوكة»</strong> (<span className="font-mono text-amber-300">trigger-prick</span>).</li>
                </ol>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <img
                  src="/assets/render_v7_reflex.png"
                  alt="انقباض العضلة"
                  className="w-full h-28 object-contain rounded-lg bg-slate-950 border border-slate-800"
                />
                <img
                  src="/assets/render_v7_lesion.png"
                  alt="انقطاع العصبون البيني"
                  className="w-full h-28 object-contain rounded-lg bg-slate-950 border border-slate-800"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => jumpTo(4)}
                  className="flex-1 py-2 rounded-xl bg-gradient-to-l from-cyan-400 to-sky-400 text-slate-950 font-extrabold text-xs hover:brightness-110 cursor-pointer"
                >
                  تجربة المختبر الحي
                </button>
                <button
                  onClick={() => jumpTo(0)}
                  className="px-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs hover:bg-slate-700 cursor-pointer"
                >
                  البداية
                </button>
              </div>
            </motion.div>
          </motion.div>
        )

      default:
        return null
    }
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1222] text-slate-100 flex flex-col select-none">
      {/* Multi-Layer Parallax Neural Backdrop */}
      <ParallaxNeuralBackdrop index={index} total={total} />

      {/* Top Progress Bar */}
      <div className="w-full h-1 bg-slate-900 z-30 shrink-0">
        <motion.div
          className="h-full bg-gradient-to-l from-cyan-400 via-amber-300 to-pink-400"
          animate={{ width: `${((index + 1) / total) * 100}%` }}
          transition={{ duration: 0.75, ease: KEYNOTE_EASE }}
        />
      </div>

      {/* Header Bar */}
      <header className="px-5 md:px-10 pt-3 pb-1.5 flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700 text-cyan-300">
            {current.number} / {String(total).padStart(2, '0')}
          </span>
          <span className="text-xs font-bold text-slate-300">{current.shortTitle}</span>
          <span className="text-xs text-slate-500 hidden sm:inline">• {current.category}</span>
        </div>

        <div className="text-[11px] font-medium text-slate-400 hidden md:flex items-center gap-3">
          <span>التنقل: الأسهم أو Space</span>
          <span>• الشبكة: G</span>
          <span>• الملاحظات: N</span>
          <span>• ملء الشاشة: F</span>
        </div>
      </header>

      {/* Main Spatial Overlapping Stage with 3D Perspective */}
      <main
        className="relative flex-1 overflow-hidden z-10"
        style={{ perspective: '1400px' }}
      >
        <AnimatePresence mode="sync" custom={direction} initial={false}>
          <motion.div
            key={current.id}
            custom={direction}
            variants={stageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="absolute inset-0 overflow-y-auto overflow-x-hidden px-5 md:px-10 pb-20 pt-1 flex flex-col will-change-transform"
          >
            <div className="max-w-7xl w-full mx-auto my-auto flex flex-col">
              {current.id !== 'hero' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65, delay: 0.1, ease: KEYNOTE_EASE }}
                  className="mb-3 shrink-0"
                >
                  <h1 className="text-lg sm:text-2xl font-black text-white/95 leading-snug">
                    {current.title}
                  </h1>
                </motion.div>
              )}

              {renderSlideBody()}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Bottom Navigation Dock with layoutId active indicator */}
      <div className="fixed bottom-3.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-900/90 border border-slate-700/80 backdrop-blur-xl shadow-2xl">
        <button
          onClick={goPrev}
          disabled={index === 0}
          className="p-2 rounded-xl hover:bg-slate-800 disabled:opacity-30 transition cursor-pointer"
          title="الشريحة السابقة (ArrowRight)"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5 px-2">
          {SLIDES_META.map((s, idx) => {
            const isActive = idx === index
            return (
              <button
                key={s.id}
                onClick={() => jumpTo(idx)}
                title={`${s.number} — ${s.shortTitle}`}
                className={`relative h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive ? 'w-7' : 'w-2 bg-slate-700 hover:bg-slate-500'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeSlideDot"
                    transition={{ duration: 0.45, ease: KEYNOTE_EASE }}
                    className="absolute inset-0 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.65)]"
                  />
                )}
              </button>
            )
          })}
        </div>

        <button
          onClick={goNext}
          disabled={index === total - 1}
          className="p-2 rounded-xl hover:bg-slate-800 disabled:opacity-30 transition cursor-pointer"
          title="الشريحة التالية (ArrowLeft / Space)"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-slate-700 mx-1" />

        <button
          onClick={() => setShowGrid((v) => !v)}
          className={`p-2 rounded-xl transition cursor-pointer ${
            showGrid ? 'bg-cyan-500/20 text-cyan-300' : 'hover:bg-slate-800 text-slate-300'
          }`}
          title="نظرة عامة على الشرائح (G)"
        >
          <LayoutGrid className="w-4 h-4" />
        </button>

        <button
          onClick={() => setShowNotes((v) => !v)}
          className={`p-2 rounded-xl transition cursor-pointer ${
            showNotes ? 'bg-amber-500/20 text-amber-300' : 'hover:bg-slate-800 text-slate-300'
          }`}
          title="نص الملاحظات والتقديم (N)"
        >
          <BookOpenText className="w-4 h-4" />
        </button>

        <button
          onClick={toggleFullscreen}
          className="p-2 rounded-xl hover:bg-slate-800 text-slate-300 transition cursor-pointer"
          title="ملء الشاشة (F)"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Presenter Notes Drawer (N key) */}
      <AnimatePresence>
        {showNotes && (
          <motion.aside
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.3, ease: KEYNOTE_EASE }}
            className="fixed bottom-16 left-6 right-6 md:left-auto md:right-8 md:w-[500px] z-40 rounded-2xl bg-slate-900/95 border border-amber-400/35 p-4 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                <BookOpenText className="w-4 h-4" />
                ملاحظات المتحدّث — شريحة {current.number}
              </span>
              <button onClick={() => setShowNotes(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{current.presenterNote}</p>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Slide Overview Grid Modal (G key) */}
      <AnimatePresence>
        {showGrid && (
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.28, ease: KEYNOTE_EASE }}
            className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xl p-6 md:p-10 overflow-y-auto"
          >
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black text-white">جميع شرائح العرض ({total})</h2>
                <button
                  onClick={() => setShowGrid(false)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {SLIDES_META.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => jumpTo(idx)}
                    className={`rounded-2xl p-4 border text-right transition flex flex-col gap-2 cursor-pointer ${
                      idx === index
                        ? 'bg-cyan-500/15 border-cyan-400 text-white'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-600 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="font-mono text-xs font-bold text-cyan-300">{s.number}</span>
                      <span className="text-[10px] text-slate-400">{s.category}</span>
                    </div>
                    <div className="text-sm font-extrabold">{s.shortTitle}</div>
                    <div className="text-xs text-slate-400 line-clamp-2">{s.title}</div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <PresentationDeck />
    </MotionConfig>
  )
}
