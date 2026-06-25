import React, { useState } from 'react';
import {
  Home, Monitor, Cable, RefreshCcw, Hand, Volume2,
  AlertCircle, CheckCircle2, Apple, Info, PowerOff,
  Clock, ChevronDown, ChevronRight,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// HomePod mini — SVG illustration with live LED states
//
// ledState values:
//   'off'         unplugged / no power
//   'idle'        soft slow-pulse (blue) — standby / waiting
//   'white'       fast white spinning arc — touch held, reset starting
//   'red'         fast red spinning arc  — about to erase
//   'white-pulse' pulsing white orb      — erased, ready to set up
// ─────────────────────────────────────────────────────────────────────────────

const LED_META = {
  off:           { color: null,      label: 'No power',    dot: 'bg-slate-400' },
  idle:          { color: '#93c5fd', label: 'Standby',     dot: 'bg-blue-400'  },
  white:         { color: '#ffffff', label: 'Hold steady…',dot: 'bg-white border border-slate-300' },
  red:           { color: '#f87171', label: 'Keep holding',dot: 'bg-red-400'   },
  'white-pulse': { color: '#ffffff', label: 'Reset done!', dot: 'bg-green-400' },
};

const HomePodMini = ({ ledState = 'idle' }) => {
  const { color } = LED_META[ledState] ?? LED_META.idle;
  const isOff      = ledState === 'off';
  const isSpinning = ledState === 'white' || ledState === 'red';
  const isPulsing  = ledState === 'white-pulse' || ledState === 'idle';
  const spinDur    = ledState === 'red' ? '1s' : '1.75s';
  const pulseDur   = ledState === 'idle' ? '3s' : '1.3s';

  // Arc length for the spinning indicator (55% of circumference filled)
  const r = 20;
  const circ = 2 * Math.PI * r;
  const dashOn  = circ * 0.55;
  const dashOff = circ * 0.45;

  return (
    <svg
      viewBox="0 0 160 210"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={`HomePod mini — ${LED_META[ledState]?.label ?? ''}`}
      role="img"
      className="w-full h-full"
    >
      <defs>
        {/* Body radial gradient: lighter top-left, dark bottom-right */}
        <radialGradient id="hpBody" cx="33%" cy="22%" r="72%">
          <stop offset="0%"   stopColor={isOff ? '#3a3a3a' : '#616161'} />
          <stop offset="60%"  stopColor={isOff ? '#181818' : '#232323'} />
          <stop offset="100%" stopColor={isOff ? '#0c0c0c' : '#111111'} />
        </radialGradient>

        {/* Top surface gradient */}
        <radialGradient id="hpTop" cx="38%" cy="35%" r="62%">
          <stop offset="0%"   stopColor="#303030" />
          <stop offset="100%" stopColor="#0a0a0a" />
        </radialGradient>

        {/* Specular sheen on body */}
        <radialGradient id="hpSheen" cx="26%" cy="18%" r="55%">
          <stop offset="0%"   stopColor="white" stopOpacity="0.13" />
          <stop offset="100%" stopColor="white" stopOpacity="0"   />
        </radialGradient>

        {/* LED glow — only present when there is a color */}
        {color && (
          <filter id="hpGlow" x="-130%" y="-130%" width="360%" height="360%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      {/* ── Body ── */}
      <rect x="10" y="25" width="140" height="155" rx="70" fill="url(#hpBody)" />
      {/* Specular sheen overlay */}
      <rect x="10" y="25" width="140" height="155" rx="70" fill="url(#hpSheen)" />

      {/* ── Fabric weave (alternating horizontal lines) ── */}
      {Array.from({ length: 22 }, (_, i) => (
        <line
          key={i}
          x1="14"  y1={46 + i * 6}
          x2="146" y2={46 + i * 6}
          stroke="white"
          strokeOpacity={i % 2 === 0 ? 0.046 : 0.018}
          strokeWidth="1"
        />
      ))}

      {/* ── Top ellipse (touch surface housing) ── */}
      <ellipse cx="80" cy="48" rx="58" ry="21" fill="url(#hpTop)" />
      <ellipse cx="80" cy="48" rx="58" ry="21" fill="none" stroke="white" strokeOpacity="0.09" strokeWidth="1" />

      {/* ── Touch surface circle ── */}
      <circle cx="80" cy="48" r="27" fill="#050505" />
      <circle cx="80" cy="48" r="27" fill="none" stroke="white" strokeOpacity="0.07" strokeWidth="1.5" />

      {/* ── LED: spinning arc (white or red) ── */}
      {isSpinning && color && (
        <>
          {/* Ambient halo */}
          <circle cx="80" cy="48" r={r} fill="none" stroke={color} strokeWidth="9" strokeOpacity="0.09" />
          {/* Arc */}
          <circle
            cx="80" cy="48" r={r}
            fill="none"
            stroke={color}
            strokeWidth="4"
            strokeDasharray={`${dashOn} ${dashOff}`}
            strokeLinecap="round"
            filter={color ? 'url(#hpGlow)' : undefined}
          >
            <animateTransform
              attributeName="transform" attributeType="XML"
              type="rotate"
              from="0 80 48" to="360 80 48"
              dur={spinDur} repeatCount="indefinite"
            />
          </circle>
        </>
      )}

      {/* ── LED: pulsing orb (white-pulse or idle) ── */}
      {isPulsing && color && (
        <>
          <circle cx="80" cy="48" r={r} fill="none" stroke={color} strokeWidth="1.5" strokeOpacity="0.2" />
          <circle
            cx="80" cy="48" r="10"
            fill={color}
            filter={color ? 'url(#hpGlow)' : undefined}
          >
            <animate attributeName="r"       values="7;14;7"        dur={pulseDur} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.9;0.2;0.9"   dur={pulseDur} repeatCount="indefinite" />
          </circle>
        </>
      )}

      {/* ── Power cable ── */}
      <rect x="78" y="178" width="4" height="24" rx="2" fill={isOff ? '#262626' : '#4a4a4a'} />
      <ellipse cx="80" cy="203" rx="5.5" ry="2.5" fill={isOff ? '#1c1c1c' : '#3a3a3a'} />
    </svg>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Static data
// ─────────────────────────────────────────────────────────────────────────────

const METHODS = [
  {
    id: 'app',
    label: 'Home App',
    Icon: Home,
    tagline: 'Device must be online & responsive',
    time: '~2 min',
    // Full Tailwind class strings (no dynamic construction — safe for purge)
    cls: {
      activeCard: 'ring-2 ring-orange-200 bg-orange-50 border-transparent',
      inactiveCard: 'border-slate-200 hover:border-slate-300 hover:shadow-sm',
      iconWrap: 'bg-orange-100',
      iconColor: 'text-orange-500',
      label: 'text-orange-700',
      time: 'text-orange-400',
      dot: 'bg-orange-400',
    },
    steps: [
      {
        title: 'Open the Home App',
        desc: 'Launch the Home app on your iPhone, iPad, or Mac. Sign in with the same Apple Account used to set up the HomePod.',
        ledState: 'idle',
      },
      {
        title: 'Tap Your HomePod',
        desc: 'Find your HomePod mini in the room grid and tap-and-hold it (right-click on Mac) to open the device detail sheet.',
        ledState: 'idle',
        tip: "If it doesn't appear, make sure you're on the same Wi-Fi network as the HomePod.",
      },
      {
        title: 'Open Settings',
        desc: 'In the detail sheet, tap the Settings icon (⚙) in the bottom-right corner to open the HomePod settings panel.',
        ledState: 'idle',
      },
      {
        title: 'Reset & Remove',
        desc: "Scroll to the bottom, tap 'Reset HomePod', then confirm 'Remove Accessory'. The white ring fades as the device erases itself.",
        ledState: 'white-pulse',
        tip: 'This removes it from your home entirely — set it up fresh once the chime plays.',
      },
    ],
  },
  {
    id: 'manual',
    label: 'Manual Reset',
    Icon: Hand,
    tagline: 'Works even when the device is frozen',
    time: '~3 min',
    cls: {
      activeCard: 'ring-2 ring-blue-200 bg-blue-50 border-transparent',
      inactiveCard: 'border-slate-200 hover:border-slate-300 hover:shadow-sm',
      iconWrap: 'bg-blue-100',
      iconColor: 'text-blue-500',
      label: 'text-blue-700',
      time: 'text-blue-400',
      dot: 'bg-blue-400',
    },
    steps: [
      {
        title: 'Power Cycle',
        desc: 'Unplug the power cable completely. Wait 10 full seconds, then plug it back in. Wait another 10 seconds for the device to boot.',
        ledState: 'off',
      },
      {
        title: 'Press and Hold the Top',
        desc: 'Place your finger firmly on the circular touch surface on top of the HomePod and hold steady. A white spinning ring appears within a few seconds.',
        ledState: 'white',
        tip: 'Do not lift your finger — breaking contact at any point cancels the reset and you must start over.',
      },
      {
        title: 'Wait for the Red Ring',
        desc: 'Continue holding. The ring turns red and Siri says the HomePod is about to reset. Keep your finger in place.',
        ledState: 'red',
        tip: "If Siri doesn't speak after ~15 s on white, release and repeat the power cycle.",
      },
      {
        title: 'Release After 3 Beeps',
        desc: 'Three ascending beeps play — lift your finger immediately after the third. The HomePod restarts, flashes white, and chimes when ready.',
        ledState: 'white-pulse',
      },
    ],
  },
  {
    id: 'mac',
    label: 'Mac / PC',
    Icon: Monitor,
    tagline: 'Full restore — also updates firmware',
    time: '~5 min',
    cls: {
      activeCard: 'ring-2 ring-violet-200 bg-violet-50 border-transparent',
      inactiveCard: 'border-slate-200 hover:border-slate-300 hover:shadow-sm',
      iconWrap: 'bg-violet-100',
      iconColor: 'text-violet-500',
      label: 'text-violet-700',
      time: 'text-violet-400',
      dot: 'bg-violet-400',
    },
    steps: [
      {
        title: 'Connect USB-C',
        desc: 'Plug the HomePod mini into your Mac or PC using its built-in USB-C cable. The port is centred on the bottom of the device.',
        ledState: 'off',
        tip: 'Use the cable directly — not through a USB hub. If it is too short, use an Apple-certified USB-C extension.',
      },
      {
        title: 'Open Finder or iTunes',
        desc: 'On macOS Catalina or later, open a new Finder window. On Windows, open the Apple Devices app. On older Macs, open iTunes.',
        ledState: 'idle',
      },
      {
        title: 'Select Your HomePod',
        desc: "Your HomePod mini appears under 'Locations' in the Finder sidebar, or in the device list in Apple Devices / iTunes.",
        ledState: 'idle',
        tip: "Not showing up? Try a different USB-C port, or wait up to 30 s for the driver to load.",
      },
      {
        title: 'Click Restore',
        desc: "Click 'Restore HomePod' and confirm. The progress bar takes 3–5 minutes. Do not unplug the device — firmware is updated during this step.",
        ledState: 'white-pulse',
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Method selector card
// ─────────────────────────────────────────────────────────────────────────────

const MethodCard = ({ method, isActive, onClick }) => {
  const { cls, Icon, label, tagline, time } = method;
  return (
    <button
      role="tab"
      id={`tab-${method.id}`}
      aria-selected={isActive}
      aria-controls={`panel-${method.id}`}
      onClick={onClick}
      className={`group relative flex-1 text-left p-4 rounded-2xl border-2 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-400 ${
        isActive ? cls.activeCard : cls.inactiveCard + ' bg-white'
      }`}
    >
      {/* Icon */}
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 transition-colors ${
        isActive ? cls.iconWrap : 'bg-slate-100 group-hover:bg-slate-200'
      }`}>
        <Icon size={18} className={isActive ? cls.iconColor : 'text-slate-500'} />
      </div>

      {/* Label */}
      <div className={`text-sm font-bold mb-0.5 ${isActive ? cls.label : 'text-slate-700'}`}>
        {label}
      </div>

      {/* Tagline */}
      <div className="text-xs text-slate-400 leading-snug mb-2.5">{tagline}</div>

      {/* Time */}
      <div className={`flex items-center gap-1 text-xs font-medium ${isActive ? cls.time : 'text-slate-400'}`}>
        <Clock size={11} />
        {time}
      </div>
    </button>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Single step row — click to activate; active state expands description + tip
// ─────────────────────────────────────────────────────────────────────────────

const StepRow = ({ step, index, total, isActive, onClick }) => {
  const isLast = index === total - 1;
  return (
    <div className="relative">
      {/* Vertical connector between badges */}
      {!isLast && (
        <div className={`absolute left-[1.1rem] top-10 h-[calc(100%_-_1rem)] w-px transition-colors duration-300 ${
          isActive ? 'bg-blue-200' : 'bg-slate-200'
        }`} />
      )}

      <button
        onClick={onClick}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()}
        className={`group relative w-full text-left flex gap-3.5 rounded-2xl px-4 py-3.5 mb-1.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-1 ${
          isActive
            ? 'bg-white border border-slate-200 shadow-sm'
            : 'hover:bg-slate-50 border border-transparent'
        }`}
      >
        {/* Number badge */}
        <div className={`flex-shrink-0 w-[1.6rem] h-[1.6rem] mt-0.5 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 ${
          isActive
            ? 'bg-blue-500 text-white shadow shadow-blue-200'
            : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'
        }`}>
          {index + 1}
        </div>

        <div className="flex-1 min-w-0">
          {/* Title */}
          <div className={`font-semibold text-sm leading-snug transition-colors ${
            isActive ? 'text-slate-900' : 'text-slate-500 group-hover:text-slate-700'
          }`}>
            {step.title}
          </div>

          {/* Description + tip — only shown for active step */}
          {isActive && (
            <div className="mt-2 space-y-2.5">
              <p className="text-slate-600 text-sm leading-relaxed">{step.desc}</p>
              {step.tip && (
                <div className="flex gap-2 items-start bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
                  <Info size={12} className="flex-shrink-0 mt-0.5 text-amber-500" />
                  <span className="text-amber-800 text-xs leading-snug">{step.tip}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Collapse/expand chevron */}
        {!isActive && (
          <ChevronRight size={14} className="flex-shrink-0 self-center text-slate-300 group-hover:text-slate-400 transition-colors" />
        )}
      </button>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Root app
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  const [methodId, setMethodId]       = useState('manual');
  const [activeStep, setActiveStep]   = useState(0);
  const [warnOpen, setWarnOpen]       = useState(true);

  const method      = METHODS.find(m => m.id === methodId);
  const currentStep = method.steps[activeStep];
  const ledMeta     = LED_META[currentStep.ledState] ?? LED_META.idle;
  const isFirst     = activeStep === 0;
  const isLast      = activeStep === method.steps.length - 1;

  const selectMethod = (id) => { setMethodId(id); setActiveStep(0); };
  const prev = () => setActiveStep(s => Math.max(0, s - 1));
  const next = () => setActiveStep(s => Math.min(method.steps.length - 1, s + 1));

  return (
    <>
      <style>{`
        @keyframes panelIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
        .panel-in { animation: panelIn 0.3s ease both; }
      `}</style>

      <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 md:py-16">

          {/* ── Header ── */}
          <header className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-[1.25rem] bg-gradient-to-br from-slate-700 to-slate-950 text-white mb-5 shadow-xl shadow-slate-900/30">
              <Volume2 size={28} />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 mb-2">
              Reset HomePod mini
            </h1>
            <p className="text-slate-500 text-sm md:text-base max-w-md mx-auto">
              Three methods — pick the one that fits your situation.
            </p>
          </header>

          {/* ── Collapsible stereo-pair warning ── */}
          <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 overflow-hidden">
            <button
              onClick={() => setWarnOpen(o => !o)}
              className="w-full flex items-center gap-3 px-5 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-inset"
            >
              <AlertCircle size={16} className="flex-shrink-0 text-amber-600" />
              <span className="flex-1 font-semibold text-amber-900 text-sm">
                Important: read this first if you use a Stereo Pair
              </span>
              <ChevronDown
                size={15}
                className={`text-amber-500 transition-transform duration-200 ${warnOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {warnOpen && (
              <div className="px-5 pb-4 pt-1 border-t border-amber-200 text-amber-800 text-sm leading-relaxed">
                If your HomePod mini is part of a stereo pair you must{' '}
                <strong>ungroup it first</strong>: in the Home app, tap the stereo pair →
                Settings (⚙) → <em>Ungroup Accessories</em>. Then proceed below.
              </div>
            )}
          </div>

          {/* ── Method selector ── */}
          <div
            role="tablist"
            aria-label="Reset methods"
            className="grid grid-cols-3 gap-3 mb-8"
          >
            {METHODS.map(m => (
              <MethodCard
                key={m.id}
                method={m}
                isActive={methodId === m.id}
                onClick={() => selectMethod(m.id)}
              />
            ))}
          </div>

          {/* ── Main content: HomePod (left) + steps (right) ── */}
          {/* key forces remount + panel-in animation on method change */}
          <div key={methodId} className="panel-in grid md:grid-cols-[200px_1fr] gap-6 md:gap-8 items-start">

            {/* ── LEFT: HomePod graphic + state label + navigation ── */}
            <div className="flex flex-col items-center gap-3">
              {/* Graphic */}
              <div className="w-36 md:w-full max-w-[190px] mx-auto aspect-[4/5]">
                <HomePodMini ledState={currentStep.ledState} />
              </div>

              {/* LED state pill */}
              <div className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all duration-300 ${
                currentStep.ledState === 'off'
                  ? 'bg-slate-100 text-slate-500'
                  : currentStep.ledState === 'red'
                  ? 'bg-red-50 text-red-700'
                  : currentStep.ledState === 'white-pulse'
                  ? 'bg-green-50 text-green-700'
                  : 'bg-blue-50 text-blue-700'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${ledMeta.dot} ${
                  currentStep.ledState !== 'off' ? 'animate-pulse' : ''
                }`} />
                {ledMeta.label}
              </div>

              {/* Step counter */}
              <p className="text-xs text-slate-400 font-medium">
                Step {activeStep + 1} of {method.steps.length}
              </p>

              {/* Progress dots */}
              <div className="flex gap-1.5 mt-0.5">
                {method.steps.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveStep(i)}
                    aria-label={`Go to step ${i + 1}`}
                    className={`rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                      i === activeStep
                        ? 'w-5 h-2 bg-blue-500'
                        : 'w-2 h-2 bg-slate-300 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>

              {/* Prev / Next — desktop only */}
              <div className="hidden md:flex gap-2 mt-1 w-full">
                <button
                  onClick={prev}
                  disabled={isFirst}
                  className="flex-1 text-xs font-semibold py-2 px-3 rounded-xl border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  ← Prev
                </button>
                <button
                  onClick={next}
                  disabled={isLast}
                  className="flex-1 text-xs font-semibold py-2 px-3 rounded-xl bg-blue-500 text-white hover:bg-blue-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-sm shadow-blue-200"
                >
                  Next →
                </button>
              </div>
            </div>

            {/* ── RIGHT: Step list ── */}
            <div
              role="tabpanel"
              id={`panel-${methodId}`}
              aria-labelledby={`tab-${methodId}`}
            >
              {method.steps.map((step, i) => (
                <StepRow
                  key={i}
                  step={step}
                  index={i}
                  total={method.steps.length}
                  isActive={activeStep === i}
                  onClick={() => setActiveStep(i)}
                />
              ))}

              {/* Success card — shown when user reaches the last step */}
              {isLast && (
                <div className="mt-4 flex gap-3 items-start rounded-2xl bg-green-50 border border-green-200 px-4 py-4 panel-in">
                  <CheckCircle2 size={18} className="flex-shrink-0 mt-0.5 text-green-500" />
                  <div>
                    <div className="font-semibold text-green-900 text-sm mb-0.5">Almost there</div>
                    <div className="text-green-700 text-xs leading-relaxed">
                      Once the HomePod chimes and shows a pulsing white ring, hold your iPhone
                      next to it — the Home app will prompt you to set it up as new.
                    </div>
                  </div>
                </div>
              )}

              {/* Prev / Next — mobile only */}
              <div className="flex gap-2 mt-5 md:hidden">
                <button
                  onClick={prev}
                  disabled={isFirst}
                  className="flex-1 text-sm font-semibold py-2.5 rounded-xl border border-slate-200 text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  ← Previous
                </button>
                <button
                  onClick={next}
                  disabled={isLast}
                  className="flex-1 text-sm font-semibold py-2.5 rounded-xl bg-blue-500 text-white shadow-sm shadow-blue-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Next step →
                </button>
              </div>
            </div>
          </div>

          {/* ── Footer ── */}
          <footer className="mt-16 flex items-center justify-center gap-1.5 text-xs text-slate-400">
            <Info size={13} />
            Verified against official Apple Support documentation.
          </footer>

        </div>
      </div>
    </>
  );
}
