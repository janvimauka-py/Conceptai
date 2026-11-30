export interface ScientificDiscovery {
  id: string;
  title: string;
  category: 'mathematics' | 'physics' | 'computer_science' | 'astronomy' | 'chemistry' | 'biology_medicine';
  year: number | string;
  era: string;
  primaryScientistId: string;
  primaryScientistName: string;
  tagline: string;
  simpleExplanation: string;
  detailedScientificExplanation: string;
  historicalBackground: string;
  stepByStepWorking: Array<{
    step: number;
    title: string;
    description: string;
  }>;
  relatedEquations: Array<{
    name: string;
    latex: string;
    description: string;
  }>;
  realLifeExamples: string[];
  connectionsToOtherScientists: string[];
  interactiveVisualType:
    | 'gravity_orbit'
    | 'double_slit'
    | 'relativity_spacetime'
    | 'turing_tape'
    | 'boolean_circuit'
    | 'dna_helix'
    | 'pythagorean_squares'
    | 'fission_chain'
    | 'quantum_qubit'
    | 'pendulum_wave';
}

export const DISCOVERIES_CATALOG: ScientificDiscovery[] = [
  {
    id: 'universal_gravitation',
    title: 'Universal Law of Gravitation',
    category: 'physics',
    year: 1687,
    era: 'Scientific Revolution',
    primaryScientistId: 'newton',
    primaryScientistName: 'Isaac Newton',
    tagline: 'The force that pulls an apple to Earth is the exact same force that holds the Moon in orbit.',
    simpleExplanation:
      'Everything in the universe that has mass pulls on everything else. The heavier the objects, the stronger the pull. The farther apart they are, the weaker the pull gets, dropping off with the square of distance.',
    detailedScientificExplanation:
      'Newton unified terrestrial and celestial mechanics by proving that gravitational force is directly proportional to the product of two masses and inversely proportional to the square of the distance between their centers of mass: F = G * (m1 * m2) / r². Combined with F = ma, this inverse-square central force yields Kepler’s elliptical orbits, planetary precession, oceanic tidal bulges, and trajectory conic sections.',
    historicalBackground:
      'During the Great Plague of 1665, Cambridge University closed, forcing Newton to his family farm at Woolsthorpe. Watching an apple fall in the orchard, Newton wondered whether the gravitational pull extended upward to the Moon. In 1684, Edmond Halley visited Newton and asked what orbit an inverse-square force would produce; Newton replied immediately: "An ellipse." Halley urged and funded Newton to publish the complete proof in Principia Mathematica (1687).',
    stepByStepWorking: [
      {
        step: 1,
        title: 'Mass Attraction',
        description: 'Two masses m1 and m2 exert equal and opposite attractive forces on each other along the line connecting their centers.',
      },
      {
        step: 2,
        title: 'Inverse-Square Weakening',
        description: 'Doubling the distance between objects reduces the gravitational pull to one-fourth (1/4); tripling distance drops it to one-ninth (1/9).',
      },
      {
        step: 3,
        title: 'Centripetal Orbital Balance',
        description: 'For an orbiting satellite or planet, gravitational attraction provides the exact centripetal force (G*M*m/r² = m*v²/r) required to curve its path into a stable orbit.',
      },
    ],
    relatedEquations: [
      {
        name: 'Newton’s Law of Gravitation',
        latex: 'F = G \\frac{m_1 m_2}{r^2}',
        description: 'Gravitational force between two point masses separated by distance r.',
      },
      {
        name: 'Orbital Velocity Formula',
        latex: 'v_{\\text{orbit}} = \\sqrt{\\frac{G M}{r}}',
        description: 'Speed required to maintain a circular orbit at radius r around mass M.',
      },
    ],
    realLifeExamples: [
      'Moon orbiting Earth and Earth orbiting the Sun',
      'Oceanic high and low tides driven by lunar and solar gravitational attraction',
      'Artificial communications satellites in geostationary orbit',
      'Spacecraft gravitational slingshot maneuvers (Voyager 1 and 2)',
    ],
    connectionsToOtherScientists: [
      'Johannes Kepler (Kepler’s empirical orbital laws derived from Newton’s gravity)',
      'Galileo Galilei (Falling bodies acceleration)',
      'Albert Einstein (General Relativity showed gravity is curved spacetime)',
    ],
    interactiveVisualType: 'gravity_orbit',
  },
  {
    id: 'general_relativity',
    title: 'General Relativity: Gravity as Curved Spacetime',
    category: 'physics',
    year: 1915,
    era: 'Quantum & Relativity Revolution',
    primaryScientistId: 'einstein',
    primaryScientistName: 'Albert Einstein',
    tagline: 'Matter and energy tell spacetime how to curve, and curved spacetime tells matter how to move.',
    simpleExplanation:
      'Imagine spacetime as a stretched trampoline. A heavy bowling ball in the middle creates a deep dip. When you roll a marble across the trampoline, its path curves around the bowling ball not because of an invisible tractor beam, but because the fabric itself is curved. That is how gravity works.',
    detailedScientificExplanation:
      'General Relativity replaces Newtonian gravitational force with the intrinsic Riemannian curvature of four-dimensional spacetime. Einstein’s Field Equations relate the metric tensor curvature (G_mu_nu) to the stress-energy tensor (T_mu_nu): G_mu_nu + Lambda*g_mu_nu = (8*pi*G / c^4) * T_mu_nu. Massive bodies follow the straightest possible paths (geodesics) through curved spacetime.',
    historicalBackground:
      'After completing Special Relativity in 1905, Einstein realized it was incomplete because it only applied to uniform velocity and conflicted with Newton’s instantaneous gravity. In 1907, Einstein had what he called "the happiest thought of my life": a person in free fall does not feel their own weight. This Equivalence Principle led him through eight agonizing years of tensor geometry in Berlin until November 1915, when he presented the final field equations.',
    stepByStepWorking: [
      {
        step: 1,
        title: 'Equivalence Principle',
        description: 'Gravitational acceleration is indistinguishable from physical acceleration in a closed frame (an elevator in space).',
      },
      {
        step: 2,
        title: 'Spacetime Warping',
        description: 'Mass and energy curve the geometry of the surrounding 4D spacetime continuum.',
      },
      {
        step: 3,
        title: 'Geodesic Motion',
        description: 'Objects (and light beams) move along the shortest path through curved spacetime, creating the illusion of gravitational attraction.',
      },
    ],
    relatedEquations: [
      {
        name: 'Einstein Field Equations',
        latex: 'G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}',
        description: 'Spacetime curvature tensor (left) equals matter-energy distribution (right).',
      },
      {
        name: 'Schwarzschild Radius (Black Hole Event Horizon)',
        latex: 'r_s = \\frac{2GM}{c^2}',
        description: 'The radius below which an object collapses into a black hole.',
      },
    ],
    realLifeExamples: [
      'GPS satellites: relativistic time dilation requires correcting satellite clocks by +38 microseconds every day',
      'Gravitational lensing: massive galaxy clusters bending starlight into Einstein rings',
      'LIGO gravitational wave detections of merging black holes 1.3 billion light-years away',
      'Supermassive black hole shadows photographed by the Event Horizon Telescope',
    ],
    connectionsToOtherScientists: [
      'Isaac Newton (Replaced Newtonian gravitational action-at-a-distance)',
      'Bernhard Riemann (Used Riemannian tensor geometry to express curvature)',
      'Arthur Eddington (Verified gravitational light deflection in 1919 eclipse)',
      'Stephen Hawking (Predicted black hole Hawking radiation in curved spacetime)',
    ],
    interactiveVisualType: 'relativity_spacetime',
  },
  {
    id: 'universal_turing_machine',
    title: 'The Universal Turing Machine and Computability',
    category: 'computer_science',
    year: 1936,
    era: 'Birth of Computer Science & AI',
    primaryScientistId: 'turing',
    primaryScientistName: 'Alan Turing',
    tagline: 'A single machine that can simulate any other computer by reading instructions from a tape—the birth of software.',
    simpleExplanation:
      'Before Turing, machines were built to do only one specific job (like a music box or an adding machine). Turing proved that you only need to build ONE universal machine. If you feed it different instructions on a tape, it can become a calculator, a chess player, a word processor, or an AI.',
    detailedScientificExplanation:
      'In On Computable Numbers (1936), Turing formulated a mathematical model consisting of an infinite memory tape, a read/write head, and a finite state register governed by a transition function delta: Q x Gamma -> Q x Gamma x {L, R}. Turing proved that a Universal Turing Machine (UTM) can simulate any algorithm executed by any other Turing machine, formally defining what can and cannot be computed (Church-Turing Thesis) and proving the Halting Problem is undecidable.',
    historicalBackground:
      'In 1928, mathematician David Hilbert posed the famous Entscheidungsproblem: is there a universal mechanical procedure that can decide whether any mathematical statement is true or false? Turing invented his theoretical machine to answer Hilbert’s question. By encoding machine instructions as numbers, Turing proved that no general algorithm can ever decide whether an arbitrary program will halt or loop forever, answering Hilbert with a definitive NO.',
    stepByStepWorking: [
      {
        step: 1,
        title: 'Tape and Symbols',
        description: 'The computer memory is modeled as an infinite tape divided into discrete cells containing binary symbols (0, 1, or blank).',
      },
      {
        step: 2,
        title: 'Read/Write Execution',
        description: 'The machine head reads the current symbol, updates its internal state, overwrites the cell, and moves left or right.',
      },
      {
        step: 3,
        title: 'Stored-Program Universality',
        description: 'By writing the blueprint of another machine onto the tape as input, the Universal Turing Machine executes it, proving software is independent of hardware.',
      },
    ],
    relatedEquations: [
      {
        name: 'Turing Machine Transition Function',
        latex: '\\delta: Q \\times \\Gamma \\to Q \\times \\Gamma \\times \\{L, R\\}',
        description: 'Maps the current state and scanned symbol to a new state, written symbol, and tape head movement direction.',
      },
      {
        name: 'Halting Problem Proof by Contradiction',
        latex: 'H(M, w) \\implies \\text{Undecidable}',
        description: 'No general algorithm can predict whether an arbitrary program M will halt on input w.',
      },
    ],
    realLifeExamples: [
      'Every smartphone, laptop, cloud server, and supercomputer running various software apps on general-purpose hardware',
      'Virtual machines and Docker containers running operating systems inside another operating system',
      'Compilers translating source code into machine instruction tapes',
    ],
    connectionsToOtherScientists: [
      'Ada Lovelace (First to envision general-purpose symbolic computation on Babbage’s engine)',
      'Kurt Gödel (Incompleteness theorems directly inspired Turing’s Halting Problem)',
      'John von Neumann (Adapted Turing’s theoretical concept into physical CPU/RAM hardware architecture)',
      'Alonzo Church (Co-creator of the Church-Turing thesis via Lambda Calculus)',
    ],
    interactiveVisualType: 'turing_tape',
  },
  {
    id: 'dna_double_helix',
    title: 'The Molecular Structure of DNA (The Double Helix)',
    category: 'biology_medicine',
    year: 1953,
    era: 'Mid-20th Century Molecular Biology',
    primaryScientistId: 'franklin',
    primaryScientistName: 'Rosalind Franklin, Watson & Crick',
    tagline: 'The secret of life: two anti-parallel helical strands connected by complementary base pairs (A-T, G-C).',
    simpleExplanation:
      'DNA is the chemical recipe book for building every living organism. It looks like a twisted rope ladder. The rungs of the ladder are made of four chemical letters (A, T, C, G). Because A always pairs with T and C always pairs with G, when the ladder unzips down the middle, each half can copy itself perfectly.',
    detailedScientificExplanation:
      'Deoxyribonucleic acid (DNA) consists of two antiparallel polynucleotide chains wound around a central axis in a right-handed double helix. Sugar-phosphate backbones form the hydrophilic exterior, while planar purine and pyrimidine bases project into the interior. Bases form specific hydrogen-bonded complementary pairs: Adenine pairs exclusively with Thymine (2 hydrogen bonds), and Guanine with Cytosine (3 hydrogen bonds). The pitch is 34 Angstroms per 10 base pairs.',
    historicalBackground:
      'By the early 1950s, scientists knew genes were made of DNA, but had no idea how a molecule could store and accurately replicate genetic traits. In May 1952 at King’s College London, Rosalind Franklin and Raymond Gosling captured Photo 51 using X-ray crystallography, revealing the distinctive cross pattern of a double helix. Maurice Wilkins shared Photo 51 with James Watson and Francis Crick at Cambridge, who used Franklin’s exact quantitative dimensions to build their cardboard-and-wire model in February 1953.',
    stepByStepWorking: [
      {
        step: 1,
        title: 'Complementary Base Pairing',
        description: 'Adenine (A) binds only to Thymine (T) via 2 hydrogen bonds; Cytosine (C) binds only to Guanine (G) via 3 hydrogen bonds.',
      },
      {
        step: 2,
        title: 'Antiparallel Strands',
        description: 'One strand runs in the 5\' to 3\' direction, while the opposite strand runs in the 3\' to 5\' direction.',
      },
      {
        step: 3,
        title: 'Semi-Conservative Replication',
        description: 'During cell division, DNA unzips. DNA polymerase synthesizes a new matching strand for each template half, producing two identical daughter helices.',
      },
    ],
    relatedEquations: [
      {
        name: 'Chargaff’s Parity Rules',
        latex: '[A] = [T], \\quad [G] = [C] \\implies \\frac{[A] + [G]}{[T] + [C]} = 1',
        description: 'The molar ratio of purines (A+G) to pyrimidines (T+C) in any double-stranded DNA is always equal to 1.',
      },
    ],
    realLifeExamples: [
      'Cell division and biological growth in every human, animal, plant, and bacterium',
      'CRISPR-Cas9 gene editing repairing genetic mutations causing sickle-cell anemia',
      'Forensic DNA fingerprinting used in criminal justice and paternity testing',
      'mRNA vaccines designed to direct cells to produce specific spike proteins',
    ],
    connectionsToOtherScientists: [
      'Gregor Mendel (Mendelian genetic inheritance explained at the physical molecular level)',
      'Rosalind Franklin (Captured Photo 51 proving helical geometry)',
      'Erwin Schrödinger (Predicted the genetic "aperiodic crystal" in What Is Life?)',
    ],
    interactiveVisualType: 'dna_helix',
  },
  {
    id: 'electromagnetic_induction',
    title: 'Electromagnetic Induction',
    category: 'physics',
    year: 1831,
    era: '19th Century Physics',
    primaryScientistId: 'faraday',
    primaryScientistName: 'Michael Faraday',
    tagline: 'Moving a magnet through a wire loop produces electricity—the foundation of the modern electric grid.',
    simpleExplanation:
      'Electricity and magnetism are two sides of the same coin. Whenever you push a magnet past a coil of wire, the changing magnetic field pushes electrons along the wire, generating an electric current. This is how power plants turn spinning turbines into the electricity in your wall outlet.',
    detailedScientificExplanation:
      'Faraday’s Law of Electromagnetic Induction states that the electromotive force (EMF) induced in a closed loop of wire is directly proportional to the negative time rate of change of the magnetic flux Phi_B passing through the surface enclosed by the loop: EMF = -d(Phi_B)/dt. Lenz’s Law (the negative sign) ensures conservation of energy by dictating that the induced current generates a magnetic field opposing the change.',
    historicalBackground:
      'In 1820, Hans Christian Ørsted discovered that an electric current creates a magnetic field (deflecting a compass needle). For 11 years, scientists tried to do the reverse: use magnetism to create electricity. On August 29, 1831, Michael Faraday wrapped two insulated wire coils around an iron ring. When he connected a battery to the first coil, a galvanometer attached to the second coil momentarily twitched! Faraday realized that it was not static magnetism, but CHANGING magnetic flux that generates current.',
    stepByStepWorking: [
      {
        step: 1,
        title: 'Magnetic Flux Calculation',
        description: 'Magnetic flux Phi_B measures the total magnetic field lines passing through a loop: Phi_B = B * A * cos(theta).',
      },
      {
        step: 2,
        title: 'Flux Variation',
        description: 'Flux changes when a magnet moves closer, the coil rotates, or the magnetic field strength fluctuates over time.',
      },
      {
        step: 3,
        title: 'Current Induction and Lenz’s Law',
        description: 'The induced voltage pushes electrons through the wire, creating a current that generates an opposing counter-magnetic field.',
      },
    ],
    relatedEquations: [
      {
        name: 'Faraday-Lenz Law of Induction',
        latex: '\\mathcal{E} = -N \\frac{d\\Phi_B}{dt} = -N \\frac{d}{dt} \\int_S \\mathbf{B} \\cdot d\\mathbf{A}',
        description: 'Induced voltage in a coil of N turns equals negative rate of change of magnetic flux.',
      },
    ],
    realLifeExamples: [
      'Hydroelectric, wind, gas, and nuclear power plant turbines generating electrical grid power',
      'Electric vehicle regenerative braking: wheels spin the motor into a generator to recharge batteries',
      'Wireless smartphone charging pads (Qi induction coils)',
      'Electric guitar pickups converting vibrating string magnetism into audio signals',
    ],
    connectionsToOtherScientists: [
      'James Clerk Maxwell (Incorporated Faraday’s Law into Maxwell’s Equations: curl E = -dB/dt)',
      'Nikola Tesla (Used induction to build AC induction motors and the electrical grid)',
      'Heinrich Lenz (Formulated Lenz’s Law of induced current direction)',
    ],
    interactiveVisualType: 'gravity_orbit',
  },
  {
    id: 'boolean_algebra',
    title: 'Boolean Algebra and Digital Switching Logic',
    category: 'computer_science',
    year: 1854,
    era: '19th Century Mathematics',
    primaryScientistId: 'boole',
    primaryScientistName: 'George Boole & Claude Shannon',
    tagline: 'Translating human logical thought into binary math (0 and 1) running all microprocessors.',
    simpleExplanation:
      'Human thoughts can be broken down into simple logical decisions: True or False. Boole turned True into 1 and False into 0, creating a mathematical system with three operations: AND, OR, and NOT. Shannon proved that electrical on/off switches can execute this math, making modern computers possible.',
    detailedScientificExplanation:
      'Boolean algebra is an algebraic structure over the set B = {0, 1} equipped with two binary operations (AND: multiplication, OR: addition) and one unary operation (NOT: complement). De Morgan’s laws establish that not(A and B) = not(A) or not(B). Claude Shannon’s 1937 breakthrough proved that any Boolean logic function can be physically implemented using electromechanical switches or semiconductor transistors (NAND, NOR logic gates).',
    historicalBackground:
      'In 1854, self-taught British mathematician George Boole published The Laws of Thought, seeking to formalize human reasoning as algebra. For 80 years, Boolean algebra was considered a pure philosophical curiosity. In 1937, 21-year-old MIT graduate student Claude Shannon took a course in philosophy and noticed that Boole’s binary algebra perfectly matched the open/closed states of telephone relay circuits, writing the foundational thesis that created digital hardware engineering.',
    stepByStepWorking: [
      {
        step: 1,
        title: 'Binary State Assignment',
        description: 'Every input signal is treated as either HIGH (voltage present = 1 = True) or LOW (ground = 0 = False).',
      },
      {
        step: 2,
        title: 'Logic Gate Processing',
        description: 'Transistors combine signals through fundamental gates: AND (both active), OR (either active), NOT (inverted).',
      },
      {
        step: 3,
        title: 'Universal Functional Completeness',
        description: 'NAND and NOR gates are functionally complete: any mathematical calculation or program can be computed using combinations of NAND gates alone.',
      },
    ],
    relatedEquations: [
      {
        name: 'De Morgan’s Laws',
        latex: '\\overline{A \\cdot B} = \\bar{A} + \\bar{B}, \\quad \\overline{A + B} = \\bar{A} \\cdot \\bar{B}',
        description: 'Negation of conjunction is disjunction of negations, and vice-versa.',
      },
      {
        name: 'Boolean Idempotency',
        latex: 'A \\cdot A = A, \\quad A + A = A',
        description: 'Combining identical boolean signals preserves the original state.',
      },
    ],
    realLifeExamples: [
      'Every logic gate inside Apple M-series, Intel Core, and AMD Ryzen microprocessors (billions of transistors)',
      'Boolean search operators (AND, OR, NOT) in Google Search and database queries',
      'Automatic safety braking systems in modern automobiles (if obstacle AND speed > threshold -> brake)',
    ],
    connectionsToOtherScientists: [
      'Aristotle (Formulated classical non-contradiction and excluded middle logic)',
      'Gottfried Leibniz (Pioneered binary arithmetic in 1679)',
      'Claude Shannon (Mapped Boolean algebra to physical electrical circuits in 1937)',
      'Alan Turing (Used logic gates to construct the Bombe and theoretical computing machines)',
    ],
    interactiveVisualType: 'boolean_circuit',
  },
  {
    id: 'nuclear_fission',
    title: 'Nuclear Fission',
    category: 'physics',
    year: 1938,
    era: 'Nuclear Revolution',
    primaryScientistId: 'meitner',
    primaryScientistName: 'Lise Meitner & Otto Frisch',
    tagline: 'Splitting heavy uranium atoms releases millions of times more energy than chemical combustion.',
    simpleExplanation:
      'Most atomic nuclei are tightly bound together. But heavy elements like Uranium-235 are like bloated drops of water on the verge of breaking. When a slow neutron taps a uranium atom, it splits in two, releasing intense heat, gamma radiation, and free neutrons that split neighboring atoms in a chain reaction.',
    detailedScientificExplanation:
      'Nuclear fission occurs when a fissile isotope (e.g. U-235 or Pu-239) absorbs a thermal neutron, forming a highly excited compound nucleus. Electrostatic Coulomb repulsion overcomes the attractive strong nuclear force, splitting the nucleus into two lighter fission fragments (e.g. Ba-141 and Kr-92) plus 2 to 3 free prompt neutrons. Because the total mass of the fission products is less than the original nucleus, the mass defect delta_m is converted into ~200 MeV of kinetic energy according to E = delta_m * c².',
    historicalBackground:
      'In December 1938 in Berlin, chemist Otto Hahn irradiated uranium with neutrons and detected barium, but could not explain the result. Having fled the Nazi regime to Sweden, Austrian physicist Lise Meitner and her nephew Otto Frisch walked in the snow and calculated that the uranium nucleus was splitting in two like an elongated liquid drop. Meitner calculated that the mass difference corresponds to 200 MeV of energy according to Einstein’s E = mc², publishing their historic paper in Nature in February 1939.',
    stepByStepWorking: [
      {
        step: 1,
        title: 'Neutron Capture',
        description: 'A thermal neutron penetrates a Uranium-235 nucleus, creating an unstable excited Uranium-236 state.',
      },
      {
        step: 2,
        title: 'Oscillation and Scission',
        description: 'The nucleus deforms into a dumbbell shape; Coulomb repulsion tears the two positive halves apart into smaller nuclei.',
      },
      {
        step: 3,
        title: 'Chain Reaction Multiplication',
        description: 'The 2 to 3 ejected neutrons are slowed by a moderator (water or graphite) to trigger secondary fissions, creating a sustained chain reaction.',
      },
    ],
    relatedEquations: [
      {
        name: 'Uranium-235 Fission Reaction',
        latex: '^{235}_{92}\\text{U} + ^1_0n \\to ^{141}_{56}\\text{Ba} + ^{92}_{36}\\text{Kr} + 3 ^1_0n + 200 \\text{ MeV}',
        description: 'Typical nuclear fission reaction releasing barium, krypton, 3 free neutrons, and kinetic energy.',
      },
      {
        name: 'Mass-Energy Conversion',
        latex: 'E = \\Delta m \\cdot c^2',
        description: 'The mass lost between reactants and products is liberated as thermal kinetic energy.',
      },
    ],
    realLifeExamples: [
      'Commercial nuclear power reactors generating zero-carbon electricity worldwide',
      'Naval nuclear propulsion in aircraft carriers and submarines operating for 25 years without refueling',
      'Medical radioisotope production for cancer diagnosis and treatment',
    ],
    connectionsToOtherScientists: [
      'Albert Einstein (E = mc² predicted the immense energy reservoir in mass)',
      'Enrico Fermi (Built the first nuclear reactor Chicago Pile-1 in 1942)',
      'Niels Bohr (Formulated the Liquid Drop Model of nuclear fission)',
    ],
    interactiveVisualType: 'fission_chain',
  },
  {
    id: 'pythagorean_theorem',
    title: 'The Pythagorean Theorem',
    category: 'mathematics',
    year: -530,
    era: 'Classical Antiquity',
    primaryScientistId: 'pythagoras',
    primaryScientistName: 'Pythagoras of Samos',
    tagline: 'In any right triangle, the square of the hypotenuse equals the sum of squares of the other two sides: a² + b² = c².',
    simpleExplanation:
      'If you build a square on each of the three sides of a right-angled triangle, the area of the biggest square (on the slanted side) is exactly equal to the areas of the other two squares added together. This simple relationship allows us to calculate straight-line distances in any direction.',
    detailedScientificExplanation:
      'The Pythagorean theorem establishes that in any right triangle with legs of length a and b and hypotenuse c in Euclidean space, a² + b² = c². It defines the metric distance function d = sqrt((x2 - x1)² + (y2 - y1)²) in Cartesian coordinate space, generalizing to n-dimensional inner product spaces, Hilbert spaces (Parseval’s identity), and Riemannian manifolds (ds² = g_ij dx^i dx^j).',
    historicalBackground:
      'Although special cases (like the 3-4-5 rope-stretching triangle) were known empirically to ancient Babylonian and Indian builders, Pythagoras and his Greek mathematical school were the first to formulate and prove it as a universal geometric theorem applicable to all right-angled triangles around 530 BCE.',
    stepByStepWorking: [
      {
        step: 1,
        title: 'Square Construction',
        description: 'Construct squares along leg a (area a²), leg b (area b²), and hypotenuse c (area c²).',
      },
      {
        step: 2,
        title: 'Geometric Reassembly Proof',
        description: 'By dissecting the large square of side (a+b) into four identical right triangles plus a central square c², we find (a+b)² = 4*(ab/2) + c², which simplifies to a² + b² = c².',
      },
      {
        step: 3,
        title: 'Euclidean Metric Generalization',
        description: 'The formula applies in 3D: d² = x² + y² + z², providing the universal Euclidean distance formula.',
      },
    ],
    relatedEquations: [
      {
        name: 'Pythagorean Theorem',
        latex: 'a^2 + b^2 = c^2 \\implies c = \\sqrt{a^2 + b^2}',
        description: 'Hypotenuse length formula for a right triangle.',
      },
      {
        name: 'Euclidean 2D Distance Metric',
        latex: 'd = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}',
        description: 'Straight-line spatial distance between two coordinates in Cartesian space.',
      },
    ],
    realLifeExamples: [
      'GPS satellite location calculations and aircraft navigation coordinates',
      'Construction and architecture squaring walls using 3-4-5 triangulation',
      'Computer graphics 3D distance rendering, vector normalization, and collision detection',
      'Machine learning Euclidean distance calculations in k-nearest neighbors and clustering',
    ],
    connectionsToOtherScientists: [
      'Euclid (Proved it as Proposition 47 in Book I of Elements)',
      'René Descartes (Used it to define coordinate distance in Cartesian geometry)',
      'Bernhard Riemann (Generalized the metric tensor in curved spacetime)',
    ],
    interactiveVisualType: 'pythagorean_squares',
  },
];

export function getDiscoveryById(id: string): ScientificDiscovery | undefined {
  return DISCOVERIES_CATALOG.find((d) => d.id === id);
}
