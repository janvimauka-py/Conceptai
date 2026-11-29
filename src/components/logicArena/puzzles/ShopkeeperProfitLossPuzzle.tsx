import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Float } from '@react-three/drei';
import * as THREE from 'three';
import {
  Calculator as CalcIcon,
  HelpCircle,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  ArrowRight,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';

interface ShopScenario {
  productName: string;
  itemColor: string;
  quantity: number;
  totalCostPrice: number; // in ₹
  sellingPricePerItem: number; // in ₹
  costPricePerItem: number;
  totalSellingPrice: number;
  profit: number;
  profitPercentage: number;
}

const PRODUCT_TEMPLATES = [
  { name: 'Smart Notebooks', color: '#3B82F6' },
  { name: 'Artisan Ceramic Mugs', color: '#F97316' },
  { name: 'Ergonomic Keyboards', color: '#10B981' },
  { name: 'Stainless Water Flasks', color: '#6366F1' },
  { name: 'Solar LED Torches', color: '#FBBF24' },
  { name: 'Bluetooth Earbuds', color: '#EC4899' },
];

function generateRandomScenario(difficulty: 'easy' | 'medium' | 'hard'): ShopScenario {
  const p = PRODUCT_TEMPLATES[Math.floor(Math.random() * PRODUCT_TEMPLATES.length)];
  let qty = 10;
  let cpPerItem = 40;
  let spPerItem = 55;

  if (difficulty === 'easy') {
    qty = [5, 10, 20][Math.floor(Math.random() * 3)];
    cpPerItem = [20, 50, 100][Math.floor(Math.random() * 3)];
    spPerItem = cpPerItem + [5, 10, 20, 25][Math.floor(Math.random() * 4)];
  } else if (difficulty === 'medium') {
    qty = Math.floor(Math.random() * 15) + 6;
    cpPerItem = Math.floor(Math.random() * 60) + 30;
    spPerItem = Math.floor(cpPerItem * (1 + (Math.floor(Math.random() * 30) + 10) / 100));
  } else {
    qty = Math.floor(Math.random() * 25) + 12;
    cpPerItem = Math.floor(Math.random() * 150) + 75;
    spPerItem = Math.floor(cpPerItem * (1 + (Math.floor(Math.random() * 45) + 5) / 100));
  }

  const totalCP = qty * cpPerItem;
  const totalSP = qty * spPerItem;
  const profit = totalSP - totalCP;
  const profitPct = Number(((profit / totalCP) * 100).toFixed(1));

  return {
    productName: p.name,
    itemColor: p.color,
    quantity: qty,
    costPricePerItem: cpPerItem,
    totalCostPrice: totalCP,
    sellingPricePerItem: spPerItem,
    totalSellingPrice: totalSP,
    profit,
    profitPercentage: profitPct,
  };
}

// 3D Shop Scene with Three.js
const Shop3DScene: React.FC<{
  scenario: ShopScenario;
  reaction: 'neutral' | 'profit' | 'loss';
}> = ({ scenario, reaction }) => {
  const shopkeeperRef = useRef<THREE.Group>(null);
  const customerRef = useRef<THREE.Group>(null);
  const coinRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (shopkeeperRef.current) {
      if (reaction === 'profit') {
        shopkeeperRef.current.position.y = 0.5 + Math.abs(Math.sin(t * 5)) * 0.25;
      } else {
        shopkeeperRef.current.position.y = 0.5 + Math.sin(t * 1.5) * 0.05;
      }
    }
    if (customerRef.current) {
      customerRef.current.rotation.y = Math.PI + Math.sin(t * 1.2) * 0.1;
    }
    if (coinRef.current) {
      coinRef.current.rotation.y += 0.04;
    }
  });

  return (
    <group position={[0, -0.6, 0]}>
      {/* Floor Wooden Deck */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[10, 0.1, 7]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.8} />
      </mesh>

      {/* Back Store Wall & Shelves */}
      <mesh position={[0, 2.5, -3]}>
        <boxGeometry args={[10, 5, 0.4]} />
        <meshStandardMaterial color="#CBD5E1" />
      </mesh>
      {/* Product Shelves */}
      {[-1.2, 0.6, 2.4].map((sy, idx) => (
        <group key={idx} position={[0, sy + 1.2, -2.7]}>
          <mesh>
            <boxGeometry args={[7.5, 0.15, 0.8]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
          {/* Products lined up on shelves */}
          {[-2.5, -1.2, 0, 1.2, 2.5].map((px, pidx) => (
            <mesh key={pidx} position={[px, 0.45, 0]} castShadow>
              <boxGeometry args={[0.55, 0.7, 0.5]} />
              <meshStandardMaterial color={scenario.itemColor} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Cash Counter Desk */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.2, 1.5, 1.4]} />
        <meshStandardMaterial color="#475569" roughness={0.4} />
      </mesh>

      {/* Cash Register on Desk */}
      <mesh position={[-1.2, 1.7, 0]}>
        <boxGeometry args={[0.9, 0.4, 0.8]} />
        <meshStandardMaterial color="#0F172A" />
      </mesh>

      {/* Price Tag Stand on Counter */}
      <group position={[1.4, 1.75, 0]}>
        <mesh>
          <boxGeometry args={[1.2, 0.5, 0.1]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <Text position={[0, 0, 0.06]} fontSize={0.16} color="#0F172A" anchorX="center" anchorY="middle">
          {`₹${scenario.sellingPricePerItem}/ea`}
        </Text>
      </group>

      {/* 3D Shopkeeper Character */}
      <group ref={shopkeeperRef} position={[-0.4, 0.5, -1.2]}>
        {/* Head */}
        <mesh position={[0, 2.2, 0]}>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color="#FDBA74" />
        </mesh>
        {/* Apron / Body */}
        <mesh position={[0, 1.3, 0]}>
          <cylinderGeometry args={[0.35, 0.45, 1.4, 16]} />
          <meshStandardMaterial color="#0284C7" />
        </mesh>
        {/* Shopkeeper Name Badge */}
        <Text position={[0, 2.7, 0]} fontSize={0.22} color="#0F172A" anchorX="center">
          Shopkeeper
        </Text>
      </group>

      {/* 3D Customer Character */}
      <group ref={customerRef} position={[0.6, 0.5, 2.0]}>
        {/* Head */}
        <mesh position={[0, 2.2, 0]}>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color="#FDBA74" />
        </mesh>
        {/* Body */}
        <mesh position={[0, 1.3, 0]}>
          <cylinderGeometry args={[0.32, 0.42, 1.4, 16]} />
          <meshStandardMaterial color="#10B981" />
        </mesh>
        <Text position={[0, 2.7, 0]} fontSize={0.22} color="#0F172A" anchorX="center">
          Customer
        </Text>
      </group>

      {/* Floating 3D Animated Currency Coin */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.6}>
        <group ref={coinRef} position={[0, 2.4, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.08, 24]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.9} roughness={0.2} emissive="#D97706" emissiveIntensity={0.4} />
          </mesh>
          <Text position={[0, 0, 0.06]} fontSize={0.32} color="#FFFFFF" anchorX="center" anchorY="middle">
            ₹
          </Text>
        </group>
      </Float>
    </group>
  );
};

export const ShopkeeperProfitLossPuzzle: React.FC<{
  difficulty?: 'easy' | 'medium' | 'hard';
  onPuzzleComplete?: (correct: boolean) => void;
}> = ({ difficulty = 'easy', onPuzzleComplete }) => {
  const [scenario, setScenario] = useState<ShopScenario>(() => generateRandomScenario(difficulty));
  const [userTotalCP, setUserTotalCP] = useState('');
  const [userTotalSP, setUserTotalSP] = useState('');
  const [userProfit, setUserProfit] = useState('');
  const [userProfitPct, setUserProfitPct] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [calcDisplay, setCalcDisplay] = useState('0');
  const [showCalculator, setShowCalculator] = useState(false);

  // Calculator helper
  const handleCalcBtn = (val: string) => {
    if (val === 'C') {
      setCalcDisplay('0');
    } else if (val === '=') {
      try {
        // Safe evaluation for basic arithmetic
        const clean = calcDisplay.replace(/[^0-9+\-*/.]/g, '');
        // eslint-disable-next-line no-eval
        const res = Function(`'use strict'; return (${clean})`)();
        setCalcDisplay(String(Number(res.toFixed(2))));
      } catch {
        setCalcDisplay('Error');
      }
    } else {
      setCalcDisplay((prev) => (prev === '0' || prev === 'Error' ? val : prev + val));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cpMatch = Math.abs(Number(userTotalCP) - scenario.totalCostPrice) < 0.5;
    const spMatch = Math.abs(Number(userTotalSP) - scenario.totalSellingPrice) < 0.5;
    const profitMatch = Math.abs(Number(userProfit) - scenario.profit) < 0.5;
    const pctMatch = Math.abs(Number(userProfitPct) - scenario.profitPercentage) < 0.5;

    const allCorrect = cpMatch && spMatch && profitMatch && pctMatch;
    setIsCorrect(allCorrect);
    setSubmitted(true);
    if (onPuzzleComplete) {
      onPuzzleComplete(allCorrect);
    }
  };

  const handleNextScenario = () => {
    setScenario(generateRandomScenario(difficulty));
    setUserTotalCP('');
    setUserTotalSP('');
    setUserProfit('');
    setUserProfitPct('');
    setSubmitted(false);
    setIsCorrect(false);
    setShowHint(false);
  };

  return (
    <div className="bg-white rounded-3xl p-5 md:p-7 border border-slate-200/90 shadow-soft-xl space-y-6 animate-fade-in">
      {/* Header & Scenario Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 flex items-center space-x-1">
              <ShoppingBag className="w-3 h-3" />
              <span>3D Interactive Shop</span>
            </span>
            <span className="text-[11px] font-mono text-slate-400 capitalize">
              Difficulty: {difficulty}
            </span>
          </div>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">
            Profit &amp; Loss Trading Challenge
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowCalculator((c) => !c)}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center space-x-1.5 transition-colors"
          >
            <CalcIcon className="w-4 h-4 text-blue-600" />
            <span>{showCalculator ? 'Hide Calculator' : '3D Calculator'}</span>
          </button>
          <button
            onClick={handleNextScenario}
            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center space-x-1 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Fresh Scenario</span>
          </button>
        </div>
      </div>

      {/* Scenario Brief */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 via-sky-50 to-indigo-50 border border-blue-200/80 space-y-1.5 text-xs md:text-sm">
        <p className="font-bold text-slate-900">
          The shopkeeper purchases <span className="text-blue-700 font-extrabold">{scenario.quantity} units</span> of{' '}
          <span className="font-extrabold text-indigo-700">{scenario.productName}</span> for a total cost of{' '}
          <span className="text-emerald-700 font-extrabold">₹{scenario.totalCostPrice}</span>.
        </p>
        <p className="text-slate-700">
          He sells each product to the customer for{' '}
          <span className="font-extrabold text-amber-700">₹{scenario.sellingPricePerItem} per item</span>.
        </p>
      </div>

      {/* 3D Scene Viewport with Orbit Controls */}
      <div className="relative w-full h-64 md:h-72 bg-gradient-to-b from-slate-900 to-slate-950 rounded-2xl overflow-hidden border border-slate-700 shadow-inner">
        <Canvas camera={{ position: [0, 2.5, 5.2], fov: 45 }}>
          <ambientLight intensity={0.9} />
          <pointLight position={[5, 6, 5]} intensity={1.5} />
          <directionalLight position={[-4, 7, 3]} intensity={1.2} />

          <Shop3DScene
            scenario={scenario}
            reaction={submitted ? (isCorrect ? 'profit' : 'loss') : 'neutral'}
          />

          <OrbitControls enableZoom={true} enablePan={false} maxDistance={9} minDistance={3} />
        </Canvas>

        {/* Viewport Overlay Reaction Banner */}
        <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-semibold text-white flex items-center space-x-2">
          {submitted ? (
            isCorrect ? (
              <>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-300">Customer purchased! Shop made a healthy profit!</span>
              </>
            ) : (
              <>
                <TrendingDown className="w-4 h-4 text-rose-400" />
                <span className="text-rose-300">Check calculations: cost or selling price mismatch!</span>
              </>
            )
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Rotate 3D shop • Inspect shelf products &amp; cash counter</span>
            </>
          )}
        </div>
      </div>

      {/* Optional Interactive On-Screen Calculator */}
      {showCalculator && (
        <div className="max-w-xs mx-auto p-3 bg-slate-900 rounded-2xl border border-slate-700 shadow-soft-xl space-y-2 animate-fade-in">
          <div className="bg-slate-800 text-emerald-400 font-mono text-right text-lg px-3 py-2 rounded-xl border border-slate-700">
            {calcDisplay}
          </div>
          <div className="grid grid-cols-4 gap-1.5 text-xs font-bold text-white">
            {['7', '8', '9', '/'].map((b) => (
              <button key={b} onClick={() => handleCalcBtn(b)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg">{b}</button>
            ))}
            {['4', '5', '6', '*'].map((b) => (
              <button key={b} onClick={() => handleCalcBtn(b)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg">{b}</button>
            ))}
            {['1', '2', '3', '-'].map((b) => (
              <button key={b} onClick={() => handleCalcBtn(b)} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg">{b}</button>
            ))}
            {['0', '.', '=', '+'].map((b) => (
              <button
                key={b}
                onClick={() => handleCalcBtn(b)}
                className={`p-2 rounded-lg ${b === '=' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-slate-800 hover:bg-slate-700'}`}
              >
                {b}
              </button>
            ))}
            <button onClick={() => handleCalcBtn('C')} className="col-span-4 p-1.5 bg-rose-700 hover:bg-rose-600 rounded-lg">Clear (C)</button>
          </div>
        </div>
      )}

      {/* User Input Submission Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              1. Total Cost Price (CP)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">₹</span>
              <input
                type="number"
                step="any"
                value={userTotalCP}
                onChange={(e) => setUserTotalCP(e.target.value)}
                placeholder={`${scenario.totalCostPrice}`}
                className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              2. Total Selling Price (SP)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">₹</span>
              <input
                type="number"
                step="any"
                value={userTotalSP}
                onChange={(e) => setUserTotalSP(e.target.value)}
                placeholder="Qty × SP"
                className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              3. Total Profit (₹)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">₹</span>
              <input
                type="number"
                step="any"
                value={userProfit}
                onChange={(e) => setUserProfit(e.target.value)}
                placeholder="SP - CP"
                className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold outline-none focus:border-blue-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              4. Profit Percentage (%)
            </label>
            <div className="relative">
              <input
                type="number"
                step="any"
                value={userProfitPct}
                onChange={(e) => setUserProfitPct(e.target.value)}
                placeholder="Profit / CP × 100"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-300 text-xs font-bold outline-none focus:border-blue-500"
                required
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-bold">%</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            className="text-xs font-bold text-slate-500 hover:text-blue-600 flex items-center space-x-1"
          >
            <HelpCircle className="w-4 h-4" />
            <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md transition-all flex items-center space-x-1.5"
            >
              <span>Verify &amp; Submit</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>

      {/* Hint Box */}
      {showHint && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1 animate-fade-in">
          <p className="font-bold flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Profit &amp; Loss Formula Hints</span>
          </p>
          <p>• Total Selling Price = Quantity ({scenario.quantity}) × Price Per Item (₹{scenario.sellingPricePerItem})</p>
          <p>• Total Profit = Total Selling Price - Total Cost Price (₹{scenario.totalCostPrice})</p>
          <p>• Profit Percentage = (Total Profit / Total Cost Price) × 100</p>
        </div>
      )}

      {/* Result Verification & Step-by-Step Derivation */}
      {submitted && (
        <div
          className={`p-4 rounded-2xl border space-y-2.5 animate-fade-in ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-center space-x-2 font-bold text-sm">
            {isCorrect ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>Brilliant! All 4 calculations are mathematically correct!</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-rose-600" />
                <span>One or more figures were inaccurate. See the exact derivation below:</span>
              </>
            )}
          </div>

          <div className="text-xs space-y-1 font-mono bg-white/70 p-3 rounded-xl border border-slate-200">
            <p>1. Total Cost Price = <span className="font-bold">₹{scenario.totalCostPrice}</span></p>
            <p>2. Total Selling Price = {scenario.quantity} items × ₹{scenario.sellingPricePerItem} = <span className="font-bold">₹{scenario.totalSellingPrice}</span></p>
            <p>3. Total Profit = ₹{scenario.totalSellingPrice} - ₹{scenario.totalCostPrice} = <span className="font-bold text-emerald-700">₹{scenario.profit}</span></p>
            <p>4. Profit Percentage = (₹{scenario.profit} / ₹{scenario.totalCostPrice}) × 100 = <span className="font-bold text-emerald-700">{scenario.profitPercentage}%</span></p>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={handleNextScenario}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow-sm"
            >
              <span>Next Fresh Scenario</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};