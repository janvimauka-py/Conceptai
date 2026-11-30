export interface TimelineMilestone {
  id: string;
  year: number | string;
  yearDisplay: string;
  epoch:
    | 'ancient'
    | 'medieval'
    | 'scientific_revolution'
    | 'classical'
    | 'modern_physics'
    | 'quantum_mechanics'
    | 'computer_science'
    | 'contemporary';
  epochTitle: string;
  title: string;
  scientistName: string;
  scientistId: string;
  summary: string;
  detailedText: string;
  significance: string;
  relatedDiscoveryId?: string;
  icon: string;
}

export interface FeaturedTheoryItem {
  id: string;
  title: string;
  discipline: string;
  proponents: string[];
  keyFormula: string;
  corePrinciple: string;
  description: string;
  practicalApplication: string;
  icon: string;
}

export interface KnowledgeChallengeQuestion {
  id: string;
  title: string;
  scientistOrTopic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  historicalContext: string;
}

export const TIMELINE_EPOCHS: Array<{
  id: TimelineMilestone['epoch'];
  name: string;
  timeRange: string;
  accentColor: string;
  description: string;
}> = [
  {
    id: 'ancient',
    name: 'Ancient Discoveries',
    timeRange: '600 BCE – 500 CE',
    accentColor: '#38BDF8',
    description: 'Foundations of deductive geometry, planetary astronomy, and the concept of zero in Greece, India, and Alexandria.',
  },
  {
    id: 'medieval',
    name: 'Medieval Mathematics & Science',
    timeRange: '500 – 1500 CE',
    accentColor: '#818CF8',
    description: 'Formalization of algebra, arithmetic rules for zero, and the diffusion of decimal numerals through the Islamic Golden Age.',
  },
  {
    id: 'scientific_revolution',
    name: 'Scientific Revolution',
    timeRange: '1543 – 1700 CE',
    accentColor: '#F472B6',
    description: 'Heliocentrism, telescope observations, infinitesimal calculus, and Newton’s universal laws of motion and gravitation.',
  },
  {
    id: 'classical',
    name: 'Classical Physics & Chemistry',
    timeRange: '1700 – 1900 CE',
    accentColor: '#FB923C',
    description: 'Thermodynamics, electromagnetic field unification, the periodic table of elements, and evolutionary natural selection.',
  },
  {
    id: 'modern_physics',
    name: 'Modern Physics & Relativity',
    timeRange: '1900 – 1925 CE',
    accentColor: '#A78BFA',
    description: 'Special and General Relativity, energy quantization, the nuclear atom, and proof of an expanding universe.',
  },
  {
    id: 'quantum_mechanics',
    name: 'Quantum Mechanics Revolution',
    timeRange: '1925 – 1950 CE',
    accentColor: '#34D399',
    description: 'Wave mechanics, the uncertainty principle, the Dirac equation, antimatter, and the discovery of nuclear fission.',
  },
  {
    id: 'computer_science',
    name: 'Computer Science & Information Age',
    timeRange: '1936 – 1980 CE',
    accentColor: '#60A5FA',
    description: 'The Universal Turing Machine, digital circuit logic, the transistor, compilers, and the birth of information theory.',
  },
  {
    id: 'contemporary',
    name: 'Contemporary Scientific Frontiers',
    timeRange: '1980 – Present',
    accentColor: '#FBBF24',
    description: 'Gravitational wave astronomy, quantum computing, the Higgs boson, exoplanet discoveries, and CRISPR gene editing.',
  },
];

export const TIMELINE_MILESTONES: TimelineMilestone[] = [
  // 1. Ancient
  {
    id: 'pythagorean_proof',
    year: -530,
    yearDisplay: '530 BCE',
    epoch: 'ancient',
    epochTitle: 'Ancient Greece',
    title: 'The Pythagorean Theorem',
    scientistName: 'Pythagoras of Samos',
    scientistId: 'pythagoras',
    summary: 'Proved the fundamental geometric relationship a² + b² = c² in right triangles.',
    detailedText:
      'Pythagoras formulated the proof that in any right triangle, the area of the square on the hypotenuse equals the sum of the areas of the squares on the other two legs. This created the universal concept of Euclidean distance.',
    significance: 'Formed the foundation of trigonometry, architecture, navigation, and coordinate geometry.',
    relatedDiscoveryId: 'pythagorean_theorem',
    icon: 'Sparkles',
  },
  {
    id: 'euclid_elements',
    year: -300,
    yearDisplay: '300 BCE',
    epoch: 'ancient',
    epochTitle: 'Hellenistic Alexandria',
    title: 'The Axiomatic Method (Euclid’s Elements)',
    scientistName: 'Euclid of Alexandria',
    scientistId: 'euclid',
    summary: 'Organized geometry into 13 books of deductive proofs derived from five fundamental axioms.',
    detailedText:
      'Euclid proved 465 mathematical propositions by pure logical deduction from five postulates. His axiomatic structure became the universal standard of scientific rigor for over 2,000 years.',
    significance: 'Standardized the deductive scientific method and provided the Euclidean Algorithm for finding GCDs.',
    icon: 'Compass',
  },
  {
    id: 'archimedes_buoyancy',
    year: -250,
    yearDisplay: '250 BCE',
    epoch: 'ancient',
    epochTitle: 'Magna Graecia',
    title: 'Archimedes’ Principle of Buoyancy',
    scientistName: 'Archimedes of Syracuse',
    scientistId: 'archimedes',
    summary: 'Discovered that any submerged body is buoyed up by a force equal to the weight of displaced fluid.',
    detailedText:
      'While stepping into a public bath, Archimedes noticed the water level rise, famously shouting "Eureka!". He applied displaced fluid volume to verify the purity of King Hiero’s golden crown, founding hydrostatics.',
    significance: 'Founded fluid mechanics, naval architecture, and the law of the lever.',
    icon: 'Award',
  },
  {
    id: 'aryabhata_astronomy',
    year: 499,
    yearDisplay: '499 CE',
    epoch: 'ancient',
    epochTitle: 'Classical India (Gupta Empire)',
    title: 'Decimal Place-Value & Earth’s Axial Rotation',
    scientistName: 'Aryabhata I',
    scientistId: 'aryabhata',
    summary: 'Introduced decimal place-value notation, approximated Pi to 3.1416, and proved Earth rotates daily.',
    detailedText:
      'In the Aryabhatiya, Aryabhata calculated that the Earth rotates on its own axis daily like a passenger on a moving boat seeing stationary trees move backward. He approximated Pi as 62,832 / 20,000 = 3.1416.',
    significance: 'Laid the mathematical groundwork for global decimal notation and accurate planetary ephemerides.',
    icon: 'Orbit',
  },

  // 2. Medieval
  {
    id: 'brahmagupta_zero',
    year: 628,
    yearDisplay: '628 CE',
    epoch: 'medieval',
    epochTitle: 'Medieval India',
    title: 'Formal Mathematical Rules for Zero & Negatives',
    scientistName: 'Brahmagupta',
    scientistId: 'brahmagupta',
    summary: 'Wrote the first formal arithmetic laws for operations with zero and negative numbers.',
    detailedText:
      'In the Brahmasphutasiddhanta, Brahmagupta defined zero as a number in its own right, proving that 0 + a = a, 0 * a = 0, and that negative times negative equals positive.',
    significance: 'Created the modern number line and the algebraic rules for integers used in all programming.',
    icon: 'Binary',
  },
  {
    id: 'alkhwarizmi_algebra',
    year: 820,
    yearDisplay: '820 CE',
    epoch: 'medieval',
    epochTitle: 'Islamic Golden Age (Baghdad)',
    title: 'The Invention of Algebra & Algorithms',
    scientistName: 'Al-Khwarizmi',
    scientistId: 'al_khwarizmi',
    summary: 'Published the treatise from which the words "Algebra" and "Algorithm" originate.',
    detailedText:
      'In Al-Kitab al-Jabr wal-Muqabala, Al-Khwarizmi introduced systematic equations reduction and step-by-step algorithmic procedures to solve linear and quadratic equations using Hindu-Arabic numerals.',
    significance: 'Transformed mathematics from geometry into abstract symbolic problem-solving.',
    icon: 'Cpu',
  },
  {
    id: 'fibonacci_sequence',
    year: 1202,
    yearDisplay: '1202 CE',
    epoch: 'medieval',
    epochTitle: 'Renaissance Italy',
    title: 'Liber Abaci and the Fibonacci Sequence',
    scientistName: 'Fibonacci (Leonardo of Pisa)',
    scientistId: 'fibonacci',
    summary: 'Brought Hindu-Arabic decimal numerals to European commerce and introduced the Fibonacci sequence.',
    detailedText:
      'In Liber Abaci, Fibonacci demonstrated how decimal arithmetic simplifies commerce and accounting over Roman numerals, presenting the rabbit breeding sequence 0, 1, 1, 2, 3, 5, 8, 13, 21, 34... which converges to the Golden Ratio.',
    significance: 'Revolutionized European commercial calculation and revealed biological phyllotaxis growth patterns.',
    icon: 'Layers',
  },

  // 3. Scientific Revolution
  {
    id: 'copernicus_heliocentrism',
    year: 1543,
    yearDisplay: '1543 CE',
    epoch: 'scientific_revolution',
    epochTitle: 'Scientific Revolution',
    title: 'The Heliocentric Solar System',
    scientistName: 'Nicolaus Copernicus',
    scientistId: 'copernicus',
    summary: 'Overthrew geocentrism by placing the Sun at the stationary center of the planetary orbits.',
    detailedText:
      'De revolutionibus orbium coelestium demonstrated that planetary retrograde motion is an optical perspective effect of Earth orbiting the Sun alongside other planets.',
    significance: 'Ignited the Copernican Revolution, liberating astronomy from ancient geocentric dogma.',
    icon: 'Sun',
  },
  {
    id: 'kepler_planetary_laws',
    year: 1609,
    yearDisplay: '1609 CE',
    epoch: 'scientific_revolution',
    epochTitle: 'Scientific Revolution',
    title: 'Elliptical Planetary Orbits',
    scientistName: 'Johannes Kepler',
    scientistId: 'kepler',
    summary: 'Discovered that planets move in ellipses with the Sun at one focus, sweeping equal areas in equal times.',
    detailedText:
      'Analyzing Tycho Brahe’s Mars observations, Kepler discovered his Three Laws of Planetary Motion, proving that planetary speeds vary inversely with distance from the Sun.',
    significance: 'Replaced celestial circles with elliptical geometry, enabling Newton to deduce universal gravitation.',
    icon: 'Orbit',
  },
  {
    id: 'galileo_telescope',
    year: 1610,
    yearDisplay: '1610 CE',
    epoch: 'scientific_revolution',
    epochTitle: 'Scientific Revolution',
    title: 'Telescopic Astronomy & Law of Falling Bodies',
    scientistName: 'Galileo Galilei',
    scientistId: 'galileo',
    summary: 'Discovered the moons of Jupiter, phases of Venus, and proved all bodies fall at the same acceleration.',
    detailedText:
      'Galileo’s observations with his 20x telescope proved that not all heavenly bodies circle Earth. His inclined plane experiments proved distance fallen is proportional to time squared (d = 1/2 g t²).',
    significance: 'Created the modern empirical scientific method based on controlled measurement.',
    icon: 'Compass',
  },
  {
    id: 'newton_principia',
    year: 1687,
    yearDisplay: '1687 CE',
    epoch: 'scientific_revolution',
    epochTitle: 'Scientific Revolution',
    title: 'Newton’s Principia & Universal Gravitation',
    scientistName: 'Isaac Newton',
    scientistId: 'newton',
    summary: 'Unified heaven and Earth under the Three Laws of Motion and Universal Gravitation (F = G m1 m2 / r²).',
    detailedText:
      'Philosophiæ Naturalis Principia Mathematica demonstrated that an apple falling to the ground and the Moon orbiting Earth obey the exact same inverse-square mathematical law.',
    significance: 'The foundational masterpiece of classical physics that guided engineering for centuries.',
    relatedDiscoveryId: 'universal_gravitation',
    icon: 'Orbit',
  },

  // 4. Classical Physics & Chemistry
  {
    id: 'faraday_induction_event',
    year: 1831,
    yearDisplay: '1831 CE',
    epoch: 'classical',
    epochTitle: '19th Century Physics',
    title: 'Discovery of Electromagnetic Induction',
    scientistName: 'Michael Faraday',
    scientistId: 'faraday',
    summary: 'Discovered that changing magnetic flux generates an electric voltage, creating the electric generator.',
    detailedText:
      'Faraday moved a magnet through a wire coil, observing a needle deflection on a galvanometer. He formulated the law of induction and developed the physical concept of electromagnetic lines of force.',
    significance: 'Built the foundational technology for the modern global electrical power grid and electric motors.',
    relatedDiscoveryId: 'electromagnetic_induction',
    icon: 'Zap',
  },
  {
    id: 'darwin_evolution',
    year: 1859,
    yearDisplay: '1859 CE',
    epoch: 'classical',
    epochTitle: '19th Century Biology',
    title: 'Theory of Evolution by Natural Selection',
    scientistName: 'Charles Darwin',
    scientistId: 'darwin',
    summary: 'Published On the Origin of Species, proving all life evolved from common ancestors via natural selection.',
    detailedText:
      'Darwin demonstrated that organisms with heritable traits best suited to their environment survive and reproduce at higher rates, driving evolutionary divergence across the universal Tree of Life.',
    significance: 'The central unifying theory of all biological and medical sciences.',
    icon: 'Globe',
  },
  {
    id: 'maxwell_electrodynamics',
    year: 1865,
    yearDisplay: '1865 CE',
    epoch: 'classical',
    epochTitle: '19th Century Physics',
    title: 'Maxwell’s Equations: Unification of Light and Electromagnetism',
    scientistName: 'James Clerk Maxwell',
    scientistId: 'maxwell',
    summary: 'Unified electricity, magnetism, and optics, proving light is an electromagnetic wave traveling at speed c.',
    detailedText:
      'Maxwell added the displacement current term to Ampère’s Law, deriving four partial differential equations whose wave solution travels at 300,000 km/s—the exact measured speed of light.',
    significance: 'Ranked alongside Newton’s Principia; directly led to radio, radar, Wi-Fi, and Einstein’s Relativity.',
    icon: 'Zap',
  },
  {
    id: 'mendeleev_table',
    year: 1869,
    yearDisplay: '1869 CE',
    epoch: 'classical',
    epochTitle: '19th Century Chemistry',
    title: 'The Periodic Table of the Elements',
    scientistName: 'Dmitri Mendeleev',
    scientistId: 'mendeleev',
    summary: 'Organized the 63 known elements by atomic weight, predicting undiscovered elements with precision.',
    detailedText:
      'Mendeleev formulated the Periodic Law, leaving empty slots and predicting the exact weights and chemical behaviors of gallium, scandium, and germanium years before they were discovered.',
    significance: 'The universal foundational roadmap of chemistry and materials science.',
    icon: 'Layers',
  },

  // 5. Modern Physics & Relativity
  {
    id: 'planck_quantum',
    year: 1900,
    yearDisplay: '1900 CE',
    epoch: 'modern_physics',
    epochTitle: 'Birth of Quantum Theory',
    title: 'Planck’s Energy Quantum (E = hf)',
    scientistName: 'Max Planck',
    scientistId: 'planck',
    summary: 'Solved the ultraviolet catastrophe by postulating that light is emitted in discrete packets (quanta).',
    detailedText:
      'Planck introduced his fundamental constant h = 6.626 x 10^-34 J·s, establishing that atomic oscillators emit electromagnetic energy in discrete packets: E = h * f.',
    significance: 'Marked the official birthday of quantum mechanics, winning the 1918 Nobel Prize in Physics.',
    icon: 'Atom',
  },
  {
    id: 'einstein_relativity_event',
    year: 1915,
    yearDisplay: '1915 CE',
    epoch: 'modern_physics',
    epochTitle: 'Relativity Revolution',
    title: 'General Relativity (Gravity as Curved Spacetime)',
    scientistName: 'Albert Einstein',
    scientistId: 'einstein',
    summary: 'Proved gravity is the geometric curvature of 4D spacetime caused by mass and energy.',
    detailedText:
      'Replacing Newton’s force with Riemannian curvature tensors, Einstein explained Mercury’s perihelion precession and predicted the gravitational deflection of starlight, confirmed during the 1919 solar eclipse.',
    significance: 'Predicted black holes, gravitational waves, time dilation, and modern relativistic astrophysics.',
    relatedDiscoveryId: 'general_relativity',
    icon: 'Sparkles',
  },
  {
    id: 'hubble_expansion',
    year: 1929,
    yearDisplay: '1929 CE',
    epoch: 'modern_physics',
    epochTitle: 'Cosmological Revolution',
    title: 'Hubble’s Law of the Expanding Universe',
    scientistName: 'Edwin Hubble',
    scientistId: 'hubble',
    summary: 'Measured galactic spectral redshifts, proving the universe is expanding uniformly in all directions.',
    detailedText:
      'Using the 100-inch Mount Wilson telescope, Hubble proved Andromeda is a separate galaxy and discovered that galaxies recede with speed proportional to distance (v = H0 * d).',
    significance: 'Confirmed the Big Bang theory of cosmic origin and estimated the age of the universe at ~13.8 billion years.',
    icon: 'Compass',
  },

  // 6. Quantum Mechanics
  {
    id: 'schrodinger_wave_equation',
    year: 1926,
    yearDisplay: '1926 CE',
    epoch: 'quantum_mechanics',
    epochTitle: 'Quantum Mechanics',
    title: 'The Schrödinger Wave Equation',
    scientistName: 'Erwin Schrödinger',
    scientistId: 'schrodinger',
    summary: 'Formulated the fundamental wave equation describing quantum probability amplitudes (psi).',
    detailedText:
      'Schrödinger replaced discrete particle orbits with continuous wave mechanics, calculating the exact energy levels and spatial probability clouds of hydrogen atoms.',
    significance: 'The core operational equation used in quantum chemistry, atomic physics, and semiconductor modeling.',
    icon: 'Atom',
  },
  {
    id: 'heisenberg_uncertainty',
    year: 1927,
    yearDisplay: '1927 CE',
    epoch: 'quantum_mechanics',
    epochTitle: 'Quantum Mechanics',
    title: 'The Heisenberg Uncertainty Principle',
    scientistName: 'Werner Heisenberg',
    scientistId: 'heisenberg',
    summary: 'Proved that position and momentum cannot both be measured with arbitrary precision (Delta x * Delta p >= hbar / 2).',
    detailedText:
      'Heisenberg proved that observing a quantum system inevitably disturbs it, replacing Newtonian determinism with irreducible quantum indeterminacy and probability.',
    significance: 'Governs quantum tunneling in flash memory microchips and zero-point vacuum fluctuations.',
    icon: 'Atom',
  },
  {
    id: 'dirac_antimatter',
    year: 1928,
    yearDisplay: '1928 CE',
    epoch: 'quantum_mechanics',
    epochTitle: 'Quantum Mechanics',
    title: 'The Dirac Equation & Antimatter Prediction',
    scientistName: 'Paul Dirac',
    scientistId: 'dirac',
    summary: 'Unified quantum mechanics with special relativity, predicting the existence of Antimatter (Positrons).',
    detailedText:
      'Dirac’s relativistic wave equation for electrons required negative energy states, which he correctly interpreted as positively charged anti-electrons, discovered experimentally in 1932.',
    significance: 'Proved every fundamental particle has an antiparticle partner; powers PET medical cancer imaging.',
    icon: 'Atom',
  },
  {
    id: 'meitner_fission_event',
    year: 1938,
    yearDisplay: '1938 CE',
    epoch: 'quantum_mechanics',
    epochTitle: 'Nuclear Age',
    title: 'Discovery of Nuclear Fission',
    scientistName: 'Lise Meitner & Otto Frisch',
    scientistId: 'meitner',
    summary: 'Calculated and proved that splitting uranium atoms releases 200 million electron volts of energy per atom.',
    detailedText:
      'Meitner applied the liquid drop nuclear model to explain why uranium splits into barium and krypton when struck by a neutron, calculating the mass defect into energy via E = mc².',
    significance: 'Unlocked nuclear power generation and ushered humanity into the nuclear era.',
    relatedDiscoveryId: 'nuclear_fission',
    icon: 'Zap',
  },

  // 7. Computer Science & Information Age
  {
    id: 'turing_utm_event',
    year: 1936,
    yearDisplay: '1936 CE',
    epoch: 'computer_science',
    epochTitle: 'Computer Science',
    title: 'The Universal Turing Machine',
    scientistName: 'Alan Turing',
    scientistId: 'turing',
    summary: 'Conceived the general-purpose stored-program computer and proved the Halting Problem is undecidable.',
    detailedText:
      'Turing proved that a single theoretical machine reading instructions from a memory tape can compute any mathematical algorithm, creating the modern distinction between hardware and software.',
    significance: 'The foundational architectural blueprint of all digital computers, microprocessors, and operating systems.',
    relatedDiscoveryId: 'universal_turing_machine',
    icon: 'Cpu',
  },
  {
    id: 'von_neumann_arch_event',
    year: 1945,
    yearDisplay: '1945 CE',
    epoch: 'computer_science',
    epochTitle: 'Computer Science',
    title: 'The Von Neumann Stored-Program Architecture',
    scientistName: 'John von Neumann',
    scientistId: 'von_neumann',
    summary: 'Designed the CPU, registers, shared memory, and bus structure used in virtually all computers today.',
    detailedText:
      'In his EDVAC report, von Neumann standardized the architectural framework where program instructions and data share the same unified memory space.',
    significance: 'The physical architecture running every PC, iPhone, cloud data center, and supercomputer on Earth.',
    icon: 'Cpu',
  },
  {
    id: 'shannon_information_theory',
    year: 1948,
    yearDisplay: '1948 CE',
    epoch: 'computer_science',
    epochTitle: 'Information Age',
    title: 'Information Theory & The Bit',
    scientistName: 'Claude Shannon',
    scientistId: 'shannon',
    summary: 'Defined the "bit" as the fundamental unit of information and formulated Shannon Entropy.',
    detailedText:
      'In A Mathematical Theory of Communication, Shannon proved that all data can be quantified, compressed, and transmitted with zero error up to the Shannon Channel Capacity limit.',
    significance: 'Governs all digital streaming, 5G wireless networks, Wi-Fi, audio/video compression, and deep learning.',
    icon: 'Binary',
  },
  {
    id: 'hopper_compiler',
    year: 1952,
    yearDisplay: '1952 CE',
    epoch: 'computer_science',
    epochTitle: 'Software Revolution',
    title: 'The World’s First Compiler (A-0 & COBOL)',
    scientistName: 'Grace Hopper',
    scientistId: 'hopper',
    summary: 'Invented the first compiler, allowing humans to program computers using English words instead of binary.',
    detailedText:
      'Hopper proved that computers can translate high-level source code into machine instructions, designing Flow-Matic and COBOL, the language that still powers global corporate banking.',
    significance: 'Democratized software programming, leading directly to C, Python, Java, and modern coding.',
    icon: 'Cpu',
  },
  {
    id: 'dna_helix_milestone',
    year: 1953,
    yearDisplay: '1953 CE',
    epoch: 'computer_science',
    epochTitle: 'Molecular Biology',
    title: 'The DNA Double Helix Structure',
    scientistName: 'Rosalind Franklin, Watson & Crick',
    scientistId: 'franklin',
    summary: 'Deciphered the double-helix structure of DNA, revealing how genetic code replicates faithfully.',
    detailedText:
      'Franklin’s Photo 51 X-ray diffraction image provided the exact helical geometry enabling Watson and Crick to construct the antiparallel complementary base-pair model (A-T, G-C).',
    significance: 'Unlocked molecular genetics, biotechnology, forensic DNA testing, and modern gene editing.',
    relatedDiscoveryId: 'dna_double_helix',
    icon: 'Layers',
  },
];

export const GREATEST_SCIENTIFIC_THEORIES: FeaturedTheoryItem[] = [
  {
    id: 'general_relativity_theory',
    title: 'General Theory of Relativity',
    discipline: 'Physics & Cosmology',
    proponents: ['Albert Einstein', 'Bernhard Riemann', 'Marcel Grossmann'],
    keyFormula: 'G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}',
    corePrinciple: 'Gravity is not an attractive mechanical force, but the physical geometric curvature of four-dimensional spacetime caused by mass and energy.',
    description:
      'Einstein’s masterpiece unified Newton’s gravitation with Special Relativity. Massive bodies follow geodesics (the straightest paths) through curved spacetime. It predicted gravitational time dilation, black holes, gravitational lensing, and gravitational waves.',
    practicalApplication: 'Essential for GPS satellite clock synchronization (+38 microseconds/day) and astrophysics.',
    icon: 'Sparkles',
  },
  {
    id: 'quantum_field_theory',
    title: 'The Standard Model of Particle Physics',
    discipline: 'Quantum Physics',
    proponents: ['Paul Dirac', 'Richard Feynman', 'Murray Gell-Mann', 'Peter Higgs'],
    keyFormula: '\\mathcal{L}_{\\text{SM}} = -\\frac{1}{4} F_{\\mu\\nu} F^{\\mu\\nu} + i \\bar{\\psi} \\gamma^\\mu D_\\mu \\psi + \\dots',
    corePrinciple: 'All matter is composed of 12 fundamental fermions (quarks and leptons) interacting through 4 force-carrying gauge bosons.',
    description:
      'Combines quantum mechanics, special relativity, and gauge symmetry into the most rigorously tested physical theory in human history, confirmed by the discovery of the Higgs boson at CERN in 2012.',
    practicalApplication: 'Semiconductors, MRI scanning, laser optics, and nuclear fusion research.',
    icon: 'Atom',
  },
  {
    id: 'evolution_natural_selection',
    title: 'Theory of Evolution by Natural Selection',
    discipline: 'Biological Sciences',
    proponents: ['Charles Darwin', 'Alfred Russel Wallace', 'Gregor Mendel'],
    keyFormula: '\\Delta \\bar{w} = \\frac{\\text{Cov}(w, z)}{\\bar{w}} \\quad (\\text{Price Equation})',
    corePrinciple: 'Organisms with heritable variations better adapted to their environment survive and produce more offspring, driving cumulative adaptation.',
    description:
      'Unifies all living organisms into a single universal Tree of Life, explaining the extraordinary anatomical and genetic diversity of Earth’s biosphere through common descent with modification.',
    practicalApplication: 'Tracking antibiotic-resistant bacteria, developing viral vaccines, and agriculture.',
    icon: 'Globe',
  },
  {
    id: 'information_theory_theory',
    title: 'Mathematical Theory of Communication',
    discipline: 'Computer Science & Mathematics',
    proponents: ['Claude Shannon', 'John von Neumann', 'Norbert Wiener'],
    keyFormula: 'C = B \\log_2\\left(1 + \\frac{S}{N}\\right), \\quad H = -\\sum p_i \\log_2(p_i)',
    corePrinciple: 'Information is the resolution of uncertainty; error-free digital communication is achievable up to a fundamental channel capacity limit.',
    description:
      'Claude Shannon quantified human knowledge into discrete bits, establishing that binary digital signals can be compressed and transmitted perfectly across noisy physical media.',
    practicalApplication: 'The entire Internet, 5G wireless broadband, JPEG/MP3 streaming, and deep neural networks.',
    icon: 'Binary',
  },
  {
    id: 'quantum_electrodynamics',
    title: 'Quantum Electrodynamics (QED)',
    discipline: 'Theoretical Physics',
    proponents: ['Richard Feynman', 'Julian Schwinger', 'Sin-Itiro Tomonaga'],
    keyFormula: '\\mathcal{L}_{\\text{QED}} = \\bar{\\psi}(i\\gamma^\\mu D_\\mu - m)\\psi - \\frac{1}{4}F_{\\mu\\nu}F^{\\mu\\nu}',
    corePrinciple: 'Charged particles interact by continuously exchanging virtual photons, governed by the fine structure constant alpha ≈ 1/137.',
    description:
      'The relativistic quantum field theory of electrodynamics, matching experimental measurements of the electron magnetic moment to 12 decimal places—the most accurate scientific theory ever devised.',
    practicalApplication: 'Laser engineering, quantum optics, particle collider detector design.',
    icon: 'Zap',
  },
];

export const KNOWLEDGE_CHALLENGES: KnowledgeChallengeQuestion[] = [
  {
    id: 'qc_1',
    title: 'Zero and Decimal Arithmetic',
    scientistOrTopic: 'Brahmagupta & Aryabhata',
    difficulty: 'easy',
    points: 100,
    question: 'Who was the first mathematician in history to formulate formal arithmetic rules for operations with zero and negative numbers?',
    options: ['Euclid of Alexandria', 'Brahmagupta', 'Isaac Newton', 'René Descartes'],
    correctOptionIndex: 1,
    explanation: 'In his 628 CE treatise Brahmasphutasiddhanta, Brahmagupta established that 0 + a = a, 0 * a = 0, and that negative times negative equals positive.',
    historicalContext: 'Written in Rajasthan, India, during the 7th century, introducing the rules of zero that were later translated into Arabic in Baghdad.',
  },
  {
    id: 'qc_2',
    title: 'The Photoelectric Effect',
    scientistOrTopic: 'Albert Einstein',
    difficulty: 'easy',
    points: 100,
    question: 'For which groundbreaking discovery was Albert Einstein officially awarded the 1921 Nobel Prize in Physics?',
    options: ['General Theory of Relativity', 'Mass-Energy Equivalence (E = mc²)', 'The Law of the Photoelectric Effect', 'Brownian Motion'],
    correctOptionIndex: 2,
    explanation: 'Although famous for relativity, Einstein won the 1921 Nobel Prize specifically for proving that light consists of discrete quantized packets (photons) that eject electrons from metals.',
    historicalContext: 'Published in his 1905 Annus Mirabilis, triggering the quantum mechanics revolution.',
  },
  {
    id: 'qc_3',
    title: 'The First Computer Algorithm',
    scientistOrTopic: 'Ada Lovelace',
    difficulty: 'medium',
    points: 150,
    question: 'What mathematical sequence did Ada Lovelace’s famous 1843 computer algorithm compute for Charles Babbage’s Analytical Engine?',
    options: ['Fibonacci Numbers', 'Bernoulli Numbers', 'Prime Numbers', 'Pi Digits'],
    correctOptionIndex: 1,
    explanation: 'In "Note G" appended to her 1843 translation, Lovelace wrote a complete step-by-step algorithm to compute Bernoulli numbers, recognized as the world’s first published computer program.',
    historicalContext: 'Lovelace foresaw that computers could manipulate symbols representing music and language, not just arithmetic numbers.',
  },
  {
    id: 'qc_4',
    title: 'Double Nobel Honors',
    scientistOrTopic: 'Marie Curie',
    difficulty: 'medium',
    points: 150,
    question: 'Marie Curie remains the only person in history to win Nobel Prizes in two different scientific fields. What were those two fields?',
    options: ['Physics and Medicine', 'Physics and Chemistry', 'Chemistry and Medicine', 'Physics and Peace'],
    correctOptionIndex: 1,
    explanation: 'Curie won the 1903 Nobel Prize in Physics (for joint research on radiation) and the 1911 Nobel Prize in Chemistry (for the discovery of Radium and Polonium).',
    historicalContext: 'Her daughter Irène Joliot-Curie also won the Nobel Prize in Chemistry in 1935, creating the most decorated family in Nobel history.',
  },
  {
    id: 'qc_5',
    title: 'The Chandrasekhar Limit',
    scientistOrTopic: 'Subrahmanyan Chandrasekhar',
    difficulty: 'hard',
    points: 200,
    question: 'What is the maximum mass threshold calculated by Subrahmanyan Chandrasekhar beyond which a white dwarf star must collapse into a neutron star or black hole?',
    options: ['0.8 Solar Masses', '1.44 Solar Masses', '3.0 Solar Masses', '5.5 Solar Masses'],
    correctOptionIndex: 1,
    explanation: 'The Chandrasekhar Limit is approximately 1.44 solar masses (M_Ch ≈ 1.44 M_sun), determined by relativistic electron degeneracy pressure.',
    historicalContext: 'Chandrasekhar calculated this at age 19 on a steamship voyage from India to England in 1930, winning the 1983 Nobel Prize in Physics.',
  },
  {
    id: 'qc_6',
    title: 'Photo 51 & DNA',
    scientistOrTopic: 'Rosalind Franklin',
    difficulty: 'medium',
    points: 150,
    question: 'What critical experimental technique did Rosalind Franklin use to capture Photo 51, revealing the double-helix geometry of DNA?',
    options: ['Electron Microscopy', 'X-ray Crystallography', 'Nuclear Magnetic Resonance', 'Fluorescence Spectroscopy'],
    correctOptionIndex: 1,
    explanation: 'Franklin and Raymond Gosling captured Photo 51 in May 1952 using high-resolution X-ray diffraction of hydrated B-DNA fibers over 60 hours of beam exposure.',
    historicalContext: 'Her precise measurements of the 34 Å helical pitch and outward phosphate backbone were indispensable to Watson and Crick’s model.',
  },
  {
    id: 'qc_7',
    title: 'The Universal Turing Machine',
    scientistOrTopic: 'Alan Turing',
    difficulty: 'hard',
    points: 200,
    question: 'What famous theoretical problem did Alan Turing prove is undecidable, showing that no computer program can predict if an arbitrary program will ever terminate?',
    options: ['The Halting Problem', 'The Traveling Salesperson Problem', 'The Twin Prime Conjecture', 'The Basel Problem'],
    correctOptionIndex: 0,
    explanation: 'Turing proved that the Halting Problem is fundamentally undecidable using a diagonal argument, showing that no general algorithm can ever decide if every program will finish executing.',
    historicalContext: 'Published in 1936 in On Computable Numbers, resolving David Hilbert’s Entscheidungsproblem.',
  },
  {
    id: 'qc_8',
    title: 'The Raman Effect',
    scientistOrTopic: 'C.V. Raman',
    difficulty: 'easy',
    points: 100,
    question: 'What physical phenomenon did Sir C.V. Raman discover on February 28, 1928, leading to India’s first Nobel Prize in science?',
    options: ['Thermal Convection', 'Inelastic Light Scattering with Wavelength Shift', 'Superconductivity', 'Photoelectric Emission'],
    correctOptionIndex: 1,
    explanation: 'Raman discovered that when light passes through a transparent liquid or gas, a small fraction of the scattered light changes wavelength due to molecular vibrational energy exchange.',
    historicalContext: 'India celebrates National Science Day every year on February 28 in honor of this discovery.',
  },
];
