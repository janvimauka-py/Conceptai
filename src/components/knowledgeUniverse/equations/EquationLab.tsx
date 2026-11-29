import React, { useState, useMemo } from 'react';
import { EQUATIONS_CATALOG, EquationItem } from '../../../services/knowledgeUniverse/equationsCatalog';
import { Search, Copy, Check, Calculator, BookOpen, Sparkles, ArrowRight, HelpCircle, X } from 'lucide-react';

interface EquationLabProps {
  onAskAI?: (topic: string) => void;
}

export const EquationLab: React.FC<EquationLabProps> = ({ onAskAI }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [selectedEquation, setSelectedEquation] = useState<EquationItem | null>(EQUATIONS_CATALOG[0]);
  const [calculatorVals, setCalculatorVals] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    EQUATIONS_CATALOG[0]?.calculator?.variables.forEach((v) => {
      initial[v.id] = v.defaultValue;
    });
    return initial;
  });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showDerivationModal, setShowDerivationModal] = useState<boolean>(false);

  // Switch equation and initialize its calculator defaults
  const handleSelectEquation = (eq: EquationItem) => {
    setSelectedEquation(eq);
    if (eq.calculator) {
      const newVals: Record<string, number> = {};
      eq.calculator.variables.forEach((v) => {
        newVals[v.id] = v.defaultValue;
      });
      setCalculatorVals(newVals);
    }
  };

  // Filter equations
  const filteredEquations = useMemo(() => {
    return EQUATIONS_CATALOG.filter((eq) => {
      const matchSubject = selectedSubject === 'All' || eq.subject === selectedSubject;
      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchSubject;

      const matchSearch =
        eq.name.toLowerCase().includes(q) ||
        eq.formula.toLowerCase().includes(q) ||
        eq.scientist.toLowerCase().includes(q) ||
        eq.branch.toLowerCase().includes(q) ||
        eq.plainEnglish.toLowerCase().includes(q) ||
        eq.symbols.some((s) => s.symbol.toLowerCase().includes(q) || s.meaning.toLowerCase().includes(q));

      return matchSubject && matchSearch;
    });
  }, [searchQuery, selectedSubject]);

  // Handle LaTeX copy
  const handleCopyLatex = (formula: string, id: string) => {
    navigator.clipboard.writeText(formula);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Compute live calculator result
  const calcOutput = useMemo(() => {
    if (!selectedEquation?.calculator) return null;
    try {
      return selectedEquation.calculator.calculate(calculatorVals);
    } catch {
      return null;
    }
  }, [selectedEquation, calculatorVals]);

  return (
    <div className="space-y-6">
      {/* Header & Search Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-purple-500/20 text-purple-400 rounded-xl border border-purple-500/30">
                <Calculator className="w-5 h-5" />
              </span>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-purple-400 via-pink-300 to-indigo-300 bg-clip-text text-transparent">
                The Equation Lab & Interactive Calculator
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Search by formula, scientist, subject, or symbol. Inspect derivations and compute live values in real time.
            </p>
          </div>

          {/* Subject Filter Pills */}
          <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 text-xs">
            {['All', 'Physics', 'Mathematics', 'Computer Science'].map((subj) => (
              <button
                key={subj}
                onClick={() => setSelectedSubject(subj)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  selectedSubject === subj
                    ? 'bg-purple-600 text-white font-bold shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {subj}
              </button>
            ))}
          </div>
        </div>

        {/* Search Input Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search equations (e.g. F = ma, E = mc², Schrödinger, Carnot, Entropy, Newton)..."
            className="w-full pl-10 pr-4 py-3 bg-slate-950/70 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Main Grid: Left List (1 col) + Right Detail Inspector & Calculator (2 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Equation Selector List */}
        <div className="lg:col-span-5 space-y-2.5 max-h-[750px] overflow-y-auto pr-1">
          <div className="text-xs text-slate-400 font-semibold px-1 mb-1">
            Showing {filteredEquations.length} equation{filteredEquations.length === 1 ? '' : 's'}
          </div>

          {filteredEquations.map((eq) => {
            const isSelected = selectedEquation?.id === eq.id;
            return (
              <div
                key={eq.id}
                onClick={() => handleSelectEquation(eq)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-gradient-to-r from-purple-950/60 to-slate-900 border-purple-500/80 shadow-lg shadow-purple-900/20'
                    : 'bg-slate-900/60 border-slate-800 hover:bg-slate-800/60 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h4 className="text-sm font-semibold text-slate-200 line-clamp-1">{eq.name}</h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-purple-300 border border-slate-700 font-mono whitespace-nowrap">
                    {eq.subject}
                  </span>
                </div>

                <div className="font-mono text-sm text-cyan-300 font-bold my-1 tracking-wide">
                  {eq.formula}
                </div>

                <div className="text-xs text-slate-400 line-clamp-2 mt-1">
                  {eq.plainEnglish}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2.5 pt-2 border-t border-slate-800/80">
                  <span>{eq.scientist}</span>
                  <span className="text-purple-400 flex items-center gap-1">
                    {eq.calculator ? 'Interactive Calculator' : 'View Derivation'}
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Selected Equation Comprehensive Inspector */}
        <div className="lg:col-span-7">
          {selectedEquation ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-6">
              {/* Card Header & LaTeX Action Bar */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-800 font-mono">
                      {selectedEquation.branch}
                    </span>
                    <span className="text-xs text-slate-400">{selectedEquation.scientist}</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mt-1.5">{selectedEquation.name}</h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleCopyLatex(selectedEquation.formula, selectedEquation.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
                    title="Copy LaTeX formula"
                  >
                    {copiedId === selectedEquation.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                    {copiedId === selectedEquation.id ? 'Copied LaTeX' : 'Copy LaTeX'}
                  </button>

                  {onAskAI && (
                    <button
                      onClick={() => onAskAI(selectedEquation.name)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Ask AI Tutor
                    </button>
                  )}
                </div>
              </div>

              {/* Big Formula Display Callout */}
              <div className="p-5 rounded-xl bg-slate-950/80 border border-purple-500/30 text-center">
                <div className="text-xs text-purple-300 uppercase tracking-widest font-semibold mb-2">
                  Mathematical Representation
                </div>
                <div className="font-mono text-2xl sm:text-3xl font-extrabold text-transparent bg-gradient-to-r from-cyan-400 via-indigo-300 to-pink-400 bg-clip-text py-1">
                  {selectedEquation.formula}
                </div>
                <p className="text-xs text-slate-300 mt-3 max-w-xl mx-auto leading-relaxed">
                  {selectedEquation.plainEnglish}
                </p>
              </div>

              {/* Symbol SI Units Dictionary */}
              <div>
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-purple-400" />
                  Symbol Glossary & SI Units
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedEquation.symbols.map((sym, sIdx) => (
                    <div
                      key={sIdx}
                      className="p-2.5 rounded-lg bg-slate-800/40 border border-slate-800 flex items-start gap-2.5 text-xs"
                    >
                      <span className="font-mono font-bold text-cyan-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-700">
                        {sym.symbol}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="text-slate-200 font-medium">{sym.meaning}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{sym.siUnit}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Interactive Live Calculator (if available for this formula) */}
              {selectedEquation.calculator && (
                <div className="p-5 rounded-xl bg-gradient-to-br from-purple-950/30 via-slate-900 to-slate-950 border border-purple-800/40 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-purple-500/20 text-purple-400">
                        <Calculator className="w-4 h-4" />
                      </span>
                      <h4 className="text-sm font-bold text-purple-200">
                        Interactive Variable Calculator
                      </h4>
                    </div>
                    <span className="text-[11px] text-slate-400">Adjust parameters in real time</span>
                  </div>

                  {/* Input Sliders / Numbers */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedEquation.calculator.variables.map((variable) => (
                      <div key={variable.id} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-300 font-medium">{variable.label}:</span>
                          <span className="font-mono font-bold text-cyan-300">
                            {calculatorVals[variable.id] ?? variable.defaultValue} {variable.unit}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={variable.min}
                          max={variable.max}
                          step={variable.step}
                          value={calculatorVals[variable.id] ?? variable.defaultValue}
                          onChange={(e) =>
                            setCalculatorVals((prev) => ({
                              ...prev,
                              [variable.id]: parseFloat(e.target.value),
                            }))
                          }
                          className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-400"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Computed Output Box */}
                  {calcOutput && (
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-purple-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="text-[10px] uppercase text-purple-300 font-bold tracking-wider">
                          Computed Output
                        </div>
                        <div className="text-xs font-mono text-slate-400 mt-0.5">
                          {calcOutput.formulaDisplay}
                        </div>
                      </div>
                      <div className="text-xl font-bold font-mono text-cyan-300">
                        {calcOutput.result.toLocaleString()} <span className="text-xs font-normal text-slate-400">{calcOutput.unit}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Conditions, Derivation & Numerical Example */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800">
                  <div className="font-semibold text-slate-300 mb-1">Validity & Physical Conditions</div>
                  <div className="text-slate-400 leading-relaxed">{selectedEquation.conditions}</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800">
                  <div className="font-semibold text-slate-300 mb-1">Real-World Engineering Application</div>
                  <div className="text-slate-400 leading-relaxed">{selectedEquation.realWorldApplication}</div>
                </div>
              </div>

              {/* Numerical Practice Problem */}
              <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-800/80">
                <div className="font-semibold text-xs text-amber-300 mb-1 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5" />
                  Solved Numerical Practice Problem
                </div>
                <div className="text-xs text-slate-300 font-medium">{selectedEquation.numericalExample.problem}</div>
                <div className="text-xs font-mono text-emerald-400 mt-1.5 p-2 rounded bg-slate-900/80 border border-slate-800">
                  <strong>Solution: </strong> {selectedEquation.numericalExample.solution}
                </div>
              </div>

              {/* Derivation Modal Trigger Button */}
              {selectedEquation.derivation && (
                <button
                  onClick={() => setShowDerivationModal(true)}
                  className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                >
                  <BookOpen className="w-4 h-4 text-purple-400" />
                  View Step-by-Step Mathematical Derivation
                </button>
              )}
            </div>
          ) : (
            <div className="h-64 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-center text-slate-500 text-sm">
              Select an equation to inspect formulas and run interactive calculations.
            </div>
          )}
        </div>
      </div>

      {/* Step Derivation Modal */}
      {showDerivationModal && selectedEquation && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-lg text-white">
                  Mathematical Derivation: {selectedEquation.name}
                </h3>
              </div>
              <button
                onClick={() => setShowDerivationModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 font-mono text-lg text-cyan-300 text-center font-bold border border-slate-800">
              {selectedEquation.formula}
            </div>

            <div className="text-xs text-slate-300 leading-relaxed p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-2">
              <strong className="text-purple-300 block text-sm">Derivation Proof Steps:</strong>
              <p className="whitespace-pre-line text-slate-300">{selectedEquation.derivation}</p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowDerivationModal(false)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
              >
                Close Derivation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
