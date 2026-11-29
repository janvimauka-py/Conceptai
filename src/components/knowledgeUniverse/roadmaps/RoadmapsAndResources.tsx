import React, { useState, useEffect } from 'react';
import { LEARNING_TRACKS, LearningTrack, RoadmapStep } from '../../../services/knowledgeUniverse/roadmapsCatalog';
import { VERIFIED_PLATFORMS, VERIFIED_YOUTUBE_CHANNELS, LearningResource } from '../../../services/knowledgeUniverse/learningResourcesCatalog';
import { CheckCircle2, Circle, ExternalLink, Video, Compass, Search } from 'lucide-react';

export const RoadmapsAndResources: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'roadmaps' | 'platforms' | 'youtube'>('roadmaps');
  const [selectedTrack, setSelectedTrack] = useState<LearningTrack>(LEARNING_TRACKS[0]);
  const [resourceSearch, setResourceSearch] = useState<string>('');
  const [resourceSubjectFilter, setResourceSubjectFilter] = useState<string>('All');

  // Persistent completed steps stored in localStorage
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('conceptai_completed_roadmap_steps');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const toggleStepCompleted = (stepId: string) => {
    setCompletedSteps((prev) => {
      const next = { ...prev, [stepId]: !prev[stepId] };
      try {
        localStorage.setItem('conceptai_completed_roadmap_steps', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Calculate track progress
  const completedCount = selectedTrack.steps.filter((s) => completedSteps[s.id]).length;
  const progressPercent = Math.round((completedCount / selectedTrack.steps.length) * 100);

  // Filter learning resources
  const filterResources = (list: LearningResource[]) => {
    return list.filter((r) => {
      const matchSubject =
        resourceSubjectFilter === 'All' ||
        r.subject.some((s) => s.toLowerCase().includes(resourceSubjectFilter.toLowerCase()));
      const q = resourceSearch.toLowerCase().trim();
      if (!q) return matchSubject;
      return (
        matchSubject &&
        (r.name.toLowerCase().includes(q) ||
          r.tagline.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.bestFor.toLowerCase().includes(q))
      );
    });
  };

  const filteredPlatforms = filterResources(VERIFIED_PLATFORMS);
  const filteredYouTube = filterResources(VERIFIED_YOUTUBE_CHANNELS);

  return (
    <div className="space-y-6">
      {/* Header & Sub-Navigation */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
                <Compass className="w-5 h-5" />
              </span>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 bg-clip-text text-transparent">
                Personalized Learning Roadmaps & Verified Resources
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Curated study progressions with milestone tracking and verified official educational platforms.
            </p>
          </div>

          {/* Navigation Pills */}
          <div className="flex items-center gap-1.5 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 text-xs">
            <button
              onClick={() => setActiveTab('roadmaps')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'roadmaps' ? 'bg-emerald-600 text-white font-bold shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Interactive Roadmaps
            </button>
            <button
              onClick={() => setActiveTab('platforms')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'platforms' ? 'bg-emerald-600 text-white font-bold shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Verified Platforms ({VERIFIED_PLATFORMS.length})
            </button>
            <button
              onClick={() => setActiveTab('youtube')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'youtube' ? 'bg-rose-600 text-white font-bold shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Verified YouTube Channels ({VERIFIED_YOUTUBE_CHANNELS.length})
            </button>
          </div>
        </div>
      </div>

      {/* Mode 1: Roadmaps */}
      {activeTab === 'roadmaps' ? (
        <div className="space-y-6">
          {/* Track Selector Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            {LEARNING_TRACKS.map((track) => (
              <button
                key={track.id}
                onClick={() => setSelectedTrack(track)}
                className={`px-4 py-2.5 rounded-xl whitespace-nowrap transition-all border font-semibold ${
                  selectedTrack.id === track.id
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/20'
                    : 'bg-slate-900/70 text-slate-300 border-slate-800 hover:bg-slate-800'
                }`}
              >
                {track.title}
              </button>
            ))}
          </div>

          {/* Track Progress Overview Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 font-mono">
                  {selectedTrack.category} Track (~{selectedTrack.estimatedMonths} Months)
                </span>
                <h3 className="text-xl font-bold text-white mt-1.5">{selectedTrack.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{selectedTrack.tagline}</p>
              </div>

              {/* Progress Ring / Percentage */}
              <div className="flex items-center gap-3 bg-slate-950/70 p-3 rounded-xl border border-slate-800 shrink-0">
                <div className="text-right">
                  <div className="text-xs text-slate-400">Track Progress</div>
                  <div className="text-lg font-bold font-mono text-emerald-400">
                    {completedCount} / {selectedTrack.steps.length} Stages
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-slate-800 flex items-center justify-center font-bold font-mono text-sm text-emerald-300 relative">
                  {progressPercent}%
                </div>
              </div>
            </div>

            {/* Progress Bar Line */}
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden mb-6">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 transition-all duration-300"
              />
            </div>

            {/* Steps Timeline / Checklist */}
            <div className="space-y-4">
              {selectedTrack.steps.map((step) => {
                const isDone = !!completedSteps[step.id];
                return (
                  <div
                    key={step.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      isDone
                        ? 'bg-emerald-950/20 border-emerald-500/40'
                        : 'bg-slate-950/50 border-slate-800/80 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <button
                          onClick={() => toggleStepCompleted(step.id)}
                          className="mt-1 text-slate-400 hover:text-emerald-400 transition-colors"
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                          ) : (
                            <Circle className="w-6 h-6 text-slate-600" />
                          )}
                        </button>

                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-mono uppercase font-semibold ${
                                step.level === 'Beginner'
                                  ? 'bg-blue-950 text-blue-300 border border-blue-800'
                                  : step.level === 'Intermediate'
                                  ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                  : 'bg-purple-950 text-purple-300 border border-purple-800'
                              }`}
                            >
                              {step.level}
                            </span>
                            <span className="text-xs text-slate-400 font-mono">
                              ~{step.durationWeeks} Weeks
                            </span>
                          </div>

                          <h4 className={`text-base font-bold ${isDone ? 'text-emerald-200' : 'text-white'}`}>
                            {step.title}
                          </h4>
                          <p className="text-xs text-slate-300 mt-1 leading-relaxed">{step.description}</p>

                          {/* Subtopics Chips */}
                          <div className="flex flex-wrap gap-1.5 mt-3">
                            {step.subtopics.map((sub, sIdx) => (
                              <span
                                key={sIdx}
                                className="text-[11px] px-2.5 py-1 rounded-md bg-slate-900 border border-slate-800 text-slate-300"
                              >
                                {sub}
                              </span>
                            ))}
                          </div>

                          <div className="mt-3 text-xs text-slate-400">
                            <strong className="text-emerald-400">Target Outcome: </strong>
                            {step.keyOutcome}
                          </div>
                        </div>
                      </div>

                      {/* Recommended Resource External Button */}
                      <a
                        href={step.recommendedResource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 font-semibold flex items-center gap-1.5 transition-colors shrink-0 whitespace-nowrap"
                      >
                        <span>{step.recommendedResource.name}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Mode 2 & 3: Verified Platforms & YouTube Channels Directory */
        <div className="space-y-6">
          {/* Search & Subject Filter Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={resourceSearch}
                onChange={(e) => setResourceSearch(e.target.value)}
                placeholder="Search learning platforms or channels..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-950/70 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              {['All', 'Physics', 'Mathematics', 'Computer Science', 'Programming'].map((subj) => (
                <button
                  key={subj}
                  onClick={() => setResourceSubjectFilter(subj)}
                  className={`px-3 py-2 rounded-xl whitespace-nowrap transition-all border ${
                    resourceSubjectFilter === subj
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 font-semibold'
                      : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(activeTab === 'platforms' ? filteredPlatforms : filteredYouTube).map((res) => (
              <div
                key={res.id}
                className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between hover:border-slate-700 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-800 mr-2">
                        {res.cost}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{res.difficulty}</span>
                    </div>
                    {res.category === 'youtube' && (
                      <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
                        <Video className="w-4 h-4" />
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-white mt-1">{res.name}</h3>
                  <p className="text-xs text-emerald-400 font-medium mt-0.5">{res.tagline}</p>
                  <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">{res.description}</p>

                  <div className="mt-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
                    <strong className="text-slate-200">Optimal For: </strong>
                    <span className="text-slate-400">{res.bestFor}</span>
                  </div>

                  {/* Top Recommendations */}
                  <div className="mt-3">
                    <div className="text-[11px] font-semibold text-slate-400 mb-1.5">
                      Top Recommended Series:
                    </div>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {res.topRecommendations.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <span className="text-emerald-400 text-xs">▸</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Official "Visit Learning Resource" Button */}
                <div className="mt-5 pt-4 border-t border-slate-800">
                  <a
                    href={res.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-600/20"
                  >
                    <span>Visit Learning Resource</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
