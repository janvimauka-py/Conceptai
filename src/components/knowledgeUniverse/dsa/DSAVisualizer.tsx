import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipForward, RotateCcw, Code, Cpu, CheckCircle, ArrowRight } from 'lucide-react';

type DSAAlgorithm = 'bubble_sort' | 'quick_sort' | 'binary_search' | 'stack_lifo' | 'linked_list';

interface ListNode {
  id: string;
  value: number;
  memoryAddr: string;
}

interface DSAVisualizerProps {
  initialAlgorithm?: DSAAlgorithm;
  targetValue?: number;
}

interface SortStep {
  array: number[];
  comparingIndices: [number, number] | null;
  swappedIndices: [number, number] | null;
  pivotIndex?: number;
  sortedIndices: number[];
  description: string;
}

interface BinarySearchStep {
  low: number;
  mid: number;
  high: number;
  found: boolean;
  description: string;
}

const DEFAULT_BS_ARRAY: number[] = [12, 24, 35, 48, 59, 67, 73, 85, 91, 104];
const DEFAULT_INITIAL_ARRAY: number[] = [25, 45, 10, 80, 50, 60, 30, 95, 20, 70];

// Pre-generate sorting steps for Bubble Sort
function generateBubbleSortSteps(initial: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];
  const n = arr.length;
  const sorted: number[] = [];

  steps.push({
    array: [...arr],
    comparingIndices: null,
    swappedIndices: null,
    sortedIndices: [],
    description: 'Initial unsorted array. Bubble sort repeatedly compares adjacent elements and swaps them if out of order.',
  });

  for (let i = 0; i < n - 1; i++) {
    let swappedAny = false;
    for (let j = 0; j < n - i - 1; j++) {
      steps.push({
        array: [...arr],
        comparingIndices: [j, j + 1],
        swappedIndices: null,
        sortedIndices: [...sorted],
        description: `Comparing index ${j} (value ${arr[j]}) with index ${j + 1} (value ${arr[j + 1]}).`,
      });

      if (arr[j] > arr[j + 1]) {
        const temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
        swappedAny = true;

        steps.push({
          array: [...arr],
          comparingIndices: null,
          swappedIndices: [j, j + 1],
          sortedIndices: [...sorted],
          description: `Swapped! ${arr[j + 1]} was greater than ${arr[j]}, bubbling larger value to the right.`,
        });
      }
    }
    sorted.push(n - i - 1);
    if (!swappedAny) break;
  }

  for (let k = 0; k < n; k++) {
    if (!sorted.includes(k)) sorted.push(k);
  }

  steps.push({
    array: [...arr],
    comparingIndices: null,
    swappedIndices: null,
    sortedIndices: sorted,
    description: 'Array is completely sorted in O(N²) time!',
  });

  return steps;
}

// Pre-generate QuickSort steps
function generateQuickSortSteps(initial: number[]): SortStep[] {
  const steps: SortStep[] = [];
  const arr = [...initial];
  const sorted: number[] = [];

  steps.push({
    array: [...arr],
    comparingIndices: null,
    swappedIndices: null,
    sortedIndices: [],
    description: 'QuickSort: Choose a pivot element and partition the array such that all smaller elements go left and larger go right.',
  });

  function partition(low: number, high: number): number {
    const pivot = arr[high];
    steps.push({
      array: [...arr],
      comparingIndices: null,
      swappedIndices: null,
      pivotIndex: high,
      sortedIndices: [...sorted],
      description: `Selecting pivot element ${pivot} at index ${high}.`,
    });

    let i = low - 1;
    for (let j = low; j < high; j++) {
      steps.push({
        array: [...arr],
        comparingIndices: [j, high],
        swappedIndices: null,
        pivotIndex: high,
        sortedIndices: [...sorted],
        description: `Comparing element ${arr[j]} with pivot ${pivot}.`,
      });

      if (arr[j] < pivot) {
        i++;
        const temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;

        if (i !== j) {
          steps.push({
            array: [...arr],
            comparingIndices: null,
            swappedIndices: [i, j],
            pivotIndex: high,
            sortedIndices: [...sorted],
            description: `Moving smaller element ${arr[i]} into left partition.`,
          });
        }
      }
    }

    const temp = arr[i + 1];
    arr[i + 1] = arr[high];
    arr[high] = temp;
    sorted.push(i + 1);

    steps.push({
      array: [...arr],
      comparingIndices: null,
      swappedIndices: [i + 1, high],
      sortedIndices: [...sorted],
      description: `Placed pivot ${pivot} into its final sorted position at index ${i + 1}.`,
    });

    return i + 1;
  }

  function quickSortRec(low: number, high: number) {
    if (low < high) {
      const pi = partition(low, high);
      quickSortRec(low, pi - 1);
      quickSortRec(pi + 1, high);
    } else if (low === high) {
      sorted.push(low);
    }
  }

  quickSortRec(0, arr.length - 1);

  const allIndices = arr.map((_, idx) => idx);
  steps.push({
    array: [...arr],
    comparingIndices: null,
    swappedIndices: null,
    sortedIndices: allIndices,
    description: 'QuickSort complete! Average time complexity: O(N log N).',
  });

  return steps;
}

// Pre-generate Binary Search steps
function generateBinarySearchSteps(target: number): BinarySearchStep[] {
  const steps: BinarySearchStep[] = [];
  let low = 0;
  let high = DEFAULT_BS_ARRAY.length - 1;

  steps.push({
    low,
    mid: Math.floor((low + high) / 2),
    high,
    found: false,
    description: `Searching for target ${target} across sorted array range [${low} .. ${high}].`,
  });

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const midVal = DEFAULT_BS_ARRAY[mid];

    if (midVal === target) {
      steps.push({
        low,
        mid,
        high,
        found: true,
        description: `Target ${target} found at index ${mid}! O(log N) comparisons completed.`,
      });
      return steps;
    } else if (midVal < target) {
      steps.push({
        low,
        mid,
        high,
        found: false,
        description: `Value at mid (${midVal}) is less than target (${target}). Halving search space: moving low to ${mid + 1}.`,
      });
      low = mid + 1;
    } else {
      steps.push({
        low,
        mid,
        high,
        found: false,
        description: `Value at mid (${midVal}) is greater than target (${target}). Halving search space: moving high to ${mid - 1}.`,
      });
      high = mid - 1;
    }
  }

  steps.push({
    low,
    mid: -1,
    high,
    found: false,
    description: `Target ${target} not present in the array. Search exhausted in O(log N) steps.`,
  });

  return steps;
}

export const DSAVisualizer: React.FC<DSAVisualizerProps> = ({
  initialAlgorithm,
  targetValue = 73,
}) => {
  const [activeAlgorithm, setActiveAlgorithm] = useState<DSAAlgorithm>(() => initialAlgorithm || 'binary_search');
  const [speedMs, setSpeedMs] = useState<number>(300);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Sorting state initialized with default steps
  const [sortSteps, setSortSteps] = useState<SortStep[]>(() => generateBubbleSortSteps(DEFAULT_INITIAL_ARRAY));
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);

  // Stack state
  const [stackItems, setStackItems] = useState<number[]>([15, 32, 48]);
  const [stackActionMessage, setStackActionMessage] = useState<string>('Stack initialized with 3 items. LIFO (Last In First Out).');

  // Linked list state
  const [linkedList, setLinkedList] = useState<ListNode[]>([
    { id: 'n1', value: 12, memoryAddr: '0x10A' },
    { id: 'n2', value: 34, memoryAddr: '0x18B' },
    { id: 'n3', value: 58, memoryAddr: '0x21F' },
    { id: 'n4', value: 91, memoryAddr: '0x35C' },
  ]);
  const [listMessage, setListMessage] = useState<string>('Singly Linked List: Head pointer references node 0x10A.');

  // Binary search state initialized with default steps
  const [bsSteps, setBsSteps] = useState<BinarySearchStep[]>(() => generateBinarySearchSteps(targetValue));
  const [bsStepIdx, setBsStepIdx] = useState<number>(0);

  useEffect(() => {
    if (initialAlgorithm) {
      setActiveAlgorithm(initialAlgorithm);
    }
  }, [initialAlgorithm]);

  // Reset or randomize array
  const resetArrayForAlgorithm = (algo: DSAAlgorithm) => {
    setIsPlaying(false);
    const newArr = Array.from({ length: 10 }, () => Math.floor(Math.random() * 85) + 15);
    if (algo === 'bubble_sort') {
      const steps = generateBubbleSortSteps(newArr);
      setSortSteps(steps);
      setCurrentStepIdx(0);
    } else if (algo === 'quick_sort') {
      const steps = generateQuickSortSteps(newArr);
      setSortSteps(steps);
      setCurrentStepIdx(0);
    } else if (algo === 'binary_search') {
      const steps = generateBinarySearchSteps(targetValue);
      setBsSteps(steps);
      setBsStepIdx(0);
    }
  };

  const handleTabChange = (algo: DSAAlgorithm) => {
    setActiveAlgorithm(algo);
    resetArrayForAlgorithm(algo);
  };

  const handleListInsertHead = () => {
    if (linkedList.length >= 6) {
      setListMessage('Maximum display nodes reached.');
      return;
    }
    const val = Math.floor(Math.random() * 90) + 10;
    const hex = '0x' + Math.floor(Math.random() * 800 + 0x100).toString(16).toUpperCase();
    const newNode: ListNode = { id: `n_${Date.now()}`, value: val, memoryAddr: hex };
    setLinkedList((prev) => [newNode, ...prev]);
    setListMessage(`Inserted ${val} at Head. New node allocated at ${hex}. Previous head updated to next pointer.`);
  };

  const handleListInsertTail = () => {
    if (linkedList.length >= 6) {
      setListMessage('Maximum display nodes reached.');
      return;
    }
    const val = Math.floor(Math.random() * 90) + 10;
    const hex = '0x' + Math.floor(Math.random() * 800 + 0x100).toString(16).toUpperCase();
    const newNode: ListNode = { id: `n_${Date.now()}`, value: val, memoryAddr: hex };
    setLinkedList((prev) => [...prev, newNode]);
    setListMessage(`Appended ${val} at Tail. Previous tail node next pointer updated to point to ${hex}.`);
  };

  const handleListDeleteHead = () => {
    if (linkedList.length === 0) {
      setListMessage('List is empty! Underflow.');
      return;
    }
    const removed = linkedList[0];
    setLinkedList((prev) => prev.slice(1));
    setListMessage(`Deleted head node ${removed.value} (${removed.memoryAddr}). Head pointer updated to next node.`);
  };

  // Autoplay timer
  useEffect(() => {
    if (!isPlaying) return;

    const timer = setInterval(() => {
      if (activeAlgorithm === 'bubble_sort' || activeAlgorithm === 'quick_sort') {
        setCurrentStepIdx((prev) => {
          if (prev >= sortSteps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      } else if (activeAlgorithm === 'binary_search') {
        setBsStepIdx((prev) => {
          if (prev >= bsSteps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }
    }, speedMs);

    return () => clearInterval(timer);
  }, [isPlaying, activeAlgorithm, sortSteps.length, bsSteps.length, speedMs]);

  // Stack Push / Pop handlers
  const handleStackPush = () => {
    if (stackItems.length >= 7) {
      setStackActionMessage('Stack Overflow! Maximum memory capacity reached.');
      return;
    }
    const val = Math.floor(Math.random() * 90) + 10;
    setStackItems((prev) => [...prev, val]);
    setStackActionMessage(`Pushed ${val} onto top of stack. Top pointer incremented.`);
  };

  const handleStackPop = () => {
    if (stackItems.length === 0) {
      setStackActionMessage('Stack Underflow! Stack is already empty.');
      return;
    }
    const popped = stackItems[stackItems.length - 1];
    setStackItems((prev) => prev.slice(0, -1));
    setStackActionMessage(`Popped ${popped} from top of stack. Top pointer decremented.`);
  };

  const currentSortStep = sortSteps[currentStepIdx] || {
    array: DEFAULT_INITIAL_ARRAY,
    comparingIndices: null,
    swappedIndices: null,
    sortedIndices: [],
    description: 'Initializing visualization...',
  };

  const currentBsStep = bsSteps[bsStepIdx] || {
    low: 0,
    mid: 4,
    high: 9,
    found: false,
    description: 'Initializing binary search...',
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 text-white shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <Cpu className="w-5 h-5" />
            </span>
            <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
              Interactive Data Structures & Algorithms Visualizer
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time step-by-step memory mutations and algorithmic complexity proofs
          </p>
        </div>

        {/* Algorithm Tabs */}
        <div className="bg-slate-800 p-1 rounded-xl flex flex-wrap items-center border border-slate-700 text-xs">
          {[
            { id: 'binary_search', label: 'Binary Search' },
            { id: 'linked_list', label: 'Linked List' },
            { id: 'bubble_sort', label: 'Bubble Sort' },
            { id: 'quick_sort', label: 'QuickSort' },
            { id: 'stack_lifo', label: 'Stack (LIFO)' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as DSAAlgorithm)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeAlgorithm === tab.id
                  ? 'bg-indigo-600 text-white font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Algorithm Viewport */}
      {activeAlgorithm === 'bubble_sort' || activeAlgorithm === 'quick_sort' ? (
        <div>
          {/* Complexity Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800">
              Time: {activeAlgorithm === 'bubble_sort' ? 'O(N²) quadratic' : 'O(N log N) average'}
            </span>
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-purple-950 text-purple-300 border border-purple-800">
              Space: {activeAlgorithm === 'bubble_sort' ? 'O(1) in-place' : 'O(log N) stack'}
            </span>
            <span className="px-2.5 py-1 rounded-md text-[11px] text-slate-400 bg-slate-800 border border-slate-700">
              Step {currentStepIdx + 1} of {sortSteps.length}
            </span>
          </div>

          {/* Bar Chart Visualization */}
          <div className="h-64 bg-slate-950/80 rounded-xl p-4 border border-slate-800 flex items-end justify-center gap-2 sm:gap-3 mb-4">
            {currentSortStep.array.map((val, idx) => {
              const isComparing = currentSortStep.comparingIndices?.includes(idx);
              const isSwapped = currentSortStep.swappedIndices?.includes(idx);
              const isPivot = currentSortStep.pivotIndex === idx;
              const isSorted = currentSortStep.sortedIndices.includes(idx);

              let barColor = 'bg-slate-700 text-slate-300';
              if (isPivot) barColor = 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20';
              else if (isSwapped) barColor = 'bg-rose-500 text-white shadow-lg shadow-rose-500/20';
              else if (isComparing) barColor = 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/20';
              else if (isSorted) barColor = 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20';

              return (
                <div key={idx} className="flex-1 flex flex-col items-center max-w-[50px] transition-all duration-200">
                  <span className="text-[11px] font-mono font-bold mb-1.5">{val}</span>
                  <div
                    style={{ height: `${val * 1.8}px` }}
                    className={`w-full rounded-t-md transition-all duration-200 ${barColor}`}
                  />
                  <span className="text-[10px] text-slate-500 mt-1 font-mono">[{idx}]</span>
                </div>
              );
            })}
          </div>

          {/* Step Explanation Banner */}
          <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/80 mb-6 flex items-start gap-3">
            <span className="p-1 rounded bg-indigo-500/20 text-indigo-400 mt-0.5">
              <Code className="w-4 h-4" />
            </span>
            <div className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-indigo-300">Execution State: </strong>
              {currentSortStep.description}
            </div>
          </div>
        </div>
      ) : activeAlgorithm === 'binary_search' ? (
        <div>
          {/* Binary Search Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800">
              Time Complexity: O(log N)
            </span>
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-purple-950 text-purple-300 border border-purple-800">
              Space Complexity: O(1)
            </span>
            <span className="px-2.5 py-1 rounded-md text-[11px] text-slate-400 bg-slate-800 border border-slate-700">
              Target Value: 73
            </span>
          </div>

          {/* Sorted Array Row with Low / Mid / High markers */}
          <div className="p-6 bg-slate-950/80 rounded-xl border border-slate-800 mb-4 overflow-x-auto">
            <div className="flex items-center justify-center gap-2 min-w-[550px]">
              {DEFAULT_BS_ARRAY.map((val, idx) => {
                const isMid = currentBsStep.mid === idx;
                const isLow = currentBsStep.low === idx;
                const isHigh = currentBsStep.high === idx;
                const inRange = idx >= currentBsStep.low && idx <= currentBsStep.high;
                const isFound = isMid && currentBsStep.found;

                let borderClass = 'border-slate-800 text-slate-500 opacity-40';
                let bgClass = 'bg-slate-900';
                if (isFound) {
                  bgClass = 'bg-emerald-600 text-white font-bold scale-110';
                  borderClass = 'border-emerald-400 shadow-lg shadow-emerald-500/30';
                } else if (isMid) {
                  bgClass = 'bg-cyan-600 text-white font-bold scale-105';
                  borderClass = 'border-cyan-400';
                } else if (inRange) {
                  bgClass = 'bg-slate-800 text-slate-200';
                  borderClass = 'border-indigo-500/60 opacity-100';
                }

                return (
                  <div key={idx} className="flex flex-col items-center">
                    <div className="text-[10px] font-mono mb-1 font-semibold h-4 text-center">
                      {isMid ? <span className="text-cyan-400">MID</span> : isLow ? <span className="text-amber-400">LOW</span> : isHigh ? <span className="text-rose-400">HIGH</span> : ''}
                    </div>
                    <div
                      className={`w-12 h-14 rounded-xl flex items-center justify-center text-sm font-mono border transition-all ${bgClass} ${borderClass}`}
                    >
                      {val}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 font-mono">[{idx}]</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step Explanation Banner */}
          <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/80 mb-6 flex items-start gap-3">
            <span className="p-1 rounded bg-cyan-500/20 text-cyan-400 mt-0.5">
              <CheckCircle className="w-4 h-4" />
            </span>
            <div className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-cyan-300">Step {bsStepIdx + 1}: </strong>
              {currentBsStep.description}
            </div>
          </div>
        </div>
      ) : (
        /* Stack (LIFO) Viewport */
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800">
              Push: O(1) | Pop: O(1)
            </span>
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-purple-950 text-purple-300 border border-purple-800">
              Principle: Last In, First Out (LIFO)
            </span>
            <span className="px-2.5 py-1 rounded-md text-[11px] text-slate-400 bg-slate-800 border border-slate-700">
              Items Count: {stackItems.length} / 7
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6 bg-slate-950/80 rounded-xl border border-slate-800 mb-4 items-center">
            {/* Visual Stack Bucket */}
            <div className="flex flex-col items-center">
              <div className="text-xs text-slate-400 mb-2">Memory Stack (Top at opening)</div>
              <div className="w-48 h-64 border-b-4 border-l-4 border-r-4 border-indigo-500/60 rounded-b-xl flex flex-col-reverse p-2 gap-1.5 bg-slate-900/60">
                {stackItems.map((val, idx) => {
                  const isTop = idx === stackItems.length - 1;
                  return (
                    <div
                      key={idx}
                      className={`h-8 rounded-lg flex items-center justify-between px-3 text-xs font-mono font-bold transition-all ${
                        isTop
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      <span>Item [{idx}]</span>
                      <span>{val}</span>
                      {isTop && <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded">TOP</span>}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Stack Operations Controls */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleStackPush}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-xs text-white transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowRight className="w-4 h-4 rotate-90" />
                  Push Element
                </button>
                <button
                  onClick={handleStackPop}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 font-semibold text-xs text-white transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowRight className="w-4 h-4 -rotate-90" />
                  Pop Element
                </button>
              </div>

              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                <strong className="text-indigo-400">Stack Action: </strong>
                {stackActionMessage}
              </div>

              <div className="text-[11px] text-slate-400 leading-relaxed">
                Stacks manage CPU function call frames, undo/redo mechanisms in text editors, and syntax bracket parsing.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Linked List Viewport */}
      {activeAlgorithm === 'linked_list' && (
        <div className="space-y-6 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-indigo-950 text-indigo-300 border border-indigo-800">
              Access Time: O(N) sequential traversal
            </span>
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-emerald-950 text-emerald-300 border border-emerald-800">
              Insertion at Head: O(1) constant
            </span>
            <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold bg-purple-950 text-purple-300 border border-purple-800">
              Memory: Non-contiguous heap allocation
            </span>
          </div>

          <div className="rounded-xl bg-slate-950 p-6 border border-slate-800 overflow-x-auto min-h-[140px] flex items-center">
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-mono text-xs font-bold shrink-0 shadow">
                HEAD
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0" />

              {linkedList.map((node, idx) => (
                <React.Fragment key={node.id}>
                  <div className="flex items-center border border-indigo-500/50 rounded-xl bg-slate-900 overflow-hidden shadow-lg shrink-0">
                    <div className="p-3 bg-indigo-950/80 border-r border-indigo-800/80 flex flex-col items-center">
                      <span className="text-[10px] text-slate-400 font-mono">val</span>
                      <span className="font-mono text-base font-extrabold text-cyan-300">{node.value}</span>
                    </div>
                    <div className="p-3 bg-slate-900 flex flex-col items-center">
                      <span className="text-[10px] text-slate-500 font-mono">next</span>
                      <span className="font-mono text-[10px] text-purple-400">
                        {idx < linkedList.length - 1 ? linkedList[idx + 1].memoryAddr : 'NULL'}
                      </span>
                    </div>
                  </div>
                  {idx < linkedList.length - 1 ? (
                    <ArrowRight className="w-5 h-5 text-indigo-400 shrink-0" />
                  ) : (
                    <div className="flex items-center gap-1 shrink-0">
                      <ArrowRight className="w-5 h-5 text-slate-600" />
                      <span className="px-2 py-1 rounded bg-slate-800 text-[10px] font-mono text-slate-400">
                        NULL
                      </span>
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleListInsertHead}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition-all shadow"
              >
                + Insert at Head [O(1)]
              </button>
              <button
                onClick={handleListInsertTail}
                className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-semibold text-white transition-all shadow"
              >
                + Append to Tail [O(N)]
              </button>
              <button
                onClick={handleListDeleteHead}
                className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white transition-all shadow"
              >
                - Delete Head [O(1)]
              </button>
            </div>

            <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed font-mono">
              <strong className="text-cyan-400">Heap State: </strong>
              {listMessage}
            </div>
          </div>
        </div>
      )}

      {/* Global Controls Bar */}
      {activeAlgorithm !== 'stack_lifo' && activeAlgorithm !== 'linked_list' && (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors shadow-lg shadow-indigo-600/20"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Pause' : 'Play Simulation'}
            </button>

            <button
              onClick={() => {
                if (activeAlgorithm === 'bubble_sort' || activeAlgorithm === 'quick_sort') {
                  setCurrentStepIdx((p) => Math.min(sortSteps.length - 1, p + 1));
                } else if (activeAlgorithm === 'binary_search') {
                  setBsStepIdx((p) => Math.min(bsSteps.length - 1, p + 1));
                }
              }}
              className="px-3 py-2 rounded-xl text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700 flex items-center gap-1"
            >
              <SkipForward className="w-3.5 h-3.5" />
              Step
            </button>

            <button
              onClick={() => resetArrayForAlgorithm(activeAlgorithm)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors border border-slate-700"
              title="Reset / Randomize Array"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Speed:</span>
            {[
              { label: 'Slow', ms: 500 },
              { label: 'Medium', ms: 250 },
              { label: 'Fast', ms: 80 },
            ].map((s) => (
              <button
                key={s.label}
                onClick={() => setSpeedMs(s.ms)}
                className={`px-2.5 py-1 rounded text-xs transition-all ${
                  speedMs === s.ms ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
