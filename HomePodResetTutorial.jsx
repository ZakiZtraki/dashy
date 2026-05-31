import React, { useState } from 'react';
import {
  Home,
  Settings,
  Monitor,
  Cable,
  RefreshCcw,
  Hand,
  Volume2,
  AlertCircle,
  CheckCircle2,
  Apple,
  Info,
  PowerOff,
} from 'lucide-react';

// ---------------------------------------------------------------------------
// Static data — kept outside the component so it is never re-created.
// ---------------------------------------------------------------------------

const TUTORIALS = {
  app: {
    label: 'Home App',
    title: 'Home App Reset',
    subtitle: 'The easiest method if your device is still responsive.',
    steps: [
      {
        title: 'Open the Home App',
        desc: 'Launch the Home app on your iPhone, iPad, or Mac logged in with the Apple Account used to set up the HomePod.',
        icon: <Home className="w-10 h-10 text-orange-500" />,
      },
      {
        title: 'Select HomePod',
        desc: "Find your HomePod mini in the list of your home's accessories and tap or click on it.",
        icon: <Volume2 className="w-10 h-10 text-blue-500" />,
      },
      {
        title: 'Open Settings',
        desc: 'Tap or click the Settings (gear) button, usually found in the bottom right corner or by scrolling down.',
        icon: <Settings className="w-10 h-10 text-gray-600" />,
      },
      {
        title: 'Remove Accessory',
        desc: "Scroll to the very bottom, tap 'Reset HomePod', then select 'Remove Accessory'. Wait for the white light to disappear.",
        icon: <RefreshCcw className="w-10 h-10 text-red-500" />,
      },
    ],
  },
  manual: {
    label: 'Manual',
    title: 'Manual Hardware Reset',
    subtitle: 'Use this if the Home app method fails or the HomePod is unresponsive.',
    steps: [
      {
        title: 'Unplug Power',
        desc: 'Unplug the power adapter for your HomePod mini. Wait 10 seconds, then plug it back in. Wait another 10 seconds.',
        visualState: 'off',
        overlay: <PowerOff className="w-6 h-6 text-gray-600" />,
      },
      {
        title: 'Touch and Hold',
        desc: 'Touch and hold your finger firmly directly on the top of the HomePod. A white spinning light will appear.',
        visualState: 'white',
        overlay: <Hand className="w-7 h-7 text-blue-500 drop-shadow-md" />,
      },
      {
        title: 'Wait for Red Light',
        desc: 'Keep holding your finger down. The spinning light will turn red, and Siri will announce that it is about to reset.',
        visualState: 'red',
        overlay: <Hand className="w-7 h-7 text-red-500 drop-shadow-md" />,
      },
      {
        title: 'Listen for 3 Beeps',
        desc: 'After you hear three distinct beeps, lift your finger. The HomePod will reset and chime.',
        visualState: 'white-pulse',
      },
    ],
  },
  mac: {
    label: 'Mac / PC',
    title: 'Mac / PC Restore',
    subtitle: 'Restores your HomePod to factory settings and updates its software.',
    steps: [
      {
        title: 'Connect via USB-C',
        desc: 'Plug your HomePod mini directly into your computer using the attached USB-C cable.',
        icon: <Cable className="w-10 h-10 text-gray-500" />,
      },
      {
        title: 'Open Finder or App',
        desc: 'On a Mac, open a new Finder window. On a PC, open the Apple Devices app or iTunes.',
        icon: <Monitor className="w-10 h-10 text-blue-500" />,
      },
      {
        title: 'Select HomePod',
        desc: "Look for your HomePod mini in the sidebar under 'Locations' or Devices, and select it.",
        icon: <Apple className="w-10 h-10 text-gray-800" />,
      },
      {
        title: 'Restore Device',
        desc: "Click the 'Restore HomePod' button. Wait for the progress bar to complete.",
        icon: <RefreshCcw className="w-10 h-10 text-red-500" />,
      },
    ],
  },
};

const TAB_KEYS = Object.keys(TUTORIALS);

// ---------------------------------------------------------------------------
// HomePod mini illustration with LED states
// ---------------------------------------------------------------------------

const TOP_LIGHT = {
  white: (
    <div className="w-full h-full animate-spin bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.9)_360deg)] blur-[2px]" />
  ),
  red: (
    <div className="w-full h-full animate-spin bg-[conic-gradient(from_0deg,transparent_0deg,rgba(239,68,68,0.9)_360deg)] blur-[2px]" />
  ),
  'white-pulse': (
    <div className="w-4 h-4 rounded-full bg-white blur-[3px] animate-pulse" />
  ),
};

const HomePodGraphic = ({ state, overlay }) => {
  const isOff = state === 'off';
  return (
    <div className="relative flex flex-col items-center justify-center w-full h-full">
      {/* Body */}
      <div
        className={`w-16 h-14 rounded-[50%] shadow-lg flex justify-center items-start pt-1.5 border-b relative overflow-hidden transition-all duration-300 ${
          isOff
            ? 'bg-gradient-to-b from-gray-500 to-gray-700 border-gray-800 opacity-70'
            : 'bg-gradient-to-b from-gray-700 to-gray-900 border-gray-950'
        }`}
      >
        {/* Fabric mesh texture */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at center, #ffffff 1px, transparent 1px)',
            backgroundSize: '3px 3px',
          }}
        />
        {/* Top touch surface */}
        <div className="relative w-6 h-6 bg-black rounded-full flex items-center justify-center overflow-hidden border-2 border-gray-800 shadow-inner">
          {TOP_LIGHT[state] ?? null}
        </div>
      </div>

      {/* Power cable stub */}
      <div
        className={`w-1 h-3 rounded-b-full transition-colors duration-300 ${
          isOff ? 'bg-gray-400' : 'bg-gray-600'
        }`}
      />

      {/* Interaction overlay (hand icon, power icon, etc.) */}
      {overlay && (
        <div className="absolute -top-3 -right-3 z-10 animate-bounce">{overlay}</div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Single tutorial step card
// ---------------------------------------------------------------------------

const StepCard = ({ number, title, desc, icon, visualState, overlay, isLast }) => (
  <div className="relative mb-6">
    {/* Connector between steps */}
    {!isLast && (
      <div className="absolute left-10 top-[5.5rem] bottom-[-1.5rem] w-px bg-gray-200" />
    )}

    {/* Card — needs `relative` so the number badge positions against it */}
    <div className="relative flex bg-white rounded-3xl p-5 md:p-6 shadow-sm border border-gray-100 items-start gap-5 md:gap-6 w-full transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
      {/* Step number badge */}
      <div className="absolute -left-3 -top-3 w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold shadow-md border-2 border-white z-10">
        {number}
      </div>

      {/* Visual */}
      <div className="flex-shrink-0 w-20 h-20 md:w-24 md:h-24 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100 shadow-inner relative overflow-hidden">
        {visualState ? (
          <HomePodGraphic state={visualState} overlay={overlay} />
        ) : (
          icon
        )}
      </div>

      {/* Text */}
      <div className="flex-1 pt-1">
        <h3 className="text-lg md:text-xl font-bold text-gray-900 tracking-tight">{title}</h3>
        <p className="text-gray-500 mt-1.5 text-sm md:text-base leading-relaxed">{desc}</p>
      </div>
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Main app
// ---------------------------------------------------------------------------

export default function App() {
  const [activeTab, setActiveTab] = useState('app');
  const tutorial = TUTORIALS[activeTab];

  return (
    <>
      {/* Mount-time fade-in for tab panel transitions */}
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .tab-panel-enter { animation: fadeSlideIn 0.35s ease both; }
      `}</style>

      <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-200">
        <div className="max-w-3xl mx-auto px-4 py-12 md:py-20">

          {/* ---- Header ---- */}
          <header className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-gray-800 to-black text-white mb-6 shadow-xl shadow-black/20">
              <Volume2 size={36} />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-slate-900">
              Reset HomePod mini
            </h1>
            <p className="text-lg text-slate-500 max-w-xl mx-auto">
              Choose a method below to restore your HomePod to its factory default settings.
            </p>
          </header>

          {/* ---- Stereo pair warning ---- */}
          <div className="bg-orange-50 border border-orange-200 rounded-3xl p-5 md:p-6 flex gap-4 text-orange-900 mb-10 shadow-sm items-start">
            <AlertCircle className="w-6 h-6 flex-shrink-0 mt-0.5 text-orange-600" />
            <div>
              <h4 className="font-bold text-lg mb-1">Before you begin: Stereo Pairs</h4>
              <p className="text-sm md:text-base opacity-90 leading-relaxed">
                If your HomePod mini is part of a stereo pair, you{' '}
                <strong className="font-bold">must ungroup</strong> the speakers in the Home
                app first. Tap the paired speakers, tap Settings{' '}
                <Settings size={13} className="inline opacity-75" />, and select "Ungroup
                Accessories".
              </p>
            </div>
          </div>

          {/* ---- Tab selector ---- */}
          <div
            role="tablist"
            aria-label="Reset methods"
            className="flex flex-col sm:flex-row bg-slate-200/60 p-1.5 rounded-2xl md:rounded-full mx-auto mb-10 shadow-inner gap-1"
          >
            {TAB_KEYS.map((key) => (
              <button
                key={key}
                role="tab"
                id={`tab-${key}`}
                aria-selected={activeTab === key}
                aria-controls={`panel-${key}`}
                onClick={() => setActiveTab(key)}
                className={`flex-1 px-6 py-3 rounded-xl md:rounded-full text-sm md:text-base font-semibold transition-all duration-200 ${
                  activeTab === key
                    ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/80'
                }`}
              >
                {TUTORIALS[key].label}
              </button>
            ))}
          </div>

          {/* ---- Tab panel — keyed so React remounts it on tab change, triggering the CSS animation ---- */}
          <section
            key={activeTab}
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
            className="tab-panel-enter"
          >
            <div className="mb-8 text-center md:text-left px-2">
              <h2 className="text-2xl font-bold text-slate-800">{tutorial.title} Steps</h2>
              <p className="text-slate-500 mt-1">{tutorial.subtitle}</p>
            </div>

            <div className="pl-4 md:pl-6">
              {tutorial.steps.map((step, index) => (
                <StepCard
                  key={index}
                  number={index + 1}
                  {...step}
                  isLast={index === tutorial.steps.length - 1}
                />
              ))}
            </div>

            {/* Success banner */}
            <div className="mt-8 bg-green-50 border border-green-200 rounded-3xl p-6 text-center shadow-sm">
              <CheckCircle2 className="w-10 h-10 text-green-500 mx-auto mb-3" />
              <h4 className="font-bold text-green-900 text-lg mb-1">Reset Complete</h4>
              <p className="text-green-700 text-sm">
                Once the HomePod chimes and shows a pulsing white light, hold your iPhone next
                to it to set it up again.
              </p>
            </div>
          </section>

          {/* ---- Footer ---- */}
          <footer className="mt-20 text-center text-sm text-slate-400 flex items-center justify-center gap-2">
            <Info size={16} /> Data verified with official Apple Support documentation.
          </footer>

        </div>
      </div>
    </>
  );
}
