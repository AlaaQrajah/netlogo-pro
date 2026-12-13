import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Play, RotateCcw, Zap, Brain, Activity, AlertTriangle } from 'lucide-react'

const PRESETS = {
  'منعكس طبيعي': { speed: 1.0, stim: 7, thresh: 3, intact: true },
  'منبّه ضعيف (دون العتبة)': { speed: 1.0, stim: 2, thresh: 4, intact: true },
  'انقطاع العصبون البيني': { speed: 1.0, stim: 7, thresh: 3, intact: false },
  'منعكس سريع جداً': { speed: 1.6, stim: 10, thresh: 2, intact: true },
}

const SENSORY_PTS = [
  [435, 118],
  [412, 148],
  [370, 175],
  [310, 178],
  [255, 165],
  [215, 128],
  [172, 128],
  [145, 146],
]
const INTER_PTS = [
  [145, 146],
  [149, 172],
  [149, 198],
]
const MOTOR_PTS = [
  [149, 198],
  [175, 222],
  [218, 224],
  [260, 200],
  [310, 186],
  [368, 186],
  [410, 232],
  [444, 286],
]
const BRAIN_PTS = [
  [145, 146],
  [132, 108],
  [128, 62],
  [128, 24],
]

function samplePolyline(pts, t) {
  const clamped = Math.max(0, Math.min(1, t))
  const totalSegs = pts.length - 1
  const scaled = clamped * totalSegs
  const idx = Math.min(totalSegs - 1, Math.floor(scaled))
  const frac = scaled - idx
  const [x1, y1] = pts[idx]
  const [x2, y2] = pts[idx + 1]
  return [x1 + (x2 - x1) * frac, y1 + (y2 - y1) * frac]
}

export default function InteractiveReflexLab() {
  const [preset, setPreset] = useState('منعكس طبيعي')
  const [speed, setSpeed] = useState(1.0)
  const [stim, setStim] = useState(7)
  const [thresh, setThresh] = useState(3)
  const [intact, setIntact] = useState(true)
  const [showBrain, setShowBrain] = useState(true)

  const [stageText, setStageText] = useState('جاهز للبدء')
  const [thornY, setThornY] = useState(0) // 0..1 down to skin
  const [sensoryPos, setSensoryPos] = useState(null)
  const [interPos, setInterPos] = useState(null)
  const [motorPos, setMotorPos] = useState(null)
  const [brainPos, setBrainPos] = useState(null)
  const [contraction, setContraction] = useState(0)
  const [reflexMs, setReflexMs] = useState(0)
  const [brainMs, setBrainMs] = useState(0)
  const [reflexCount, setReflexCount] = useState(0)
  const [potentials, setPotentials] = useState({ s: 0, i: 0, m: 0 })

  const timerRef = useRef(null)
  const runningRef = useRef(false)

  const stopAnim = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    runningRef.current = false
  }

  useEffect(() => () => stopAnim(), [])

  const applyPreset = (name) => {
    setPreset(name)
    if (PRESETS[name]) {
      const p = PRESETS[name]
      setSpeed(p.speed)
      setStim(p.stim)
      setThresh(p.thresh)
      setIntact(p.intact)
    }
  }

  const resetAll = () => {
    stopAnim()
    setStageText('جاهز للبدء')
    setThornY(0)
    setSensoryPos(null)
    setInterPos(null)
    setMotorPos(null)
    setBrainPos(null)
    setContraction(0)
    setReflexMs(0)
    setBrainMs(0)
    setPotentials({ s: 0, i: 0, m: 0 })
  }

  const triggerPrick = () => {
    if (runningRef.current) return
    runningRef.current = true
    setReflexMs(0)
    setBrainMs(0)
    setSensoryPos(null)
    setInterPos(null)
    setMotorPos(null)
    setBrainPos(null)
    setContraction(0)
    setStageText('اقتراب الشوكة')

    let phase = 'thorn-down'
    let pThorn = 0
    let pSens = 0
    let pInter = 0
    let pMotor = 0
    let pBrain = 0
    let brainActive = false
    let reflexDone = false
    let cLevel = 0
    let holdCnt = 0
    let ticksSinceContact = 0

    const dtStep = 0.045 * speed

    timerRef.current = setInterval(() => {
      if (phase === 'thorn-down') {
        pThorn += 0.18
        if (pThorn >= 1) {
          pThorn = 1
          ticksSinceContact = 0
          if (stim >= thresh) {
            phase = 'sensory'
            setStageText('سيال حسّي وارد')
            setPotentials({ s: 70 + stim * 3, i: 0, m: 0 })
          } else {
            phase = 'subthreshold-return'
            setStageText('دون عتبة الألم — لا استجابة')
          }
        }
        setThornY(pThorn)
        return
      }

      if (phase === 'subthreshold-return') {
        pThorn = Math.max(0, pThorn - 0.14)
        setThornY(pThorn)
        holdCnt += 1
        if (pThorn === 0 && holdCnt > 16) {
          setStageText('جاهز للبدء')
          stopAnim()
        }
        return
      }

      ticksSinceContact += 1

      if (brainActive) {
        pBrain += dtStep * 0.42
        if (pBrain >= 1) {
          brainActive = false
          setBrainPos(null)
          setBrainMs(Number((33.3 / speed * 1.7).toFixed(1)))
        } else {
          setBrainPos(samplePolyline(BRAIN_PTS, pBrain))
        }
      }

      if (phase === 'sensory') {
        pSens += dtStep * 1.25
        setPotentials({ s: 70 + stim * 3, i: 0, m: 0 })
        if (pSens >= 1) {
          setSensoryPos(null)
          if (showBrain && intact) {
            brainActive = true
            pBrain = 0
          }
          if (intact) {
            phase = 'inter'
            setStageText('عصبون واصل بيني (النخاع)')
            setPotentials({ s: 32, i: 98, m: 0 })
          } else {
            phase = 'blocked-return'
            setStageText('انقطاع العصبون البيني — لا منعكس')
            setPotentials({ s: 0, i: 0, m: 0 })
            holdCnt = 0
          }
        } else {
          setSensoryPos(samplePolyline(SENSORY_PTS, pSens))
        }
        return
      }

      if (phase === 'blocked-return') {
        pThorn = Math.max(0, pThorn - 0.14)
        setThornY(pThorn)
        holdCnt += 1
        if (holdCnt > 20 && !brainActive) {
          setStageText('جاهز للبدء')
          stopAnim()
        }
        return
      }

      if (phase === 'inter') {
        pInter += dtStep * 2.2
        setPotentials({ s: 10, i: 95, m: 0 })
        if (pInter >= 1) {
          setInterPos(null)
          phase = 'motor'
          setStageText('سيال حركي صادر')
          setPotentials({ s: 0, i: 28, m: 94 })
        } else {
          setInterPos(samplePolyline(INTER_PTS, pInter))
        }
        return
      }

      if (phase === 'motor') {
        pMotor += dtStep * 1.15
        setPotentials({ s: 0, i: 0, m: 92 })
        if (pMotor >= 1) {
          setMotorPos(null)
          phase = 'contract'
          cLevel = 100
          holdCnt = 0
          reflexDone = true
          setContraction(100)
          setReflexCount((c) => c + 1)
          setReflexMs(Number((33.3 / speed).toFixed(1)))
          setStageText('انقباض العضلة وسحب الجلد')
          setPotentials({ s: 0, i: 0, m: 35 })
        } else {
          setMotorPos(samplePolyline(MOTOR_PTS, pMotor))
        }
        return
      }

      if (phase === 'contract') {
        pThorn = Math.max(0, pThorn - 0.16)
        setThornY(pThorn)
        setPotentials((prev) => ({
          s: Math.max(0, prev.s - 10),
          i: Math.max(0, prev.i - 10),
          m: Math.max(0, prev.m - 12),
        }))
        holdCnt += 1
        if (holdCnt > 6) {
          cLevel = Math.max(0, cLevel - 7)
          setContraction(cLevel)
          if (cLevel > 0 && cLevel < 95) {
            setStageText('ارتخاء العضلة التدريجي')
          }
          if (cLevel === 0 && !brainActive && reflexDone) {
            setStageText('جاهز للبدء')
            stopAnim()
          }
        }
      }
    }, 35)
  }

  const skinShiftX = (contraction / 100) * 14
  const skinShiftY = -(contraction / 100) * -10

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full">
      {/* Control Panel */}
      <div className="lg:col-span-4 rounded-2xl bg-slate-900/80 border border-sky-400/20 p-4 flex flex-col gap-3 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold tracking-wide text-cyan-300">لوحة التحكم التفاعلية</span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            {preset}
          </span>
        </div>

        {/* Preset pills */}
        <div className="grid grid-cols-2 gap-1.5">
          {Object.keys(PRESETS).map((name) => (
            <button
              key={name}
              onClick={() => applyPreset(name)}
              className={`text-xs py-1.5 px-2 rounded-lg border text-right transition cursor-pointer ${
                preset === name
                  ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200 font-bold'
                  : 'bg-slate-800/60 border-slate-700/70 text-slate-300 hover:border-slate-500'
              }`}
            >
              {name}
            </button>
          ))}
        </div>

        {/* Sliders */}
        <div className="space-y-2.5 text-xs">
          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>سرعة السيال العصبي</span>
              <span className="font-mono text-cyan-300">{speed.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.4"
              max="2.0"
              step="0.1"
              value={speed}
              onChange={(e) => {
                setSpeed(parseFloat(e.target.value))
                setPreset('يدوي (تخصيص حر)')
              }}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>شدة المنبّه</span>
              <span className="font-mono text-yellow-300">{stim} / 10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={stim}
              onChange={(e) => {
                setStim(parseInt(e.target.value, 10))
                setPreset('يدوي (تخصيص حر)')
              }}
              className="w-full accent-yellow-400 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-slate-300 mb-1">
              <span>عتبة الألم</span>
              <span className="font-mono text-rose-300">{thresh} / 8</span>
            </div>
            <input
              type="range"
              min="1"
              max="8"
              step="1"
              value={thresh}
              onChange={(e) => {
                setThresh(parseInt(e.target.value, 10))
                setPreset('يدوي (تخصيص حر)')
              }}
              className="w-full accent-rose-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Switches */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            onClick={() => {
              setIntact((v) => !v)
              setPreset('يدوي (تخصيص حر)')
            }}
            className={`py-2 px-2.5 rounded-xl border flex items-center justify-between transition cursor-pointer ${
              intact
                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                : 'bg-red-500/15 border-red-400/50 text-red-200'
            }`}
          >
            <span>عصبون بيني سليم</span>
            <span className="font-bold">{intact ? 'نعم' : 'مقطوع'}</span>
          </button>

          <button
            onClick={() => setShowBrain((v) => !v)}
            className={`py-2 px-2.5 rounded-xl border flex items-center justify-between transition cursor-pointer ${
              showBrain
                ? 'bg-pink-500/15 border-pink-400/50 text-pink-200'
                : 'bg-slate-800/70 border-slate-700 text-slate-400'
            }`}
          >
            <span>مسار الدماغ</span>
            <span className="font-bold">{showBrain ? 'مفعّل' : 'مخفي'}</span>
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-2 mt-auto pt-1">
          <button
            onClick={triggerPrick}
            className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-l from-amber-400 to-yellow-300 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition shadow-lg shadow-amber-500/20 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            وخز بالشوكة
          </button>
          <button
            onClick={resetAll}
            className="py-2.5 px-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:bg-slate-700 transition cursor-pointer"
            title="إعادة التهيئة"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Animated Canvas + Telemetry */}
      <div className="lg:col-span-8 flex flex-col gap-3">
        <div className="relative rounded-2xl bg-[#0E172A] border border-sky-400/20 p-3 overflow-hidden shadow-inner">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
              المرحلة النشطة:{' '}
              <span className="text-amber-300">{stageText}</span>
            </span>
            <div className="flex gap-2 text-[11px]">
              <span className="px-2 py-0.5 rounded-full bg-yellow-400/15 text-yellow-300 border border-yellow-400/30">
                حسّي
              </span>
              <span className="px-2 py-0.5 rounded-full bg-orange-400/15 text-orange-300 border border-orange-400/30">
                بيني
              </span>
              <span className="px-2 py-0.5 rounded-full bg-cyan-400/15 text-cyan-300 border border-cyan-400/30">
                حركي
              </span>
              <span className="px-2 py-0.5 rounded-full bg-pink-400/15 text-pink-300 border border-pink-400/30">
                دماغ
              </span>
            </div>
          </div>

          <svg viewBox="0 0 540 330" className="w-full h-[250px] md:h-[275px] select-none">
            {/* CNS / PNS Divider */}
            <line x1="200" y1="8" x2="200" y2="322" stroke="#334155" strokeDasharray="4 4" strokeWidth="1.2" />
            <text x="112" y="20" fill="#7DD3FC" fontSize="11" textAnchor="middle" fontWeight="700">
              الجهاز العصبي المركزي
            </text>
            <text x="370" y="20" fill="#7DD3FC" fontSize="11" textAnchor="middle" fontWeight="700">
              الجهاز العصبي الطرفي والأعضاء
            </text>

            {/* Spinal Cord Cross-Section */}
            <g transform="translate(108, 175)">
              <ellipse cx="0" cy="0" rx="70" ry="56" fill="#F3CFC7" stroke="#B67C74" strokeWidth="3" />
              <path
                d="M-8,-12 L-22,-32 L-34,-34 L-38,-14 L-32,2 L-42,24 L-32,38 L-16,24 L-8,12 L8,12 L16,24 L32,38 L42,24 L32,2 L38,-14 L34,-34 L22,-32 L8,-12 Z"
                fill="#94A3A3"
                stroke="#64748B"
                strokeWidth="2"
              />
              <circle cx="0" cy="2" r="4.5" fill="#334155" />
            </g>

            {/* Nerve Sheaths */}
            <polyline
              points="145,146 172,128 215,128 255,165 310,180 370,180 435,118"
              fill="none"
              stroke="#8B684C"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.7"
            />
            <polyline
              points="149,198 175,222 218,224 260,200 310,184 370,184 410,232 444,286"
              fill="none"
              stroke="#8B684C"
              strokeWidth="11"
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity="0.7"
            />

            {/* Dorsal Root Ganglion */}
            <circle cx="215" cy="128" r="15" fill="#C9965B" stroke="#785028" strokeWidth="2.5" />
            <circle cx="215" cy="128" r="5" fill="#16A34A" />

            {/* Sensory, Interneuron, Motor, Brain Colored Fibers */}
            <polyline
              points="435,118 412,148 370,175 310,178 255,165 215,128 172,128 145,146"
              fill="none"
              stroke="#22C55E"
              strokeWidth="3"
            />
            {intact ? (
              <polyline points="145,146 149,172 149,198" fill="none" stroke="#1E293B" strokeWidth="3.5" />
            ) : (
              <g>
                <line x1="141" y1="164" x2="157" y2="180" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
                <line x1="157" y1="164" x2="141" y2="180" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
              </g>
            )}
            <polyline
              points="149,198 175,222 218,224 260,200 310,186 368,186 410,232 444,286"
              fill="none"
              stroke="#8B5CF6"
              strokeWidth="3"
            />
            {showBrain && (
              <g>
                <polyline
                  points="145,146 132,108 128,62 128,24"
                  fill="none"
                  stroke="#EC4899"
                  strokeWidth="2.5"
                  strokeDasharray={brainPos ? 'none' : '4 3'}
                />
                <polygon points="128,16 122,28 134,28" fill="#EC4899" />
              </g>
            )}

            {/* Synapses */}
            <circle cx="145" cy="146" r="5.5" fill={interPos ? '#FB923C' : '#334155'} stroke="#FDE047" strokeWidth="1.5" />
            <circle cx="149" cy="198" r="5.5" fill={motorPos ? '#22D3EE' : '#6D28D9'} stroke="#A78BFA" strokeWidth="1.5" />

            {/* Skin Block (retracts dynamically) */}
            <g transform={`translate(${skinShiftX}, ${skinShiftY})`}>
              <rect x="422" y="78" width="90" height="62" rx="6" fill="#C4B5FD" stroke="#6D28D9" strokeWidth="2" />
              <rect x="422" y="78" width="90" height="14" rx="4" fill="#FDBA74" />
              <path d="M432,126 L444,104 L448,90 M444,104 L455,94" fill="none" stroke="#16A34A" strokeWidth="2" />
              <text x="467" y="156" fill="#CBD5E1" fontSize="11" textAnchor="middle">
                الجلد
              </text>
            </g>

            {/* Botanical Thorn */}
            <g transform={`translate(442, ${28 + thornY * 38})`}>
              <polygon points="12,42 4,0 20,0" fill="#B45309" stroke="#451A03" strokeWidth="1.5" />
              <polygon points="12,42 9,22 15,22" fill="#FEF3C7" />
            </g>

            {/* Contracting Skeletal Muscle */}
            <g transform="translate(446, 286) rotate(-22)">
              <ellipse
                cx="0"
                cy="0"
                rx={52 - (contraction / 100) * 12}
                ry={17 + (contraction / 100) * 8}
                fill="#DC2626"
                stroke="#FCA5A5"
                strokeWidth="2"
              />
              <line x1="-30" y1="-4" x2="30" y2="-4" stroke="#7F1D1D" strokeWidth="1.5" />
              <line x1="-32" y1="4" x2="32" y2="4" stroke="#7F1D1D" strokeWidth="1.5" />
            </g>

            {/* Moving Impulses */}
            {sensoryPos && (
              <g>
                <circle cx={sensoryPos[0]} cy={sensoryPos[1]} r="11" fill="#FACC15" opacity="0.35" />
                <circle cx={sensoryPos[0]} cy={sensoryPos[1]} r="6.5" fill="#FACC15" stroke="#FFF" strokeWidth="2" />
              </g>
            )}
            {interPos && (
              <g>
                <circle cx={interPos[0]} cy={interPos[1]} r="11" fill="#FB923C" opacity="0.4" />
                <circle cx={interPos[0]} cy={interPos[1]} r="6.5" fill="#FB923C" stroke="#FFF" strokeWidth="2" />
              </g>
            )}
            {motorPos && (
              <g>
                <circle cx={motorPos[0]} cy={motorPos[1]} r="11" fill="#22D3EE" opacity="0.4" />
                <circle cx={motorPos[0]} cy={motorPos[1]} r="6.5" fill="#22D3EE" stroke="#FFF" strokeWidth="2" />
              </g>
            )}
            {brainPos && (
              <g>
                <circle cx={brainPos[0]} cy={brainPos[1]} r="9" fill="#EC4899" opacity="0.4" />
                <circle cx={brainPos[0]} cy={brainPos[1]} r="5" fill="#EC4899" stroke="#FFF" strokeWidth="1.5" />
              </g>
            )}
          </svg>
        </div>

        {/* Live Monitors Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="rounded-xl bg-slate-900/80 border border-slate-700/80 p-2.5">
            <div className="text-[11px] text-slate-400">انقباض العضلة</div>
            <div className="text-lg font-extrabold font-mono text-rose-400">{contraction}%</div>
          </div>
          <div className="rounded-xl bg-slate-900/80 border border-slate-700/80 p-2.5">
            <div className="text-[11px] text-slate-400">زمن المنعكس (م.ث)</div>
            <div className="text-lg font-extrabold font-mono text-cyan-300">
              {reflexMs > 0 ? `${reflexMs} ms` : '—'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/80 border border-slate-700/80 p-2.5">
            <div className="text-[11px] text-slate-400">وصول الدماغ (م.ث)</div>
            <div className="text-lg font-extrabold font-mono text-pink-400">
              {brainMs > 0 ? `${brainMs} ms` : '—'}
            </div>
          </div>
          <div className="rounded-xl bg-slate-900/80 border border-slate-700/80 p-2.5">
            <div className="text-[11px] text-slate-400">جهد الفعل الحي</div>
            <div className="flex gap-1.5 items-end h-6 mt-0.5">
              <motion.div
                animate={{ height: `${Math.max(12, potentials.s)}%` }}
                className="flex-1 bg-yellow-400 rounded-t"
              />
              <motion.div
                animate={{ height: `${Math.max(12, potentials.i)}%` }}
                className="flex-1 bg-orange-400 rounded-t"
              />
              <motion.div
                animate={{ height: `${Math.max(12, potentials.m)}%` }}
                className="flex-1 bg-cyan-400 rounded-t"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
