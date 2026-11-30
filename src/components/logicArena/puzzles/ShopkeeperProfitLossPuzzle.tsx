import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import {
  Calculator as CalcIcon,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  RefreshCw,
  Play,
  Store,
} from 'lucide-react';
import { ArenaDifficulty } from '../../../services/logicArena/logicArenaCatalog';
import { AILogicCoachPanel } from '../AILogicCoachPanel';

type AnyDifficulty = 'easy' | 'medium' | 'hard' | ArenaDifficulty;

interface IndianShopTemplate {
  id: string;
  name: string;
  shopkeeperName: string;
  roofColor: string;
  accentColor: string;
  items: string[];
}

const INDIAN_SHOPS: IndianShopTemplate[] = [
  {
    id: 'kirana',
    name: 'Sharma Kirana & Grocery Store',
    shopkeeperName: 'Ramesh Ji',
    roofColor: '#059669',
    accentColor: '#10B981',
    items: ['Basmati Rice 5kg Bag', 'Darjeeling Tea Pack', 'Cold-Pressed Mustard Oil'],
  },
  {
    id: 'electronics',
    name: 'Bharat Electronics Hub',
    shopkeeperName: 'Vikram Tech',
    roofColor: '#2563EB',
    accentColor: '#3B82F6',
    items: ['Wireless Earbuds', 'Mechanical Keyboard', 'Smart Fitness Watch'],
  },
  {
    id: 'clothing',
    name: 'Jaipur Handloom & Clothing',
    shopkeeperName: 'Meera Textiles',
    roofColor: '#DB2777',
    accentColor: '#F472B6',
    items: ['Cotton Kurta Set', 'Denim Winter Jacket', 'Silk Festive Dupatta'],
  },
  {
    id: 'fruit',
    name: 'Fresh Mandi Fruit Stall',
    shopkeeperName: 'Harpreet Mandi',
    roofColor: '#D97706',
    accentColor: '#FBBF24',
    items: ['Alphonso Mango Crate', 'Shimla Apple Box', 'Organic Pomegranate Pack'],
  },
  {
    id: 'bookstore',
    name: 'Vidya Academic Bookstore',
    shopkeeperName: 'Ananya Books',
    roofColor: '#7C3AED',
    accentColor: '#8B5CF6',
    items: ['Quantum Physics Compendium', 'Algorithm Design Manual', 'Engineering Graph Pads'],
  },
];

type MarketChallengeMode = 'profit_loss' | 'gst_discount' | 'simple_interest' | 'compound_interest';

interface MarketScenario {
  id: string;
  shop: IndianShopTemplate;
  mode: MarketChallengeMode;
  productName: string;
  quantity: number;
  principalOrCP: number;
  rateOrSP: number;
  yearsOrTaxPct: number;
  metricALabel: string;
  metricAExpected: number;
  metricBLabel: string;
  metricBExpected: number;
  promptText: string;
  formulaSummary: string;
  hints: string[];
}

function normalizeDiff(d: AnyDifficulty): 'advanced' | 'expert' | 'master' {
  if (d === 'easy' || d === 'advanced') return 'advanced';
  if (d === 'medium' || d === 'expert') return 'expert';
  return 'master';
}

function generateMarketScenario(difficulty: AnyDifficulty, shopIdx?: number): MarketScenario {
  const diff = normalizeDiff(difficulty);
  const shop = INDIAN_SHOPS[(shopIdx ?? Math.floor(Math.random() * INDIAN_SHOPS.length)) % INDIAN_SHOPS.length];
  const product = shop.items[Math.floor(Math.random() * shop.items.length)];

  const modes: MarketChallengeMode[] =
    diff === 'advanced'
      ? ['profit_loss', 'simple_interest']
      : diff === 'expert'
      ? ['profit_loss', 'gst_discount', 'simple_interest']
      : ['gst_discount', 'compound_interest', 'profit_loss'];
  const mode = modes[Math.floor(Math.random() * modes.length)];

  if (mode === 'profit_loss') {
    const qty = diff === 'advanced' ? 10 : Math.floor(Math.random() * 12) + 8;
    const cpUnit = (Math.floor(Math.random() * 15) + 4) * 10;
    const spUnit = Math.round(cpUnit * (diff === 'master' ? 1.28 : 1.25));
    const totalCP = qty * cpUnit;
    const totalSP = qty * spUnit;
    const profit = totalSP - totalCP;
    const profitPct = Number(((profit / totalCP) * 100).toFixed(1));
    return {
      id: `mkt_pl_${Date.now()}`,
      shop,
      mode,
      productName: product,
      quantity: qty,
      principalOrCP: totalCP,
      rateOrSP: totalSP,
      yearsOrTaxPct: profitPct,
      metricALabel: 'Net Profit (₹)',
      metricAExpected: profit,
      metricBLabel: 'Profit %',
      metricBExpected: profitPct,
      promptText: `At ${shop.name}, ${shop.shopkeeperName} stocks ${qty} units of ${product} at ₹${cpUnit}/unit (Total CP = ₹${totalCP}) and sells each at ₹${spUnit}. Compute the Net Profit (₹) and Profit %.`,
      formulaSummary: `Total SP = ${qty} × ₹${spUnit} = ₹${totalSP}. Profit = ₹${totalSP} - ₹${totalCP} = ₹${profit}. Profit% = (${profit} / ${totalCP}) × 100 = ${profitPct}%.`,
      hints: [
        `Multiply ${qty} × ₹${spUnit} first to find Total Selling Price.`,
        'Profit % is always divided by Cost Price (Total CP), not Selling Price.',
      ],
    };
  }

  if (mode === 'gst_discount') {
    const qty = 2;
    const mrp = (Math.floor(Math.random() * 8) + 4) * 500;
    const discPct = diff === 'master' ? 15 : 10;
    const gstPct = 18;
    const discountedPrice = mrp * (1 - discPct / 100);
    const gstAmount = Number(((discountedPrice * gstPct) / 100).toFixed(1));
    const finalBill = Number((discountedPrice + gstAmount).toFixed(1));
    return {
      id: `mkt_gst_${Date.now()}`,
      shop,
      mode,
      productName: product,
      quantity: qty,
      principalOrCP: mrp,
      rateOrSP: finalBill,
      yearsOrTaxPct: gstPct,
      metricALabel: 'Discounted Pre-Tax Price (₹)',
      metricAExpected: discountedPrice,
      metricBLabel: 'Final Bill with 18% GST (₹)',
      metricBExpected: finalBill,
      promptText: `A customer at ${shop.name} buys ${product} with MRP ₹${mrp}. ${shop.shopkeeperName} applies a ${discPct}% festive discount, then adds ${gstPct}% GST on the discounted value. Compute the Discounted Price (₹) and Final Bill (₹).`,
      formulaSummary: `Discounted = ₹${mrp} × ${(1 - discPct / 100).toFixed(2)} = ₹${discountedPrice}. GST (18%) = ₹${gstAmount}. Final Payable = ₹${finalBill}.`,
      hints: [
        `Subtract ${discPct}% from ₹${mrp} BEFORE applying GST.`,
        `Multiply the discounted price by 1.18 to include 18% GST.`,
      ],
    };
  }

  if (mode === 'simple_interest') {
    const P = (Math.floor(Math.random() * 5) + 4) * 1000;
    const R = diff === 'advanced' ? 8 : 10;
    const T = 3;
    const SI = (P * R * T) / 100;
    const totalAmt = P + SI;
    return {
      id: `mkt_si_${Date.now()}`,
      shop,
      mode,
      productName: 'Shop Expansion Micro-Loan',
      quantity: T,
      principalOrCP: P,
      rateOrSP: totalAmt,
      yearsOrTaxPct: R,
      metricALabel: 'Simple Interest (₹)',
      metricAExpected: SI,
      metricBLabel: 'Total Repayment Amount (₹)',
      metricBExpected: totalAmt,
      promptText: `${shop.shopkeeperName} invests/borrows Principal ₹${P} for ${shop.name} stock upgrade at ${R}% per annum Simple Interest for ${T} years. Find Simple Interest (₹) and Total Amount (₹).`,
      formulaSummary: `SI = (P × R × T) / 100 = (${P} × ${R} × ${T}) / 100 = ₹${SI}. Total = ₹${P} + ₹${SI} = ₹${totalAmt}.`,
      hints: ['Simple Interest formula: SI = (P × R × T) / 100.', 'Total Amount = Principal + Simple Interest.'],
    };
  }

  // compound_interest
  const P = 10000;
  const R = diff === 'master' ? 12 : 10;
  const T = 2;
  const A = Number((P * Math.pow(1 + R / 100, T)).toFixed(1));
  const CI = Number((A - P).toFixed(1));
  const SIforComp = (P * R * T) / 100;
  return {
    id: `mkt_ci_${Date.now()}`,
    shop,
    mode,
    productName: 'Compounding Business Reserve',
    quantity: T,
    principalOrCP: P,
    rateOrSP: A,
    yearsOrTaxPct: R,
    metricALabel: 'Compound Interest (₹)',
    metricAExpected: CI,
    metricBLabel: 'Final Compounded Amount (₹)',
    metricBExpected: A,
    promptText: `${shop.shopkeeperName} deposits ₹${P} in a small-business fund compounding annually at ${R}% p.a. for ${T} years (vs Simple Interest ₹${SIforComp}). Compute Compound Interest (₹) and Final Amount (₹).`,
    formulaSummary: `Amount A = P(1 + R/100)^T = ${P} × ${(1 + R / 100).toFixed(2)}² = ₹${A}. Compound Interest = ₹${A} - ₹${P} = ₹${CI}.`,
    hints: [
      `Year 1 earns ${R}% on ₹${P}; Year 2 earns ${R}% on both Principal AND Year 1 interest!`,
      'Use A = P × (1 + R/100)² then subtract P for CI.',
    ],
  };
}

const Market3DScene: React.FC<{
  scenario: MarketScenario;
  selectedCartQty: number;
  showVisualGrowth: boolean;
}> = ({ scenario, selectedCartQty, showVisualGrowth }) => {
  const barARef = useRef<THREE.Mesh>(null);
  const barBRef = useRef<THREE.Mesh>(null);

  const heightA = 1.1;
  const ratio = Math.min(2.6, Math.max(0.4, scenario.rateOrSP / Math.max(1, scenario.principalOrCP)));
  const heightB = showVisualGrowth ? heightA * ratio : 0.45;

  useFrame((_, delta) => {
    if (barBRef.current) {
      barBRef.current.scale.y = THREE.MathUtils.lerp(barBRef.current.scale.y, heightB, delta * 4);
      barBRef.current.position.y = 0.05 + barBRef.current.scale.y * 0.5;
    }
  });

  return (
    <group position={[0, -0.7, 0]}>
      {/* Indian Marketplace Floor & Carpet */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 10]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>

      {/* Shop Stall & Striped Awning */}
      <group position={[-1.4, 0, -0.4]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[3.4, 1.1, 1.3]} />
          <meshStandardMaterial color="#92400E" roughness={0.65} />
        </mesh>
        <mesh position={[0, 2.35, 0.1]} castShadow>
          <boxGeometry args={[3.8, 0.25, 1.8]} />
          <meshStandardMaterial color={scenario.shop.roofColor} roughness={0.4} />
        </mesh>
        <Text position={[0, 2.75, 0.2]} fontSize={0.22} color="#FFFFFF" anchorX="center">
          {scenario.shop.name.toUpperCase()}
        </Text>

        {/* Product Crates reflecting interactive cart qty */}
        {Array.from({ length: Math.min(6, selectedCartQty) }).map((_, i) => (
          <Float key={i} speed={1.5} floatIntensity={0.08}>
            <mesh position={[-1.1 + (i % 3) * 0.85, 1.32 + Math.floor(i / 3) * 0.38, 0]} castShadow>
              <boxGeometry args={[0.42, 0.32, 0.42]} />
              <meshStandardMaterial color={scenario.shop.accentColor} />
            </mesh>
          </Float>
        ))}

        {/* Shopkeeper Avatar */}
        <group position={[0, 1.45, -0.8]}>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.24, 0.3, 0.75, 12]} />
            <meshStandardMaterial color={scenario.shop.accentColor} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <sphereGeometry args={[0.24, 14, 14]} />
            <meshStandardMaterial color="#FCD34D" />
          </mesh>
        </group>
      </group>

      {/* Live 3D Financial Growth / CP-SP & SI/CI Bar Visualizer */}
      <group position={[2.2, 0, 0.2]}>
        <mesh ref={barARef} position={[-0.65, heightA * 0.5, 0]}>
          <boxGeometry args={[0.7, heightA, 0.7]} />
          <meshStandardMaterial color="#38BDF8" />
        </mesh>
        <Text position={[-0.65, heightA + 0.3, 0]} fontSize={0.18} color="#BAE6FD" anchorX="center">
          {scenario.mode === 'profit_loss' ? 'CP' : 'BASE'}
        </Text>

        <mesh ref={barBRef} position={[0.55, 0.6, 0]}>
          <boxGeometry args={[0.7, 1.0, 0.7]} />
          <meshStandardMaterial
            color={scenario.mode === 'compound_interest' ? '#A855F7' : '#10B981'}
            emissive={showVisualGrowth ? '#10B981' : '#000000'}
            emissiveIntensity={showVisualGrowth ? 0.35 : 0}
          />
        </mesh>
        <Text position={[0.55, 2.55, 0]} fontSize={0.18} color="#6EE7B7" anchorX="center">
          {scenario.mode === 'profit_loss' ? 'SP / PROFIT' : 'GROWTH'}
        </Text>
      </group>
    </group>
  );
};

export const ShopkeeperProfitLossPuzzle: React.FC<{
  difficulty?: AnyDifficulty;
  onPuzzleComplete?: (correct: boolean, meta?: { hintsUsed?: number; seconds?: number }) => void;
}> = ({ difficulty = 'advanced', onPuzzleComplete }) => {
  const [shopIdx, setShopIdx] = useState(0);
  const [scenario, setScenario] = useState<MarketScenario>(() => generateMarketScenario(difficulty, 0));
  const [cartQty, setCartQty] = useState(3);
  const [valA, setValA] = useState('');
  const [valB, setValB] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showVisualGrowth, setShowVisualGrowth] = useState(false);
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [showCalc, setShowCalc] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const startTimeRef = useRef<number>(Date.now());

  const loadNewScene = (nextIdx?: number) => {
    const idx = nextIdx !== undefined ? nextIdx : (shopIdx + 1) % INDIAN_SHOPS.length;
    setShopIdx(idx);
    setScenario(generateMarketScenario(difficulty, idx));
    setValA('');
    setValB('');
    setSubmitted(false);
    setIsCorrect(false);
    setShowVisualGrowth(false);
    setHintsUsed(0);
    startTimeRef.current = Date.now();
  };

  const handleCalcBtn = (token: string) => {
    if (token === 'C') setCalcDisplay('0');
    else if (token === '=') {
      try {
        const clean = calcDisplay.replace(/[^0-9+\-*/.]/g, '');
        const res = Function(`'use strict'; return (${clean})`)();
        setCalcDisplay(String(Number(Number(res).toFixed(2))));
      } catch {
        setCalcDisplay('Err');
      }
    } else {
      setCalcDisplay((p) => (p === '0' || p === 'Err' ? token : p + token));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const okA = Math.abs(Number(valA) - scenario.metricAExpected) <= 1.0;
    const okB = Math.abs(Number(valB) - scenario.metricBExpected) <= 1.0;
    const ok = okA && okB;
    setIsCorrect(ok);
    setSubmitted(true);
    setShowVisualGrowth(true);
    const seconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    onPuzzleComplete?.(ok, { hintsUsed, seconds });
  };

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 inline-flex items-center gap-1">
            <ShoppingBag className="w-3 h-3" />
            <span>5 Indian 3D Stores • Profit/Loss, GST, SI &amp; CI</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">
            {scenario.shop.name}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCalc((c) => !c)}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5"
          >
            <CalcIcon className="w-3.5 h-3.5 text-blue-600" />
            <span>{showCalc ? 'Hide Calc' : 'Calculator'}</span>
          </button>
          <button
            type="button"
            onClick={() => loadNewScene()}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>New Scene</span>
          </button>
        </div>
      </div>

      {/* 5 Indian Shops Bar */}
      <div className="flex flex-wrap gap-1.5">
        {INDIAN_SHOPS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => loadNewScene(i)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 border transition-all ${
              scenario.shop.id === s.id
                ? 'bg-emerald-700 text-white border-emerald-700 shadow-sm'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Store className="w-3 h-3" />
            {s.name.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* Mission Brief */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border border-emerald-200 space-y-1">
        <p className="text-[11px] uppercase font-extrabold text-emerald-800">
          Mode: {scenario.mode.replace('_', ' ').toUpperCase()}
        </p>
        <p className="text-sm font-bold text-slate-900 leading-relaxed">{scenario.promptText}</p>
      </div>

      {/* 3D Market Scene + Interactive Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 relative h-72 md:h-80 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-inner">
          <Canvas camera={{ position: [0, 2.3, 6.4], fov: 45 }}>
            <ambientLight intensity={0.95} />
            <directionalLight position={[5, 8, 6]} intensity={1.4} castShadow />
            <OrbitControls enableZoom={false} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2} />
            <Market3DScene
              scenario={scenario}
              selectedCartQty={cartQty}
              showVisualGrowth={showVisualGrowth}
            />
          </Canvas>

          <div className="absolute top-3 left-3 flex items-center gap-2 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-white">
            <span>Display Cart Items: {cartQty}</span>
            <button
              type="button"
              onClick={() => setCartQty((q) => Math.max(1, q - 1))}
              className="px-1.5 bg-slate-700 rounded hover:bg-slate-600"
            >
              -
            </button>
            <button
              type="button"
              onClick={() => setCartQty((q) => Math.min(6, q + 1))}
              className="px-1.5 bg-slate-700 rounded hover:bg-slate-600"
            >
              +
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowVisualGrowth(true)}
            className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-violet-600/95 hover:bg-violet-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Animate 3D Growth Bars</span>
          </button>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
          {showCalc && (
            <div className="bg-slate-900 rounded-xl p-3 text-white space-y-2">
              <div className="bg-slate-800 px-3 py-1.5 rounded-lg text-right font-mono text-sm font-bold text-emerald-300">
                {calcDisplay}
              </div>
              <div className="grid grid-cols-4 gap-1 text-xs font-bold">
                {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', 'C', '0', '=', '+'].map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => handleCalcBtn(b)}
                    className="py-1.5 rounded bg-slate-700 hover:bg-slate-600"
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                {scenario.metricALabel}
              </label>
              <input
                type="number"
                step="0.1"
                value={valA}
                onChange={(e) => setValA(e.target.value)}
                placeholder="e.g. 250"
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                {scenario.metricBLabel}
              </label>
              <input
                type="number"
                step="0.1"
                value={valB}
                onChange={(e) => setValB(e.target.value)}
                placeholder="e.g. 25"
                className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-sm font-mono font-bold text-slate-900 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              disabled={!valA.trim() || !valB.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm"
            >
              Complete Transaction Audit
            </button>
          </form>

          {submitted && (
            <div
              className={`rounded-xl p-3 text-xs space-y-1 border ${
                isCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-1.5 font-extrabold">
                {isCorrect ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
                <span>
                  {isCorrect
                    ? 'Ledger Balanced! +30 Arena Points'
                    : `Expected: ${scenario.metricAExpected} & ${scenario.metricBExpected}`}
                </span>
              </div>
              <p className="leading-relaxed">{scenario.formulaSummary}</p>
            </div>
          )}
        </div>
      </div>

      <AILogicCoachPanel
        gameTitle={`Indian 3D Market — ${scenario.shop.name}`}
        activePrompt={scenario.promptText}
        coachTopic="Retail profit/loss percentages, pre-tax GST discount chaining, Simple Interest vs Compound Interest"
        difficulty={normalizeDiff(difficulty)}
        localHints={scenario.hints}
        onHintUsed={() => setHintsUsed((h) => h + 1)}
      />
    </div>
  );
};
