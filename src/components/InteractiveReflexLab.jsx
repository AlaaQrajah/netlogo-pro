import { useEffect, useRef, useState, useCallback } from 'react'
import {
  Play,
  Pause,
  RotateCcw,
  Zap,
  StepForward,
  Sun,
  Moon,
  Tag,
  Brain,
  ShieldAlert,
  Repeat,
  GraduationCap,
  Cpu,
} from 'lucide-react'

/**
 * Independent React reimplementation of the exact Spinal_Reflex_Arc_7.0.4.nlogox
 * simulation engine. Uses NetLogo's 51x37 world coordinates (pxcor -25..25, pycor -18..18),
 * exact path waypoints, segmented remaining-step movement, 0.45 ms/tick latency math,
 * 5-stage muscle morphology, flexible skin nerve anchors, and dual rolling plots.
 */

const PRESETS = {
  'منعكس طبيعي': { speed: 1.0, stim: 7, thresh: 3, relax: 5, intact: true },
  'منبّه ضعيف (دون العتبة)': { speed: 1.0, stim: 2, thresh: 4, relax: 5, intact: true },
  'انقطاع العصبون البيني': { speed: 1.0, stim: 7, thresh: 3, relax: 5, intact: false },
  'منعكس سريع جداً': { speed: 1.6, stim: 10, thresh: 2, relax: 8, intact: true },
}

const PRESET_NAMES = ['يدوي (تخصيص حر)', ...Object.keys(PRESETS)]

// Exact NetLogo world coordinates from init-anatomical-geometry
const SKIN_HOME = { x: 17.5, y: 7.3 }
const MUSCLE_HOME = { x: 15.5, y: -11.3 }
const THORN_HOME = { x: 15.8, y: 14.3, targetY: 10.9 }

const SENSORY_PATH = [
  [15.2, 8.9],
  [14.3, 5.0],
  [12.0, 1.8],
  [8.5, 1.5],
  [3.5, 1.6],
  [-0.2, 3.4],
  [-4.0, 6.0],
  [-7.2, 6.1],
  [-8.9, 6.0],
  [-10.4, 4.3],
  [-11.0, 2.7],
]

const INTER_PATH = [
  [-11.0, 2.7],
  [-10.6, 1.2],
  [-10.5, -0.1],
  [-10.5, -1.3],
]

const MOTOR_PATH = [
  [-10.5, -1.3],
  [-9.2, -2.6],
  [-7.2, -3.3],
  [-4.0, -3.7],
  [-0.5, -1.6],
  [3.5, 0.7],
  [8.5, 0.8],
  [12.2, -3.9],
  [15.5, -10.3],
]

const BRAIN_PATH = [
  [-11.0, 2.7],
  [-12.2, 4.9],
  [-12.6, 8.8],
  [-12.6, 13.4],
]

// Map NetLogo world (-25..25, -18..18) to SVG (612 x 444, scale 12px/patch)
const sx = (wx) => (wx + 25) * 12
const sy = (wy) => (18 - wy) * 12
const toPoints = (pts) => pts.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' ')

const MUSCLE_TIERS = [
  { min: 88, rx: 43, ry: 22, bulge: 1.04 },
  { min: 65, rx: 46, ry: 20, bulge: 1.03 },
  { min: 40, rx: 49, ry: 18, bulge: 1.02 },
  { min: 18, rx: 52, ry: 16, bulge: 1.01 },
  { min: 0, rx: 55, ry: 14, bulge: 1.0 },
]

function getMuscleTier(pct) {
  return MUSCLE_TIERS.find((t) => pct >= t.min) || MUSCLE_TIERS[MUSCLE_TIERS.length - 1]
}

function createInitialSimState() {
  return {
    ticks: 0,
    thornY: THORN_HOME.y,
    skinX: SKIN_HOME.x,
    skinY: SKIN_HOME.y,
    pricking: false,
    withdrawing: false,
    retracting: false,
    pausedStep: false,
    retractHoldTicks: 0,
    statusHoldTicks: 0,
    contactTick: 0,
    latestEventId: 0,
    lastReflexTick: -100,
    musclePct: 0,
    sensoryPotential: 0,
    interPotential: 0,
    motorPotential: 0,
    lastReactionMs: 0,
    brainArrivalMs: 0,
    reflexCount: 0,
    stageLabel: 'جاهز للبدء',
    dorsalGlow: 0,
    ventralGlow: 0,
    impulses: [],
    trails: [],
    history: [],
  }
}

function RollingPlot({ title, series, yMax, yTicks, dark }) {
  const w = 290
  const h = 112
  const padL = 26
  const padR = 8
  const padT = 8
  const padB = 16
  const plotW = w - padL - padR
  const plotH = h - padT - padB
  const maxPts = 60

  return (
    <div
      className={`rounded-xl border p-2.5 ${
        dark ? 'bg-slate-950/75 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
        <span className={`text-[11px] font-bold ${dark ? 'text-slate-200' : 'text-slate-800'}`}>
          {title}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {series.map((s) => (
            <span key={s.label} className="inline-flex items-center gap-1 text-[10px]">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: s.color }} />
              <span className={dark ? 'text-slate-400' : 'text-slate-600'}>{s.label}</span>
            </span>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[98px] overflow-visible">
        {yTicks.map((yt) => {
          const py = padT + plotH - (yt / yMax) * plotH
          return (
            <g key={yt}>
              <line
                x1={padL}
                y1={py}
                x2={w - padR}
                y2={py}
                stroke={dark ? '#1E293B' : '#E2E8F0'}
                strokeWidth="1"
              />
              <text
                x={padL - 4}
                y={py + 3}
                textAnchor="end"
                fontSize="8.5"
                fill={dark ? '#64748B' : '#64748B'}
                className="font-mono"
              >
                {yt}
              </text>
            </g>
          )
        })}

        <line
          x1={padL}
          y1={padT + plotH}
          x2={w - padR}
          y2={padT + plotH}
          stroke={dark ? '#334155' : '#CBD5E1'}
          strokeWidth="1"
        />

        {series.map((s) => {
          if (s.data.length < 2) return null
          const startIdx = Math.max(0, s.data.length - maxPts)
          const slice = s.data.slice(startIdx)
          const pts = slice
            .map((val, idx) => {
              const px = padL + (idx / Math.max(1, maxPts - 1)) * plotW
              const py = padT + plotH - (Math.min(yMax, Math.max(0, val)) / yMax) * plotH
              return `${px.toFixed(1)},${py.toFixed(1)}`
            })
            .join(' ')
          return (
            <polyline
              key={s.label}
              points={pts}
              fill="none"
              stroke={s.color}
              strokeWidth={s.width || 1.8}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )
        })}
      </svg>
    </div>
  )
}

export default function InteractiveReflexLab() {
  // NetLogo 7.0.4 default slider/chooser/switch values
  const [preset, setPreset] = useState('يدوي (تخصيص حر)')
  const [theme, setTheme] = useState('داكن عصبي')
  const [speed, setSpeed] = useState(1.15)
  const [stim, setStim] = useState(10)
  const [thresh, setThresh] = useState(3)
  const [relax, setRelax] = useState(8)
  const [showLabels, setShowLabels] = useState(false)
  const [showBrain, setShowBrain] = useState(false)
  const [intact, setIntact] = useState(true)
  const [stepMode, setStepMode] = useState(false)
  const [autoRepeat, setAutoRepeat] = useState(false)

  const [goRunning, setGoRunning] = useState(true)
  const simRef = useRef(createInitialSimState())
  const [, setRenderVer] = useState(0)

  // Live parameters ref so the 30fps loop always reads current UI sliders/switches
  const paramsRef = useRef({
    speed,
    stim,
    thresh,
    relax,
    showBrain,
    intact,
    stepMode,
    autoRepeat,
  })
  paramsRef.current = { speed, stim, thresh, relax, showBrain, intact, stepMode, autoRepeat }

  const forceRender = useCallback(() => setRenderVer((v) => (v + 1) % 1000000), [])

  // Sync preset chooser automatically if physical params match/diverge (matches apply-preset)
  const updatePhysParam = (updater) => {
    updater()
    setPreset('يدوي (تخصيص حر)')
  }

  const handleSelectPreset = (name) => {
    setPreset(name)
    if (PRESETS[name]) {
      const p = PRESETS[name]
      setSpeed(p.speed)
      setStim(p.stim)
      setThresh(p.thresh)
      setRelax(p.relax)
      setIntact(p.intact)
    }
  }

  // Exact NetLogo `trigger-prick`
  const triggerPrick = useCallback(() => {
    const s = simRef.current
    const hasNonBrainImpulse = s.impulses.some((imp) => imp.stage !== 'brain')
    if (s.pricking || s.withdrawing || s.retracting || s.musclePct > 0 || hasNonBrainImpulse) {
      return
    }
    s.thornY = THORN_HOME.y
    s.pricking = true
    s.withdrawing = false
    s.retracting = false
    s.pausedStep = false
    s.retractHoldTicks = 0
    s.statusHoldTicks = 0
    s.lastReflexTick = s.ticks
    s.stageLabel = 'اقتراب الشوكة'
    if (!goRunning) setGoRunning(true)
    forceRender()
  }, [forceRender, goRunning])

  // Exact NetLogo `setup` (smart preset preservation via resolve-initial-preset behavior)
  const handleSetup = useCallback(() => {
    simRef.current = createInitialSimState()
    forceRender()
  }, [forceRender])

  // Exact NetLogo `continue-step`
  const continueStep = useCallback(() => {
    simRef.current.pausedStep = false
    forceRender()
  }, [forceRender])

  // Exact NetLogo `go` tick loop (30 Hz matching frameRate = 30.0)
  useEffect(() => {
    if (!goRunning) return
    const id = setInterval(() => {
      const s = simRef.current
      const p = paramsRef.current

      if (!p.stepMode) s.pausedStep = false
      if (s.pausedStep) return

      // Status hold timer
      if (s.statusHoldTicks > 0) {
        s.statusHoldTicks -= 1
        if (
          s.statusHoldTicks === 0 &&
          !s.pricking &&
          !s.withdrawing &&
          !s.retracting &&
          s.musclePct === 0 &&
          !s.impulses.some((imp) => imp.stage !== 'brain')
        ) {
          s.stageLabel = 'جاهز للبدء'
        }
      }

      // Auto-repeat stimulus after >= 28 ticks of full idle
      if (
        p.autoRepeat &&
        !s.pricking &&
        !s.withdrawing &&
        !s.retracting &&
        s.impulses.length === 0 &&
        s.musclePct === 0 &&
        s.statusHoldTicks === 0 &&
        s.ticks - s.lastReflexTick >= 28
      ) {
        s.thornY = THORN_HOME.y
        s.pricking = true
        s.withdrawing = false
        s.retracting = false
        s.pausedStep = false
        s.retractHoldTicks = 0
        s.statusHoldTicks = 0
        s.lastReflexTick = s.ticks
        s.stageLabel = 'اقتراب الشوكة'
      }

      // 1. decay-potentials before calculating new peaks
      s.sensoryPotential = Math.max(0, s.sensoryPotential - 12)
      s.interPotential = Math.max(0, s.interPotential - 16)
      s.motorPotential = Math.max(0, s.motorPotential - 12)

      // 2. animate-thorn-stimulus
      let contactNow = false
      if (s.pricking) {
        const nextY = s.thornY - 0.85
        if (nextY <= THORN_HOME.targetY) {
          s.thornY = THORN_HOME.targetY
          s.pricking = false
          contactNow = true
        } else {
          s.thornY = nextY
        }
      }

      if (contactNow) {
        s.contactTick = s.ticks
        s.trails.push({ x: 15.8, y: 9.9, color: '#FACC15', size: 1.9, decay: 12, maxLife: 12 })
        if (p.stim >= p.thresh) {
          s.latestEventId += 1
          s.brainArrivalMs = 0
          s.impulses.push({
            stage: 'sensory',
            wp: 1,
            path: SENSORY_PATH,
            x: SENSORY_PATH[0][0],
            y: SENSORY_PATH[0][1],
            strength: p.stim,
            eventId: s.latestEventId,
            originContactTick: s.contactTick,
            color: '#FACC15',
            size: 1.35 + p.stim * 0.05,
          })
          s.sensoryPotential = 70 + p.stim * 3
          s.stageLabel = 'سيال حسّي وارد'
          if (p.stepMode) {
            s.stageLabel = '١. تنبيه المستقبلات الحسية في الجلد'
            s.pausedStep = true
          }
        } else {
          s.withdrawing = true
          s.statusHoldTicks = 35
          s.stageLabel = 'دون عتبة الألم — لا استجابة'
        }
      }

      if (s.withdrawing) {
        const nextY = s.thornY + 0.55
        if (nextY >= THORN_HOME.y) {
          s.thornY = THORN_HOME.y
          s.withdrawing = false
          if (!s.retracting && s.musclePct === 0 && s.statusHoldTicks === 0) {
            s.stageLabel = 'جاهز للبدء'
          }
        } else {
          s.thornY = nextY
        }
      }

      // 3. move-impulses (only if not paused at station 1)
      if (!s.pausedStep) {
        const brainSpawns = []
        for (let i = s.impulses.length - 1; i >= 0; i--) {
          const imp = s.impulses[i]
          let rem = imp.stage === 'brain' ? p.speed * 0.12 : p.speed
          while (rem > 0 && imp.wp < imp.path.length) {
            const [tx, ty] = imp.path[imp.wp]
            const dist = Math.hypot(tx - imp.x, ty - imp.y)
            if (dist <= rem) {
              imp.x = tx
              imp.y = ty
              rem -= dist
              imp.wp += 1
              s.trails.push({
                x: imp.x,
                y: imp.y,
                color: imp.color,
                size: imp.size * 0.82,
                decay: 12,
                maxLife: 12,
              })
              if (imp.wp >= imp.path.length) {
                // Implementation note: matches NetLogo `if stage = "sensory" and عصبون-بيني-سليم`
                if (imp.stage === 'sensory' && p.intact) {
                  brainSpawns.push({
                    eventId: imp.eventId,
                    contactTick: imp.originContactTick,
                    strength: imp.strength,
                  })
                }
                if (imp.stage === 'sensory') {
                  s.trails.push({ x: imp.x, y: imp.y, color: '#FB923C', size: 2.0, decay: 12, maxLife: 12 })
                  s.dorsalGlow = 14
                  if (p.intact) {
                    imp.stage = 'inter'
                    imp.path = INTER_PATH
                    imp.wp = 1
                    imp.color = '#FB923C'
                    s.interPotential = 98
                    s.stageLabel = 'عصبون واصل بيني (النخاع)'
                    if (p.stepMode) {
                      s.stageLabel = '٢. معالجة في النخاع الشوكي (عصبون بيني)'
                      s.pausedStep = true
                    }
                  } else {
                    s.statusHoldTicks = 35
                    s.stageLabel = 'انقطاع العصبون البيني — لا منعكس'
                    s.withdrawing = true
                    s.impulses.splice(i, 1)
                  }
                } else if (imp.stage === 'inter') {
                  s.trails.push({ x: imp.x, y: imp.y, color: '#22D3EE', size: 2.0, decay: 12, maxLife: 12 })
                  s.ventralGlow = 14
                  imp.stage = 'motor'
                  imp.path = MOTOR_PATH
                  imp.wp = 1
                  imp.color = '#22D3EE'
                  s.motorPotential = 94
                  s.stageLabel = 'سيال حركي صادر'
                  if (p.stepMode) {
                    s.stageLabel = '٣. خروج السيال الحركي عبر الجذر الأمامي'
                    s.pausedStep = true
                  }
                } else if (imp.stage === 'motor') {
                  s.trails.push({ x: imp.x, y: imp.y, color: '#22D3EE', size: 2.3, decay: 12, maxLife: 12 })
                  s.musclePct = 100
                  s.retracting = true
                  s.withdrawing = true
                  s.retractHoldTicks = 6
                  s.reflexCount += 1
                  s.lastReactionMs = Number(((s.ticks - imp.originContactTick) * 0.45).toFixed(2))
                  s.stageLabel = 'انقباض العضلة وسحب الجلد'
                  if (p.stepMode) {
                    s.stageLabel = '٤. انقباض العضلة وسحب الجلد بعيداً عن الشوكة'
                    s.pausedStep = true
                  }
                  s.impulses.splice(i, 1)
                } else if (imp.stage === 'brain') {
                  if (imp.eventId === s.latestEventId) {
                    s.brainArrivalMs = Number(((s.ticks - imp.originContactTick) * 0.45).toFixed(2))
                  }
                  s.trails.push({ x: imp.x, y: imp.y, color: '#EC4899', size: 1.8, decay: 12, maxLife: 12 })
                  s.impulses.splice(i, 1)
                }
                rem = 0
              }
            } else {
              const ux = (tx - imp.x) / dist
              const uy = (ty - imp.y) / dist
              imp.x += ux * rem
              imp.y += uy * rem
              rem = 0
              s.trails.push({
                x: imp.x,
                y: imp.y,
                color: imp.color,
                size: imp.size * 0.82,
                decay: 12,
                maxLife: 12,
              })
            }
          }

          if (imp && s.impulses.includes(imp)) {
            if (imp.stage === 'sensory') s.sensoryPotential = Math.max(s.sensoryPotential, 70 + imp.strength * 3)
            if (imp.stage === 'inter') s.interPotential = Math.max(s.interPotential, 95)
            if (imp.stage === 'motor') s.motorPotential = Math.max(s.motorPotential, 92)
          }
        }

        // Spawn ascending brain impulse if مسار-الدماغ is enabled
        if (p.showBrain) {
          for (const bs of brainSpawns) {
            s.impulses.push({
              stage: 'brain',
              wp: 1,
              path: BRAIN_PATH,
              x: BRAIN_PATH[0][0],
              y: BRAIN_PATH[0][1],
              strength: bs.strength,
              eventId: bs.eventId,
              originContactTick: bs.contactTick,
              color: '#EC4899',
              size: 1.05,
            })
          }
        }
      }

      // 4. update-synapses-and-arrows
      if (s.dorsalGlow > 0) s.dorsalGlow -= 1
      if (s.ventralGlow > 0) s.ventralGlow -= 1

      // 5. fade-trails
      for (let i = s.trails.length - 1; i >= 0; i--) {
        const t = s.trails[i]
        t.decay -= 1
        if (t.decay <= 0) {
          s.trails.splice(i, 1)
        } else {
          t.size *= 0.88
        }
      }

      // 6. animate-muscle-response
      if (s.retracting || s.musclePct > 0) {
        if (s.retractHoldTicks > 0) {
          s.retractHoldTicks -= 1
        } else {
          s.musclePct = Math.max(0, s.musclePct - p.relax)
          if (s.musclePct > 0 && s.musclePct < 95) {
            s.stageLabel = 'ارتخاء العضلة التدريجي'
          }
        }
        const c = s.musclePct / 100
        if (s.musclePct === 0) {
          s.retracting = false
          s.skinX = SKIN_HOME.x
          s.skinY = SKIN_HOME.y
          if (!s.withdrawing && s.statusHoldTicks === 0) {
            s.stageLabel = 'جاهز للبدء'
          }
        } else {
          s.skinX = SKIN_HOME.x + 2.3 * c
          s.skinY = SKIN_HOME.y - 1.7 * c
        }
      }

      // 7. Record rolling plot telemetry & tick
      s.history.push({
        s: s.sensoryPotential,
        i: s.interPotential,
        m: s.motorPotential,
        c: s.musclePct,
        stim: p.stim,
        thresh: p.thresh,
      })
      if (s.history.length > 90) s.history.shift()

      s.ticks += 1
      forceRender()
    }, 33)

    return () => clearInterval(id)
  }, [goRunning, forceRender])

  const s = simRef.current
  const dark = theme === 'داكن عصبي'
  const c = s.musclePct / 100
  const muscleTier = getMuscleTier(s.musclePct)

  // Flexible skin-nerve-anchors attached to moving skin
  const dermisAnchor1 = { x: s.skinX - 3.2, y: s.skinY - 2.3 }
  const dermisAnchor2 = { x: s.skinX - 2.3, y: s.skinY + 1.6 }
  const sensoryActive = s.impulses.some((imp) => imp.stage === 'sensory')
  const motorActive = s.impulses.some((imp) => imp.stage === 'motor')

  // Dynamic callouts matching NetLogo's spawn-arabic-labels
  const callouts = [
    { bx: -14.2, by: -10.8, tx: -14.2, ty: -8.2, label: 'النخاع الشوكي', brain: false },
    { bx: -3.5, by: 9.0, tx: -4.0, ty: 6.8, label: 'جذر خلفي حسي', brain: false },
    { bx: -18.8, by: 9.8, tx: -14.8, ty: 5.4, label: 'عصبون بيني', brain: false },
    { bx: -2.8, by: -6.2, tx: -3.5, ty: -3.8, label: 'جذر أمامي محرك', brain: false },
    { bx: 5.8, by: 4.4, tx: 5.8, ty: 1.8, label: 'عصب شوكي', brain: false },
    { bx: 21.8, by: 2.3, tx: s.skinX + 3.1, ty: s.skinY - 2.7, label: 'الجلد', brain: false },
    { bx: 19.6, by: -15.8, tx: 17.6, ty: -12.8, label: 'العضلة المنفذة', brain: false },
    { bx: 20.4, by: 13.8, tx: THORN_HOME.x + 0.35, ty: s.thornY + 0.4, label: 'شوكة', brain: false },
    { bx: -6.2, by: 13.0, tx: -12.3, ty: 13.0, label: 'إلى الدماغ (إدراك متأخر)', brain: true },
  ]

  return (
    <div className="flex flex-col gap-2.5 w-full">
      {/* Explicit Implementation Transparency Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cyan-500/10 border border-cyan-400/25 px-3 py-1.5 text-[11px]">
        <span className="flex items-center gap-1.5 text-cyan-200 font-semibold">
          <Cpu className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          إعادة تنفيذ برمجية مستقلة في React تطابق خوارزمية وأبعاد
          <span className="font-mono text-amber-300">Spinal_Reflex_Arc_7.0.4.nlogox</span>
          (لا تشغّل ملف NetLogo مباشرة).
        </span>
        <span className="font-mono text-slate-400">
          الخطوات: <strong className="text-white">{s.ticks}</strong> • معامل الزمن: 0.45 ms/tick
        </span>
      </div>

      {/* 3-Column Layout mirroring NetLogo 7.0.4 Interface */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3 items-stretch">
        {/* Column 1: Controls (mirrors NetLogo left column) */}
        <div className="xl:col-span-3 rounded-2xl bg-slate-900/85 border border-slate-700/80 p-3 flex flex-col gap-2.5">
          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={handleSetup}
              className="py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-100 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              إعادة التهيئة
            </button>
            <button
              onClick={() => setGoRunning((v) => !v)}
              className={`py-1.5 px-2 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition ${
                goRunning
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : 'bg-slate-800 border-slate-600 text-slate-300'
              }`}
            >
              {goRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              تشغيل / إيقاف
            </button>
            <button
              onClick={triggerPrick}
              className="py-2 px-2 rounded-lg bg-gradient-to-l from-amber-400 to-yellow-300 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 hover:brightness-110 cursor-pointer shadow-md shadow-amber-500/20"
            >
              <Zap className="w-3.5 h-3.5" />
              وخز بالشوكة
            </button>
            <button
              onClick={continueStep}
              disabled={!s.pausedStep}
              className={`py-2 px-2 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                s.pausedStep
                  ? 'bg-cyan-400 text-slate-950 border-cyan-300 animate-pulse cursor-pointer'
                  : 'bg-slate-800/50 border-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <StepForward className="w-3.5 h-3.5" />
              متابعة الخطوة
            </button>
          </div>

          {/* 4 Sliders */}
          <div className="space-y-2 text-[11px] border-t border-slate-800 pt-2">
            <div>
              <div className="flex justify-between text-slate-300 mb-0.5">
                <span>سرعة السيال العصبي</span>
                <span className="font-mono text-cyan-300">{speed.toFixed(2)} x</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="2.0"
                step="0.05"
                value={speed}
                onChange={(e) => updatePhysParam(() => setSpeed(parseFloat(e.target.value)))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-0.5">
                <span>شدة المنبّه</span>
                <span className="font-mono text-yellow-300">{stim} درجة</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={stim}
                onChange={(e) => updatePhysParam(() => setStim(parseInt(e.target.value, 10)))}
                className="w-full accent-yellow-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-0.5">
                <span>عتبة الألم</span>
                <span className="font-mono text-rose-300">{thresh} درجة</span>
              </div>
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={thresh}
                onChange={(e) => updatePhysParam(() => setThresh(parseInt(e.target.value, 10)))}
                className="w-full accent-rose-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-0.5">
                <span>سرعة ارتخاء العضلة</span>
                <span className="font-mono text-emerald-300">{relax} %/خطوة</span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                step="1"
                value={relax}
                onChange={(e) => updatePhysParam(() => setRelax(parseInt(e.target.value, 10)))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>
          </div>

          {/* 2 Choosers */}
          <div className="space-y-1.5 border-t border-slate-800 pt-2 text-[11px]">
            <div>
              <label className="block text-slate-400 mb-1">اختر تجربة جاهزة</label>
              <select
                value={preset}
                onChange={(e) => handleSelectPreset(e.target.value)}
                className="w-full rounded-lg bg-slate-950 border border-slate-700 px-2 py-1.5 text-slate-200 text-xs focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                {PRESET_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-0.5">
              {['فاتح طبي', 'داكن عصبي'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`py-1 px-2 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition ${
                    theme === t
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  }`}
                >
                  {t === 'فاتح طبي' ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* 5 Switches */}
          <div className="grid grid-cols-2 gap-1.5 text-[11px] border-t border-slate-800 pt-2">
            <button
              onClick={() => setShowLabels((v) => !v)}
              className={`py-1.5 px-2 rounded-lg border flex items-center justify-between cursor-pointer ${
                showLabels
                  ? 'bg-sky-500/15 border-sky-400/50 text-sky-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400'
              }`}
            >
              <span className="flex items-center gap-1">
                <Tag className="w-3 h-3" /> التسميات
              </span>
              <span className="font-bold">{showLabels ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() => setShowBrain((v) => !v)}
              className={`py-1.5 px-2 rounded-lg border flex items-center justify-between cursor-pointer ${
                showBrain
                  ? 'bg-pink-500/15 border-pink-400/50 text-pink-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400'
              }`}
            >
              <span className="flex items-center gap-1">
                <Brain className="w-3 h-3" /> الدماغ
              </span>
              <span className="font-bold">{showBrain ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() => updatePhysParam(() => setIntact((v) => !v))}
              className={`py-1.5 px-2 rounded-lg border flex items-center justify-between cursor-pointer ${
                intact
                  ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                  : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
              }`}
            >
              <span className="flex items-center gap-1">
                <ShieldAlert className="w-3 h-3" /> البيني
              </span>
              <span className="font-bold">{intact ? 'سليم' : 'مقطوع'}</span>
            </button>

            <button
              onClick={() => setStepMode((v) => !v)}
              className={`py-1.5 px-2 rounded-lg border flex items-center justify-between cursor-pointer ${
                stepMode
                  ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400'
              }`}
            >
              <span className="flex items-center gap-1">
                <GraduationCap className="w-3 h-3" /> تدريجي
              </span>
              <span className="font-bold">{stepMode ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() => setAutoRepeat((v) => !v)}
              className={`col-span-2 py-1.5 px-2 rounded-lg border flex items-center justify-between cursor-pointer ${
                autoRepeat
                  ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400'
              }`}
            >
              <span className="flex items-center gap-1">
                <Repeat className="w-3 h-3" /> تكرار تلقائي للمنبّه
              </span>
              <span className="font-bold">{autoRepeat ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Column 2: Anatomical Simulation View + 5 Monitors */}
        <div className="xl:col-span-6 flex flex-col gap-2.5">
          <div
            className={`rounded-2xl border overflow-hidden shadow-inner transition-colors ${
              dark ? 'bg-[#0F172A] border-slate-700' : 'bg-[#F4F8FF] border-slate-300'
            }`}
          >
            <svg viewBox="0 0 612 444" className="w-full h-[300px] sm:h-[330px] select-none block">
              <defs>
                <radialGradient id="cnsGlow" cx="22%" cy="51%" r="36%">
                  <stop offset="0%" stopColor={dark ? '#1E3A5F' : '#DCEBFF'} stopOpacity="0.6" />
                  <stop offset="100%" stopColor={dark ? '#0B1222' : '#F4F8FF'} stopOpacity="0" />
                </radialGradient>
              </defs>

              <rect width="612" height="444" fill={dark ? '#0E1629' : '#F6FAFF'} />
              <rect width="612" height="444" fill="url(#cnsGlow)" />

              {/* Header Banner */}
              <rect
                x="6"
                y="4"
                width="600"
                height="24"
                rx="4"
                fill={dark ? '#1A243A' : '#F8FBFF'}
                stroke={dark ? '#334B72' : '#9EB4CE'}
                strokeWidth="1.2"
              />
              <text
                x="306"
                y="20"
                textAnchor="middle"
                fontSize="11.5"
                fontWeight="800"
                fill={dark ? '#ECF4FF' : '#162844'}
              >
                القوس الانعكاسية — محاكاة الفعل المنعكس الشوكي
              </text>

              {/* CNS / PNS Divider at pxcor = -5.6 */}
              <line
                x1={sx(-5.6)}
                y1="30"
                x2={sx(-5.6)}
                y2="438"
                stroke={dark ? '#3E5476' : '#C6D4E4'}
                strokeWidth="1.2"
              />
              <text
                x={sx(-15.0)}
                y="44"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill={dark ? '#92B8E2' : '#4C668A'}
              >
                الجهاز العصبي المركزي
              </text>
              <text
                x={sx(10.0)}
                y="44"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="700"
                fill={dark ? '#92B8E2' : '#4C668A'}
              >
                الجهاز العصبي الطرفي والأعضاء
              </text>

              {/* Spinal Cord Cross-Section at (-14.0, -0.5) */}
              <g transform={`translate(${sx(-14.0)}, ${sy(-0.5)})`}>
                {/* 3D descending column shadow */}
                <path
                  d="M-76,4 L76,4 L68,68 L48,96 L24,104 L4,92 L0,80 L-4,92 L-24,104 L-48,96 L-68,68 Z"
                  fill="#B47844"
                  stroke="#7A4D28"
                  strokeWidth="1.5"
                />
                {/* White Matter */}
                <ellipse cx="0" cy="-6" rx="74" ry="56" fill="#F6DBD4" stroke="#B67C74" strokeWidth="2.5" />
                {/* Gray Matter Butterfly */}
                <path
                  d="M-10,-14 L-26,-36 L-40,-38 L-44,-16 L-36,2 L-48,26 L-36,42 L-18,26 L-10,12 L10,12 L18,26 L36,42 L48,26 L36,2 L44,-16 L40,-38 L26,-36 L10,-14 Z"
                  fill="#94A3A3"
                  stroke="#64748B"
                  strokeWidth="2"
                />
                {/* Central canal */}
                <circle cx="0" cy="0" r="5" fill="#334155" stroke="#64748B" strokeWidth="1.5" />
              </g>

              {/* Outer Nerve Sheaths */}
              <polyline
                points={toPoints([
                  [-7.2, 6.1],
                  [-4.0, 6.0],
                  [-0.2, 3.4],
                  [3.5, 1.3],
                  [8.8, 1.3],
                  [12.0, 1.8],
                ])}
                fill="none"
                stroke="#9A7248"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={toPoints([
                  [-7.2, -3.3],
                  [-4.0, -3.7],
                  [-0.5, -1.6],
                  [3.5, 1.0],
                ])}
                fill="none"
                stroke="#9A7248"
                strokeWidth="9.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={toPoints([
                  [8.8, 1.2],
                  [11.8, -3.2],
                ])}
                fill="none"
                stroke="#9A7248"
                strokeWidth="7.5"
                strokeLinecap="round"
              />

              {/* Dorsal Root Ganglion at (-4.0, 6.0) */}
              <circle cx={sx(-4.0)} cy={sy(6.0)} r="15" fill="#C9965B" stroke="#785028" strokeWidth="2.5" />
              <circle cx={sx(-4.0)} cy={sy(6.0)} r="5.5" fill="#16A34A" />

              {/* Flexible Sensory Fiber attached to moving skin anchors */}
              <polyline
                points={toPoints([
                  [dermisAnchor2.x, dermisAnchor2.y],
                  [dermisAnchor1.x, dermisAnchor1.y],
                  [12.0, 1.8],
                  ...SENSORY_PATH.slice(3),
                ])}
                fill="none"
                stroke="#22C55E"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Interneuron Fiber or Lesion Marker */}
              {intact ? (
                <polyline
                  points={toPoints(INTER_PATH)}
                  fill="none"
                  stroke={dark ? '#F1F5F9' : '#1E293B'}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              ) : (
                <g transform={`translate(${sx(-10.55)}, ${sy(0.7)})`}>
                  <line x1="-8" y1="-8" x2="8" y2="8" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
                  <line x1="8" y1="-8" x2="-8" y2="8" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
                </g>
              )}

              {/* Motor Fiber */}
              <polyline
                points={toPoints(MOTOR_PATH)}
                fill="none"
                stroke="#8B5CF6"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Ascending Brain Tract (only visible when مسار-الدماغ is ON) */}
              {showBrain && (
                <g>
                  <polyline
                    points={toPoints(BRAIN_PATH)}
                    fill="none"
                    stroke="#EC4899"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${sx(-12.6)},${sy(14.3)} ${sx(-13.2)},${sy(13.1)} ${sx(-12.0)},${sy(13.1)}`}
                    fill="#EC4899"
                  />
                </g>
              )}

              {/* Flow Arrows */}
              <g
                transform={`translate(${sx(10.6)}, ${sy(3.7)}) rotate(${262 - 90})`}
                opacity={sensoryActive ? 1 : 0.75}
              >
                <polygon
                  points="0,-9 7,3 2.5,3 2.5,9 -2.5,9 -2.5,3 -7,3"
                  fill={sensoryActive ? '#FACC15' : '#38BDF8'}
                />
              </g>
              <g
                transform={`translate(${sx(10.2)}, ${sy(-4.0)}) rotate(${145 - 90})`}
                opacity={motorActive ? 1 : 0.75}
              >
                <polygon
                  points="0,-9 7,3 2.5,3 2.5,9 -2.5,9 -2.5,3 -7,3"
                  fill={motorActive ? '#22D3EE' : '#38BDF8'}
                />
              </g>

              {/* Synapses */}
              <circle
                cx={sx(-11.0)}
                cy={sy(2.7)}
                r={s.dorsalGlow > 0 ? 7.5 : 5.5}
                fill={s.dorsalGlow > 0 ? '#FB923C' : '#EA580C'}
                stroke="#FFF"
                strokeWidth="1.5"
              />
              <circle
                cx={sx(-10.5)}
                cy={sy(-1.3)}
                r={s.ventralGlow > 0 ? 7.5 : 5.5}
                fill={s.ventralGlow > 0 ? '#22D3EE' : '#6D28D9'}
                stroke="#FFF"
                strokeWidth="1.5"
              />

              {/* Skin Organ (moves dynamically (+2.3c, -1.7c)) */}
              <g transform={`translate(${sx(s.skinX)}, ${sy(s.skinY)})`}>
                <rect x="-46" y="-44" width="92" height="86" rx="6" fill="#C4B5FD" stroke="#6D28D9" strokeWidth="2" />
                <rect x="-46" y="-44" width="92" height="16" rx="4" fill="#FDBA74" />
                {/* Hair follicle */}
                <path d="M10,-44 L-18,22 L-10,25 L18,-44 Z" fill="#78350F" opacity="0.8" />
                {/* Nociceptor free nerve endings inside dermis */}
                <path d="M-28,18 L-24,-10 L-26,-26 M-24,-10 L-14,-22" fill="none" stroke="#16A34A" strokeWidth="2.2" />
              </g>

              {/* Botanical Thorn */}
              <g transform={`translate(${sx(THORN_HOME.x)}, ${sy(s.thornY)})`}>
                <polygon points="0,18 -11,-18 11,-18" fill="#92400E" stroke="#451A03" strokeWidth="1.5" />
                <polygon points="0,18 -4,-8 4,-8" fill="#FEF3C7" opacity="0.8" />
              </g>

              {/* Muscle Organ (5 morphological contraction tiers) */}
              <g transform={`translate(${sx(MUSCLE_HOME.x)}, ${sy(MUSCLE_HOME.y)}) rotate(-20) scale(${muscleTier.bulge})`}>
                <polygon points="-64,-5 -44,-9 -44,9 -64,5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
                <polygon points="64,-5 44,-9 44,9 64,5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
                <ellipse
                  cx="0"
                  cy="0"
                  rx={muscleTier.rx}
                  ry={muscleTier.ry}
                  fill="#DC2626"
                  stroke="#FCA5A5"
                  strokeWidth="2"
                />
                <line x1={-muscleTier.rx * 0.65} y1="-5" x2={muscleTier.rx * 0.65} y2="-5" stroke="#7F1D1D" strokeWidth="1.5" />
                <line x1={-muscleTier.rx * 0.72} y1="0" x2={muscleTier.rx * 0.72} y2="0" stroke="#7F1D1D" strokeWidth="1.5" />
                <line x1={-muscleTier.rx * 0.65} y1="5" x2={muscleTier.rx * 0.65} y2="5" stroke="#7F1D1D" strokeWidth="1.5" />
              </g>

              {/* Fading Trail Particles */}
              {s.trails.map((t, idx) => (
                <circle
                  key={idx}
                  cx={sx(t.x)}
                  cy={sy(t.y)}
                  r={Math.max(1.5, t.size * 4.5)}
                  fill={t.color}
                  opacity={(t.decay / t.maxLife) * 0.65}
                />
              ))}

              {/* Active Impulses */}
              {s.impulses.map((imp, idx) => (
                <g key={idx}>
                  <circle cx={sx(imp.x)} cy={sy(imp.y)} r={imp.size * 7.5} fill={imp.color} opacity="0.35" />
                  <circle
                    cx={sx(imp.x)}
                    cy={sy(imp.y)}
                    r={imp.size * 4.5}
                    fill={imp.color}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                </g>
              ))}

              {/* Bottom Legend Card */}
              <g transform={`translate(${sx(-24.8)}, ${sy(-13.2)})`}>
                <rect
                  width="274"
                  height="52"
                  rx="4"
                  fill={dark ? '#1A243A' : '#F8FBFF'}
                  stroke={dark ? '#334B72' : '#9EB4CE'}
                  strokeWidth="1"
                />
                {[
                  { x: 14, y: 16, col: '#FACC15', txt: 'سيال حسّي وارد' },
                  { x: 14, y: 36, col: '#FB923C', txt: 'عصبون بيني (النخاع)' },
                  { x: 146, y: 16, col: '#22D3EE', txt: 'سيال حركي صادر' },
                  { x: 146, y: 36, col: '#EC4899', txt: 'إدراك متأخر للدماغ' },
                ].map((item) => (
                  <g key={item.txt}>
                    <circle cx={item.x} cy={item.y} r="4.5" fill={item.col} />
                    <text
                      x={item.x + 12}
                      y={item.y + 3.5}
                      fontSize="9.5"
                      fill={dark ? '#DCE8F8' : '#24344A'}
                      textAnchor="start"
                    >
                      {item.txt}
                    </text>
                  </g>
                ))}
              </g>

              {/* Dynamic Arabic Callouts when إظهار التسميات is ON */}
              {showLabels &&
                callouts
                  .filter((cItem) => !cItem.brain || showBrain)
                  .map((cItem) => {
                    const pillW = Math.max(66, cItem.label.length * 5.2 + 18)
                    const cx = Math.min(612 - pillW / 2 - 4, Math.max(pillW / 2 + 4, sx(cItem.bx)))
                    const cy = sy(cItem.by)
                    return (
                      <g key={cItem.label}>
                        <line
                          x1={cx}
                          y1={cy}
                          x2={sx(cItem.tx)}
                          y2={sy(cItem.ty)}
                          stroke={dark ? '#6E8CB4' : '#91A2B8'}
                          strokeWidth="1"
                        />
                        <circle cx={sx(cItem.tx)} cy={sy(cItem.ty)} r="2.2" fill="#EF4444" />
                        <rect
                          x={cx - pillW / 2}
                          y={cy - 10}
                          width={pillW}
                          height="20"
                          rx="10"
                          fill={dark ? '#1A263E' : '#FFFFFF'}
                          stroke={dark ? '#47658F' : '#8FA6C4'}
                          strokeWidth="1"
                        />
                        <text
                          x={cx}
                          y={cy + 3.5}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="700"
                          fill={dark ? '#EEF5FF' : '#142030'}
                        >
                          {cItem.label}
                        </text>
                      </g>
                    )
                  })}
            </svg>
          </div>

          {/* 5 Monitors Row (mirrors NetLogo bottom monitors) */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            <div className="sm:col-span-2 rounded-xl bg-slate-900/85 border border-slate-700/80 px-3 py-2">
              <div className="text-[10px] text-slate-400">المرحلة الحالية</div>
              <div className="text-xs font-extrabold text-amber-300 truncate mt-0.5">{s.stageLabel}</div>
            </div>
            <div className="rounded-xl bg-slate-900/85 border border-slate-700/80 px-2.5 py-2">
              <div className="text-[10px] text-slate-400">انقباض العضلة %</div>
              <div className="text-sm font-black font-mono text-rose-400">{s.musclePct.toFixed(1)}%</div>
            </div>
            <div className="rounded-xl bg-slate-900/85 border border-slate-700/80 px-2.5 py-2">
              <div className="text-[10px] text-slate-400">زمن المنعكس (م.ث)</div>
              <div className="text-sm font-black font-mono text-cyan-300">
                {s.lastReactionMs > 0 ? s.lastReactionMs.toFixed(1) : '0.0'}
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/85 border border-slate-700/80 px-2.5 py-2 flex items-center justify-between gap-1">
              <div>
                <div className="text-[10px] text-slate-400">الدماغ / العدد</div>
                <div className="text-xs font-black font-mono text-pink-300">
                  {s.brainArrivalMs > 0 ? s.brainArrivalMs.toFixed(1) : '0.0'} <span className="text-slate-500">|</span>{' '}
                  <span className="text-emerald-300">{s.reflexCount}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Two Live Rolling Plots (mirrors NetLogo right column) */}
        <div className="xl:col-span-3 flex flex-col justify-between gap-2.5">
          <RollingPlot
            title="جهد الفعل واستجابة العضلة"
            dark={dark}
            yMax={110}
            yTicks={[0, 50, 100]}
            series={[
              { label: 'حسّي', color: '#EAB308', data: s.history.map((h) => h.s) },
              { label: 'بيني', color: '#FB923C', data: s.history.map((h) => h.i) },
              { label: 'حركي', color: '#22D3EE', data: s.history.map((h) => h.m) },
              { label: 'انقباض %', color: '#F43F5E', width: 2.2, data: s.history.map((h) => h.c) },
            ]}
          />

          <RollingPlot
            title="مقارنة شدة المنبّه بعتبة الألم"
            dark={dark}
            yMax={11}
            yTicks={[0, 5, 10]}
            series={[
              { label: 'شدة المنبّه', color: '#F43F5E', width: 2.2, data: s.history.map((h) => h.stim) },
              { label: 'عتبة الألم', color: '#94A3B8', width: 1.6, data: s.history.map((h) => h.thresh) },
            ]}
          />

          <div className="rounded-xl bg-slate-900/85 border border-slate-800 p-2.5 text-[11px] text-slate-300 leading-relaxed">
            <span className="font-bold text-amber-300">ملاحظة الاختبار:</span> فعّل{' '}
            <span className="font-mono text-white">الدماغ</span> ثم اضغط{' '}
            <span className="font-mono text-amber-300">وخز بالشوكة</span> لمراقبة وصول المنعكس قبل الدماغ بفارق{' '}
            <span className="font-mono text-cyan-300">≈ 1.7x</span>، أو عطّل البيني لرؤية التوقف عند القرن الخلفي.
          </div>
        </div>
      </div>
    </div>
  )
}
