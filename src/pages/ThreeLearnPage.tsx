import React, { useState } from 'react';
import { Player3D } from '../components/threeLearn/Player3D';
import { useLearning } from '../context/LearningContext';
import { generateStoryboardAPI } from '../services/apiClient';
import {
  Box,
  Layers,
  Cpu,
  Binary,
  Radio,
  Sparkles,
  BookOpen,
  Sliders,
  CheckCircle2,
  HelpCircle,
  Loader2,
} from 'lucide-react';

interface ConceptEntry {
  id: string;
  category: string;
  title: string;
  prompt: string;
  simpleExplanation: string;
  detailedExplanation: string;
  experimentDescription: string;
  realWorldApplication: string;
}

const CURATED_CONCEPTS: ConceptEntry[] = [
  {
    id: 'recursion_stack',
    category: 'Data Structures and Algorithms',
    title: 'How Recursion Works: Call Stack Frames',
    prompt: 'How does recursion work?',
    simpleExplanation: 'Recursion is like Russian nesting dolls. A function breaks a problem down into smaller copies of itself until it hits a simple base condition, then unwinds step-by-step.',
    detailedExplanation: 'Every recursive invocation pauses the current execution context and pushes a new activation frame onto the call stack containing parameters, local variables, and return address. When the base case triggers, return values pop frames sequentially in Last-In First-Out (LIFO) order.',
    experimentDescription: 'Click individual stack frames in the 3D scene to inspect local variable states and observe call-frame lifespan.',
    realWorldApplication: 'Essential in compiler AST syntax tree traversals, JSON parsers, DOM tree rendering, and backtracking engines.',
  },
  {
    id: 'binary_search',
    category: 'Data Structures and Algorithms',
    title: 'Binary Search: Divide & Conquer Space',
    prompt: 'Why do we use binary search?',
    simpleExplanation: 'Instead of checking items one by one, binary search cuts the remaining options in half with every single comparison.',
    detailedExplanation: 'Operating on sorted arrays, binary search calculates mid = low + (high - low) / 2. By testing if target == array[mid], it eliminates half the search domain per cycle, achieving O(log N) logarithmic time complexity.',
    experimentDescription: 'Rotate the camera to view the eliminated partitions in 3D perspective.',
    realWorldApplication: 'Powers database B+ tree index lookups, git bisect commit isolation, and spatial ray-tracing bounding volumes.',
  },
  {
    id: 'neural_net',
    category: 'Artificial Intelligence & Machine Learning',
    title: 'Neural Networks: Forward Propagation',
    prompt: 'How does a neural network learn?',
    simpleExplanation: 'A neural network takes inputs, passes them through connected layers of simulated neurons that multiply them by weights, and produces a prediction.',
    detailedExplanation: 'Input vectors are multiplied by weight matrices, summed with bias vectors, and passed through non-linear activation functions (ReLU, Sigmoid). Learning occurs during backpropagation by computing loss gradients and updating weights via gradient descent.',
    experimentDescription: 'Inspect synaptic connection lines in 3D to see signal intensity flowing across hidden layers.',
    realWorldApplication: 'Computer vision, speech recognition, autonomous driving perception, and large language models.',
  },
  {
    id: 'compiler_ast',
    category: 'Computer Science',
    title: 'Compiler Fundamentals: Lexing to AST',
    prompt: 'How does a compiler work?',
    simpleExplanation: 'A compiler translates human-readable source code into computer machine code through a pipeline of lexical analysis, parsing, and code generation.',
    detailedExplanation: 'The lexer converts raw character streams into tokens. The parser verifies grammar rules and builds an Abstract Syntax Tree (AST). The optimizer refines intermediate representation (IR), and the code generator outputs target assembly.',
    experimentDescription: 'Click tree nodes to see syntactic relationship branches.',
    realWorldApplication: 'V8 JavaScript engine in Chrome, Rust LLVM toolchain, and shader compilers in modern GPUs.',
  },
  {
    id: 'deadlock_os',
    category: 'Computer Science',
    title: 'Operating Systems: Deadlock & Circular Wait',
    prompt: 'Why does deadlock occur?',
    simpleExplanation: 'Deadlock happens when two processes are stuck waiting for resources held by each other, so neither can ever move forward.',
    detailedExplanation: 'Requires all four Coffman conditions: Mutual Exclusion, Hold and Wait, No Preemption, and Circular Wait. Resolving deadlock involves cycle detection graphs, timeout rollbacks, or Bankers algorithm resource allocation.',
    experimentDescription: 'Inspect mutual resource locks between concurrent client and server blocks.',
    realWorldApplication: 'Database transaction lock managers, multi-threaded kernel schedulers, and distributed microservices.',
  },
  {
    id: 'diode_transistor',
    category: 'Electronics and Engineering',
    title: 'Semiconductors: Diodes & Depletion Layer',
    prompt: 'How does a diode work?',
    simpleExplanation: 'A diode acts as a one-way electrical valve, allowing current to flow in forward bias while blocking it in reverse bias.',
    detailedExplanation: 'Composed of P-type and N-type silicon. At the junction, electron-hole recombination forms a depletion region. Forward bias narrows this barrier above ~0.7V for silicon, whereas reverse bias widens the barrier preventing current.',
    experimentDescription: 'Observe electron-hole barrier widening and narrowing across the junction in 3D.',
    realWorldApplication: 'AC to DC power rectifiers, voltage spike clampers, solar cells, and LED lighting.',
  },
];

export const ThreeLearnPage: React.FC = () => {
  const {
    activeStoryboard,
    setActiveStoryboard,
    visualStyle,
    explanationLevel,
    setExplanationLevel,
    setShowQuizModal,
  } = useLearning();

  const [selectedConcept, setSelectedConcept] = useState<ConceptEntry>(CURATED_CONCEPTS[0]);
  const [selectedCategoryTab, setSelectedCategoryTab] = useState<string>('All');
  const [loadingStoryboard, setLoadingStoryboard] = useState(false);

  // Initialize first storyboard on mount if none active
  React.useEffect(() => {
    if (!activeStoryboard) {
      loadConceptStoryboard(CURATED_CONCEPTS[0]);
    }
  }, []);

  const loadConceptStoryboard = async (concept: ConceptEntry) => {
    setSelectedConcept(concept);
    setLoadingStoryboard(true);
    try {
      const sb = await generateStoryboardAPI(concept.prompt, visualStyle, explanationLevel);
      setActiveStoryboard(sb);
    } catch (err) {
      console.warn('Failed to load storyboard:', err);
    } finally {
      setLoadingStoryboard(false);
    }
  };

  const categories = [
    'All',
    'Data Structures and Algorithms',
    'Computer Science',
    'Artificial Intelligence & Machine Learning',
    'Electronics and Engineering',
  ];

  const filteredConcepts =
    selectedCategoryTab === 'All'
      ? CURATED_CONCEPTS
      : CURATED_CONCEPTS.filter((c) => c.category === selectedCategoryTab);

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-white/60">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-conceptSecondary/20 text-conceptText text-xs font-bold tracking-wide mb-2">
              <Box className="w-3.5 h-3.5 text-conceptSecondary-dark" />
              <span>3D Learn Studio</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-conceptText">
              Interactive 3D Technical Studio
            </h1>
            <p className="text-xs md:text-sm text-conceptText-muted mt-1 max-w-2xl">
              Understand complex academic and engineering systems through spatial 3D models,
              synchronized speech narration, and hands-on experiments.
            </p>
          </div>

          {/* Explanation Level Toggle: Simple vs Detailed */}
          <div className="flex items-center space-x-1 p-1 bg-conceptBg rounded-full border border-gray-200">
            <button
              onClick={() => setExplanationLevel('simple')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                explanationLevel === 'simple'
                  ? 'bg-conceptPrimary text-white shadow-sm'
                  : 'text-conceptText-muted hover:text-conceptText'
              }`}
            >
              Simple
            </button>
            <button
              onClick={() => setExplanationLevel('detailed')}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                explanationLevel === 'detailed'
                  ? 'bg-conceptPrimary text-white shadow-sm'
                  : 'text-conceptText-muted hover:text-conceptText'
              }`}
            >
              Detailed
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mt-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategoryTab(cat)}
              className={`text-xs px-3.5 py-1.5 rounded-full font-semibold transition-all ${
                selectedCategoryTab === cat
                  ? 'bg-conceptPrimary text-white shadow-sm'
                  : 'bg-conceptBg text-conceptText hover:bg-gray-200 border border-gray-200/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main 3D Visualization Player Stage */}
      {loadingStoryboard ? (
        <div className="w-full h-96 bg-white rounded-card-lg shadow-soft flex flex-col items-center justify-center p-8 text-center space-y-3">
          <Loader2 className="w-8 h-8 text-conceptPrimary animate-spin" />
          <h3 className="font-bold text-base text-conceptText">Rendering 3D Storyboard...</h3>
          <p className="text-xs text-conceptText-muted">
            Generating camera paths, object choreography, and narration text for "{selectedConcept.title}".
          </p>
        </div>
      ) : activeStoryboard ? (
        <Player3D storyboard={activeStoryboard} />
      ) : null}

      {/* Structured 7-Element Concept Breakdown Card */}
      <div className="bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-white/60 space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-conceptPrimary">
              {selectedConcept.category}
            </span>
            <h2 className="text-xl font-bold text-conceptText mt-0.5">{selectedConcept.title}</h2>
          </div>
          <button
            onClick={() => setShowQuizModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-full bg-conceptSuccess/15 text-conceptSuccess hover:bg-conceptSuccess/25 text-xs font-bold transition-all"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Take Knowledge Quiz</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Simple vs Detailed Explanations */}
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-conceptBg border border-gray-100">
              <span className="text-xs font-bold uppercase text-conceptPrimary flex items-center space-x-1.5 mb-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Simple Intuitive Explanation</span>
              </span>
              <p className="text-xs md:text-sm text-conceptText leading-relaxed">
                {selectedConcept.simpleExplanation}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-conceptBg border border-gray-100">
              <span className="text-xs font-bold uppercase text-conceptSecondary-dark flex items-center space-x-1.5 mb-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>Detailed Technical Analysis</span>
              </span>
              <p className="text-xs md:text-sm text-conceptText leading-relaxed">
                {selectedConcept.detailedExplanation}
              </p>
            </div>
          </div>

          {/* Interactive Experiment & Real-World Usage */}
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-conceptBg border border-gray-100">
              <span className="text-xs font-bold uppercase text-conceptAccent flex items-center space-x-1.5 mb-1.5">
                <Sliders className="w-3.5 h-3.5 text-conceptPrimary" />
                <span>Interactive 3D Experiment Guide</span>
              </span>
              <p className="text-xs md:text-sm text-conceptText leading-relaxed">
                {selectedConcept.experimentDescription}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-conceptBg border border-gray-100">
              <span className="text-xs font-bold uppercase text-conceptSuccess flex items-center space-x-1.5 mb-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Engineering & Production Impact</span>
              </span>
              <p className="text-xs md:text-sm text-conceptText leading-relaxed">
                {selectedConcept.realWorldApplication}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Catalog Grid to Switch Concepts */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-conceptText">Browse Core Concept Catalog</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredConcepts.map((concept) => {
            const isSelected = selectedConcept.id === concept.id;
            return (
              <div
                key={concept.id}
                onClick={() => loadConceptStoryboard(concept)}
                className={`p-5 rounded-card text-left transition-all cursor-pointer border ${
                  isSelected
                    ? 'border-conceptPrimary bg-white shadow-soft ring-2 ring-conceptPrimary/20'
                    : 'border-gray-200/80 bg-white hover:border-conceptPrimary/40 hover:shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-conceptPrimary">
                    {concept.category}
                  </span>
                  {isSelected && <span className="text-[10px] font-bold text-conceptSuccess">Active</span>}
                </div>
                <h4 className="font-bold text-sm text-conceptText mb-2">{concept.title}</h4>
                <p className="text-xs text-conceptText-muted line-clamp-2 leading-relaxed">
                  {concept.simpleExplanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
