import React, { useState } from 'react';
import { Code2, Copy, Check, Terminal, Clock, HardDrive, Play } from 'lucide-react';
import { CodeSnippetData } from '../../types/universalAI';

interface CodeDemonstrationViewerProps {
  codeSnippet: CodeSnippetData;
  title?: string;
}

export const CodeDemonstrationViewer: React.FC<CodeDemonstrationViewerProps> = ({
  codeSnippet,
  title = 'Interactive Code Execution & Complexity Breakdown',
}) => {
  const [copied, setCopied] = useState(false);
  const [showOutput, setShowOutput] = useState(true);

  const handleCopy = () => {
    navigator.clipboard.writeText(codeSnippet.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = codeSnippet.code.split('\n');

  return (
    <div className="space-y-4 rounded-2xl bg-slate-900/90 border border-blue-500/30 p-5 md:p-6 shadow-xl backdrop-blur-md text-slate-100">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-blue-400">
            <Code2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide">{title}</h3>
            <p className="text-[11px] text-blue-400/80 font-medium">
              Production-ready syntax, line annotations & algorithmic efficiency
            </p>
          </div>
        </div>

        {/* Complexity Badges */}
        <div className="flex items-center gap-2">
          {codeSnippet.timeComplexity && (
            <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-800 flex items-center gap-1">
              <Clock className="w-3 h-3 text-indigo-400" />
              <span>{codeSnippet.timeComplexity}</span>
            </span>
          )}
          {codeSnippet.spaceComplexity && (
            <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800 flex items-center gap-1">
              <HardDrive className="w-3 h-3 text-cyan-400" />
              <span>{codeSnippet.spaceComplexity}</span>
            </span>
          )}
        </div>
      </div>

      {/* Code Editor Container */}
      <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden shadow-inner">
        {/* Editor Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 bg-slate-900/80 border-b border-slate-800 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
            <span className="ml-2 font-mono text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              {codeSnippet.language || 'python'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowOutput(!showOutput)}
              className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 font-medium flex items-center gap-1 transition-colors"
            >
              <Terminal className="w-3 h-3 text-cyan-400" />
              <span>{showOutput ? 'Hide Output' : 'Run Output'}</span>
            </button>
            <button
              onClick={handleCopy}
              className="px-2.5 py-1 rounded bg-blue-600/80 hover:bg-blue-600 text-[11px] text-white font-medium flex items-center gap-1 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-300" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Code Content with Line Numbers */}
        <div className="p-4 font-mono text-xs overflow-x-auto leading-relaxed text-slate-200">
          {lines.map((line, idx) => (
            <div key={idx} className="flex gap-4 hover:bg-slate-900/60 -mx-4 px-4 py-0.5">
              <span className="select-none text-slate-600 text-right w-6 shrink-0">
                {idx + 1}
              </span>
              <span className="whitespace-pre">{line || ' '}</span>
            </div>
          ))}
        </div>

        {/* Simulated Execution Terminal */}
        {showOutput && codeSnippet.output && (
          <div className="border-t border-slate-800 bg-[#0A0F1D] p-3 text-xs font-mono">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 uppercase tracking-wider pb-1 mb-1 border-b border-slate-800/60">
              <Play className="w-2.5 h-2.5 text-emerald-400" />
              <span>Terminal Output (Simulated Execution)</span>
            </div>
            <pre className="text-emerald-400 whitespace-pre-wrap leading-relaxed">
              {codeSnippet.output}
            </pre>
          </div>
        )}
      </div>

      {/* Code Explanation */}
      {codeSnippet.explanation && (
        <p className="text-xs text-slate-400 leading-relaxed italic px-1">
          {codeSnippet.explanation}
        </p>
      )}
    </div>
  );
};
