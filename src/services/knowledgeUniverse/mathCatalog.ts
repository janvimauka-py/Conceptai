export interface MathBranch {
  id: string;
  name: string;
  icon: string;
  tagline: string;
  description: string;
  keyTheoremsAndFormulas: Array<{
    name: string;
    formula: string;
    explanation: string;
  }>;
  physicsBridge: string;
  csBridge: string;
}

export const MATH_BRANCHES: MathBranch[] = [
  {
    id: 'calculus',
    name: 'Calculus & Vector Analysis',
    icon: 'Activity',
    tagline: 'The mathematical study of continuous change and accumulation.',
    description:
      'Pioneered by Isaac Newton and Gottfried Wilhelm Leibniz, calculus comprises differential calculus (instantaneous rates of change, slopes of tangents) and integral calculus (accumulation of quantities, areas under curves). Vector calculus extends these ideas to 3D scalar and vector fields via Gradient, Divergence, and Curl.',
    keyTheoremsAndFormulas: [
      {
        name: 'Fundamental Theorem of Calculus',
        formula: '\\int_a^b f(x) dx = F(b) - F(a)',
        explanation: 'Links differentiation and integration: the definite integral of a function is computed using its antiderivative.',
      },
      {
        name: 'Derivative Definition (Limit)',
        formula: "f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}",
        explanation: 'Computes the exact instantaneous rate of change as secant step h shrinks to zero.',
      },
      {
        name: 'Gradient, Divergence & Curl',
        formula: '\\vec{\\nabla} f, \\quad \\vec{\\nabla} \\cdot \\vec{F}, \\quad \\vec{\\nabla} \\times \\vec{F}',
        explanation: 'Gradient yields steepest ascent vector; Divergence measures outward source flux; Curl measures rotational circulation.',
      },
      {
        name: 'Stokes’ Theorem & Divergence Theorem',
        formula: '\\oint_{\\partial \\Sigma} \\vec{F} \\cdot d\\vec{r} = \\iint_\\Sigma (\\vec{\\nabla} \\times \\vec{F}) \\cdot d\\vec{A}',
        explanation: 'Equates circulation along a boundary curve to the total vorticity flux passing through the enclosed surface.',
      },
    ],
    physicsBridge: 'Calculus is the native language of classical mechanics (v = dx/dt, a = dv/dt) and Maxwell’s electromagnetic field equations.',
    csBridge: 'Gradient descent optimization algorithms that train deep neural networks (calculating partial derivatives of the loss function via backpropagation).',
  },
  {
    id: 'linear_algebra',
    name: 'Linear Algebra',
    icon: 'Grid',
    tagline: 'Vectors, linear transformations, matrices, and multidimensional spaces.',
    description:
      'Linear algebra is the study of vector spaces and linear mappings between them. It provides the mathematical machinery to manipulate large arrays of simultaneous equations, project vectors across dimensions, and compute eigenvalues and eigenvectors.',
    keyTheoremsAndFormulas: [
      {
        name: 'Matrix-Vector Linear Mapping',
        formula: 'A \\vec{x} = \\vec{b}',
        explanation: 'Transforms input vector x through linear operator matrix A to produce target vector b.',
      },
      {
        name: 'Eigenvalues and Eigenvectors',
        formula: 'A \\vec{v} = \\lambda \\vec{v}',
        explanation: 'Special directions v where matrix A acts merely by stretching or shrinking by scalar factor lambda without changing direction.',
      },
      {
        name: 'Dot Product and Orthogonality',
        formula: '\\vec{u} \\cdot \\vec{v} = |\\vec{u}| |\\vec{v}| \\cos\\theta',
        explanation: 'Computes projection length; two vectors are orthogonal (perpendicular) if and only if their dot product equals zero.',
      },
      {
        name: 'Singular Value Decomposition (SVD)',
        formula: 'A = U \\Sigma V^T',
        explanation: 'Factorizes any real matrix into rotation, scaling, and rotation, exposing dominant orthogonal components.',
      },
    ],
    physicsBridge: 'Quantum mechanics states are complex vectors in Hilbert space, and physical observables are Hermitian matrices whose eigenvalues are measurement outcomes.',
    csBridge: '3D computer graphics transformations (rotation, scaling, projection matrices in OpenGL/WebGL), Google PageRank algorithm, and LLM attention weight matrices.',
  },
  {
    id: 'differential_equations',
    name: 'Differential Equations',
    icon: 'Waves',
    tagline: 'Equations relating unknown functions to their rates of change.',
    description:
      'Ordinary Differential Equations (ODEs) involve functions of a single variable, while Partial Differential Equations (PDEs) govern multivariable systems like heat flow, fluid turbulence, and quantum wave evolution across time and 3D space.',
    keyTheoremsAndFormulas: [
      {
        name: 'Simple Harmonic Oscillator ODE',
        formula: '\\frac{d^2 x}{dt^2} + \\omega^2 x = 0',
        explanation: 'General solution x(t) = A·cos(ωt + φ) models all small oscillations in physical systems.',
      },
      {
        name: 'Heat / Diffusion PDE',
        formula: '\\frac{\\partial u}{\\partial t} = \\alpha \\nabla^2 u',
        explanation: 'Governs how temperature or molecular concentration smooths out over time from high to low regions.',
      },
      {
        name: 'Wave Equation PDE',
        formula: '\\frac{\\partial^2 u}{\\partial t^2} = v^2 \\nabla^2 u',
        explanation: 'Describes acoustic sound waves, seismic waves, and electromagnetic ripples traveling at propagation speed v.',
      },
    ],
    physicsBridge: 'Almost every fundamental law of physics—Newton’s F = m(d²x/dt²), Schrödinger equation, Einstein field equations—is a differential equation.',
    csBridge: 'Numerical integration solvers (Euler method, Runge-Kutta RK4) used in real-time game physics engines and finite element engineering simulations.',
  },
  {
    id: 'probability_statistics',
    name: 'Probability & Statistics',
    icon: 'PieChart',
    tagline: 'Quantifying uncertainty, randomness, distributions, and inferential data models.',
    description:
      'Probability theory models random phenomena mathematically, while statistics draws inferences from empirical data samples. From Bayes’ Theorem to the Central Limit Theorem, it underpins science, data analysis, and artificial intelligence.',
    keyTheoremsAndFormulas: [
      {
        name: 'Bayes’ Theorem of Conditional Probability',
        formula: 'P(A|B) = \\frac{P(B|A) \\cdot P(A)}{P(B)}',
        explanation: 'Calculates updated posterior probability of hypothesis A given new observed evidence B.',
      },
      {
        name: 'Gaussian / Normal Distribution',
        formula: 'f(x) = \\frac{1}{\\sigma \\sqrt{2\\pi}} e^{-\\frac{(x - \\mu)^2}{2\\sigma^2}}',
        explanation: 'The ubiquitous bell curve characterizing sums of independent random variables with mean μ and variance σ².',
      },
      {
        name: 'Central Limit Theorem (CLT)',
        formula: '\\lim_{n \\to \\infty} \\frac{\\bar{X}_n - \\mu}{\\sigma / \\sqrt{n}} \\sim \\mathcal{N}(0, 1)',
        explanation: 'The sample mean of a large number of independent identically distributed random variables approaches a normal distribution regardless of the underlying distribution.',
      },
    ],
    physicsBridge: 'Maxwell-Boltzmann molecular gas kinetics, quantum probability density (|ψ|²), and radioactive decay statistics.',
    csBridge: 'Machine learning classifiers (Naive Bayes, Logistic Regression), A/B testing statistical significance, and Monte Carlo randomized search algorithms.',
  },
  {
    id: 'complex_numbers',
    name: 'Complex Numbers & Complex Analysis',
    icon: 'Radio',
    tagline: 'Numbers with real and imaginary components that rotate through 2D planes.',
    description:
      'Complex numbers extend the real number line into a 2D plane by introducing the imaginary unit i where i² = -1. They transform difficult trigonometric computations into simple exponential algebra and reveal deep symmetries in analytic functions.',
    keyTheoremsAndFormulas: [
      {
        name: 'Complex Number Definition & Modulus',
        formula: 'z = a + b i, \\quad |z| = \\sqrt{a^2 + b^2}',
        explanation: 'Represents a point (a, b) on the Argand plane with magnitude |z| and argument angle theta = arctan(b/a).',
      },
      {
        name: 'Euler’s Formula',
        formula: 'e^{i\\theta} = \\cos\\theta + i\\sin\\theta',
        explanation: 'Connects complex exponentiation directly to circular trigonometry and rotation in the complex plane.',
      },
      {
        name: 'Cauchy-Riemann Equations',
        formula: '\\frac{\\partial u}{\\partial x} = \\frac{\\partial v}{\\partial y}, \\quad \\frac{\\partial u}{\\partial y} = -\\frac{\\partial v}{\\partial x}',
        explanation: 'Necessary and sufficient conditions for a complex function f(z) = u + iv to be complex-differentiable (holomorphic).',
      },
    ],
    physicsBridge: 'Essential to AC alternating current electrical circuits (phasors, complex impedance Z = R + jX) and quantum mechanical phase factors.',
    csBridge: 'Fast Fourier Transform (FFT) algorithms for MP3 audio encoding, image compression (JPEG), and computer vision frequency filtering.',
  },
  {
    id: 'discrete_math',
    name: 'Discrete Mathematics',
    icon: 'Code',
    tagline: 'Structures that take distinct, separated values: sets, graphs, logic, and combinatorics.',
    description:
      'Unlike continuous calculus, discrete mathematics deals with discrete entities: integers, graphs, trees, and logical propositions. It forms the direct mathematical foundation of theoretical computer science and algorithm design.',
    keyTheoremsAndFormulas: [
      {
        name: 'Principle of Mathematical Induction',
        formula: 'P(0) \\land (\\forall k, P(k) \\implies P(k+1)) \\implies \\forall n, P(n)',
        explanation: 'Proof technique: if a base case holds and truth is preserved to the next step, the statement holds for all natural numbers.',
      },
      {
        name: 'Permutations & Combinations',
        formula: 'P(n, r) = \\frac{n!}{(n-r)!}, \\quad C(n, r) = \\binom{n}{r} = \\frac{n!}{r!(n-r)!}',
        explanation: 'Calculates the number of ordered arrangements (permutations) and unordered selections (combinations) of r items from n.',
      },
      {
        name: 'Graph Handshaking Lemma',
        formula: '\\sum_{v \\in V} \\text{deg}(v) = 2 |E|',
        explanation: 'In any undirected graph, the sum of all vertex degrees equals twice the total number of edges.',
      },
    ],
    physicsBridge: 'Lattice quantum chromodynamics, statistical spin models (Ising model), and quantum graph states in quantum information.',
    csBridge: 'Relational database schema theory, compiler syntax parsing trees, cryptographic public key generation (modular arithmetic), and network routing algorithms.',
  },
];
