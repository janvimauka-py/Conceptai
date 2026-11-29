import React, { useState, useEffect } from 'react';
import { HelpCircle, Box, Trophy, ChevronLeft, ChevronRight } from 'lucide-react';

export const HowItWorksCarousel: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      step: '01',
      title: 'Ask',
      subtitle: 'Ask any logical or technical question.',
      desc: 'Type any complex question in computer science, algorithms, math, or engineering — from recursion call stacks to 3D spatial rotation.',
      icon: <HelpCircle className="w-8 h-8 text-conceptPrimary" />,
      tag: 'Natural Inquiries',
      color: 'bg-conceptPrimary/10 border-conceptPrimary/20 text-conceptPrimary',
    },
    {
      step: '02',
      title: 'Visualize',
      subtitle: 'Watch difficult concepts transform into interactive 3D experiences.',
      desc: 'Our engine generates a structured 4–6 scene 3D storyboard with real-time camera movements, camera-facing billboard labels, and synchronized narration.',
      icon: <Box className="w-8 h-8 text-conceptSecondary-dark" />,
      tag: 'Interactive 3D Engine',
      color: 'bg-conceptSecondary/20 border-conceptSecondary/30 text-conceptSecondary-dark',
    },
    {
      step: '03',
      title: 'Master',
      subtitle: 'Practice, experiment, solve challenges, and track your progress.',
      desc: 'Test your reasoning in the Logic Arena, interact directly with 3D components, tackle daily seeded challenges, and monitor real database analytics.',
      icon: <Trophy className="w-8 h-8 text-conceptSuccess" />,
      tag: 'Active Reasoning',
      color: 'bg-conceptSuccess/15 border-conceptSuccess/25 text-conceptSuccess',
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="w-full bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-white/60 relative overflow-hidden">
      {/* Background soft ambient glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-conceptAccent/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-conceptPrimary">
          How ConceptAI Works
        </span>
        <div className="flex items-center space-x-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentSlide(i)}
              className={`h-2 rounded-full transition-all ${
                currentSlide === i ? 'w-6 bg-conceptPrimary' : 'w-2 bg-gray-200'
              }`}
              title={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Slide Content */}
      <div className="relative min-h-[140px] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 py-2">
        <div className="flex-1 space-y-2">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-conceptBg text-conceptPrimary">
              Step {slides[currentSlide].step}
            </span>
            <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${slides[currentSlide].color}`}>
              {slides[currentSlide].tag}
            </span>
          </div>
          <h3 className="text-xl md:text-2xl font-extrabold text-conceptText">
            {slides[currentSlide].title}: {slides[currentSlide].subtitle}
          </h3>
          <p className="text-xs md:text-sm text-conceptText-muted max-w-2xl leading-relaxed">
            {slides[currentSlide].desc}
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-conceptBg flex items-center justify-center flex-shrink-0 shadow-xs border border-gray-100">
          {slides[currentSlide].icon}
        </div>
      </div>

      {/* Manual Slide Arrows */}
      <div className="flex items-center justify-end space-x-2 mt-4 pt-3 border-t border-gray-100">
        <button
          onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
          className="p-1.5 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
          title="Previous Step"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
          className="p-1.5 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
          title="Next Step"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
