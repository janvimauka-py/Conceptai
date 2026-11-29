export interface ScientistProfile {
  id: string;
  name: string;
  fullName?: string;
  lifespan: string;
  birthYear: number;
  deathYear?: number;
  nationality: string;
  field: string[];
  avatarIcon: string; // Lucide icon or initials badge
  tagline: string;
  biography: string;
  majorDiscoveries: string[];
  keyEquations: string[];
  famousExperiments: string[];
  modernApplications: string[];
  relatedScientists: string[];
  recommendedLectures: Array<{
    title: string;
    speakerOrHost: string;
    url: string;
    platform: string;
  }>;
}

export const SCIENTISTS_CATALOG: ScientistProfile[] = [
  {
    id: 'einstein',
    name: 'Albert Einstein',
    fullName: 'Albert Einstein',
    lifespan: '1879 – 1955',
    birthYear: 1879,
    deathYear: 1955,
    nationality: 'German / Swiss / American',
    field: ['Theoretical Physics', 'Cosmology'],
    avatarIcon: 'Sparkles',
    tagline: 'Rewrote our understanding of space, time, gravity, and the quantum nature of light.',
    biography:
      'Albert Einstein revolutionized physics in his 1905 "Annus Mirabilis" by proposing Special Relativity, the Photoelectric Effect (proving light quantization), and Brownian motion. In 1915, he completed General Relativity, showing that gravity is the geometric curvature of spacetime caused by mass and energy.',
    majorDiscoveries: [
      'Special Theory of Relativity (1905)',
      'Photoelectric Effect & Light Quanta (1905, Nobel Prize 1921)',
      'Mass-Energy Equivalence: E = mc² (1905)',
      'General Theory of Relativity & Spacetime Curvature (1915)',
      'Bose-Einstein Condensate theory (with S.N. Bose, 1924)',
    ],
    keyEquations: [
      'E = m * c^2',
      'G_mu_nu + Lambda * g_mu_nu = (8 * pi * G / c^4) * T_mu_nu',
      'E_k_max = h * f - Phi',
      'gamma = 1 / sqrt(1 - v^2/c^2)',
    ],
    famousExperiments: [
      'Brownian Motion mathematical validation of atomic reality',
      'Thought experiments: Riding a light beam, the accelerating elevator in space',
      '1919 Arthur Eddington Solar Eclipse gravitational light deflection test',
    ],
    modernApplications: [
      'Global Positioning System (GPS) satellite relativistic clock synchronization',
      'Solar panels and photodetectors based on photoelectric effect',
      'Nuclear power generation and PET medical imaging',
      'LIGO gravitational wave astronomy',
    ],
    relatedScientists: ['Isaac Newton', 'Max Planck', 'Niels Bohr', 'Satyendra Nath Bose', 'Arthur Eddington'],
    recommendedLectures: [
      {
        title: 'Einstein’s General Relativity and Gravitational Waves',
        speakerOrHost: 'MIT OpenCourseWare (Prof. Scott Hughes)',
        url: 'https://ocw.mit.edu',
        platform: 'MIT OCW',
      },
      {
        title: 'The Geometry of Spacetime and General Relativity',
        speakerOrHost: 'PBS Space Time',
        url: 'https://www.youtube.com/@pbsspacetime',
        platform: 'YouTube',
      },
    ],
  },
  {
    id: 'newton',
    name: 'Isaac Newton',
    fullName: 'Sir Isaac Newton',
    lifespan: '1643 – 1727',
    birthYear: 1643,
    deathYear: 1727,
    nationality: 'English',
    field: ['Classical Mechanics', 'Mathematics', 'Optics'],
    avatarIcon: 'Orbit',
    tagline: 'Father of modern classical physics and co-inventor of infinitesimal calculus.',
    biography:
      'Isaac Newton formulated the three universal laws of motion and the universal law of gravitation in his masterpiece Philosophiæ Naturalis Principia Mathematica (1687). He co-invented infinitesimal calculus, built the first practical reflecting telescope, and demonstrated that white light is composed of a rainbow spectrum.',
    majorDiscoveries: [
      'Three Universal Laws of Motion (Inertia, F=ma, Action-Reaction)',
      'Universal Law of Gravitation (Inverse-square law)',
      'Infinitesimal Calculus (fluxions)',
      'Dispersion of light through prisms & Newtonian reflecting telescope',
      'Newton’s Law of Cooling',
    ],
    keyEquations: [
      'F_net = m * a',
      'F = G * (m1 * m2) / r^2',
      'p = m * v',
      'v^2 = u^2 + 2as',
    ],
    famousExperiments: [
      'Crucial prism optical experiment splitting and recombining sunlight colors',
      'Newton’s cradle demonstrating conservation of momentum and energy',
      'Newton’s bucket experiment on absolute rotational motion',
    ],
    modernApplications: [
      'Orbital trajectory planning for rocket launches and satellite missions',
      'Structural engineering of skyscrapers, bridges, and tunnels',
      'Automotive crash dynamics and safety systems',
      'Reflecting astronomical observatories',
    ],
    relatedScientists: ['Galileo Galilei', 'Johannes Kepler', 'Gottfried Wilhelm Leibniz', 'Robert Hooke'],
    recommendedLectures: [
      {
        title: 'Classical Mechanics: Newton’s Laws',
        speakerOrHost: 'Prof. Walter Lewin (MIT 8.01)',
        url: 'https://ocw.mit.edu',
        platform: 'MIT OCW',
      },
      {
        title: 'Essence of Calculus: Newton’s Derivative',
        speakerOrHost: '3Blue1Brown',
        url: 'https://www.youtube.com/c/3blue1brown',
        platform: 'YouTube',
      },
    ],
  },
  {
    id: 'schrodinger',
    name: 'Erwin Schrödinger',
    fullName: 'Erwin Rudolf Josef Alexander Schrödinger',
    lifespan: '1887 – 1961',
    birthYear: 1887,
    deathYear: 1961,
    nationality: 'Austrian',
    field: ['Quantum Mechanics', 'Theoretical Physics'],
    avatarIcon: 'Atom',
    tagline: 'Formulated the wave equation that governs the quantum realm.',
    biography:
      'Erwin Schrödinger founded wave mechanics in 1926 by formulating the non-relativistic wave equation that bears his name. He was awarded the 1933 Nobel Prize in Physics (shared with Dirac) and later penned the influential book "What is Life?", which inspired the discovery of the DNA double helix.',
    majorDiscoveries: [
      'Schrödinger Wave Equation (Time-dependent & Time-independent)',
      'Equivalence of wave mechanics and Heisenberg matrix mechanics',
      'Schrödinger’s Cat thought experiment on quantum superposition',
      'Color perception and colorimetry metrics',
    ],
    keyEquations: [
      'i * hbar * (d_psi / dt) = H_hat * psi',
      'H_hat * psi = E * psi',
      'P(x) = |psi(x)|^2',
    ],
    famousExperiments: [
      'Schrödinger’s Cat paradox illustrating quantum decoherence and measurement problem',
      'Exact analytical solution of the hydrogen atom energy quantization and orbital shapes',
    ],
    modernApplications: [
      'Semiconductor microchip transistor design and bandgap engineering',
      'Quantum chemistry software for pharmaceutical drug design (DFT)',
      'Qubit design in superconducting quantum computers',
    ],
    relatedScientists: ['Werner Heisenberg', 'Louis de Broglie', 'Max Born', 'Paul Dirac', 'Niels Bohr'],
    recommendedLectures: [
      {
        title: 'Quantum Physics I: The Schrödinger Wave Equation',
        speakerOrHost: 'Prof. Barton Zwiebach (MIT 8.04)',
        url: 'https://ocw.mit.edu',
        platform: 'MIT OCW',
      },
    ],
  },
  {
    id: 'heisenberg',
    name: 'Werner Heisenberg',
    fullName: 'Werner Karl Heisenberg',
    lifespan: '1901 – 1976',
    birthYear: 1901,
    deathYear: 1976,
    nationality: 'German',
    field: ['Quantum Mechanics', 'Nuclear Physics'],
    avatarIcon: 'EyeOff',
    tagline: 'Pioneered quantum matrix mechanics and the fundamental Uncertainty Principle.',
    biography:
      'Werner Heisenberg created quantum mechanics in its matrix form in 1925 while recuperating on the island of Heligoland. In 1927, he published his celebrated Uncertainty Principle, establishing that complementary physical variables cannot be simultaneously known with infinite precision. He received the 1932 Nobel Prize in Physics.',
    majorDiscoveries: [
      'Matrix Mechanics formulation of quantum theory (1925)',
      'Heisenberg Uncertainty Principle (1927)',
      'Isospin concept in nuclear physics',
      'Ferromagnetism quantum exchange interaction model',
    ],
    keyEquations: [
      'Delta_x * Delta_p >= hbar / 2',
      'Delta_E * Delta_t >= hbar / 2',
      '[x_hat, p_hat] = i * hbar',
    ],
    famousExperiments: [
      'Heisenberg microscope thought experiment showing photon measurement kick',
      'Heligoland matrix mechanics derivation of hydrogen spectral frequencies',
    ],
    modernApplications: [
      'Atomic force microscopy and scanning tunneling microscopes',
      'Zero-point energy calculations in nanotechnology and Casimir effect',
      'Quantum cryptography and noise limits in laser detectors',
    ],
    relatedScientists: ['Niels Bohr', 'Erwin Schrödinger', 'Max Born', 'Wolfgang Pauli'],
    recommendedLectures: [
      {
        title: 'The Heisenberg Uncertainty Principle Explained Visually',
        speakerOrHost: '3Blue1Brown',
        url: 'https://www.youtube.com/c/3blue1brown',
        platform: 'YouTube',
      },
    ],
  },
  {
    id: 'planck',
    name: 'Max Planck',
    fullName: 'Max Karl Ernst Ludwig Planck',
    lifespan: '1858 – 1947',
    birthYear: 1858,
    deathYear: 1947,
    nationality: 'German',
    field: ['Quantum Physics', 'Thermodynamics'],
    avatarIcon: 'Flame',
    tagline: 'The originator of quantum theory through the discovery of energy quanta.',
    biography:
      'Max Planck solved the ultraviolet catastrophe of blackbody radiation in 1900 by proposing that energy is emitted and absorbed only in discrete packets called quanta (E = hf). This revolutionary discovery birthed 20th-century quantum physics and earned Planck the 1918 Nobel Prize in Physics.',
    majorDiscoveries: [
      'Planck’s Law of Blackbody Radiation (1900)',
      'Planck’s Constant (h = 6.626e-34 J·s)',
      'Planck units of natural length, time, mass, and temperature',
      'Resolution of the ultraviolet catastrophe',
    ],
    keyEquations: [
      'E = h * f',
      'B_lambda(T) = (2*h*c^2 / lambda^5) / (exp(h*c / (lambda*k_B*T)) - 1)',
      'l_p = sqrt(hbar * G / c^3)',
    ],
    famousExperiments: [
      'Precision spectroradiometric measurements of blackbody radiation cavity ovens in Berlin',
    ],
    modernApplications: [
      'Thermal imaging infrared cameras and night-vision systems',
      'Solar photovoltaic energy conversion optimization',
      'Cosmic Microwave Background (CMB) thermal spectrum analysis',
    ],
    relatedScientists: ['Albert Einstein', 'Ludwig Boltzmann', 'Wilhelm Wien', 'Niels Bohr'],
    recommendedLectures: [
      {
        title: 'Blackbody Radiation and Planck’s Quantum Hypothesis',
        speakerOrHost: 'MIT OpenCourseWare (Physics 8.04)',
        url: 'https://ocw.mit.edu',
        platform: 'MIT OCW',
      },
    ],
  },
  {
    id: 'bohr',
    name: 'Niels Bohr',
    fullName: 'Niels Henrik David Bohr',
    lifespan: '1885 – 1962',
    birthYear: 1885,
    deathYear: 1962,
    nationality: 'Danish',
    field: ['Atomic Physics', 'Quantum Theory'],
    avatarIcon: 'CircleDot',
    tagline: 'Architect of the quantum model of the atom and Copenhagen interpretation.',
    biography:
      'Niels Bohr created the first quantum model of the atom in 1913, proposing that electrons inhabit quantized circular orbits and emit light only when jumping between levels. Bohr founded the Institute of Theoretical Physics in Copenhagen and shaped the Copenhagen interpretation of quantum mechanics, winning the 1922 Nobel Prize in Physics.',
    majorDiscoveries: [
      'Bohr Atomic Model of Hydrogen with quantized angular momentum (1913)',
      'Principle of Complementarity (wave and particle aspects are complementary)',
      'Liquid drop model of the atomic nucleus (explaining nuclear fission)',
      'Compound nucleus reaction theory',
    ],
    keyEquations: [
      'L = n * hbar',
      'E_n = -13.6 eV / n^2',
      '1 / lambda = R_H * (1/n1^2 - 1/n2^2)',
    ],
    famousExperiments: [
      'Calculation of hydrogen Balmer emission spectral series matching spectroscopic data',
      'Historic debates with Albert Einstein at the Solvay Conferences (1927–1930)',
    ],
    modernApplications: [
      'Atomic clocks providing the global standard for the international second',
      'LED lighting and solid-state laser wavelength tuning',
      'Mass spectrometry and fluorescent chemical detection',
    ],
    relatedScientists: ['Ernest Rutherford', 'Albert Einstein', 'Werner Heisenberg', 'Wolfgang Pauli'],
    recommendedLectures: [
      {
        title: 'The Bohr Model and Electron Transitions',
        speakerOrHost: 'Khan Academy Physics',
        url: 'https://www.khanacademy.org',
        platform: 'Khan Academy',
      },
    ],
  },
  {
    id: 'faraday',
    name: 'Michael Faraday',
    fullName: 'Michael Faraday',
    lifespan: '1791 – 1867',
    birthYear: 1791,
    deathYear: 1867,
    nationality: 'English',
    field: ['Electromagnetism', 'Electrochemistry'],
    avatarIcon: 'Zap',
    tagline: 'Self-taught genius who discovered electromagnetic induction and built the electric motor.',
    biography:
      'Michael Faraday was one of the most prolific experimentalists in scientific history. Rising from apprentice bookbinder to Director of the Royal Institution, he discovered electromagnetic induction, invented the electric motor and dynamo, established the laws of electrolysis, and introduced the concept of physical magnetic field lines.',
    majorDiscoveries: [
      'Electromagnetic Induction (1831)',
      'First Electric Motor (homopolar motor, 1821) and Electric Generator (dynamo)',
      'Faraday’s Laws of Electrolysis',
      'Faraday Cage electrostatic shielding',
      'Faraday Effect (magnetic rotation of polarized light, linking magnetism to light)',
    ],
    keyEquations: [
      'EMF = -dPhi_B / dt',
      'm_deposited = (Q * M) / (F_constant * z)',
    ],
    famousExperiments: [
      'Moving a permanent magnet through a copper coil to induce instantaneous electric current',
      'Faraday ice pail electrostatic charge distribution experiment',
      'Christmas Lectures at the Royal Institution (Chemical History of a Candle)',
    ],
    modernApplications: [
      'All modern electric power generation (turbines, generators)',
      'Transformers stepping voltages up and down across the electrical grid',
      'Induction cooking hobs and wireless phone charging',
      'Faraday cages protecting aircraft and data servers from lightning and EMP',
    ],
    relatedScientists: ['James Clerk Maxwell', 'Humphry Davy', 'André-Marie Ampère', 'Nikola Tesla'],
    recommendedLectures: [
      {
        title: 'Electromagnetic Induction and Faraday’s Law',
        speakerOrHost: 'Prof. Walter Lewin (MIT Physics 8.02)',
        url: 'https://ocw.mit.edu',
        platform: 'MIT OCW',
      },
    ],
  },
  {
    id: 'maxwell',
    name: 'James Clerk Maxwell',
    fullName: 'James Clerk Maxwell',
    lifespan: '1831 – 1879',
    birthYear: 1831,
    deathYear: 1879,
    nationality: 'Scottish',
    field: ['Electromagnetism', 'Thermodynamics', 'Color Theory'],
    avatarIcon: 'Radio',
    tagline: 'Unified electricity, magnetism, and light into one electromagnetic theory.',
    biography:
      'James Clerk Maxwell achieved the second great unification in physics (after Newton) by uniting electricity, magnetism, and light into four coupled partial differential equations in 1865. He also developed the Maxwell-Boltzmann kinetic distribution of gases and created the first durable color photograph.',
    majorDiscoveries: [
      'Maxwell’s Four Equations of Electromagnetism (1865)',
      'Discovery that light is an electromagnetic wave traveling at speed c',
      'Maxwell-Boltzmann distribution of molecular velocities in gases',
      'Theoretical proof that Saturn’s rings are composed of independent particles',
      'Three-color additive photography principle (1861)',
    ],
    keyEquations: [
      'div(E) = rho / epsilon_0',
      'div(B) = 0',
      'curl(E) = -dB / dt',
      'curl(B) = mu_0 * J + mu_0 * epsilon_0 * (dE / dt)',
      'c = 1 / sqrt(mu_0 * epsilon_0)',
    ],
    famousExperiments: [
      'Demonstration of the first durable color photograph (tartan ribbon) using red, green, blue filters',
      'Mathematical derivation predicting radio waves 22 years before Heinrich Hertz produced them',
    ],
    modernApplications: [
      'All radio, TV, radar, Wi-Fi, satellite, and mobile phone telecommunications',
      'Fiber-optic internet backbone cables',
      'Microwave ovens and radar weather tracking',
    ],
    relatedScientists: ['Michael Faraday', 'Ludwig Boltzmann', 'Heinrich Hertz', 'Oliver Heaviside', 'Albert Einstein'],
    recommendedLectures: [
      {
        title: 'Maxwell’s Equations and Electromagnetic Waves',
        speakerOrHost: 'MIT OpenCourseWare (Prof. Walter Lewin)',
        url: 'https://ocw.mit.edu',
        platform: 'MIT OCW',
      },
    ],
  },
  {
    id: 'galileo',
    name: 'Galileo Galilei',
    fullName: 'Galileo Galilei',
    lifespan: '1564 – 1642',
    birthYear: 1564,
    deathYear: 1642,
    nationality: 'Italian',
    field: ['Astronomy', 'Physics', 'Kinematics'],
    avatarIcon: 'Telescope',
    tagline: 'Father of modern observational astronomy and the experimental scientific method.',
    biography:
      'Galileo Galilei pioneered modern observational astronomy by turning his improved telescope toward the heavens, discovering Jupiter’s four largest moons, the phases of Venus, lunar craters, and sunspots. His systematic experiments with rolling balls on inclined planes established the laws of kinematics and the principle of inertia.',
    majorDiscoveries: [
      'Four largest moons of Jupiter (Io, Europa, Ganymede, Callisto, 1610)',
      'Phases of Venus confirming the heliocentric Copernican model',
      'Law of Falling Bodies (all objects accelerate at the same rate in vacuum)',
      'Isochronism of the pendulum for timekeeping',
      'Galilean Relativity (laws of physics are invariant in uniformly moving frames)',
    ],
    keyEquations: [
      's = 0.5 * g * t^2',
      'T_pendulum = 2 * pi * sqrt(L / g)',
      "x' = x - v * t",
    ],
    famousExperiments: [
      'Inclined plane rolling brass balls with water clocks to measure quadratic distance vs time',
      'Observations of Jupiter’s moons disproving that all celestial bodies orbit the Earth',
    ],
    modernApplications: [
      'Gravitational acceleration calibration in civil construction',
      'Optical telescopes and binoculars',
      'Pendulum clocks and inertial navigation systems',
    ],
    relatedScientists: ['Nicolaus Copernicus', 'Johannes Kepler', 'Isaac Newton'],
    recommendedLectures: [
      {
        title: 'Galileo’s Revolutionary Physics and Astronomy',
        speakerOrHost: 'CrashCourse History of Science',
        url: 'https://www.youtube.com',
        platform: 'YouTube',
      },
    ],
  },
  {
    id: 'curie',
    name: 'Marie Curie',
    fullName: 'Marie Salomea Skłodowska-Curie',
    lifespan: '1867 – 1934',
    birthYear: 1867,
    deathYear: 1934,
    nationality: 'Polish / French',
    field: ['Radiochemistry', 'Nuclear Physics'],
    avatarIcon: 'ShieldAlert',
    tagline: 'Pioneer of radioactivity; first person to win two Nobel Prizes in two different scientific fields.',
    biography:
      'Marie Curie conducted pioneering research on radioactivity, a term she coined. Overcoming extreme gender barriers and poverty, she isolated two new radioactive elements—Polonium and Radium—developed mobile X-ray units for World War I field hospitals, and won the 1903 Nobel Prize in Physics and the 1911 Nobel Prize in Chemistry.',
    majorDiscoveries: [
      'Discovery and isolation of Polonium and Radium (1898)',
      'Coined the term "Radioactivity" and proved it is an atomic property',
      'Techniques for isolating radioactive isotopes from pitchblende ore',
      'Development of mobile radiography "Little Curies" during World War I',
    ],
    keyEquations: [
      'N(t) = N_0 * exp(-lambda * t)',
      'Activity A = -dN / dt = lambda * N',
    ],
    famousExperiments: [
      'Processing tons of pitchblende uranium ore by hand to isolate decigrams of pure Radium chloride',
      'Piezoelectric electrometer measurements of ionizing radiation in air',
    ],
    modernApplications: [
      'Radiation oncology cancer therapy (Brachytherapy and external beam radiation)',
      'Medical X-ray and CT imaging technologies',
      'Industrial non-destructive radiographic testing of metals and welds',
    ],
    relatedScientists: ['Pierre Curie', 'Henri Becquerel', 'Ernest Rutherford', 'Irène Joliot-Curie'],
    recommendedLectures: [
      {
        title: 'The Extraordinary Life and Science of Marie Curie',
        speakerOrHost: 'Royal Institution of Great Britain',
        url: 'https://www.youtube.com/@TheRoyalInstitution',
        platform: 'YouTube',
      },
    ],
  },
  {
    id: 'feynman',
    name: 'Richard Feynman',
    fullName: 'Richard Phillips Feynman',
    lifespan: '1918 – 1988',
    birthYear: 1918,
    deathYear: 1988,
    nationality: 'American',
    field: ['Quantum Electrodynamics (QED)', 'Particle Physics'],
    avatarIcon: 'Lightbulb',
    tagline: 'The Great Explainer: revolutionized quantum electrodynamics with Feynman diagrams.',
    biography:
      'Richard Feynman reformulated Quantum Electrodynamics (QED) using path integrals and intuitive space-time pictorial diagrams (Feynman diagrams), sharing the 1965 Nobel Prize in Physics with Schwinger and Tomonaga. He proposed the concept of quantum computing in 1981, pioneered nanotechnology, and famously investigated the Challenger space shuttle disaster.',
    majorDiscoveries: [
      'Quantum Electrodynamics (QED) path integral formulation and Feynman Diagrams (1948)',
      'Parton model of hadrons inside high-energy proton collisions',
      'Superfluidity theory of liquid Helium-4',
      'First proposal of Quantum Computing ("Simulating Physics with Computers", 1981)',
      'Vision of Nanotechnology ("There’s Plenty of Room at the Bottom", 1959)',
    ],
    keyEquations: [
      'K(x_b, t_b; x_a, t_a) = Integral D[x(t)] * exp(i * S[x(t)] / hbar)',
      'S = Integral L dt',
    ],
    famousExperiments: [
      'Demonstrating Challenger O-ring rubber elasticity loss in ice water live on national television (1986)',
      'Manhattan Project computational neutron diffusion calculations at Los Alamos',
    ],
    modernApplications: [
      'High-energy particle physics scattering cross-section calculations at CERN LHC',
      'Quantum computing processor architectures (Google Sycamore, IBM Quantum)',
      'Nanotechnology and molecular self-assembly manufacturing',
    ],
    relatedScientists: ['Julian Schwinger', 'Sin-Itiro Tomonaga', 'Freeman Dyson', 'Murray Gell-Mann'],
    recommendedLectures: [
      {
        title: 'The Character of Physical Law (The Messenger Lectures, Cornell 1964)',
        speakerOrHost: 'Richard Feynman (BBC / Project Tuva)',
        url: 'https://www.feynmanlectures.caltech.edu',
        platform: 'Feynman Lectures',
      },
    ],
  },
  {
    id: 'de_broglie',
    name: 'Louis de Broglie',
    fullName: 'Louis-Victor Pierre Raymond de Broglie',
    lifespan: '1892 – 1987',
    birthYear: 1892,
    deathYear: 1987,
    nationality: 'French',
    field: ['Quantum Mechanics', 'Theoretical Physics'],
    avatarIcon: 'Waves',
    tagline: 'Proposed that all matter possesses wave properties, unlocking quantum mechanics.',
    biography:
      'Louis de Broglie revolutionized physics in his 1924 doctoral thesis by hypothesizing that if light waves can behave like particles (photons), then material particles like electrons must also possess wave-like properties with a wavelength inversely proportional to their momentum. He won the 1929 Nobel Prize in Physics.',
    majorDiscoveries: [
      'Matter Wave Hypothesis (Wave-Particle Duality for matter, 1924)',
      'de Broglie Wavelength formula: lambda = h / p',
      'Pilot wave interpretation (de Broglie-Bohm mechanics)',
    ],
    keyEquations: [
      'lambda = h / p = h / (m * v)',
      'f = E / h',
      'hbar * k = p',
    ],
    famousExperiments: [
      '1927 Davisson-Germer electron diffraction experiment confirming matter waves through nickel crystals',
      'George Paget Thomson electron diffraction through thin metal foils',
    ],
    modernApplications: [
      'Transmission Electron Microscopes (TEM) resolving single atomic lattices',
      'Neutron scattering diffraction in materials science and crystallography',
      'Cold-atom de Broglie interferometry for ultrasensitive gravimeters',
    ],
    relatedScientists: ['Albert Einstein', 'Erwin Schrödinger', 'Clinton Davisson', 'Max Born'],
    recommendedLectures: [
      {
        title: 'Wave-Particle Duality and the de Broglie Wavelength',
        speakerOrHost: 'MIT OpenCourseWare (Physics 8.04)',
        url: 'https://ocw.mit.edu',
        platform: 'MIT OCW',
      },
    ],
  },
  {
    id: 'dirac',
    name: 'Paul Dirac',
    fullName: 'Paul Adrien Maurice Dirac',
    lifespan: '1902 – 1984',
    birthYear: 1902,
    deathYear: 1984,
    nationality: 'British',
    field: ['Quantum Mechanics', 'Quantum Field Theory'],
    avatarIcon: 'Binary',
    tagline: 'Formulated the relativistic Dirac equation and predicted the existence of antimatter.',
    biography:
      'Paul Dirac unified quantum mechanics with special relativity in 1928 by discovering the Dirac Equation for the electron. The equation naturally explained electron spin and predicted negative-energy states that Dirac interpreted as antimatter (positrons, discovered in 1932). He shared the 1933 Nobel Prize in Physics with Schrödinger.',
    majorDiscoveries: [
      'Relativistic Dirac Equation for fermions (1928)',
      'Theoretical prediction of Antimatter (Positron)',
      'Bra-Ket notation <bra|ket> for quantum state vectors',
      'Fermi-Dirac Statistics governing electrons in solids (with Fermi, 1926)',
      'Theoretical magnetic monopole existence condition',
    ],
    keyEquations: [
      '(i * gamma^mu * partial_mu - m) * psi = 0',
      '<phi|psi> = scalar product',
      'f(E) = 1 / (exp((E - E_F) / (k_B * T)) + 1)',
    ],
    famousExperiments: [
      'Carl Anderson’s 1932 cloud chamber cosmic ray experiment discovering Dirac’s predicted positron',
    ],
    modernApplications: [
      'Positron Emission Tomography (PET scans) for cancer diagnosis',
      'Semiconductor Fermi levels determining silicon transistor conductivity',
      'Graphene relativistic Dirac cone electronic properties',
    ],
    relatedScientists: ['Erwin Schrödinger', 'Werner Heisenberg', 'Enrico Fermi', 'Wolfgang Pauli'],
    recommendedLectures: [
      {
        title: 'The Beauty of the Dirac Equation and Antimatter',
        speakerOrHost: 'PBS Space Time',
        url: 'https://www.youtube.com/@pbsspacetime',
        platform: 'YouTube',
      },
    ],
  },
  {
    id: 'noether',
    name: 'Emmy Noether',
    fullName: 'Amalie Emmy Noether',
    lifespan: '1882 – 1935',
    birthYear: 1882,
    deathYear: 1935,
    nationality: 'German',
    field: ['Mathematical Physics', 'Abstract Algebra'],
    avatarIcon: 'Maximize2',
    tagline: 'Discovered that every continuous symmetry of nature yields a conservation law.',
    biography:
      'Emmy Noether was described by Albert Einstein as the most significant creative mathematical genius since women were admitted to higher education. In 1915, she formulated Noether’s Theorem, establishing that every continuous mathematical symmetry of an action yields a corresponding physical conservation law.',
    majorDiscoveries: [
      'Noether’s Theorem (1915): Time invariance -> Conservation of Energy; Space translation -> Conservation of Momentum; Rotational symmetry -> Conservation of Angular Momentum; Gauge symmetry -> Conservation of Electric Charge',
      'Foundations of Modern Abstract Ring and Ideal Theory in Mathematics (Noetherian Rings)',
    ],
    keyEquations: [
      'partial_mu * j^mu = 0 (Conserved Noether Current)',
      'Q = Integral j^0 d^3x = Constant',
    ],
    famousExperiments: [
      'Mathematical proof resolving Einstein’s energy conservation dilemma in curved General Relativity',
    ],
    modernApplications: [
      'Modern gauge theories of the Standard Model (U(1), SU(2), SU(3))',
      'Topological insulators and quantum Hall effect physics',
      'Computational simulation stability in molecular dynamics and aerospace CAD',
    ],
    relatedScientists: ['Albert Einstein', 'David Hilbert', 'Felix Klein', 'Hermann Weyl'],
    recommendedLectures: [
      {
        title: 'Noether’s Theorem: The Most Beautiful Idea in Physics',
        speakerOrHost: 'Veritasium',
        url: 'https://www.youtube.com/@veritasium',
        platform: 'YouTube',
      },
    ],
  },
  {
    id: 'tesla',
    name: 'Nikola Tesla',
    fullName: 'Nikola Tesla',
    lifespan: '1856 – 1943',
    birthYear: 1856,
    deathYear: 1943,
    nationality: 'Serbian / American',
    field: ['Electrical Engineering', 'Electromagnetism'],
    avatarIcon: 'ZapOff',
    tagline: 'Visionary engineer who electrified the world with polyphase AC electrical systems.',
    biography:
      'Nikola Tesla designed the polyphase alternating current (AC) electricity supply system, the AC induction motor, and high-frequency resonant transformers (Tesla coil). His patents formed the basis of the modern electrical power grid and wireless radio transmission.',
    majorDiscoveries: [
      'Polyphase Alternating Current (AC) distribution system and transformers',
      'AC Induction Motor without commutators or brushes (1887)',
      'Tesla Coil resonant transformer for high-voltage high-frequency electricity',
      'Radio remote control boat demonstration (teleautomaton, 1898)',
      'Early investigation of X-rays and wireless resonant power transfer',
    ],
    keyEquations: [
      'omega_resonant = 1 / sqrt(L * C)',
      'V_out / V_in = N_secondary / N_primary',
      'P = V_rms * I_rms * cos(phi)',
    ],
    famousExperiments: [
      'Niagara Falls 1896 first commercial polyphase AC hydroelectric power station supplying Buffalo, NY',
      'Madison Square Garden 1898 radio-controlled robotic boat demonstration',
      'High-voltage artificial lightning discharges in Colorado Springs laboratory',
    ],
    modernApplications: [
      'Global 3-phase AC high-voltage transmission grid (50Hz / 60Hz)',
      'Electric vehicle drive induction motors (Tesla Model S/X)',
      'Wireless inductive charging pads for smartphones and EVs',
      'Radio frequency tuned antennas and wireless communication transmitters',
    ],
    relatedScientists: ['Michael Faraday', 'Thomas Edison', 'George Westinghouse', 'Guglielmo Marconi'],
    recommendedLectures: [
      {
        title: 'How Alternating Current (AC) Won the War of Currents',
        speakerOrHost: 'CrashCourse Engineering',
        url: 'https://www.youtube.com',
        platform: 'YouTube',
      },
    ],
  },
  {
    id: 'bose',
    name: 'Satyendra Nath Bose',
    fullName: 'Satyendra Nath Bose',
    lifespan: '1894 – 1974',
    birthYear: 1894,
    deathYear: 1974,
    nationality: 'Indian',
    field: ['Quantum Statistics', 'Theoretical Physics'],
    avatarIcon: 'Layers',
    tagline: 'Pioneered quantum statistics and predicted the Bose-Einstein Condensate; Bosons are named in his honor.',
    biography:
      'Satyendra Nath Bose derived Planck’s blackbody radiation law without using classical electrodynamics, treating photons as indistinguishable quantum particles. He sent his 1924 paper to Albert Einstein, who translated it into German and extended it to atoms, co-creating Bose-Einstein Statistics. Paul Dirac coined the name "Boson" in his honor.',
    majorDiscoveries: [
      'Bose Statistics for indistinguishable photons (1924)',
      'Prediction of the Bose-Einstein Condensate (BEC) 5th state of matter',
      'Unified field theory mathematical contributions',
    ],
    keyEquations: [
      'n_i = g_i / (exp((epsilon_i - mu) / (k_B * T)) - 1)',
      'T_c = (2 * pi * hbar^2 / m) * (n / 2.612)^(2/3)',
    ],
    famousExperiments: [
      '1995 Cornell & Wieman creation of first Bose-Einstein condensate in Rubidium vapor at 170 nK',
    ],
    modernApplications: [
      'Superconductors with zero electrical resistance',
      'Superfluid Helium-4 creep and vortex dynamics',
      'Ultra-precise atomic fountain clocks and gravimeters',
      'Photonic quantum simulation lasers',
    ],
    relatedScientists: ['Albert Einstein', 'Paul Dirac', 'C.V. Raman', 'Meghnad Saha'],
    recommendedLectures: [
      {
        title: 'Bose-Einstein Condensation: The Coldest Matter in the Universe',
        speakerOrHost: 'MIT OpenCourseWare (Prof. Wolfgang Ketterle)',
        url: 'https://ocw.mit.edu',
        platform: 'MIT OCW',
      },
    ],
  },
  {
    id: 'raman',
    name: 'C.V. Raman',
    fullName: 'Chandrasekhara Venkata Raman',
    lifespan: '1888 – 1970',
    birthYear: 1888,
    deathYear: 1970,
    nationality: 'Indian',
    field: ['Optics', 'Spectroscopy', 'Acoustics'],
    avatarIcon: 'Activity',
    tagline: 'Discovered the Raman Effect of inelastic light scattering, winning the 1930 Nobel Prize in Physics.',
    biography:
      'Sir C.V. Raman discovered in 1928 that when light traverses a transparent material, a small fraction of the scattered light emerges at shifted wavelengths corresponding to molecular vibrational energy levels. This phenomenon—the Raman Effect—earned him the 1930 Nobel Prize in Physics (the first Asian Nobelist in science).',
    majorDiscoveries: [
      'Raman Scattering / Raman Effect (Inelastic light scattering, 1928)',
      'Acoustic physics of Indian classical musical instruments (Tabla and Mridangam)',
      'Explanation of why the ocean and sky appear blue based on molecular scattering',
      'Raman-Nath theory of light diffraction by ultrasonic sound waves',
    ],
    keyEquations: [
      'Delta_nu = (1 / lambda_incident) - (1 / lambda_scattered)',
      'I_Raman ~ nu^4 * |alpha_polarizability|^2',
    ],
    famousExperiments: [
      '1928 Kolkata experiment focusing sunlight through monochromatic filters through benzene liquid',
    ],
    modernApplications: [
      'Raman Spectroscopy for non-destructive forensic and pharmaceutical chemical identification',
      'Airport security laser explosives and narcotics scanners',
      'Graphene and carbon nanotube molecular structural characterization',
      'Cancer cell biopsy detection via surface-enhanced Raman scattering (SERS)',
    ],
    relatedScientists: ['Lord Rayleigh', 'Satyendra Nath Bose', 'Homi J. Bhabha', 'K.S. Krishnan'],
    recommendedLectures: [
      {
        title: 'Introduction to Raman Spectroscopy and Molecular Vibrations',
        speakerOrHost: 'NPTEL India (IIT Madras)',
        url: 'https://nptel.ac.in',
        platform: 'NPTEL',
      },
    ],
  },
  {
    id: 'bhabha',
    name: 'Homi J. Bhabha',
    fullName: 'Homi Jehangir Bhabha',
    lifespan: '1909 – 1966',
    birthYear: 1909,
    deathYear: 1966,
    nationality: 'Indian',
    field: ['Nuclear Physics', 'Cosmic Rays'],
    avatarIcon: 'Radioactive',
    tagline: 'Architect of India’s nuclear energy program and discoverer of Bhabha Scattering.',
    biography:
      'Homi J. Bhabha was a nuclear physicist who discovered electron-positron scattering (Bhabha Scattering) and explained cosmic ray atmospheric cascades with Heitler. He founded the Tata Institute of Fundamental Research (TIFR) and the Atomic Energy Establishment at Trombay (BARC), pioneering India’s three-stage nuclear power program using Thorium reserves.',
    majorDiscoveries: [
      'Bhabha Scattering: relativistic electron-positron elastic quantum electrodynamic scattering (1935)',
      'Cascade Theory of Cosmic Ray Showers (with Walter Heitler, 1937)',
      'Prediction of relativistic time dilation in high-energy cosmic ray mesons',
      'India’s Three-Stage Nuclear Power Program (Uranium -> Plutonium -> Thorium)',
    ],
    keyEquations: [
      'd_sigma / d_Omega (e^- + e^+ -> e^- + e^+) = (alpha^2 / 4s) * [(3 + cos^2(theta))^2 / (1 - cos(theta))^2]',
    ],
    famousExperiments: [
      'High-altitude cloud chamber cosmic ray balloon flights across India to measure penetrating meson showers',
    ],
    modernApplications: [
      'Collider beam luminosity calibration at CERN and electron-positron accelerators',
      'Thorium-based Advanced Heavy Water Reactors (AHWR) for clean sustainable electricity',
      'Nuclear medicine research facilities producing radioisotopes for cancer treatment',
    ],
    relatedScientists: ['Niels Bohr', 'Paul Dirac', 'Enrico Fermi', 'C.V. Raman'],
    recommendedLectures: [
      {
        title: 'Homi Bhabha and the Dawn of Nuclear Physics in India',
        speakerOrHost: 'Tata Institute of Fundamental Research (TIFR)',
        url: 'https://www.tifr.res.in',
        platform: 'TIFR',
      },
    ],
  },
  {
    id: 'chandrasekhar',
    name: 'Subrahmanyan Chandrasekhar',
    fullName: 'Subrahmanyan Chandrasekhar',
    lifespan: '1910 – 1995',
    birthYear: 1910,
    deathYear: 1995,
    nationality: 'Indian / American',
    field: ['Astrophysics', 'General Relativity'],
    avatarIcon: 'Sun',
    tagline: 'Discovered the maximum mass of white dwarf stars (Chandrasekhar Limit), winning the 1983 Nobel Prize.',
    biography:
      'At age 19 on a boat voyage from India to England, Subrahmanyan Chandrasekhar calculated that electron degeneracy pressure cannot support a white dwarf star exceeding 1.44 solar masses (the Chandrasekhar Limit). Stars above this limit must collapse into neutron stars or black holes. He received the 1983 Nobel Prize in Physics.',
    majorDiscoveries: [
      'Chandrasekhar Limit: maximum mass of a stable white dwarf star (~1.44 Solar Masses, 1930)',
      'Mathematical theory of black holes and colliding gravitational waves',
      'Radiative transfer in stellar atmospheres and planetary polarization',
      'Hydrodynamic and hydromagnetic stability theorems',
    ],
    keyEquations: [
      'M_limit ~ 1.44 * M_sun = (omega_3^0 / 4*pi) * ((h*c / G)^(3/2)) * (1 / (mu_e * m_H)^2)',
      'P_degeneracy ~ (h^2 / m_e) * n_e^(5/3) (non-rel) -> h*c * n_e^(4/3) (rel)',
    ],
    famousExperiments: [
      'Theoretical calculation of relativistic electron degeneracy pressure in dense stellar matter',
      'NASA named the Chandra X-ray Observatory in his honor in 1999',
    ],
    modernApplications: [
      'Type Ia Supernovae standard candles used to discover the accelerated expansion of the universe',
      'Neutron star and pulsar astrophysics modeling',
      'Chandra X-ray Space Telescope discoveries of supermassive black holes and galaxy cluster hot gas',
    ],
    relatedScientists: ['Arthur Eddington', 'Albert Einstein', 'C.V. Raman (his uncle)', 'Robert Oppenheimer'],
    recommendedLectures: [
      {
        title: 'The Chandrasekhar Limit and the Deaths of Stars',
        speakerOrHost: 'PBS Space Time',
        url: 'https://www.youtube.com/@pbsspacetime',
        platform: 'YouTube',
      },
    ],
  },
  {
    id: 'hubble',
    name: 'Edwin Hubble',
    fullName: 'Edwin Powell Hubble',
    lifespan: '1889 – 1953',
    birthYear: 1889,
    deathYear: 1953,
    nationality: 'American',
    field: ['Observational Cosmology', 'Astronomy'],
    avatarIcon: 'Compass',
    tagline: 'Proved the universe contains billions of galaxies and is continuously expanding.',
    biography:
      'Edwin Hubble fundamentally changed humanity’s view of the cosmos. Using the 100-inch Hooker telescope at Mount Wilson, he identified Cepheid variable stars in Andromeda, proving it was a separate galaxy far beyond our Milky Way (1924). In 1929, he demonstrated that distant galaxies are moving away from us with velocities proportional to distance (Hubble’s Law), confirming an expanding universe.',
    majorDiscoveries: [
      'Proof of Galaxies Beyond the Milky Way (Andromeda galaxy distance, 1924)',
      'Hubble’s Law of Cosmic Expansion: v = H_0 * d (1929)',
      'Hubble Sequence classification of galaxy morphology (tuning fork diagram)',
    ],
    keyEquations: [
      'v = H_0 * d',
      't_Hubble ~ 1 / H_0',
      'z = Delta_lambda / lambda_0 = v / c',
    ],
    famousExperiments: [
      'Measuring Cepheid variable pulsation periods in M31 (Andromeda) using photographic glass plates',
      'Correlating galactic Doppler spectral redshifts with distance measurements',
    ],
    modernApplications: [
      'Determining the age of the universe (~13.8 billion years)',
      'Hubble Space Telescope (HST) deep space discoveries',
      'Measuring the Hubble Constant tension in modern cosmology with JWST',
    ],
    relatedScientists: ['Henrietta Swan Leavitt', 'Georges Lemaître', 'Albert Einstein', 'Vesto Slipher'],
    recommendedLectures: [
      {
        title: 'The Expanding Universe and Hubble’s Law',
        speakerOrHost: 'CrashCourse Astronomy (Phil Plait)',
        url: 'https://www.youtube.com',
        platform: 'YouTube',
      },
    ],
  },
];
