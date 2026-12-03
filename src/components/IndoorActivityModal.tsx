import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Landmark,
  Palette,
  Sparkles,
  Trophy,
  Wrench,
  X,
} from 'lucide-react';
import { IndoorActivityKind } from '../types/game';

export interface IndoorActivityOutcome {
  kind: IndoorActivityKind;
  rmDelta: number;
  serenityDelta: number;
  energyDelta: number;
  summary: string;
  unlockKapcai?: boolean;
}

interface IndoorActivityModalProps {
  kind: IndoorActivityKind;
  buildingName: string;
  buildingSubtitle: string;
  district: string;
  energy: number;
  onComplete: (outcome: IndoorActivityOutcome) => void;
  onClose: () => void;
}

/* ============================================================================
 * 1. BADMINTON SMASH CHALLENGE
 * ==========================================================================*/
const BadmintonActivity: React.FC<{
  buildingName: string;
  energy: number;
  onComplete: (outcome: IndoorActivityOutcome) => void;
}> = ({ buildingName, energy, onComplete }) => {
  const TOTAL_SHOTS = 5;
  const [started, setStarted] = useState(false);
  const [shotIndex, setShotIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lastCallout, setLastCallout] = useState<string>('Time your smash inside the emerald sweet zone!');
  const [markerPct, setMarkerPct] = useState(50);
  const [finished, setFinished] = useState(false);
  const markerRef = useRef(50);
  const rafRef = useRef(0);
  const startTimeRef = useRef(0);

  useEffect(() => {
    if (!started || finished) return;
    startTimeRef.current = performance.now();
    const speed = 2.4 + shotIndex * 0.35;
    const step = (now: number) => {
      const t = (now - startTimeRef.current) / 1000;
      const pct = 50 + Math.sin(t * speed) * 46;
      markerRef.current = pct;
      setMarkerPct(pct);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [started, finished, shotIndex]);

  const handleSwing = useCallback(() => {
    if (!started || finished) return;
    const pos = markerRef.current;
    const distFromCenter = Math.abs(pos - 50);
    let pts = 0;
    let msg = '';
    if (distFromCenter <= 10) {
      pts = 3;
      msg = 'SMASH! Crisp down-the-line winner (+3 pts)';
      setStreak((s) => s + 1);
    } else if (distFromCenter <= 24) {
      pts = 2;
      msg = 'Clean Drop Shot! Well placed (+2 pts)';
      setStreak((s) => s + 1);
    } else {
      pts = 1;
      msg = 'High Clear — kept the rally alive (+1 pt)';
      setStreak(0);
    }

    const nextScore = score + pts;
    setScore(nextScore);
    setLastCallout(msg);

    if (shotIndex + 1 >= TOTAL_SHOTS) {
      setFinished(true);
    } else {
      setShotIndex((i) => i + 1);
    }
  }, [finished, score, shotIndex, started]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === ' ' || e.key === 'Enter') && started && !finished) {
        e.preventDefault();
        handleSwing();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, handleSwing, started]);

  const prizeRM = Math.max(6, Math.round(score * 1.4));
  const serenityGain = 6 + score;

  if (energy < 6 && !started) {
    return (
      <div className="p-4 rounded-xl bg-[#243329] border border-amber-200/15 text-center space-y-3">
        <p className="text-sm text-amber-100">
          Your Energy is too low ({energy}) for a court match. Sip Kopi O or grab Pisang Goreng first!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-[#132219] border border-emerald-400/25 p-3.5 sm:p-4">
        {/* Mini Court SVG */}
        <svg viewBox="0 0 320 110" className="w-full h-24 sm:h-28 rounded-lg bg-[#14532d] border border-emerald-300/30">
          <rect x="16" y="10" width="288" height="90" fill="none" stroke="#ecfdf5" strokeWidth="2" />
          <line x1="160" y1="10" x2="160" y2="100" stroke="#fef08a" strokeWidth="2.5" strokeDasharray="4 3" />
          <line x1="95" y1="10" x2="95" y2="100" stroke="#ecfdf5" strokeWidth="1.2" opacity="0.65" />
          <line x1="225" y1="10" x2="225" y2="100" stroke="#ecfdf5" strokeWidth="1.2" opacity="0.65" />
          <line x1="16" y1="24" x2="304" y2="24" stroke="#ecfdf5" strokeWidth="1" opacity="0.5" />
          <line x1="16" y1="86" x2="304" y2="86" stroke="#ecfdf5" strokeWidth="1" opacity="0.5" />
          {/* Shuttlecock position tied to markerPct */}
          <circle
            cx={24 + (markerPct / 100) * 272}
            cy={55 - Math.sin((markerPct / 100) * Math.PI) * 22}
            r="6"
            fill="#fef08a"
            stroke="#18221b"
            strokeWidth="1.5"
          />
        </svg>

        <div className="mt-3 flex items-center justify-between text-xs font-mono tabular-nums">
          <span className="text-emerald-300">
            Rally: {Math.min(TOTAL_SHOTS, shotIndex + (finished ? 0 : 1))}/{TOTAL_SHOTS}
          </span>
          <span className="text-amber-300 font-bold">Score: {score} pts</span>
          <span className="text-sky-300">Streak: {streak}x</span>
        </div>

        {/* Timing Meter */}
        <div className="mt-3 relative h-7 rounded-lg bg-[#0d1510] border border-amber-200/20 overflow-hidden">
          <div className="absolute inset-y-0 left-[26%] right-[26%] bg-sky-500/25" />
          <div className="absolute inset-y-0 left-[40%] right-[40%] bg-emerald-400/45 border-x border-emerald-300/60" />
          <div
            className="absolute top-0.5 bottom-0.5 w-2.5 -ml-1.25 rounded-sm bg-amber-300 shadow"
            style={{ left: `${markerPct}%` }}
          />
        </div>

        <p className="mt-2.5 text-xs text-center text-amber-100/90 min-h-[1.25rem]">
          {lastCallout}
        </p>
      </div>

      {!started ? (
        <button
          onClick={() => setStarted(true)}
          className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#18221b] font-display font-bold text-sm cursor-pointer transition-colors"
        >
          Start 5-Rally Match at {buildingName} (-6 Energy)
        </button>
      ) : !finished ? (
        <button
          onClick={handleSwing}
          className="w-full min-h-[48px] py-3.5 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 active:scale-[0.98] text-[#0f1712] font-display font-extrabold text-base cursor-pointer transition-transform"
        >
          SMASH / HIT SHUTTLE [Space]
        </button>
      ) : (
        <div className="p-4 rounded-xl bg-[#243329] border border-emerald-300/35 space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-base text-amber-200">
              Match Complete!
            </span>
            <span className="font-mono tabular-nums text-sm font-bold text-emerald-300">
              {score}/15 pts
            </span>
          </div>
          <p className="text-xs text-amber-100/80">
            Local club players cheer your footwork! Reward: +RM {prizeRM} &amp; +{serenityGain} Serenity.
          </p>
          <button
            onClick={() =>
              onComplete({
                kind: 'badminton',
                rmDelta: prizeRM,
                serenityDelta: serenityGain,
                energyDelta: -6,
                summary: `Scored ${score}/15 in Badminton at ${buildingName}! (+RM ${prizeRM}, +${serenityGain} Serenity)`,
              })
            }
            className="w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#18221b] font-display font-bold text-sm cursor-pointer"
          >
            Collect Prize &amp; Return to Court
          </button>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 2. ART & BATIK GALLERY STUDIO
 * ==========================================================================*/
const GALLERY_EXHIBITS = [
  {
    id: 'minang_dusk',
    title: 'Senja di Bumbung Panjang',
    artist: 'Hafizul Karim · Seremban',
    medium: 'Acrylic & Gold Leaf on Canvas',
    note: 'Warm twilight hues cast across sweeping Minangkabau horn roofs above Jalan Yam Tuan.',
    bg: '#1e1b4b',
    accent: '#f59e0b',
    accent2: '#b91c1c',
  },
  {
    id: 'tasik_morning',
    title: 'Raintrees of Taman Tasik',
    artist: 'Mei Ling Tan · Lake Gardens',
    medium: 'Watercolour & Ink Wash',
    note: 'Morning egrets skimming past pink lotus pads beneath ancient Angsana canopies.',
    bg: '#0f2922',
    accent: '#34d399',
    accent2: '#f472b6',
  },
  {
    id: 'bunga_raya',
    title: 'Songket & Bunga Raya Study',
    artist: 'Puan Salmah · Adat Craft Guild',
    medium: 'Hand-Stamped Wax Batik',
    note: 'Five crimson hibiscus petals woven beside geometric Negeri Sembilan songket motifs.',
    bg: '#2b1320',
    accent: '#fb7185',
    accent2: '#fde047',
  },
];

const GalleryActivity: React.FC<{
  buildingName: string;
  onComplete: (outcome: IndoorActivityOutcome) => void;
}> = ({ buildingName, onComplete }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [inspected, setInspected] = useState<number[]>([0]);
  const [frameTone, setFrameTone] = useState<'gold' | 'teal' | 'crimson'>('gold');
  const [curatedTag, setCuratedTag] = useState('Heritage Harmony');

  const art = GALLERY_EXHIBITS[selectedIdx];
  const frameBorder =
    frameTone === 'gold'
      ? 'border-amber-400'
      : frameTone === 'teal'
      ? 'border-emerald-400'
      : 'border-rose-400';

  const selectExhibit = (idx: number) => {
    setSelectedIdx(idx);
    if (!inspected.includes(idx)) {
      setInspected((prev) => [...prev, idx]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {GALLERY_EXHIBITS.map((ex, i) => (
          <button
            key={ex.id}
            onClick={() => selectExhibit(i)}
            className={`min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer truncate ${
              selectedIdx === i
                ? 'bg-amber-400 text-[#18221b] border-amber-300'
                : 'bg-[#243329] text-amber-100/85 border-amber-200/15 hover:bg-[#2f4236]'
            }`}
          >
            {inspected.includes(i) ? '✓ ' : ''}Plate {i + 1}
          </button>
        ))}
      </div>

      {/* Framed Artwork Preview */}
      <div className={`rounded-xl p-3 bg-[#141c17] border-4 ${frameBorder} shadow-lg`}>
        <svg viewBox="0 0 320 130" className="w-full h-32 sm:h-36 rounded-md" style={{ background: art.bg }}>
          {selectedIdx === 0 && (
            <>
              <circle cx="245" cy="36" r="22" fill={art.accent} opacity="0.85" />
              <path d="M25 110 Q95 75 160 36 Q225 75 295 110 L255 115 L65 115 Z" fill={art.accent2} />
              <rect x="85" y="90" width="150" height="36" fill="#78350f" />
              <rect x="148" y="98" width="24" height="28" fill="#fef08a" opacity="0.85" />
            </>
          )}
          {selectedIdx === 1 && (
            <>
              <ellipse cx="160" cy="108" rx="145" ry="22" fill="#0ea5e9" opacity="0.45" />
              <circle cx="90" cy="48" r="34" fill={art.accent} opacity="0.8" />
              <circle cx="220" cy="44" r="38" fill="#10b981" opacity="0.75" />
              <ellipse cx="120" cy="106" rx="16" ry="5" fill="#4ade80" />
              <circle cx="122" cy="101" r="5" fill={art.accent2} />
              <path d="M180 38 Q192 26 204 38" stroke="#f8fafc" strokeWidth="2.5" fill="none" />
            </>
          )}
          {selectedIdx === 2 && (
            <>
              {[0, 1, 2, 3, 4].map((k) => {
                const ang = (k * 72 * Math.PI) / 180;
                const cx = 160 + Math.cos(ang) * 24;
                const cy = 65 + Math.sin(ang) * 24;
                return <circle key={k} cx={cx} cy={cy} r="20" fill={art.accent} opacity="0.88" />;
              })}
              <circle cx="160" cy="65" r="10" fill={art.accent2} />
              <rect x="20" y="16" width="280" height="98" fill="none" stroke={art.accent2} strokeWidth="2" strokeDasharray="6 4" />
            </>
          )}
        </svg>
        <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <div className="font-display font-bold text-sm sm:text-base text-amber-200">{art.title}</div>
            <div className="text-[11px] text-amber-300/80">{art.artist} · {art.medium}</div>
          </div>
          <span className="text-[11px] px-2 py-0.5 rounded bg-amber-400/15 text-amber-200 border border-amber-300/25">
            {curatedTag}
          </span>
        </div>
        <p className="text-xs text-amber-100/80 mt-1.5 leading-relaxed">{art.note}</p>
      </div>

      {/* Curate Frame & Theme */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="bg-[#243329] p-2.5 rounded-lg border border-amber-200/15">
          <div className="text-[11px] text-amber-200/80 font-semibold mb-1.5">Frame Finish</div>
          <div className="flex gap-1.5">
            {(['gold', 'teal', 'crimson'] as const).map((tone) => (
              <button
                key={tone}
                onClick={() => setFrameTone(tone)}
                className={`flex-1 min-h-[38px] rounded text-xs font-semibold capitalize cursor-pointer border ${
                  frameTone === tone
                    ? 'bg-amber-400 text-[#18221b] border-amber-300'
                    : 'bg-[#1a251e] text-amber-100/80 border-amber-200/15'
                }`}
              >
                {tone}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#243329] p-2.5 rounded-lg border border-amber-200/15">
          <div className="text-[11px] text-amber-200/80 font-semibold mb-1.5">Curator Plaque</div>
          <select
            value={curatedTag}
            onChange={(e) => setCuratedTag(e.target.value)}
            className="w-full min-h-[38px] px-2.5 rounded bg-[#141d17] border border-amber-200/20 text-xs text-amber-100"
          >
            <option value="Heritage Harmony">Heritage Harmony</option>
            <option value="Sungai Ujong Light">Sungai Ujong Light</option>
            <option value="Seremban Modern">Seremban Modern</option>
          </select>
        </div>
      </div>

      <button
        onClick={() =>
          onComplete({
            kind: 'gallery',
            rmDelta: 10 + inspected.length * 2,
            serenityDelta: 8 + inspected.length * 2,
            energyDelta: 0,
            summary: `Curated "${curatedTag}" at ${buildingName}! (+RM ${10 + inspected.length * 2}, +${8 + inspected.length * 2} Serenity)`,
          })
        }
        className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#18221b] font-display font-bold text-sm cursor-pointer"
      >
        Sign Guestbook &amp; Curate Exhibit ({inspected.length}/3 Viewed)
      </button>
    </div>
  );
};

/* ============================================================================
 * 3. MUSEUM ARTIFACTS & HERITAGE QUIZ
 * ==========================================================================*/
const MUSEUM_ARTIFACTS = [
  {
    id: 'cannon',
    name: '1847 Kota Lukut Brass Lela Cannon',
    era: 'Raja Jumaat Era · Lukut',
    fact: 'Cast-bronze swivel cannon that once guarded Bukit Kota Lukut above the Lukut River tin trade.',
  },
  {
    id: 'adat',
    name: 'Adat Perpatih Teratak Model',
    era: 'Minangkabau Heritage · Sungai Ujong',
    fact: 'Curved buffalo-horn bumbung panjang timber joinery built without iron nails.',
  },
  {
    id: 'ktm_bell',
    name: '1904 Seremban Railway Brass Bell',
    era: 'Early Tin & Rail Boom',
    fact: 'Signalled steam locomotives arriving along Jalan Stesen connecting Seremban to Port Dickson & KL.',
  },
];

const MUSEUM_QUESTIONS = [
  {
    q: 'How many historic Luaks do the nine pillars of Masjid Negeri Seremban symbolise?',
    options: ['Seven', 'Nine', 'Twelve'],
    answer: 1,
  },
  {
    q: 'Which hilltop fort near Port Dickson & Lukut oversaw the 1840s tin trade?',
    options: ['Kota Lukut', 'Kota Bharu', 'Padang MPS'],
    answer: 0,
  },
];

const MuseumActivity: React.FC<{
  buildingName: string;
  onComplete: (outcome: IndoorActivityOutcome) => void;
}> = ({ buildingName, onComplete }) => {
  const [viewedIds, setViewedIds] = useState<string[]>(['cannon']);
  const [qIdx, setQIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [quizDone, setQuizDone] = useState(false);

  const toggleArtifact = (id: string) => {
    if (!viewedIds.includes(id)) {
      setViewedIds((prev) => [...prev, id]);
    }
  };

  const currentQ = MUSEUM_QUESTIONS[qIdx];

  const handleAnswer = (idx: number) => {
    if (picked !== null) return;
    setPicked(idx);
    const isCorrect = idx === currentQ.answer;
    const nextCorrect = correctCount + (isCorrect ? 1 : 0);
    if (isCorrect) setCorrectCount(nextCorrect);
    window.setTimeout(() => {
      if (qIdx + 1 < MUSEUM_QUESTIONS.length) {
        setQIdx((i) => i + 1);
        setPicked(null);
      } else {
        setQuizDone(true);
      }
    }, 650);
  };

  const rmReward = 10 + correctCount * 4 + viewedIds.length;
  const serenityReward = 8 + correctCount * 3 + viewedIds.length;

  return (
    <div className="space-y-3.5">
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider text-amber-300/90">
          Artifact Cases ({viewedIds.length}/{MUSEUM_ARTIFACTS.length} Inspected)
        </div>
        <div className="grid grid-cols-1 gap-2">
          {MUSEUM_ARTIFACTS.map((art) => {
            const seen = viewedIds.includes(art.id);
            return (
              <button
                key={art.id}
                onClick={() => toggleArtifact(art.id)}
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                  seen
                    ? 'bg-[#25362b] border-amber-300/45'
                    : 'bg-[#1b271f] border-amber-200/15 hover:bg-[#223127]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-xs sm:text-sm text-amber-100">{art.name}</span>
                  <span className="text-[11px] font-mono text-emerald-300 shrink-0">
                    {seen ? 'Inspected ✓' : 'Tap to Inspect'}
                  </span>
                </div>
                <div className="text-[11px] text-amber-300/75 mt-0.5">{art.era}</div>
                {seen && <p className="text-xs text-amber-100/80 mt-1">{art.fact}</p>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Heritage Mini Quiz */}
      <div className="p-3.5 rounded-xl bg-[#151e18] border border-amber-200/15 space-y-2.5">
        {!quizDone ? (
          <>
            <div className="text-xs font-semibold text-sky-300">
              Heritage Check {qIdx + 1}/{MUSEUM_QUESTIONS.length}
            </div>
            <div className="text-sm font-semibold text-amber-50">{currentQ.q}</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {currentQ.options.map((opt, idx) => {
                const chosen = picked === idx;
                const correct = picked !== null && idx === currentQ.answer;
                return (
                  <button
                    key={opt}
                    onClick={() => handleAnswer(idx)}
                    className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                      correct
                        ? 'bg-emerald-400 text-[#0f1712] border-emerald-300'
                        : chosen
                        ? 'bg-rose-500/40 text-rose-100 border-rose-400'
                        : 'bg-[#243329] hover:bg-[#2f4236] text-amber-100 border-amber-200/15'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4" />
              Tour Complete · {correctCount}/{MUSEUM_QUESTIONS.length} Correct!
            </div>
            <button
              onClick={() =>
                onComplete({
                  kind: 'museum',
                  rmDelta: rmReward,
                  serenityDelta: serenityReward,
                  energyDelta: 0,
                  summary: `Completed Heritage Tour at ${buildingName}! (+RM ${rmReward}, +${serenityReward} Serenity)`,
                })
              }
              className="w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#18221b] font-display font-bold text-sm cursor-pointer"
            >
              Claim Curator Stamp Bonus (+RM {rmReward})
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. CAR & KAPCAI REPAIR BAY
 * ==========================================================================*/
const CarRepairActivity: React.FC<{
  buildingName: string;
  energy: number;
  onComplete: (outcome: IndoorActivityOutcome) => void;
}> = ({ buildingName, energy, onComplete }) => {
  const [vehicle, setVehicle] = useState<'Perodua Myvi 1.5' | 'Proton Saga FLX' | 'Kapcai Kriss 110'>(
    'Perodua Myvi 1.5'
  );
  const [lugProgress, setLugProgress] = useState(0); // 0..100
  const [oilDone, setOilDone] = useState(false);
  const [tyreKpa, setTyreKpa] = useState(140); // target 210..230

  const lugDone = lugProgress >= 100;
  const tyreDone = tyreKpa >= 210 && tyreKpa <= 230;
  const allDone = lugDone && oilDone && tyreDone;

  if (energy < 5 && !allDone) {
    return (
      <div className="p-4 rounded-xl bg-[#243329] border border-amber-200/15 text-center">
        <p className="text-sm text-amber-100">
          Need at least 5 Energy before lifting vehicles in the repair bay! Grab a Kopi O first.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <div className="flex flex-wrap gap-1.5">
        {(['Perodua Myvi 1.5', 'Proton Saga FLX', 'Kapcai Kriss 110'] as const).map((v) => (
          <button
            key={v}
            onClick={() => setVehicle(v)}
            className={`flex-1 min-w-[110px] min-h-[40px] px-2.5 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
              vehicle === v
                ? 'bg-sky-400 text-[#0f172a] border-sky-300'
                : 'bg-[#243329] text-amber-100/80 border-amber-200/15'
            }`}
          >
            {v}
          </button>
        ))}
      </div>

      {/* Step 1: Torque Wheel Lug Nuts */}
      <div className="p-3 rounded-xl bg-[#223027] border border-amber-200/15 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-amber-100">1. Torque Wheel Bolts ({vehicle})</span>
          <span className="font-mono text-emerald-300">{lugProgress}%</span>
        </div>
        <div className="h-2.5 rounded bg-[#121a15] overflow-hidden">
          <div className="h-full bg-amber-400 transition-all duration-150" style={{ width: `${lugProgress}%` }} />
        </div>
        <button
          disabled={lugDone}
          onClick={() => setLugProgress((p) => Math.min(100, p + 25))}
          className={`w-full min-h-[42px] rounded-lg text-xs font-bold cursor-pointer ${
            lugDone
              ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 cursor-default'
              : 'bg-amber-400 hover:bg-amber-300 text-[#18221b]'
          }`}
        >
          {lugDone ? 'Wheel Torque Spec Locked ✓' : 'Turn Torque Wrench (+25%)'}
        </button>
      </div>

      {/* Step 2: Engine Oil & Spark Check */}
      <div className="p-3 rounded-xl bg-[#223027] border border-amber-200/15 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-amber-100">2. Flush Engine Oil &amp; Filter</div>
          <div className="text-[11px] text-amber-100/65">Fresh synthetic blend for Seremban hills</div>
        </div>
        <button
          disabled={oilDone}
          onClick={() => setOilDone(true)}
          className={`min-h-[42px] px-3.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer ${
            oilDone
              ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 cursor-default'
              : 'bg-sky-400 hover:bg-sky-300 text-[#0f172a]'
          }`}
        >
          {oilDone ? 'Serviced ✓' : 'Pour & Flush'}
        </button>
      </div>

      {/* Step 3: Tyre Pressure Gauge */}
      <div className="p-3 rounded-xl bg-[#223027] border border-amber-200/15 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-amber-100">3. Tyre Pressure (Target 210–230 kPa)</span>
          <span className={`font-mono font-bold ${tyreDone ? 'text-emerald-300' : 'text-amber-300'}`}>
            {tyreKpa} kPa
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTyreKpa((k) => Math.max(140, k - 15))}
            className="flex-1 min-h-[42px] rounded-lg bg-[#18221b] hover:bg-[#2a3b30] border border-amber-200/15 text-xs font-semibold cursor-pointer"
          >
            Release (-15)
          </button>
          <button
            onClick={() => setTyreKpa((k) => Math.min(260, k + 20))}
            className="flex-1 min-h-[42px] rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/35 text-amber-200 text-xs font-bold cursor-pointer"
          >
            Inflate (+20)
          </button>
        </div>
      </div>

      {allDone && (
        <button
          onClick={() =>
            onComplete({
              kind: 'car_repair',
              rmDelta: 24,
              serenityDelta: 7,
              energyDelta: -5,
              unlockKapcai: true,
              summary: `Serviced ${vehicle} at ${buildingName}! Earned +RM 24 & +7 Serenity.`,
            })
          }
          className="w-full min-h-[44px] py-3 px-4 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#0f1712] font-display font-bold text-sm cursor-pointer"
        >
          Finish Job &amp; Collect Payment (+RM 24)
        </button>
      )}
    </div>
  );
};

/* ============================================================================
 * MODAL WRAPPER
 * ==========================================================================*/
const ACTIVITY_META: Record<
  IndoorActivityKind,
  { title: string; badge: string; icon: React.ReactNode }
> = {
  badminton: {
    title: 'Badminton & Sports Court',
    badge: 'Sports Activity',
    icon: <Trophy className="w-5 h-5 text-emerald-300" />,
  },
  gallery: {
    title: 'Art & Heritage Gallery',
    badge: 'Gallery Studio',
    icon: <Palette className="w-5 h-5 text-pink-300" />,
  },
  museum: {
    title: 'Museum Archive & Quiz',
    badge: 'Museum Tour',
    icon: <Landmark className="w-5 h-5 text-amber-300" />,
  },
  car_repair: {
    title: 'Car & Kapcai Service Bay',
    badge: 'Garage Workshop',
    icon: <Wrench className="w-5 h-5 text-sky-300" />,
  },
};

export const IndoorActivityModal: React.FC<IndoorActivityModalProps> = ({
  kind,
  buildingName,
  buildingSubtitle,
  district,
  energy,
  onComplete,
  onClose,
}) => {
  const meta = ACTIVITY_META[kind];

  return (
    <div className="fixed inset-0 z-30 bg-black/65 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-xl bg-[#1c2820] border-2 border-amber-300/40 rounded-xl shadow-2xl overflow-hidden text-amber-50 flex flex-col max-h-[92dvh]">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5 border-b border-amber-200/15 bg-[#162019]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-[#243329] border border-amber-200/20 flex items-center justify-center shrink-0">
              {meta.icon}
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-300/85 flex items-center gap-1.5">
                <Sparkles className="w-3 h-3" />
                <span>{meta.badge}</span>
              </div>
              <h2 className="font-display font-bold text-base sm:text-lg text-amber-100 truncate">
                {buildingName}
              </h2>
              <p className="text-[11px] text-amber-100/65 truncate">
                {buildingSubtitle} · {district}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close Activity"
            className="w-10 h-10 sm:w-8 sm:h-8 rounded-lg bg-[#27382d] hover:bg-[#324739] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 sm:p-5 overflow-y-auto">
          {kind === 'badminton' && (
            <BadmintonActivity buildingName={buildingName} energy={energy} onComplete={onComplete} />
          )}
          {kind === 'gallery' && (
            <GalleryActivity buildingName={buildingName} onComplete={onComplete} />
          )}
          {kind === 'museum' && (
            <MuseumActivity buildingName={buildingName} onComplete={onComplete} />
          )}
          {kind === 'car_repair' && (
            <CarRepairActivity buildingName={buildingName} energy={energy} onComplete={onComplete} />
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#151e18] border-t border-amber-200/10 flex items-center justify-between text-[11px] text-amber-100/70">
          <span className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-amber-300" />
            {meta.title}
          </span>
          <span className="font-mono tabular-nums">Energy: {energy}</span>
        </div>
      </div>
    </div>
  );
};
