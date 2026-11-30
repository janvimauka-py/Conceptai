import React, { useState, useRef, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  Search,
  RefreshCw,
  FolderOpen,
  Lightbulb,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Maximize2,
  Minimize2,
  Camera,
  UserCheck,
  Sparkles,
} from 'lucide-react';
import { ArenaDifficulty } from '../../services/logicArena/logicArenaCatalog';
import {
  generateRichMysteryCase,
  InterrogationQA,
} from '../../services/logicArena/mysteryCaseGenerator';
import { MysteryLab3DScene, LabCameraPreset } from './MysteryLab3DScene';
import { AILogicCoachPanel } from './AILogicCoachPanel';

interface MysteryDetectiveArenaProps {
  difficulty: ArenaDifficulty;
  onAttemptComplete?: (correct: boolean, meta?: { hintsUsed?: number; seconds?: number }) => void;
}

export const MysteryDetectiveArena: React.FC<MysteryDetectiveArenaProps> = ({
  difficulty,
  onAttemptComplete,
}) => {
  const [caseCounter, setCaseCounter] = useState(0);
  const [seedState, setSeedState] = useState<{ seed: number; diff: ArenaDifficulty }>({
    seed: 1001,
    diff: difficulty,
  });

  const effectiveSeed =
    seedState.diff === difficulty
      ? seedState.seed
      : (seedState.seed + difficulty.length * 4999) >>> 0;

  const mysteryCase = useMemo(
    () => generateRichMysteryCase(effectiveSeed, difficulty, caseCounter === 0),
    [effectiveSeed, difficulty, caseCounter]
  );

  const [selectedSuspectId, setSelectedSuspectId] = useState<string | null>(null);
  const [speakingSuspectId, setSpeakingSuspectId] = useState<string | null>(null);
  const [activeSpeakerName, setActiveSpeakerName] = useState<string | null>(null);
  const [activeDialogueText, setActiveDialogueText] = useState<string | null>(null);
  const [suspectMoodMap, setSuspectMoodMap] = useState<
    Record<string, 'calm' | 'nervous' | 'defensive' | 'helpful'>
  >({});
  const [askedQuestions, setAskedQuestions] = useState<Record<string, string[]>>({});
  const [unlockedClues, setUnlockedClues] = useState<string[]>([]);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null);
  const [showEvidenceDrawer, setShowEvidenceDrawer] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<LabCameraPreset>('lineup');
  const [accusedName, setAccusedName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const speechTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(0);

  const selectedSuspect =
    mysteryCase.suspects.find((s) => s.id === selectedSuspectId) || null;
  const selectedEvidence =
    mysteryCase.evidence.find((e) => e.id === selectedEvidenceId) || null;

  const triggerSpeechAnim = (suspectId: string) => {
    if (speechTimerRef.current) clearTimeout(speechTimerRef.current);
    setSpeakingSuspectId(suspectId);
    speechTimerRef.current = setTimeout(() => {
      setSpeakingSuspectId(null);
    }, 2800);
  };

  const handleSelectSuspect = (suspectId: string) => {
    const sus = mysteryCase.suspects.find((s) => s.id === suspectId);
    if (!sus) return;
    setSelectedSuspectId(suspectId);
    setSelectedEvidenceId(null);
    setActiveSpeakerName(`${sus.name} (${sus.roleTitle})`);
    setActiveDialogueText(sus.greetingLine);
    setCameraPreset('lineup');
    triggerSpeechAnim(suspectId);
  };

  const handleAskQuestion = (qa: InterrogationQA) => {
    if (!selectedSuspect) return;
    setActiveSpeakerName(`${selectedSuspect.name} • Responding`);
    setActiveDialogueText(qa.responseText);
    setSuspectMoodMap((prev) => ({
      ...prev,
      [selectedSuspect.id]: qa.reactionMood,
    }));
    setAskedQuestions((prev) => {
      const curr = prev[selectedSuspect.id] || [];
      return curr.includes(qa.id)
        ? prev
        : { ...prev, [selectedSuspect.id]: [...curr, qa.id] };
    });
    setUnlockedClues((prev) =>
      prev.includes(qa.clueUnlocked) ? prev : [...prev, qa.clueUnlocked]
    );
    triggerSpeechAnim(selectedSuspect.id);
  };

  const handleInspectEvidence = (evId: string) => {
    const ev = mysteryCase.evidence.find((e) => e.id === evId);
    if (!ev) return;
    setSelectedEvidenceId(evId);
    setShowEvidenceDrawer(true);
    setActiveSpeakerName(`Forensic Scan: ${ev.name}`);
    setActiveDialogueText(ev.findingText);
    setUnlockedClues((prev) =>
      prev.includes(ev.keyDetail) ? prev : [...prev, ev.keyDetail]
    );
    if (evId === 'ev_cctv') setCameraPreset('cctv');
    else if (evId === 'ev_board') setCameraPreset('board');
    else if (evId === 'ev_case') setCameraPreset('pedestal');
    else if (evId === 'ev_desk') setCameraPreset('desk');
  };

  const handleNewCase = () => {
    const nextSeed = ((effectiveSeed * 1664525 + 1013904223) >>> 0) % 999999 + 13;
    setCaseCounter((c) => c + 1);
    setSeedState({ seed: nextSeed, diff: difficulty });
    setSelectedSuspectId(null);
    setSpeakingSuspectId(null);
    setActiveSpeakerName(null);
    setActiveDialogueText(null);
    setSuspectMoodMap({});
    setAskedQuestions({});
    setUnlockedClues([]);
    setSelectedEvidenceId(null);
    setShowEvidenceDrawer(false);
    setCameraPreset('lineup');
    setAccusedName('');
    setSubmitted(false);
    setIsCorrect(false);
    setHintsUsed(0);
    startTimeRef.current = Date.now();
  };

  const handleSubmitConclusion = () => {
    if (!accusedName) return;
    const ok = accusedName === mysteryCase.culpritName;
    setIsCorrect(ok);
    setSubmitted(true);
    const secs = !startTimeRef.current
      ? 25
      : Math.max(3, Math.round((Date.now() - startTimeRef.current) / 1000));
    onAttemptComplete?.(ok, { hintsUsed, seconds: secs });
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // Fullscreen unavailable
    }
  };

  const displaySpeaker = activeSpeakerName || mysteryCase.detectiveName;
  const displayDialogue = activeDialogueText || mysteryCase.detectiveOpening;

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-soft-xl space-y-5 animate-fade-in">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-sky-100 text-sky-900 inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            <span>Interactive 3D Investigation • {mysteryCase.environmentName} • {difficulty.toUpperCase()}</span>
          </span>
          <h2 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">
            Mystery Detective — {mysteryCase.title}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleNewCase}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>New Case</span>
        </button>
      </div>

      {/* LARGE INTERACTIVE 3D INVESTIGATION LAB WITH HUD MATCHING REFERENCE DESIGN */}
      <div
        ref={containerRef}
        className={`relative w-full ${
          isFullscreen ? 'h-screen rounded-none' : 'h-[470px] sm:h-[530px] rounded-2xl'
        } bg-slate-950 overflow-hidden border border-slate-800 shadow-2xl select-none`}
      >
        <Canvas
          shadows
          camera={{ position: [0, 2.35, 6.2], fov: 44 }}
          gl={{ preserveDrawingBuffer: true, antialias: true }}
        >
          <MysteryLab3DScene
            mysteryCase={mysteryCase}
            selectedSuspectId={selectedSuspectId}
            speakingSuspectId={speakingSuspectId}
            suspectMoodMap={suspectMoodMap}
            selectedEvidenceId={selectedEvidenceId}
            cameraPreset={cameraPreset}
            onSelectSuspect={handleSelectSuspect}
            onSelectEvidence={handleInspectEvidence}
          />
        </Canvas>

        {/* TOP-LEFT HUD: Detective Meera / Active Suspect Speech Banner */}
        <div className="absolute top-3 left-3 right-3 sm:right-auto sm:max-w-lg z-20 pointer-events-auto">
          <div className="rounded-2xl bg-[#07152E]/88 backdrop-blur-md border border-cyan-400/50 px-4 py-3 shadow-lg flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-indigo-600 text-white font-black text-sm flex items-center justify-center shrink-0 border-2 border-cyan-300 shadow">
              {displaySpeaker.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-cyan-300">{displaySpeaker}</p>
              <p className="text-xs sm:text-[13px] text-white font-medium leading-snug mt-0.5">
                {displayDialogue}
              </p>
            </div>
          </div>
        </div>

        {/* TOP-RIGHT HUD: Case Objective + Fullscreen */}
        <div className="hidden md:flex flex-col items-end gap-2 absolute top-3 right-3 z-20 max-w-xs pointer-events-auto">
          <div className="rounded-2xl bg-[#07152E]/88 backdrop-blur-md border border-cyan-400/45 px-4 py-2.5 shadow-lg text-white">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-extrabold text-cyan-300 inline-flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                Case Objective
              </span>
              <button
                type="button"
                onClick={toggleFullscreen}
                title="Toggle Fullscreen"
                className="text-slate-300 hover:text-white"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-200 mt-1 leading-snug">
              {mysteryCase.objectiveText}
            </p>
          </div>
        </div>

        {/* BOTTOM-LEFT HUD: Hint & Room Walk Camera Navigation */}
        <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-2 pointer-events-auto">
          <div className="rounded-xl bg-[#07152E]/90 backdrop-blur-md border border-cyan-400/40 px-3 py-1.5 text-[11px] font-bold text-cyan-100 flex items-center gap-1.5">
            <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
            <span>Click on a person to interview them</span>
          </div>
          <div className="hidden sm:flex items-center gap-1 bg-[#07152E]/88 backdrop-blur-md p-1 rounded-xl border border-slate-700">
            <Camera className="w-3 h-3 text-cyan-300 ml-1" />
            {(
              [
                { id: 'lineup', label: 'Suspects' },
                { id: 'cctv', label: 'CCTV' },
                { id: 'board', label: 'Board' },
                { id: 'pedestal', label: 'Case' },
                { id: 'desk', label: 'Desk' },
              ] as const
            ).map((cam) => (
              <button
                key={cam.id}
                type="button"
                onClick={() => setCameraPreset(cam.id)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors ${
                  cameraPreset === cam.id
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                {cam.label}
              </button>
            ))}
          </div>
        </div>

        {/* BOTTOM-RIGHT HUD: Evidence Folder Drawer + View Evidence Button */}
        <div className="absolute bottom-3 right-3 z-20 flex flex-col items-end gap-2 pointer-events-auto">
          {showEvidenceDrawer && (
            <div className="w-72 rounded-2xl bg-[#07152E]/92 backdrop-blur-md border border-cyan-400/50 p-3 text-white shadow-xl space-y-2 animate-fade-in">
              <p className="text-[10px] font-extrabold uppercase text-cyan-300 tracking-wider">
                Click Station to Move &amp; Scan
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {mysteryCase.evidence.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => handleInspectEvidence(ev.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-left text-[11px] font-bold border transition-colors ${
                      selectedEvidenceId === ev.id
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                        : 'bg-white/10 text-slate-100 border-white/15 hover:bg-white/20'
                    }`}
                  >
                    {ev.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => setShowEvidenceDrawer((v) => !v)}
            className="px-4 py-2 rounded-xl bg-[#07152E]/92 hover:bg-[#0D2247] backdrop-blur-md border border-cyan-400/55 text-cyan-200 text-xs font-extrabold flex items-center gap-2 shadow-lg transition-colors"
          >
            <FolderOpen className="w-4 h-4 text-cyan-300" />
            <span>{showEvidenceDrawer ? 'Hide Evidence' : 'View Evidence >'}</span>
          </button>
        </div>
      </div>

      {/* INTERACTIVE SUSPECT INTERROGATION CONSOLE (MULTIPLE QUESTIONS PER CHARACTER) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Character Selection & Question Buttons */}
        <div className="lg:col-span-7 rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase text-slate-700 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-blue-600" />
              Interactive Character Interrogation
            </span>
            <div className="flex flex-wrap gap-1.5">
              {mysteryCase.suspects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSuspect(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    selectedSuspectId === s.id
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-blue-50'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          {selectedSuspect ? (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-600 font-medium">
                Ask <b>{selectedSuspect.name}</b> ({selectedSuspect.roleTitle}) multiple questions to inspect their alibi, reaction, and contradictions:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selectedSuspect.questions.map((qa) => {
                  const asked = (askedQuestions[selectedSuspect.id] || []).includes(qa.id);
                  return (
                    <button
                      key={qa.id}
                      type="button"
                      onClick={() => handleAskQuestion(qa)}
                      className={`p-3 rounded-xl border text-left text-xs font-bold transition-all ${
                        asked
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-950'
                          : 'bg-white border-slate-200 text-slate-800 hover:border-blue-400 hover:bg-blue-50/50'
                      }`}
                    >
                      {qa.questionLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-600">
              Click any character directly inside the 3D Research Lab (or pick a name button above) to start conversing!
            </div>
          )}
        </div>

        {/* Right: Evidence Drawer & Unlocked Contradiction Notebook */}
        <div className="lg:col-span-5 rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
          <span className="text-xs font-extrabold uppercase text-slate-700 flex items-center gap-1.5">
            <FolderOpen className="w-4 h-4 text-emerald-600" />
            Lab Evidence &amp; Unlocked Clues ({unlockedClues.length})
          </span>

          <div className="flex flex-wrap gap-1.5">
            {mysteryCase.evidence.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => handleInspectEvidence(ev.id)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border ${
                  selectedEvidenceId === ev.id
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-emerald-50'
                }`}
              >
                {ev.name}
              </button>
            ))}
          </div>

          {selectedEvidence && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
              <p className="font-extrabold">{selectedEvidence.stationLabel}</p>
              <p className="mt-0.5 leading-relaxed">{selectedEvidence.findingText}</p>
            </div>
          )}

          {unlockedClues.length > 0 && (
            <ul className="text-[11px] text-slate-700 space-y-1 max-h-28 overflow-y-auto pr-1">
              {unlockedClues.map((clue, idx) => (
                <li key={idx} className="bg-white px-2.5 py-1.5 rounded-lg border border-slate-200">
                  • {clue}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* FINAL CULPRIT ACCUSATION BAR */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-sky-50 border border-indigo-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-extrabold text-indigo-950 inline-flex items-center gap-1.5">
            <UserCheck className="w-4 h-4 text-indigo-600" />
            Identify Culprit:
          </span>
          {mysteryCase.suspects.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setAccusedName(s.name);
                setSubmitted(false);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                accusedName === s.name
                  ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                  : 'bg-white text-slate-800 border-slate-200 hover:bg-rose-50'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={!accusedName}
          onClick={handleSubmitConclusion}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white text-xs font-extrabold shadow-sm"
        >
          Submit Case Conclusion
        </button>
      </div>

      {submitted && (
        <div
          className={`rounded-2xl p-4 text-xs space-y-1 border ${
            isCorrect
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-1.5 font-extrabold">
            {isCorrect ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600" />
            )}
            <span>
              {isCorrect
                ? `Case Closed! ${mysteryCase.culpritName} was the true culprit.`
                : `Not ${accusedName} — examine CAM 03 & badge evidence more closely!`}
            </span>
          </div>
          <p className="leading-relaxed">{mysteryCase.explanation}</p>
        </div>
      )}

      <AILogicCoachPanel
        gameTitle="Mystery Detective 3D"
        activePrompt={`${mysteryCase.title}: ${mysteryCase.objectiveText}`}
        coachTopic="Deductive contradiction checking: compare suspect lounge alibis against physical CCTV timestamps and unique security badge logs"
        difficulty={difficulty}
        localHints={mysteryCase.hints}
        onHintUsed={() => setHintsUsed((h) => h + 1)}
      />
    </div>
  );
};
