export interface RoadmapStep {
  id: string;
  title: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  durationWeeks: number;
  description: string;
  subtopics: string[];
  keyOutcome: string;
  recommendedResource: {
    name: string;
    url: string;
  };
}

export interface LearningTrack {
  id: string;
  title: string;
  category: 'Physics' | 'Mathematics' | 'Computer Science' | 'Programming';
  tagline: string;
  overview: string;
  estimatedMonths: number;
  steps: RoadmapStep[];
}

export const LEARNING_TRACKS: LearningTrack[] = [
  // 1. Physics Track
  {
    id: 'physics_track',
    title: 'Complete Physics Mastery Roadmap',
    category: 'Physics',
    tagline: 'From Newtonian kinematics to quantum mechanics and spacetime curvature.',
    overview: 'A complete university-grade progression taking you through Classical Mechanics, Electromagnetism, Thermodynamics, Relativity, and Quantum Theory.',
    estimatedMonths: 12,
    steps: [
      {
        id: 'phys_step_1',
        title: 'Stage 1: Classical Mechanics & Motion',
        level: 'Beginner',
        durationWeeks: 8,
        description: 'Master Newton’s three laws, projectile kinematics, momentum, rotational dynamics, work-energy theorem, and harmonic oscillations.',
        subtopics: ['1D & 2D Kinematics', "Newton's 3 Laws & Free Body Diagrams", 'Conservation of Momentum & Energy', 'Rotational Inertia & Torque', 'Simple Harmonic Motion (SHM)'],
        keyOutcome: 'Calculate forces, accelerations, trajectories, and orbital velocities for mechanical systems.',
        recommendedResource: { name: 'MIT OCW 8.01: Classical Mechanics', url: 'https://ocw.mit.edu' },
      },
      {
        id: 'phys_step_2',
        title: 'Stage 2: Electromagnetism & Maxwell’s Equations',
        level: 'Intermediate',
        durationWeeks: 8,
        description: 'Explore electric charges, Gauss’s law, magnetic fields, Lorentz force, Faraday’s induction, and Maxwell’s four coupled wave equations.',
        subtopics: ['Coulomb’s Law & Electric Potential', "Gauss's Law & Flux Integration", 'Biot-Savart & Ampère Circuital Law', 'Faraday Induction & Lenz Law', "Maxwell's Four Differential Equations"],
        keyOutcome: 'Understand how light waves propagate, how motors/generators function, and analyze electromagnetic circuits.',
        recommendedResource: { name: 'MIT OCW 8.02: Electricity and Magnetism', url: 'https://ocw.mit.edu' },
      },
      {
        id: 'phys_step_3',
        title: 'Stage 3: Thermodynamics & Statistical Mechanics',
        level: 'Intermediate',
        durationWeeks: 6,
        description: 'Understand heat, work, entropy, the Carnot engine cycle limit, and Boltzmann’s microscopic statistical distribution.',
        subtopics: ['Zeroth, First & Second Laws', 'Ideal Gas Law & PV Diagrams', 'Entropy & Carnot Heat Engine Limit', 'Maxwell-Boltzmann Distribution', 'Gibbs Free Energy'],
        keyOutcome: 'Evaluate thermodynamic cycle efficiencies, refrigeration COP, and spontaneous equilibrium states.',
        recommendedResource: { name: 'Feynman Lectures Volume I (Thermodynamics)', url: 'https://www.feynmanlectures.caltech.edu' },
      },
      {
        id: 'phys_step_4',
        title: 'Stage 4: Special & General Relativity',
        level: 'Advanced',
        durationWeeks: 8,
        description: 'Discover Einstein’s revolution: constancy of light speed, Lorentz factor, time dilation, mass-energy equivalence, and curved spacetime.',
        subtopics: ['Postulates of Relativity & Lorentz Boosts', 'Time Dilation & Length Contraction', 'E = mc² & Relativistic Momentum', 'Equivalence Principle & Geodesics', 'Schwarzschild Black Holes & Gravitational Waves'],
        keyOutcome: 'Calculate relativistic time shifts for GPS satellites and understand spacetime curvature around black holes.',
        recommendedResource: { name: 'PBS Space Time Relativity Masterclass', url: 'https://www.youtube.com/@pbsspacetime' },
      },
      {
        id: 'phys_step_5',
        title: 'Stage 5: Quantum Mechanics & Modern Physics',
        level: 'Advanced',
        durationWeeks: 10,
        description: 'Master wave-particle duality, Heisenberg uncertainty, Schrödinger differential equation, barrier tunneling, and quantum entanglement.',
        subtopics: ['Photoelectric Effect & de Broglie Wavelength', 'Heisenberg Uncertainty Principle', 'Time-Dependent Schrödinger Equation', 'Quantum Tunneling & Particle in a Box', 'Quantum Entanglement & Superposition'],
        keyOutcome: 'Solve wave functions for potential wells, calculate electron orbitals, and design quantum computing circuits.',
        recommendedResource: { name: 'MIT OCW 8.04: Quantum Physics I', url: 'https://ocw.mit.edu' },
      },
    ],
  },

  // 2. Mathematics Track
  {
    id: 'math_track',
    title: 'Mathematics for Science & Engineering Roadmap',
    category: 'Mathematics',
    tagline: 'The essential mathematical toolchain: Calculus, Linear Algebra, and Diff Eqs.',
    overview: 'Build the mathematical foundations that power physics, computer science, and machine learning.',
    estimatedMonths: 10,
    steps: [
      {
        id: 'math_step_1',
        title: 'Stage 1: Precalculus & Single-Variable Calculus',
        level: 'Beginner',
        durationWeeks: 8,
        description: 'Limits, continuity, derivatives, product/quotient/chain rules, definite/indefinite integrals, and Fundamental Theorem of Calculus.',
        subtopics: ['Limits and Continuity', 'Derivatives & Applications (Optimization, Related Rates)', 'Riemann Sums & Definite Integrals', 'Integration Techniques (Substitution, By Parts)', 'Taylor & Maclaurin Series'],
        keyOutcome: 'Compute instantaneous rates of change, optimize engineering parameters, and calculate exact areas/volumes.',
        recommendedResource: { name: 'Professor Leonard: Calculus 1', url: 'https://www.youtube.com/@ProfessorLeonard' },
      },
      {
        id: 'math_step_2',
        title: 'Stage 2: Multivariable & Vector Calculus',
        level: 'Intermediate',
        durationWeeks: 8,
        description: 'Functions of multiple variables, partial derivatives, double/triple integrals, gradient vectors, divergence, curl, and Stokes’ Theorem.',
        subtopics: ['Partial Derivatives & Gradient Vector', 'Directional Derivatives & Lagrange Multipliers', 'Multiple Integrals in Cylindrical & Spherical Coordinates', 'Vector Fields, Divergence & Curl', 'Green’s, Stokes’ & Divergence Theorems'],
        keyOutcome: 'Model 3D fluid flows, gravitational fields, and compute flux through complex 3D surfaces.',
        recommendedResource: { name: '3Blue1Brown: Multivariable Calculus', url: 'https://www.youtube.com/c/3blue1brown' },
      },
      {
        id: 'math_step_3',
        title: 'Stage 3: Linear Algebra & Matrix Transformations',
        level: 'Intermediate',
        durationWeeks: 8,
        description: 'Vectors, linear systems, Gaussian elimination, matrix multiplication, determinants, vector spaces, eigenvalues, eigenvectors, and SVD.',
        subtopics: ['Systems of Linear Equations & Row Reduction', 'Matrix Operations & Inverse Matrices', 'Vector Spaces, Subspaces & Basis', 'Eigenvalues, Eigenvectors & Diagonalization', 'Singular Value Decomposition (SVD)'],
        keyOutcome: 'Manipulate high-dimensional data, understand computer graphics coordinate transforms, and PCA dimensionality reduction.',
        recommendedResource: { name: 'MIT OCW 18.06 by Prof. Gilbert Strang', url: 'https://ocw.mit.edu' },
      },
      {
        id: 'math_step_4',
        title: 'Stage 4: Differential Equations & Complex Analysis',
        level: 'Advanced',
        durationWeeks: 8,
        description: 'First and second order ODEs, harmonic oscillators, Laplace transforms, Fourier series, and introduction to complex numbers and PDEs.',
        subtopics: ['First-Order Separable & Linear ODEs', 'Second-Order Linear ODEs with Constant Coefficients', 'Harmonic Oscillator Damping & Resonance', 'Laplace Transforms & Fourier Analysis', 'Complex Variables & Cauchy-Riemann Equations'],
        keyOutcome: 'Solve dynamic vibration models, electrical RLC circuit differential equations, and signal frequency transforms.',
        recommendedResource: { name: 'MIT OCW 18.03: Differential Equations', url: 'https://ocw.mit.edu' },
      },
    ],
  },

  // 3. Computer Science & DSA Track
  {
    id: 'cs_dsa_track',
    title: 'Computer Science & DSA Roadmap',
    category: 'Computer Science',
    tagline: 'From low-level binary logic to advanced algorithms and distributed systems.',
    overview: 'A full-stack computer science roadmap covering digital logic, computer systems, and comprehensive data structures and algorithms.',
    estimatedMonths: 10,
    steps: [
      {
        id: 'cs_step_1',
        title: 'Stage 1: CS Fundamentals & Digital Logic',
        level: 'Beginner',
        durationWeeks: 6,
        description: 'Binary arithmetic, Boolean logic gates, CPU components, registers, and assembly level memory access.',
        subtopics: ['Base-2 Binary & Two’s Complement', 'Logic Gates (AND, OR, NOT, XOR, NAND)', 'CPU ALU, Registers & Instruction Cycle', 'Memory Hierarchy (L1/L2 Cache vs RAM)', 'Operating System Virtual Memory & Processes'],
        keyOutcome: 'Understand what physically occurs in hardware when software code executes.',
        recommendedResource: { name: 'Harvard CS50x', url: 'https://cs50.harvard.edu' },
      },
      {
        id: 'cs_step_2',
        title: 'Stage 2: Linear Data Structures',
        level: 'Beginner',
        durationWeeks: 6,
        description: 'Arrays, Singly/Doubly Linked Lists, Stacks, Queues, and Deques with Big-O time and space complexity analysis.',
        subtopics: ['Contiguous Arrays & Dynamic Resizing', 'Singly & Doubly Linked Lists', 'Stack (LIFO: Push, Pop, Peek)', 'Queue (FIFO: Enqueue, Dequeue, Circular Queue)', 'Asymptotic Big-O Notation (Time & Space)'],
        keyOutcome: 'Implement linear data structures from scratch and select optimal collections based on access vs insert patterns.',
        recommendedResource: { name: 'Abdul Bari Algorithms & Data Structures', url: 'https://www.youtube.com/@abdul_bari' },
      },
      {
        id: 'cs_step_3',
        title: 'Stage 3: Sorting, Searching & Divide-and-Conquer',
        level: 'Intermediate',
        durationWeeks: 6,
        description: 'Master Binary Search, Bubble/Insertion Sort, QuickSort, MergeSort, and HeapSort with recursion tree proofs.',
        subtopics: ['Binary Search on Sorted Arrays & Search Space Reduction', 'Bubble Sort, Selection Sort, Insertion Sort (O(N²))', 'MergeSort: Guaranteed O(N log N) Stable Sort', 'QuickSort: In-place Partitioning & Pivot Strategies', 'HeapSort & Priority Queues'],
        keyOutcome: 'Choose and implement optimal sorting and searching routines with mathematical proof of complexity bounds.',
        recommendedResource: { name: 'Jenny’s Lectures: Sorting Algorithms', url: 'https://www.youtube.com/@JennyslecturesCSIT' },
      },
      {
        id: 'cs_step_4',
        title: 'Stage 4: Hierarchical Structures (Trees & Graphs)',
        level: 'Intermediate',
        durationWeeks: 8,
        description: 'Binary Trees, Binary Search Trees (BST), AVL/Red-Black Balanced Trees, and Graph Traversals (BFS, DFS, Dijkstra, Bellman-Ford).',
        subtopics: ['Binary Tree Traversals (Inorder, Preorder, Postorder)', 'Binary Search Trees (Search, Insert, Delete)', 'Balanced Trees (AVL Rotations, Red-Black Trees)', 'Graph Representations (Adjacency Matrix vs List)', 'BFS (Shortest Path in Unweighted Graph) & DFS', 'Dijkstra’s Algorithm & Minimum Spanning Trees (Kruskal/Prim)'],
        keyOutcome: 'Model complex relational networks, solve shortest path routing problems, and build hierarchical databases.',
        recommendedResource: { name: 'MIT OCW 6.006: Introduction to Algorithms', url: 'https://ocw.mit.edu' },
      },
      {
        id: 'cs_step_5',
        title: 'Stage 5: Dynamic Programming & Advanced Algorithms',
        level: 'Advanced',
        durationWeeks: 8,
        description: 'Master memoization, tabulation, 0/1 Knapsack, Longest Common Subsequence, Bitmasking, and Greedy proofs.',
        subtopics: ['Overlapping Subproblems & Optimal Substructure', 'Memoization (Top-down) vs Tabulation (Bottom-up)', '0/1 Knapsack Problem & Subset Sum', 'Longest Common Subsequence (LCS) & Edit Distance', 'Greedy Choice Property vs Dynamic Programming'],
        keyOutcome: 'Formulate polynomial-time DP solutions to complex combinatorial optimization problems.',
        recommendedResource: { name: 'Abdul Bari: Dynamic Programming Playlist', url: 'https://www.youtube.com/@abdul_bari' },
      },
    ],
  },

  // 4. C Programming Track
  {
    id: 'c_programming_track',
    title: 'C Systems Programming Roadmap',
    category: 'Programming',
    tagline: 'Master low-level systems programming, pointers, and memory layout.',
    overview: 'Learn the mother of modern programming languages. Control hardware registers, raw memory addresses, and build ultra-fast software.',
    estimatedMonths: 4,
    steps: [
      {
        id: 'c_step_1',
        title: 'Stage 1: Syntax, Control Flow & Functions',
        level: 'Beginner',
        durationWeeks: 3,
        description: 'C syntax, primitive data types, operators, loops (for, while), conditional branches, and modular function prototypes.',
        subtopics: ['Variables, Data Types & Format Specifiers', 'Operators (Arithmetic, Relational, Logical, Bitwise)', 'Control Flow (if/else, switch, loops)', 'Functions, Parameter Passing & Scope', 'Arrays & C Strings (null-terminated char arrays)'],
        keyOutcome: 'Write clean, structured modular C programs with zero compilation warnings.',
        recommendedResource: { name: 'CodeWithHarry: C Language Course', url: 'https://www.youtube.com/@CodeWithHarry' },
      },
      {
        id: 'c_step_2',
        title: 'Stage 2: Pointers & Raw Memory Manipulation',
        level: 'Intermediate',
        durationWeeks: 4,
        description: 'Understand addresses (&), dereferencing (*), pointer arithmetic, pointers to pointers (double pointers), and function pointers.',
        subtopics: ['Address-of (&) and Dereference (*) Operators', 'Pointer Arithmetic (Scaling by sizeof(T))', 'Pointers and Arrays Equivalence', 'Double Pointers (**ptr) and Dynamic Matrices', 'Function Pointers for Callback Interfaces'],
        keyOutcome: 'Navigate computer RAM directly, avoid segmentation faults, and implement custom callback dispatchers.',
        recommendedResource: { name: 'Jenny’s Lectures: Complete Pointers in C', url: 'https://www.youtube.com/@JennyslecturesCSIT' },
      },
      {
        id: 'c_step_3',
        title: 'Stage 3: Dynamic Heap Memory & Structures',
        level: 'Intermediate',
        durationWeeks: 4,
        description: 'Heap allocation with malloc, calloc, realloc, and free. Custom structs, unions, bitfields, and memory alignment padding.',
        subtopics: ['malloc(), calloc(), realloc() & free()', 'Detecting & Preventing Memory Leaks and Dangling Pointers', 'struct and typedef Definitions', 'Structure Padding and Byte Alignment Rules', 'Self-Referential Structs (Building Linked Lists)'],
        keyOutcome: 'Build dynamic memory collections from scratch and write leak-free C code validated by Valgrind.',
        recommendedResource: { name: 'Harvard CS50x C Modules', url: 'https://cs50.harvard.edu' },
      },
      {
        id: 'c_step_4',
        title: 'Stage 4: File I/O, Preprocessor & POSIX Systems',
        level: 'Advanced',
        durationWeeks: 3,
        description: 'File streams (fopen, fread, fwrite), macros, conditional compilation, Makefiles, and POSIX multithreading (pthreads).',
        subtopics: ['File Handling: Binary vs Text Mode', 'C Preprocessor: #define, #ifdef, Header Guards', 'Writing Multi-File Projects & Makefiles', 'POSIX Threads (pthread_create, pthread_join)', 'Mutex Synchronization & Critical Sections'],
        keyOutcome: 'Develop production-ready systems utilities, CLI tools, and multi-threaded background services in pure C.',
        recommendedResource: { name: 'GeeksforGeeks C Programming Reference', url: 'https://www.geeksforgeeks.org' },
      },
    ],
  },

  // 5. C++ Programming Track
  {
    id: 'cpp_programming_track',
    title: 'Modern C++ (C++11/17/20) Roadmap',
    category: 'Programming',
    tagline: 'High-performance object-oriented programming, STL, and zero-cost abstractions.',
    overview: 'Learn modern C++: from classes, RAII, and templates to move semantics, smart pointers, and high-performance algorithms.',
    estimatedMonths: 6,
    steps: [
      {
        id: 'cpp_step_1',
        title: 'Stage 1: C++ Foundations & Standard I/O',
        level: 'Beginner',
        durationWeeks: 3,
        description: 'Namespaces, std::cin/cout streams, references vs pointers, const correctness, and inline functions.',
        subtopics: ['Namespaces and Scope Resolution (::)', 'C++ References (int& ref = x)', 'const Correctness and Constexpr', 'Function Overloading & Default Arguments', 'std::string and Stream Manipulation'],
        keyOutcome: 'Write idiomatic basic C++ without relying on legacy C idioms.',
        recommendedResource: { name: 'LearnCpp.com Chapters 1-6', url: 'https://www.learncpp.com' },
      },
      {
        id: 'cpp_step_2',
        title: 'Stage 2: Object-Oriented Programming (OOP)',
        level: 'Intermediate',
        durationWeeks: 5,
        description: 'Classes, constructors, destructors, RAII principle, operator overloading, inheritance, virtual functions, and abstract classes.',
        subtopics: ['Classes, Access Specifiers & Constructors', 'RAII: Resource Acquisition Is Initialization', 'Operator Overloading (e.g. operator<<, operator+)', 'Inheritance (Public, Protected, Private)', 'Virtual Functions & Runtime Polymorphism (vtable)', 'Pure Virtual Functions & Interface Design'],
        keyOutcome: 'Architect complex extensible software hierarchies with safe resource cleanup.',
        recommendedResource: { name: 'LearnCpp.com Chapters 12-18', url: 'https://www.learncpp.com' },
      },
      {
        id: 'cpp_step_3',
        title: 'Stage 3: Modern C++: Smart Pointers & Move Semantics',
        level: 'Advanced',
        durationWeeks: 4,
        description: 'Eliminate manual memory management: std::unique_ptr, std::shared_ptr, rvalue references (&&), std::move, and Rule of 5.',
        subtopics: ['std::unique_ptr (Exclusive Ownership)', 'std::shared_ptr & std::weak_ptr (Reference Counting)', 'Lvalues vs Rvalues and Rvalue References (&&)', 'Move Constructors & Move Assignment Operators', 'The Rule of Five (Destructor, Copy/Move Ctor, Copy/Move Assign)'],
        keyOutcome: 'Write zero-overhead memory-safe C++ code that completely eliminates memory leaks and dangling pointers.',
        recommendedResource: { name: 'LearnCpp.com Chapter 20 (Smart Pointers)', url: 'https://www.learncpp.com' },
      },
      {
        id: 'cpp_step_4',
        title: 'Stage 4: Templates & The Standard Template Library (STL)',
        level: 'Advanced',
        durationWeeks: 5,
        description: 'Function and class templates, STL containers (vector, map, unordered_map, set), iterators, and <algorithm> functions.',
        subtopics: ['Function & Class Templates', 'Sequential Containers (vector, deque, list)', 'Associative & Hash Containers (map, unordered_map)', 'Iterators (begin, end, reverse_iterator)', 'STL Algorithms (sort, find, transform, binary_search)', 'Lambda Expressions and auto Type Deduction'],
        keyOutcome: 'Leverage the complete STL arsenal for competitive programming, game development, and systems engineering.',
        recommendedResource: { name: 'freeCodeCamp C++ 31-Hour Masterclass', url: 'https://www.freecodecamp.org' },
      },
    ],
  },
];
