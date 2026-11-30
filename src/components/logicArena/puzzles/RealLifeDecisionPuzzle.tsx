import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import * as THREE from 'three';
import {
  Brain,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Play,
  TrendingUp,
} from 'lucide-react';
import { ArenaDifficulty } from '../../../services/logicArena/logicArenaCatalog';
import { AILogicCoachPanel } from '../AILogicCoachPanel';

type AnyDifficulty = 'easy' | 'medium' | 'hard' | ArenaDifficulty;

interface DecisionScenario {
  id: string;
  envLabel: string;
  title: string;
  themeColor: string;
  description: string;
  constraintLabel: string;
  maxConstraint: number;
  options: Array<{
    id: string;
    label: string;
    cost: number;
    benefit: number;
    description: string;
  }>;
  optimalChoiceIds: string[];
  explanation: string;
  hints: string[];
}

const EIGHT_REAL_LIFE_SCENARIOS: DecisionScenario[] = [
  {
    id: 'hospital_er',
    envLabel: 'Hospital Emergency',
    title: 'Hospital ER Triage & Critical Power Allocation',
    themeColor: '#EF4444',
    description:
      'Backup ICU power is capped at 100 kW. Choose the operational bays yielding maximum patient life-safety impact without tripping the 100 kW breaker.',
    constraintLabel: 'Power Budget (kW)',
    maxConstraint: 100,
    options: [
      { id: 'icu', label: 'ICU Ventilator Bank', cost: 45, benefit: 55, description: 'Sustains critical trauma patients.' },
      { id: 'o2', label: 'O2 Cryo Vaporizer', cost: 35, benefit: 45, description: 'Maintains 55 PSI wall oxygen.' },
      { id: 'er_light', label: 'ER Triage Monitors', cost: 20, benefit: 25, description: 'Active emergency bay monitoring.' },
      { id: 'cafeteria', label: 'Cafeteria Freezers', cost: 40, benefit: 10, description: 'Non-critical commercial chillers.' },
    ],
    optimalChoiceIds: ['icu', 'o2', 'er_light'],
    explanation: 'ICU (45) + O2 (35) + ER Monitors (20) = 100 kW total, maximizing clinical survival score (125).',
    hints: ['Compare benefit-per-kW ratio across each hospital subsystem.', 'Cafeteria Freezers deliver the lowest clinical return per kW.'],
  },
  {
    id: 'restaurant_kitchen',
    envLabel: 'Restaurant Kitchen',
    title: 'Peak Dinner Rush — Chef Station Scheduling',
    themeColor: '#F97316',
    description:
      'You have 60 chef-minutes before closing rush. Pick the combo of bulk table orders delivering maximum revenue/satisfaction inside 60 chef-minutes.',
    constraintLabel: 'Chef Minutes',
    maxConstraint: 60,
    options: [
      { id: 'thali', label: 'Royal Thali Express (8 tables)', cost: 25, benefit: 50, description: 'Pre-prepped curries, rapid plating.' },
      { id: 'biryani', label: 'Dum Biryani Kettle Batch', cost: 20, benefit: 40, description: 'Serves 12 guests from one vessel.' },
      { id: 'tandoor', label: 'Naan & Paneer Skewers', cost: 15, benefit: 30, description: 'Continuous high-heat turnaround.' },
      { id: 'souffle', label: 'Custom Baked Soufflé Solo', cost: 35, benefit: 18, description: 'Blocks oven for a single table.' },
    ],
    optimalChoiceIds: ['thali', 'biryani', 'tandoor'],
    explanation: '25 + 20 + 15 = 60 chef-minutes, yielding 120 satisfaction points instead of bottlenecking the oven.',
    hints: ['Look at batch meals yielding >=2.0 points per chef-minute.', 'Avoid single-table oven bottlenecks.'],
  },
  {
    id: 'city_traffic',
    envLabel: 'City Traffic Control',
    title: 'Smart Intersection Signal Phase Optimization',
    themeColor: '#3B82F6',
    description:
      'Signal cycle budget is 90 seconds. Activate the corridor green-wave corridors to clear the highest commuter throughput without exceeding 90s.',
    constraintLabel: 'Cycle Budget (sec)',
    maxConstraint: 90,
    options: [
      { id: 'bus', label: 'BRT Express Bus Corridor', cost: 30, benefit: 60, description: 'Clears 420 transit passengers quickly.' },
      { id: 'amb', label: 'Ambulance Preemption Lane', cost: 20, benefit: 45, description: 'Zero-delay trauma transit.' },
      { id: 'main', label: 'Downtown North-South Arterial', cost: 40, benefit: 50, description: 'High-volume commuter flow.' },
      { id: 'park', label: 'Empty Industrial Slip Road', cost: 35, benefit: 12, description: 'Low occupancy freight lane.' },
    ],
    optimalChoiceIds: ['bus', 'amb', 'main'],
    explanation: '30 + 20 + 40 = 90s clears public buses, emergency corridor, and main arterial for 155 throughput points.',
    hints: ['Transit and emergency corridors yield huge passenger throughput per second.'],
  },
  {
    id: 'airport_terminal',
    envLabel: 'Airport Terminal',
    title: 'Storm Diversion Gate & Baggage Turnaround',
    themeColor: '#0EA5E9',
    description:
      'Ground crew capacity is 80 crew-units. Assign crews to incoming jets to clear maximum passengers before curfew.',
    constraintLabel: 'Ground Crew Units',
    maxConstraint: 80,
    options: [
      { id: 'wide', label: 'International Widebody Gate A1', cost: 35, benefit: 55, description: '340 passengers + medical cargo.' },
      { id: 'dom1', label: 'Domestic Express Gate B3', cost: 25, benefit: 40, description: '180 connecting flyers.' },
      { id: 'dom2', label: 'Regional Hop Gate C2', cost: 20, benefit: 32, description: 'Fast 20-unit turnaround.' },
      { id: 'vip', label: 'Private Charter Hangar', cost: 30, benefit: 10, description: 'Only 4 passengers.' },
    ],
    optimalChoiceIds: ['wide', 'dom1', 'dom2'],
    explanation: '35 + 25 + 20 = 80 crew-units moves 3 commercial flights cleanly (score 127).',
    hints: ['Prioritize commercial passenger jets over the low-capacity charter hangar.'],
  },
  {
    id: 'bank_queue',
    envLabel: 'Bank Queue',
    title: 'Branch Morning Surge — Teller Counter Allocation',
    themeColor: '#10B981',
    description:
      'Staffing budget is 50 staff-points. Open the optimal counters to clear senior citizen & business queues cleanly.',
    constraintLabel: 'Staff Points',
    maxConstraint: 50,
    options: [
      { id: 'express', label: 'Fast-Track Deposit Express', cost: 15, benefit: 35, description: 'Clears 40 short transactions/hr.' },
      { id: 'senior', label: 'Senior Citizen Priority Desk', cost: 15, benefit: 32, description: 'High social impact, fast ID flow.' },
      { id: 'biz', label: 'MSME Clearing Counter', cost: 20, benefit: 38, description: 'Prevents payroll batch delays.' },
      { id: 'vault', label: 'Manual Locker Audit Desk', cost: 25, benefit: 12, description: 'Can wait until afternoon lull.' },
    ],
    optimalChoiceIds: ['express', 'senior', 'biz'],
    explanation: '15 + 15 + 20 = 50 points serves all active queue segments for 105 points.',
    hints: ['Defer low-urgency afternoon audits when morning deposit queues peak.'],
  },
  {
    id: 'classroom_mgmt',
    envLabel: 'Classroom Management',
    title: 'STEM Lab Robotics Workshop Kit Allocation',
    themeColor: '#8B5CF6',
    description:
      'You have ₹1200 workshop kit budget. Pick the combination delivering highest student hands-on learning value.',
    constraintLabel: 'Lab Budget (₹)',
    maxConstraint: 1200,
    options: [
      { id: 'mcu', label: 'Microcontroller Starter Sets', cost: 500, benefit: 60, description: 'Teaches sensors & PWM motor code.' },
      { id: 'bread', label: 'Logic Gate Breadboard Kits', cost: 400, benefit: 48, description: 'Core AND/OR/XOR hardware lab.' },
      { id: 'multi', label: 'Digital Multimeter Pack', cost: 300, benefit: 36, description: 'Safe voltage & continuity debugging.' },
      { id: 'poster', label: 'Glossy Decorative Posters', cost: 450, benefit: 12, description: 'Static wall decoration only.' },
    ],
    optimalChoiceIds: ['mcu', 'bread', 'multi'],
    explanation: '₹500 + ₹400 + ₹300 = ₹1200 equips the whole hands-on circuit lab (score 144).',
    hints: ['Hands-on instruments outweigh static wall posters by 4× value per rupee.'],
  },
  {
    id: 'grocery_checkout',
    envLabel: 'Grocery Store Checkout',
    title: 'Weekend Rush — Checkout Lane Staffing',
    themeColor: '#14B8A6',
    description:
      'You have 70 cashier-minutes available. Select lane activations to maximize basket throughput.',
    constraintLabel: 'Cashier Minutes',
    maxConstraint: 70,
    options: [
      { id: 'scan', label: 'Self-Checkout 4-Kiosk Pod', cost: 25, benefit: 52, description: '1 attendant oversees 4 quick scans.' },
      { id: 'exp10', label: '10-Items-Or-Less Express', cost: 20, benefit: 40, description: 'Eliminates small-basket wait.' },
      { id: 'full', label: 'Conveyor Belt Family Lane', cost: 25, benefit: 38, description: 'High-speed dual bagger belt.' },
      { id: 'gift', label: 'Custom Gift-Wrap Kiosk', cost: 30, benefit: 10, description: 'Slow manual bottleneck.' },
    ],
    optimalChoiceIds: ['scan', 'exp10', 'full'],
    explanation: '25 + 20 + 25 = 70 minutes maximizes parallel checkout flow (score 130).',
    hints: ['Multi-kiosk supervision & express lanes multiply checkout rate per minute.'],
  },
  {
    id: 'railway_station',
    envLabel: 'Railway Station',
    title: 'Monsoon Signal Routing — Platform & Track Dispatch',
    themeColor: '#6366F1',
    description:
      'Track headway capacity is 110 signal units. Route priority trains into main platforms while preventing deadlock.',
    constraintLabel: 'Signal Capacity',
    maxConstraint: 110,
    options: [
      { id: 'rajdhani', label: 'High-Speed Express (Track 1)', cost: 40, benefit: 65, description: '1,200 passengers on tight schedule.' },
      { id: 'suburban', label: 'Suburban Metro Shuttle (Track 2)', cost: 35, benefit: 55, description: 'Feeds 2,000 daily commuters.' },
      { id: 'med_frt', label: 'Medical Oxygen Rake (Track 3)', cost: 35, benefit: 50, description: 'Urgent hospital supply cargo.' },
      { id: 'empty_yd', label: 'Empty Shunting Yard Move', cost: 50, benefit: 15, description: 'Routine maintenance repositioning.' },
    ],
    optimalChoiceIds: ['rajdhani', 'suburban', 'med_frt'],
    explanation: '40 + 35 + 35 = 110 units clears Express, Suburban Commuters & Medical Cargo (score 170).',
    hints: ['Defer empty coach shunting outside peak timetable windows.'],
  },
];

const DecisionNetwork3D: React.FC<{
  scenario: DecisionScenario;
  selectedIds: string[];
  revealSolution: boolean;
}> = ({ scenario, selectedIds, revealSolution }) => {
  const pulseRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (pulseRef.current) {
      const t = clock.elapsedTime;
      pulseRef.current.position.x = Math.sin(t * 1.8) * 2.2;
      pulseRef.current.position.z = Math.cos(t * 1.8) * 1.4;
    }
  });

  const nodes: Array<[number, number, number]> = [
    [-2.4, 0, -1.1],
    [2.4, 0, -1.1],
    [-2.4, 0, 1.4],
    [2.4, 0, 1.4],
  ];

  return (
    <group position={[0, -0.35, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[12, 8]} />
        <meshStandardMaterial color="#0F172A" />
      </mesh>
      <gridHelper args={[10, 10, '#1E293B', '#1E293B']} position={[0, 0.01, 0]} />

      {/* Central Command Core */}
      <mesh position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.6, 0.75, 0.9, 16]} />
        <meshStandardMaterial color={scenario.themeColor} emissive={scenario.themeColor} emissiveIntensity={0.3} />
      </mesh>
      <Text position={[0, 1.15, 0]} fontSize={0.22} color="#FFFFFF" anchorX="center">
        {scenario.envLabel.toUpperCase()} HUB
      </Text>

      {/* Moving Agent */}
      <mesh ref={pulseRef} position={[0, 0.25, 1.4]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.6} />
      </mesh>

      {scenario.options.map((opt, idx) => {
        const pos = nodes[idx] || [0, 0, 0];
        const isSelected = selectedIds.includes(opt.id);
        const isOpt = scenario.optimalChoiceIds.includes(opt.id);
        const highlight = revealSolution ? (isOpt ? '#10B981' : '#EF4444') : isSelected ? '#38BDF8' : '#475569';

        return (
          <group key={opt.id} position={pos}>
            <mesh position={[0, 0.4, 0]}>
              <boxGeometry args={[1.15, 0.8, 0.95]} />
              <meshStandardMaterial
                color={highlight}
                emissive={isSelected || (revealSolution && isOpt) ? highlight : '#000000'}
                emissiveIntensity={0.4}
              />
            </mesh>
            <Text position={[0, 1.0, 0]} fontSize={0.17} color="#E2E8F0" anchorX="center" maxWidth={1.9}>
              {opt.label.split(' ').slice(0, 2).join(' ')}
            </Text>
          </group>
        );
      })}
    </group>
  );
};

function normalizeDiff(d: AnyDifficulty): 'advanced' | 'expert' | 'master' {
  if (d === 'easy' || d === 'advanced') return 'advanced';
  if (d === 'medium' || d === 'expert') return 'expert';
  return 'master';
}

export const RealLifeDecisionPuzzle: React.FC<{
  difficulty?: AnyDifficulty;
  onPuzzleComplete?: (correct: boolean, meta?: { hintsUsed?: number; seconds?: number }) => void;
}> = ({ difficulty = 'advanced', onPuzzleComplete }) => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [revealSolution, setRevealSolution] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  const scenario = EIGHT_REAL_LIFE_SCENARIOS[scenarioIdx % EIGHT_REAL_LIFE_SCENARIOS.length];
  const totalCost = selectedIds.reduce((s, id) => s + (scenario.options.find((o) => o.id === id)?.cost || 0), 0);
  const totalBenefit = selectedIds.reduce((s, id) => s + (scenario.options.find((o) => o.id === id)?.benefit || 0), 0);
  const isOverBudget = totalCost > scenario.maxConstraint;

  const loadScenario = (nextIdx?: number) => {
    setScenarioIdx(nextIdx !== undefined ? nextIdx : (scenarioIdx + 1) % EIGHT_REAL_LIFE_SCENARIOS.length);
    setSelectedIds([]);
    setSubmitted(false);
    setIsCorrect(false);
    setRevealSolution(false);
    setHintsUsed(0);
    startTimeRef.current = Date.now();
  };

  const toggleOption = (id: string) => {
    setRevealSolution(false);
    setSubmitted(false);
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleVerify = () => {
    const ok =
      !isOverBudget &&
      scenario.optimalChoiceIds.length === selectedIds.length &&
      scenario.optimalChoiceIds.every((id) => selectedIds.includes(id));
    setIsCorrect(ok);
    setSubmitted(true);
    setRevealSolution(true);
    const seconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    onPuzzleComplete?.(ok, { hintsUsed, seconds });
  };

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-5 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-violet-100 text-violet-800 inline-flex items-center gap-1">
            <Brain className="w-3 h-3" />
            <span>8 Real-World 3D Environments • Decision Science</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">{scenario.title}</h2>
        </div>

        <button
          type="button"
          onClick={() => loadScenario()}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Scene</span>
        </button>
      </div>

      {/* 8 Environments Switcher */}
      <div className="flex flex-wrap gap-1.5">
        {EIGHT_REAL_LIFE_SCENARIOS.map((sc, i) => (
          <button
            key={sc.id}
            type="button"
            onClick={() => loadScenario(i)}
            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all ${
              sc.id === scenario.id
                ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {sc.envLabel}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-2xl bg-gradient-to-r from-violet-50 via-indigo-50 to-sky-50 border border-violet-200 space-y-1">
        <p className="text-[11px] uppercase font-extrabold text-violet-800">
          {scenario.envLabel} Mission Brief
        </p>
        <p className="text-sm font-bold text-slate-900 leading-relaxed">{scenario.description}</p>
      </div>

      {/* 3D Viewport */}
      <div className="relative h-64 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
        <Canvas camera={{ position: [0, 4.3, 5.6], fov: 45 }}>
          <ambientLight intensity={0.95} />
          <directionalLight position={[4, 8, 6]} intensity={1.3} />
          <OrbitControls enableZoom={false} minPolarAngle={Math.PI / 5} maxPolarAngle={Math.PI / 2.2} />
          <DecisionNetwork3D
            scenario={scenario}
            selectedIds={selectedIds}
            revealSolution={revealSolution}
          />
        </Canvas>

        <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-white flex items-center gap-3">
          <span className={isOverBudget ? 'text-rose-400 font-bold' : 'text-cyan-300 font-bold'}>
            {scenario.constraintLabel}: {totalCost} / {scenario.maxConstraint}
          </span>
          <span className="text-emerald-300 font-bold inline-flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            Impact Score: {totalBenefit}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setRevealSolution(true)}
          className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-emerald-600/95 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
        >
          <Play className="w-3.5 h-3.5" />
          <span>Highlight Optimal 3D Nodes</span>
        </button>
      </div>

      {/* Interactive Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {scenario.options.map((opt) => {
          const active = selectedIds.includes(opt.id);
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => toggleOption(opt.id)}
              className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2 ${
                active
                  ? 'bg-indigo-50 border-indigo-500 ring-2 ring-indigo-500/20'
                  : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-extrabold text-slate-900">{opt.label}</span>
                <span className="px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-[11px] font-mono font-bold text-slate-700">
                  Cost {opt.cost} • +{opt.benefit} pts
                </span>
              </div>
              <p className="text-xs text-slate-600">{opt.description}</p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleVerify}
          disabled={selectedIds.length === 0}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm"
        >
          Commit Allocation Plan
        </button>

        {isOverBudget && (
          <span className="text-xs font-bold text-rose-600">
            Capacity Exceeded! Reduce selections to stay ≤ {scenario.maxConstraint}.
          </span>
        )}
      </div>

      {submitted && (
        <div
          className={`rounded-2xl p-4 text-xs space-y-1 border ${
            isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold">
            {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
            <span>
              {isCorrect ? 'Optimal Operations Solution! +35 Arena Points' : 'Suboptimal or Over-Capacity Allocation'}
            </span>
          </div>
          <p className="leading-relaxed">{scenario.explanation}</p>
        </div>
      )}

      <AILogicCoachPanel
        gameTitle={`Real-Life 3D Decisions — ${scenario.envLabel}`}
        activePrompt={scenario.description}
        coachTopic="0-1 Knapsack benefit-to-cost efficiency prioritization under strict operational constraints"
        difficulty={normalizeDiff(difficulty)}
        localHints={scenario.hints}
        onHintUsed={() => setHintsUsed((h) => h + 1)}
      />
    </div>
  );
};
