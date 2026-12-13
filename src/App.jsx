import { useEffect, useState, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronRight,
  ChevronLeft,
  Maximize2,
  Minimize2,
  LayoutGrid,
  BookOpenText,
  Zap,
  Brain,
  Activity,
  Layers,
  ShieldAlert,
  Palette,
  Sparkles,
  GraduationCap,
  FlaskConical,
  Microscope,
  Rocket,
  CheckCircle2,
  Sun,
  Moon,
  X,
} from 'lucide-react'
import { SLIDES_META, LATENCY_SWEEP } from './data/slidesData'
import InteractiveReflexLab from './components/InteractiveReflexLab'
import ArchitectureView from './components/ArchitectureView'

const slideVariants = {
  enter: (dir) => ({
    opacity: 0,
    x: dir >= 0 ? -48 : 48,
    scale: 0.985,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { type: 'spring', stiffness: 260, damping: 28 },
  },
  exit: (dir) => ({
    opacity: 0,
    x: dir >= 0 ? 48 : -48,
    scale: 0.985,
    transition: { duration: 0.2 },
  }),
}

function SolutionThemeToggle() {
  const [darkRender, setDarkRender] = useState(true)
  return (
    <div className="rounded-2xl bg-slate-900/80 border border-sky-400/20 p-3 flex flex-col gap-3 backdrop-blur-xl">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-300">معاينة حقيقية من NetLogo 7.0.4</span>
        <div className="inline-flex rounded-xl bg-slate-800 p-1 border border-slate-700">
          <button
            onClick={() => setDarkRender(false)}
            className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              !darkRender ? 'bg-sky-400 text-slate-950' : 'text-slate-300'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            فاتح طبي
          </button>
          <button
            onClick={() => setDarkRender(true)}
            className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer ${
              darkRender ? 'bg-indigo-400 text-slate-950' : 'text-slate-300'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            داكن عصبي
          </button>
        </div>
      </div>
      <div className="rounded-xl overflow-hidden border border-slate-700/80 bg-slate-950">
        <img
          src={darkRender ? '/assets/render_v7_dark.png' : '/assets/render_v7_light.png'}
          alt="لقطة محاكاة NetLogo"
          className="w-full h-[265px] object-contain"
        />
      </div>
    </div>
  )
}

export default function App() {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState(1)
  const [showNotes, setShowNotes] = useState(false)
  const [showGrid, setShowGrid] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const total = SLIDES_META.length
  const current = SLIDES_META[index]

  const goNext = useCallback(() => {
    setIndex((prev) => {
      if (prev >= total - 1) return prev
      setDirection(1)
      return prev + 1
    })
  }, [total])

  const goPrev = useCallback(() => {
    setIndex((prev) => {
      if (prev <= 0) return prev
      setDirection(-1)
      return prev - 1
    })
  }, [])

  const jumpTo = (target) => {
    setDirection(target >= index ? 1 : -1)
    setIndex(target)
    setShowGrid(false)
  }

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
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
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
          <div className="flex flex-col items-center text-center justify-center h-full max-w-4xl mx-auto gap-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-xs font-bold"
            >
              <Sparkles className="w-4 h-4" />
              مشروع محاكاة فيسيولوجية تفاعلية — NetLogo 7.0.4 &amp; 6.3.0
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16 }}
              className="text-4xl md:text-6xl font-black tracking-tight leading-tight bg-gradient-to-l from-white via-sky-200 to-cyan-300 bg-clip-text text-transparent"
            >
              القوس الانعكاسية
              <span className="block text-2xl md:text-4xl font-extrabold mt-2 text-amber-300">
                محاكاة الفعل المنعكس الشوكي
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24 }}
              className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed"
            >
              نموذج علمي تفاعلي يحاكي الاستجابة العصبية اللاإرادية السريعة لحظة التعرّض لوخز شوكة، مع رسوم تشريحية متجهية ثلاثية الأبعاد، ومقارنة فورية بين سرعة الحماية الشوكية وزمن إدراك الدماغ.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34 }}
              className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full mt-2"
            >
              {[
                { label: 'زمن المنعكس الشوكي', val: '33.3 ms', col: 'text-cyan-300' },
                { label: 'إدراك الألم بالدماغ', val: '56.7 ms', col: 'text-pink-400' },
                { label: 'توابع ومُرجِعات موثقة', val: '40 دالة', col: 'text-amber-300' },
                { label: 'أشكال متجهية تشريحية', val: '16 شكلاً', col: 'text-emerald-300' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-slate-900/75 border border-slate-700/70 p-3.5 backdrop-blur-xl"
                >
                  <div className={`text-2xl font-black font-mono ${stat.col}`}>{stat.val}</div>
                  <div className="text-xs text-slate-400 mt-1">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>
        )

      case 'problem':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center h-full">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-rose-300 bg-rose-500/10 border border-rose-400/30 px-3 py-1 rounded-full">
                <ShieldAlert className="w-4 h-4" />
                قصور الوسائل التعليمية التقليدية
              </div>
              <h2 className="text-3xl font-black text-white leading-snug">
                الصورة الورقية لا تشرح <span className="text-rose-400">الزمن</span> ولا <span className="text-amber-300">العتبة</span>
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                عند تدريس القوس الانعكاسية برسوم ثابتة، يرى الطالب أسهماً جامدة دون أن يدرك ديناميكية جهد الفعل أو سبب انقباض العضلة قبل شعور الدماغ بالألم.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {[
                {
                  title: 'غياب البعد الزمني الحقيقي',
                  desc: 'لا توضّح الرسوم الثابتة أن السيال الحسّي والبيني والحركي ينجز الاستجابة قبل وصول الإشارة الصاعدة إلى الدماغ.',
                  accent: 'border-amber-400/30',
                },
                {
                  title: 'صعوبة تجربة الفرضيات',
                  desc: 'لا يستطيع الطالب اختبار تأثير انخفاض شدة المنبّه دون العتبة، أو مشاهدة أثر انقطاع العصبون البيني عملياً.',
                  accent: 'border-rose-400/30',
                },
                {
                  title: 'تشوّه الأصول النقطية وغياب العربية',
                  desc: 'المخططات الجاهزة غالباً ما تعاني من خلفية بيضاء جامدة وتسميات متداخلة لا تدعم الشرح التفاعلي التدريجي.',
                  accent: 'border-cyan-400/30',
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className={`rounded-2xl bg-slate-900/80 border ${card.accent} p-4 backdrop-blur-xl`}
                >
                  <h3 className="font-extrabold text-white text-sm mb-1">{card.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )

      case 'solution':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center h-full">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-4 h-4" />
                الحل الهندسي والتعليمي المتكامل
              </div>
              <h2 className="text-3xl font-black text-white leading-snug">
                بيئة عصبية متجهية <span className="text-cyan-300">نقية</span> وثنائية المظهر
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-yellow-400 mt-2 shrink-0" />
                  إعادة بناء النخاع والجلد والعضلة والشوكة كأشكال متجهية ثلاثية الأبعاد مدمجة بدقة <span className="font-mono">0..300</span>.
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 mt-2 shrink-0" />
                  واجهة عربية شاملة: الأزرار، المنزلقات، المراقبات، الرسوم البيانية، وتبويب <span className="font-mono">Info</span>.
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-2 h-2 rounded-full bg-pink-400 mt-2 shrink-0" />
                  رسمان بيانيان حيّان لجهد الفعل ومنحنى العتبة مقارنةً بشدة المنبّه.
                </li>
              </ul>
            </div>

            <div className="lg:col-span-7">
              <SolutionThemeToggle />
            </div>
          </div>
        )

      case 'interactive-lab':
        return (
          <div className="flex flex-col gap-3 h-full justify-center">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl md:text-2xl font-black text-white">
                جرّب المحاكاة مباشرةً: <span className="text-cyan-300">تفاعل حي مع المعاملات</span>
              </h2>
              <span className="text-xs text-slate-400">
                محاكاة مطابقة لمنطق <span className="font-mono text-amber-300">go</span> و<span className="font-mono text-amber-300">animate-muscle-response</span>
              </span>
            </div>
            <InteractiveReflexLab />
          </div>
        )

      case 'features':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 h-full content-center">
            {[
              {
                icon: Zap,
                col: 'text-yellow-300',
                title: 'مزامنة ذكية للتجارب الجاهزة',
                desc: 'تطبيق 4 سيناريوهات بضغطة واحدة، والتحوّل التلقائي إلى «يدوي (تخصيص حر)» مع حفظ قيمك عند إعادة التهيئة.',
              },
              {
                icon: ShieldAlert,
                col: 'text-rose-400',
                title: 'قطع العصبون البيني بصرياً',
                desc: 'بمجرد إيقاف «عصبون-بيني-سليم» تختفي ألياف العصبون وتظهر علامة X حمراء داخل المادة الرمادية للنخاع.',
              },
              {
                icon: Activity,
                col: 'text-cyan-300',
                title: 'تقلّص عضلي خماسي المراحل',
                desc: 'تبديل سلس عبر real-muscle-0 إلى 100 مع قصر العضلة وانتفاخها وسحب الجلد بعيداً عن الشوكة.',
              },
              {
                icon: Brain,
                col: 'text-pink-400',
                title: 'معرّف دورة يمنع التداخل',
                desc: 'يخزّن كل سيال event-id وorigin-contact-tick لضمان دقة brain-arrival-ms حتى مع تكرار الوخز.',
              },
              {
                icon: Sparkles,
                col: 'text-amber-300',
                title: 'تتبّع ديناميكي للتسميات',
                desc: 'تتحرك نقطتا ارتكاز «الجلد» و«شوكة» لحظياً عبر update-dynamic-anchors لتبقى خطوط التأشير متصلة بالأعضاء.',
              },
              {
                icon: BookOpenText,
                col: 'text-emerald-300',
                title: 'وضع الشرح التدريجي الصفي',
                desc: 'يوقف المحاكاة بدقة عند المحطات الأربع (حتى عند xcor = 15.2 لحظة التلامس) للشرح خطوة بخطوة.',
              },
            ].map((f) => {
              const Icon = f.icon
              return (
                <motion.div
                  key={f.title}
                  whileHover={{ y: -4, scale: 1.01 }}
                  className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-4 flex flex-col gap-2 backdrop-blur-xl hover:border-cyan-400/40 transition"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-800 border border-slate-700">
                      <Icon className={`w-5 h-5 ${f.col}`} />
                    </div>
                    <h3 className="font-extrabold text-white text-sm">{f.title}</h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{f.desc}</p>
                </motion.div>
              )
            })}
          </div>
        )

      case 'architecture':
        return (
          <div className="flex flex-col justify-center h-full gap-4">
            <h2 className="text-2xl font-black text-white">
              البنية المعمارية: <span className="text-cyan-300">5 طبقات نظيفة</span> ومولّد موحّد
            </h2>
            <ArchitectureView />
          </div>
        )

      case 'ux-design':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center h-full">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-purple-300 bg-purple-500/10 border border-purple-400/30 px-3 py-1 rounded-full">
                <Palette className="w-4 h-4" />
                هندسة الواجهة العربية RTL
              </div>
              <h2 className="text-3xl font-black text-white leading-snug">
                دقة لونية وهندسية في كل <span className="text-cyan-300">بيكسل</span>
              </h2>
              <div className="space-y-3 text-xs text-slate-300">
                <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                  <div className="font-bold text-white mb-1">شبكة تحكم متوازنة بلا تمرير (1360×652px)</div>
                  ثلاثة أعمدة متراصة: عناصر التحكم (300px) ← ساحة العرض والمراقبات (676px) ← الرسوم البيانية (348px) بمقاسات NetLogo 7.0.4 الأصلية (40/50/60).
                </div>
                <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                  <div className="font-bold text-white mb-1">معالجة ذكاء الألوان وتلاشي الأثر</div>
                  تتدرج رقع الخلفية بإضاءة خلف النخاع، وتستخدم دالة <span className="font-mono text-amber-300">fade-trails</span> تدرجاً نحو الأبيض في المظهر الفاتح لمنع أي نقاط سوداء.
                </div>
                <div className="rounded-xl bg-slate-900/80 border border-slate-800 p-3">
                  <div className="font-bold text-white mb-1">توحيد display و variable بالعربية</div>
                  تجاوز قيد الواجهة الرسومية في NetLogo عبر اعتماد معرّفات عربية موحّدة بدون مسافات أو علامات غير قياسية.
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-3">
              {[
                { name: 'سيال حسّي وارد', hex: '#FACC15', bg: 'bg-yellow-400', role: 'المستقبلات والجذر الخلفي' },
                { name: 'عصبون بيني', hex: '#FB923C', bg: 'bg-orange-400', role: 'المعالجة داخل المادة الرمادية' },
                { name: 'سيال حركي صادر', hex: '#22D3EE', bg: 'bg-cyan-400', role: 'الجذر الأمامي والعضلة' },
                { name: 'مسار الدماغ', hex: '#EC4899', bg: 'bg-pink-500', role: 'إدراك الألم المتأخر' },
                { name: 'خلفية داكن عصبي', hex: '#141C30', bg: 'bg-[#141C30] border border-slate-600', role: 'Neuro Dark Studio' },
                { name: 'خلفية فاتح طبي', hex: '#F8FBFF', bg: 'bg-[#F8FBFF]', role: 'Medical Light' },
              ].map((sw) => (
                <div key={sw.name} className="rounded-2xl bg-slate-900/80 border border-slate-700/70 p-3 flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl shrink-0 shadow-md ${sw.bg}`} />
                  <div>
                    <div className="text-xs font-bold text-white">{sw.name}</div>
                    <div className="text-[11px] font-mono text-cyan-300">{sw.hex}</div>
                    <div className="text-[10px] text-slate-400">{sw.role}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )

      case 'telemetry':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center h-full">
            <div className="lg:col-span-7 rounded-2xl bg-slate-900/85 border border-sky-400/20 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-white">
                  نتائج المسح المعياري (<span className="font-mono text-cyan-300">BehaviorSpace</span>)
                </h3>
                <span className="text-xs text-emerald-300 font-bold">مُختبَر على NetLogo 7.0.4</span>
              </div>

              <div className="space-y-4">
                {LATENCY_SWEEP.map((row) => (
                  <div key={row.speed} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-white">{row.speed}</span>
                      <span className="text-slate-400">{row.note}</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] w-20 text-cyan-300">المنعكس</span>
                        <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${(row.reflex / 60) * 100}%` }}
                            transition={{ duration: 0.7 }}
                            className="h-full bg-gradient-to-l from-cyan-400 to-sky-500 rounded-full"
                          />
                        </div>
                        <span className="font-mono text-xs w-16 text-left text-cyan-200">{row.reflex} ms</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[11px] w-20 text-pink-300">الدماغ</span>
                        <div className="flex-1 h-3 rounded-full bg-slate-800 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${row.brain ? (row.brain / 60) * 100 : 100}%` }}
                            transition={{ duration: 0.8 }}
                            className={`h-full rounded-full ${
                              row.brain ? 'bg-gradient-to-l from-pink-400 to-fuchsia-500' : 'bg-pink-900/50'
                            }`}
                          />
                        </div>
                        <span className="font-mono text-xs w-16 text-left text-pink-200">
                          {row.brain ? `${row.brain} ms` : '> 67 ms'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-2xl bg-slate-900/80 border border-slate-700/80 p-4">
                <div className="text-xs text-slate-400 mb-1">اختبارات التحقق الآلية المجتازة</div>
                <div className="text-3xl font-black text-emerald-400 font-mono">7 / 7 PASS</div>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                  شملت: المنعكس الطبيعي، المظهر الداكن، دون العتبة، انقطاع العصبون، وضع الشرح التدريجي عند <span className="font-mono">xcor = 15.2</span>، ومنع تداخل دورتين متتاليتين.
                </p>
              </div>

              <div className="rounded-2xl bg-slate-900/80 border border-amber-400/30 p-4">
                <div className="text-xs font-bold text-amber-300 mb-1">الاستنتاج الفيزيولوجي الموثّق</div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  بفضل عبور الإشارة مباشرة داخل المادة الرمادية للنخاع (عبر العصبون البيني) بسرعة كاملة مقابل <span className="font-mono">12%</span> لمسار الدماغ الطويل، ينقبض الجلد قبل الإدراك الواعي بنسبة تفوّق زمنية ثابتة ≈ <span className="font-mono text-cyan-300">1.7x</span>.
                </p>
              </div>
            </div>
          </div>
        )

      case 'use-cases':
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 h-full content-center">
            {[
              {
                icon: GraduationCap,
                role: 'المعلّم في الحصة الدراسية',
                badge: 'شرح تدريجي + عرض واضح',
                points: [
                  'تفعيل «شرح تدريجي» لتتوقف المحاكاة تلقائياً عند المحطات الأربع.',
                  'استخدام «إظهار-التسميات» وخطوط التأشير لتعريف الأجزاء التشريحية بالعربية.',
                  'التحويل بين الفاتح الطبي والداكن العصبي حسب إضاءة القاعة.',
                ],
                border: 'border-cyan-400/35',
              },
              {
                icon: Microscope,
                role: 'الطالب في المختبر الافتراضي',
                badge: 'التعلّم بالاكتشاف والتجريب',
                points: [
                  'اختبار «منبّه ضعيف (دون العتبة)» وملاحظة عودة الشوكة بلا استجابة عضلية.',
                  'إطفاء «عصبون-بيني-سليم» لرؤية علامة القطع الحمراء X وتوقف المنعكس.',
                  'تشغيل «تكرار-تلقائي-للمنبه» لمراقبة دورة الفعل الكاملة باستمرار.',
                ],
                border: 'border-amber-400/35',
              },
              {
                icon: FlaskConical,
                role: 'الباحث والمطوّر',
                badge: 'BehaviorSpace + مولّد بايثون',
                points: [
                  'تشغيل التجارب الأربع المدمجة في NetLogo 7.0.4 وتصدير الجداول الزمنية.',
                  'تعديل الأشكال أو الإحداثيات في build_model.py وتوليد النسختين بضغطة واحدة.',
                  'مراجعة التوثيق المعماري الكامل لـ 40 دالة مرتبة في تبويب Info.',
                ],
                border: 'border-emerald-400/35',
              },
            ].map((uc) => {
              const Icon = uc.icon
              return (
                <div
                  key={uc.role}
                  className={`rounded-2xl bg-slate-900/80 border ${uc.border} p-5 flex flex-col gap-3 backdrop-blur-xl`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-slate-800 border border-slate-700">
                      <Icon className="w-5 h-5 text-cyan-300" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-white text-sm">{uc.role}</h3>
                      <span className="text-[11px] text-amber-300">{uc.badge}</span>
                    </div>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed mt-1">
                    {uc.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        )

      case 'roadmap':
        return (
          <div className="flex flex-col justify-center h-full gap-5">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
              <Rocket className="w-4 h-4" />
              خطوات التوسع المستقبلية القائمة على المعمارية الحالية
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                {
                  phase: 'المرحلة 1',
                  title: 'النقر المباشر على الجلد',
                  desc: 'إضافة تفاعل mouse-down? فوق الجلد لإطلاق الوخز مباشرة من الساحة دون زيادة عناصر الواجهة.',
                  status: 'جاهز للتنفيذ في الطبقة 5',
                },
                {
                  phase: 'المرحلة 2',
                  title: 'معامل التغليف النخاعيني',
                  desc: 'محاكاة التوصيل القافز (Saltatory Conduction) عبر عقد رانفييه وتأثير إزالة المايلين على زمن المنعكس.',
                  status: 'توسيع فيزيولوجي',
                },
                {
                  phase: 'المرحلة 3',
                  title: 'تأثير التعب المشبكي',
                  desc: 'إضافة محاكاة استنفاد النواقل العصبية عند التكرار المتواصل السريع للمنبه.',
                  status: 'توسيع فيزيولوجي',
                },
                {
                  phase: 'المرحلة 4',
                  title: 'النشر عبر NetLogo Web',
                  desc: 'تشغيل النموذج مباشرة في متصفحات الطلاب على الأجهزة اللوحية دون الحاجة لتثبيت محلي.',
                  status: 'نشر سحابي',
                },
              ].map((step) => (
                <div
                  key={step.phase}
                  className="rounded-2xl bg-slate-900/80 border border-slate-700/80 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-mono font-bold text-amber-300">{step.phase}</span>
                    <h3 className="text-sm font-extrabold text-white mt-1 mb-2">{step.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{step.desc}</p>
                  </div>
                  <div className="text-[11px] px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-400/20 text-cyan-300 w-fit">
                    {step.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )

      case 'closing':
        return (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center h-full">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-amber-300 bg-amber-500/10 border border-amber-400/30 px-3 py-1 rounded-full">
                <Layers className="w-4 h-4" />
                جاهز للتشغيل والعرض الصفي
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-white leading-tight">
                شكراً لمتابعتكم!
                <span className="block text-xl text-cyan-300 font-bold mt-2">
                  افتح الملف <span className="font-mono">Spinal_Reflex_Arc_7.0.4.nlogox</span> وابدأ التجربة الآن
                </span>
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                لبدء المحاكاة الكاملة في NetLogo 7.0.4: اضغط <strong className="text-white">«إعادة التهيئة»</strong> ← <strong className="text-white">«تشغيل / إيقاف»</strong> ← <strong className="text-white">«وخز بالشوكة»</strong>، أو شغّل إحدى تجارب <span className="font-mono text-amber-300">BehaviorSpace</span> المدمجة مباشرة من قائمة <span className="font-mono">Tools</span>.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  onClick={() => jumpTo(3)}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-l from-cyan-400 to-sky-400 text-slate-950 font-extrabold text-xs hover:brightness-110 transition cursor-pointer"
                >
                  العودة إلى التجربة الحية
                </button>
                <button
                  onClick={() => jumpTo(0)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs hover:bg-slate-700 transition cursor-pointer"
                >
                  العودة للبداية
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl overflow-hidden border border-cyan-400/30 bg-slate-900/90 p-2">
                <img
                  src="/assets/render_v7_reflex.png"
                  alt="انقباض العضلة والسيال الحركي"
                  className="w-full h-44 object-contain rounded-lg"
                />
                <div className="text-[11px] text-center text-cyan-300 font-bold mt-1.5">
                  لحظة انقباض العضلة وسحب الجلد
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden border border-rose-400/30 bg-slate-900/90 p-2">
                <img
                  src="/assets/render_v7_lesion.png"
                  alt="انقطاع العصبون البيني بصرياً"
                  className="w-full h-44 object-contain rounded-lg"
                />
                <div className="text-[11px] text-center text-rose-300 font-bold mt-1.5">
                  تفعيل محاكاة انقطاع العصبون البيني (X)
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0B1222] text-slate-100 flex flex-col select-none">
      {/* Ambient Radial Glows */}
      <div className="pointer-events-none absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full bg-indigo-500/15 blur-[120px]" />

      {/* Top Progress Bar */}
      <div className="w-full h-1 bg-slate-900 z-30">
        <motion.div
          className="h-full bg-gradient-to-l from-cyan-400 via-amber-300 to-pink-400"
          animate={{ width: `${((index + 1) / total) * 100}%` }}
          transition={{ type: 'spring', stiffness: 220, damping: 28 }}
        />
      </div>

      {/* Header Bar */}
      <header className="px-6 md:px-10 pt-4 pb-2 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-cyan-300">
            {current.number} / {String(total).padStart(2, '0')}
          </span>
          <span className="text-xs font-bold text-slate-400 hidden sm:inline">{current.category}</span>
        </div>

        <div className="text-xs font-bold text-slate-400 flex items-center gap-3">
          <span className="hidden md:inline">التنقل: الأسهم أو Space • الشبكة: G • الملاحظات: N • ملء الشاشة: F</span>
        </div>
      </header>

      {/* Main Slide Stage */}
      <main className="flex-1 px-6 md:px-12 pb-20 pt-2 overflow-y-auto overflow-x-hidden flex flex-col justify-center max-w-7xl w-full mx-auto z-10">
        {current.id !== 'hero' && (
          <div className="mb-4">
            <h1 className="text-xl md:text-2xl font-black text-white/95">{current.title}</h1>
          </div>
        )}

        <div className="flex-1 flex flex-col justify-center">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={current.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="w-full h-full flex flex-col justify-center"
            >
              {renderSlideBody()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* Floating Bottom Navigation Dock */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-900/85 border border-slate-700/80 backdrop-blur-xl shadow-2xl">
        <button
          onClick={goPrev}
          disabled={index === 0}
          className="p-2 rounded-xl hover:bg-slate-800 disabled:opacity-30 transition cursor-pointer"
          title="الشريحة السابقة (ArrowRight)"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1 px-2">
          {SLIDES_META.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => jumpTo(idx)}
              title={s.shortTitle}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === index ? 'w-6 bg-cyan-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
              }`}
            />
          ))}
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
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="fixed bottom-20 left-6 right-6 md:left-auto md:right-8 md:w-[480px] z-40 rounded-2xl bg-slate-900/95 border border-amber-400/35 p-4 shadow-2xl backdrop-blur-xl"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                <BookOpenText className="w-4 h-4" />
                نص المتحدّث المقترح — شريحة {current.number}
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
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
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
                      <span className="text-[11px] text-slate-400">{s.category}</span>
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
