import { ScientistProfile } from '../scientistTypes';

export const OTHER_SCIENTISTS: ScientistProfile[] = [
  // =========================================================================
  // ASTRONOMY & COSMOLOGY
  // =========================================================================
  {
    id: 'copernicus',
    name: 'Nicolaus Copernicus',
    fullName: 'Nicolaus Copernicus',
    lifespan: '1473 – 1543',
    birthYear: 1473,
    deathYear: 1543,
    birthPlace: 'Toruń, Royal Prussia, Kingdom of Poland',
    nationality: 'Polish',
    category: 'astronomy',
    field: ['Heliocentric Astronomy', 'Mathematics', 'Canon Law'],
    historicalEra: 'scientific_revolution',
    eraName: 'Scientific Revolution',
    specialBadge: 'Father of Modern Heliocentric Astronomy',
    avatarIcon: 'Sun',
    tags: ['Heliocentrism', 'Astronomy Pioneer', 'Scientific Revolution'],
    tagline: 'Placed the Sun at the center of the solar system, triggering the Copernican Revolution.',
    educationAndEarlyLife:
      'Educated at the University of Kraków, Bologna, Padua, and Ferrara, mastering mathematics, astronomy, medicine, and canon law.',
    biography:
      'On his deathbed in 1543, Nicolaus Copernicus received the first printed copy of his revolutionary masterpiece, De revolutionibus orbium coelestium ("On the Revolutions of the Heavenly Spheres"). Overthrowing 1,500 years of Ptolemaic geocentrism, Copernicus demonstrated that the Earth is not the motionless center of the cosmos, but merely one of several planets revolving around the Sun. This paradigm shift launched the Scientific Revolution.',
    discoveriesAndTheories: [
      {
        title: 'Heliocentric Model of the Solar System',
        type: 'theory',
        year: 1543,
        description: 'Positioned the Sun at the stationary center of the universe with Earth and the planets orbiting around it in mathematical order.',
        impact: 'The foundational catalyst of modern astronomy and the Scientific Revolution.',
      },
      {
        title: 'Tri-Fold Motion of the Earth',
        type: 'discovery',
        year: 1543,
        description: 'Identified three distinct physical motions of Earth: daily rotation on its axis, annual revolution around the Sun, and precessional wobble of its axis.',
        impact: 'Explained the apparent retrograde motion of outer planets naturally without Ptolemy’s cumbersome epicycles.',
      },
      {
        title: 'Gresham-Copernicus Law of Economics',
        type: 'theory',
        year: 1526,
        description: 'Independently formulated that "bad money drives out good money" when debased currency circulates alongside pure coinage.',
        impact: 'A foundational principle of monetary economics.',
      },
    ],
    majorDiscoveries: [
      'The Heliocentric Model of the Solar System',
      'Proof that planetary retrograde motion is an optical perspective illusion',
      'Determination of correct astronomical order of the known planets from the Sun',
      'Gresham-Copernicus Law in monetary economics',
    ],
    famousEquations: [
      {
        name: 'Copernican Synodic to Sidereal Period Relation (Inferior Planets)',
        latex: '\\frac{1}{P} = \\frac{1}{E} + \\frac{1}{S}',
        plainEnglish: 'Relates a planet’s true orbital period P to Earth’s year E and the observable synodic cycle S.',
        variables: [
          { symbol: 'P', meaning: 'True sidereal orbital period of the planet' },
          { symbol: 'E', meaning: 'Earth’s orbital year (365.25 days)' },
          { symbol: 'S', meaning: 'Observed synodic period between alignments' },
        ],
      },
    ],
    keyEquations: [
      '\\frac{1}{P} = \\frac{1}{E} + \\frac{1}{S} \\quad (\\text{Inferior Planets})',
      '\\frac{1}{P} = \\frac{1}{E} - \\frac{1}{S} \\quad (\\text{Superior Planets})',
    ],
    famousExperiments: [
      'Using a wooden triquetrum and naked-eye sighting quadrants from the tower of Frombork Cathedral over 30 years to calculate planetary celestial longitudes',
    ],
    modernApplications: [
      'Orbital trajectory planning for interplanetary space probes (Voyager, New Horizons, Mars rovers)',
      'Solar system dynamic gravitational modeling and exoplanet detection',
    ],
    impactOnModernScience:
      'The term "Copernican Revolution" became the universal metaphor for any radical scientific breakthrough that permanently overturns human perspective.',
    verifiedFacts: [
      'Chemical element 112 was officially named Copernicium (Cn) in his honor in 2010.',
      'He worked for decades as a physician, treating the poor for free, and designed a municipal water supply system for Frombork.',
    ],
    relatedScientists: ['Galileo Galilei', 'Johannes Kepler', 'Isaac Newton', 'Aryabhata'],
    referencesAndFurtherReading: [
      {
        title: 'Nicolaus Copernicus — Stanford Encyclopedia of Philosophy',
        url: 'https://plato.stanford.edu/entries/copernicus/',
        platform: 'Stanford University',
        isAuthoritative: true,
      },
    ],
  },
  {
    id: 'kepler',
    name: 'Johannes Kepler',
    fullName: 'Johannes Kepler',
    lifespan: '1571 – 1630',
    birthYear: 1571,
    deathYear: 1630,
    birthPlace: 'Weil der Stadt, Württemberg, Holy Roman Empire',
    nationality: 'German',
    category: 'astronomy',
    field: ['Theoretical Astronomy', 'Celestial Mechanics', 'Geometrical Optics'],
    historicalEra: 'scientific_revolution',
    eraName: 'Scientific Revolution',
    specialBadge: 'Formulated the Three Laws of Planetary Motion',
    avatarIcon: 'Orbit',
    tags: ['Planetary Motion', 'Elliptical Orbits', 'Celestial Mechanics', 'Optics'],
    tagline: 'Discovered that planets move in elliptical orbits and formulated the Three Laws of Planetary Motion.',
    educationAndEarlyLife:
      'Attended the University of Tübingen to study theology, where he learned the Copernican system from Michael Maestlin. Later served as Imperial Mathematician to Holy Roman Emperor Rudolf II in Prague.',
    biography:
      'Johannes Kepler broke the two-thousand-year-old dogma that celestial orbits must be perfect circles. Using the peerless observational Mars data of Tycho Brahe, Kepler endured years of intense calculation to discover that planets move in Ellipses with the Sun at one focus (First Law), sweep out equal areas in equal times (Second Law), and that the square of their orbital period is proportional to the cube of their distance (Third Law: T² ∝ a³). His laws directly enabled Isaac Newton to derive the Universal Law of Gravitation.',
    discoveriesAndTheories: [
      {
        title: 'Kepler’s First Law: The Law of Ellipses',
        type: 'discovery',
        year: 1609,
        description: 'The orbit of every planet is an ellipse with the Sun located at one of the two foci.',
        impact: 'Shattered the ancient Aristotelian/Ptolemaic belief in circular celestial perfection.',
      },
      {
        title: 'Kepler’s Second Law: The Law of Equal Areas',
        type: 'discovery',
        year: 1609,
        description: 'A line segment joining a planet and the Sun sweeps out equal areas during equal intervals of time (planets move faster at perihelion).',
        impact: 'First formulation of conservation of angular momentum in celestial mechanics.',
      },
      {
        title: 'Kepler’s Third Law: The Harmonic Law',
        type: 'discovery',
        year: 1619,
        description: 'The square of the orbital period T of a planet is directly proportional to the cube of the semi-major axis a of its orbit: T² = a³.',
        impact: 'Provided the exact mathematical proportionality that Newton used to prove the inverse-square law of gravity.',
      },
      {
        title: 'Foundations of Modern Geometrical Optics (Keplerian Telescope)',
        type: 'invention',
        year: 1611,
        description: 'Explained how the human eye forms an inverted image on the retina and invented the Keplerian telescope using two convex lenses for wider fields of view.',
        impact: 'Standard optical design of astronomical refractors.',
      },
    ],
    majorDiscoveries: [
      'First Law of Planetary Motion: Elliptical orbits',
      'Second Law of Planetary Motion: Equal areas in equal times',
      'Third Law of Planetary Motion: T² ∝ a³',
      'Keplerian Refracting Telescope design (two convex lenses)',
      'The Rudolphine Astronomical Tables (1627)',
    ],
    famousEquations: [
      {
        name: 'Kepler’s Third Law (Harmonic Law)',
        latex: '\\frac{T^2}{a^3} = \\frac{4\\pi^2}{G(M + m)} = \\text{Constant}',
        plainEnglish: 'The square of an orbital period divided by the cube of its semi-major axis is a universal constant for all bodies orbiting the same mass.',
        variables: [
          { symbol: 'T', meaning: 'Orbital period (years or seconds)' },
          { symbol: 'a', meaning: 'Semi-major axis distance (AU or meters)' },
          { symbol: 'M', meaning: 'Central mass (Solar mass)' },
        ],
      },
    ],
    keyEquations: [
      '\\frac{T^2}{a^3} = \\text{Constant}',
      'r(\\theta) = \\frac{a(1 - e^2)}{1 + e \\cos\\theta} \\quad (\\text{Elliptical Orbit})',
      '\\frac{dA}{dt} = \\frac{L}{2m} = \\text{Constant} \\quad (\\text{Second Law})',
    ],
    famousExperiments: [
      'Calculating the orbit of Mars through 70 iterations on paper, proving an 8-arcminute discrepancy disproved all circular orbit models',
    ],
    modernApplications: [
      'NASA Kepler Space Telescope and TESS discovering thousands of exoplanets using orbital periods',
      'Geostationary and GPS satellite orbital placement and trajectory maneuvering',
      'Interplanetary spacecraft Hohmann transfer orbit trajectories',
    ],
    impactOnModernScience:
      'Kepler was the first to replace ancient celestial kinematics with physical celestial mechanics, proving that geometric laws describe the tangible motions of the cosmos.',
    verifiedFacts: [
      'NASA named the Kepler Space Telescope in his honor, which discovered over 2,600 verified exoplanets outside our solar system.',
      'He wrote Somnium (The Dream) in 1608, a story about a journey to the Moon that is widely recognized by literary historians as the first work of science fiction.',
    ],
    relatedScientists: ['Tycho Brahe', 'Nicolaus Copernicus', 'Galileo Galilei', 'Isaac Newton'],
    referencesAndFurtherReading: [
      {
        title: 'Johannes Kepler — Stanford Encyclopedia of Philosophy',
        url: 'https://plato.stanford.edu/entries/kepler/',
        platform: 'Stanford University',
        isAuthoritative: true,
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
    birthPlace: 'Marshfield, Missouri, USA',
    nationality: 'American',
    category: 'astronomy',
    field: ['Observational Cosmology', 'Extragalactic Astronomy'],
    historicalEra: 'modern_physics',
    eraName: '20th Century Cosmology',
    specialBadge: 'Proved the Universe is Expanding & Discovered Galaxies | Hubble’s Law',
    avatarIcon: 'Compass',
    tags: ['Expanding Universe', 'Hubble Law', 'Galaxies', 'Cosmology'],
    tagline: 'Proved the universe contains billions of galaxies and is expanding, discovering Hubble’s Law.',
    educationAndEarlyLife:
      'An outstanding athlete who boxed, high-jumped, and rowed at the University of Chicago. Attended Queen’s College, Oxford, as a Rhodes Scholar in jurisprudence before returning to astronomy at Yerkes Observatory.',
    biography:
      'Edwin Hubble fundamentally transformed humanity’s scale of the cosmos. In 1924, using the 100-inch Hooker Telescope at Mount Wilson (then the largest in the world), he identified Cepheid variable stars in the Andromeda nebula, proving it was a separate galaxy millions of light-years away. In 1929, he analyzed the spectral redshifts of distant galaxies, discovering Hubble’s Law: galaxies are receding with velocities directly proportional to their distance (v = H0 * d), proving that the universe is continuously expanding.',
    discoveriesAndTheories: [
      {
        title: 'Discovery of Galaxies Beyond the Milky Way',
        type: 'discovery',
        year: 1924,
        description: 'Used Henrietta Swan Leavitt’s period-luminosity relation for Cepheid variables to prove Andromeda is an independent galaxy 2.5 million light-years away.',
        impact: 'Shattered the belief that the Milky Way was the entire universe; expanded the observable universe by billions of times.',
      },
      {
        title: 'Hubble’s Law of Cosmic Expansion',
        type: 'discovery',
        year: 1929,
        description: 'Demonstrated that distant galaxies are moving away from Earth with radial velocity proportional to distance: v = H_0 * d.',
        impact: 'Direct empirical proof of Georges Lemaître’s expanding universe and the Big Bang theory.',
      },
      {
        title: 'The Hubble Sequence (Tuning Fork Galaxy Classification)',
        type: 'invention',
        year: 1926,
        description: 'Created the morphological classification scheme for galaxies dividing them into ellipticals, spirals, barred spirals, and irregulars.',
        impact: 'Standard classification system used by astronomers worldwide.',
      },
    ],
    majorDiscoveries: [
      'Proof of Galaxies beyond the Milky Way',
      'Hubble’s Law of Cosmic Expansion: v = H0 * d',
      'The Hubble Sequence (Tuning Fork galaxy classification)',
      'Calculation of the age and expansion rate of the universe',
      'The Hubble Space Telescope (HST) named in his honor (1990)',
    ],
    famousEquations: [
      {
        name: 'Hubble’s Law of Cosmic Expansion',
        latex: 'v = H_0 \\cdot d',
        plainEnglish: 'The recessional velocity of a galaxy is directly proportional to its distance from us.',
        variables: [
          { symbol: 'v', meaning: 'Recessional velocity (km/s)' },
          { symbol: 'H_0', meaning: 'Hubble Constant (~70 km/s per Megaparsec)' },
          { symbol: 'd', meaning: 'Distance to the galaxy (Megaparsecs)' },
        ],
      },
      {
        name: 'Hubble Time (Age of the Universe Estimate)',
        latex: 't_H = \\frac{1}{H_0} \\approx 13.8 \\times 10^9 \\text{ years}',
        plainEnglish: 'The approximate age of the universe obtained by projecting the expansion backward to time zero.',
        variables: [{ symbol: 't_H', meaning: 'Hubble time / cosmological age' }],
      },
    ],
    keyEquations: [
      'v = H_0 \\cdot d',
      'z = \\frac{\\Delta \\lambda}{\\lambda_0} = \\frac{v}{c} \\quad (\\text{Redshift})',
      't_H \\sim \\frac{1}{H_0}',
    ],
    famousExperiments: [
      'Analyzing glass photographic plates taken through the 100-inch Mount Wilson telescope, spotting a Cepheid variable on plate H3356 and writing "VAR!" in red ink',
    ],
    modernApplications: [
      'NASA/ESA Hubble Space Telescope (HST) and James Webb Space Telescope (JWST) deep field cosmological imaging',
      'Dark Energy measurement via Type Ia supernova accelerating expansion rates',
    ],
    impactOnModernScience:
      'When Albert Einstein visited Hubble at Mount Wilson in 1931, Einstein publicly abandoned his "cosmological constant", calling it the greatest blunder of his life after seeing Hubble’s empirical proof of expansion.',
    verifiedFacts: [
      'Before dedicating his life to astronomy, he served as a high school teacher and boys’ basketball coach in New Albany, Indiana.',
      'The Hubble Space Telescope, launched in 1990, has completed over 1.5 million observations and fundamentally shaped modern astrophysics.',
    ],
    relatedScientists: ['Henrietta Swan Leavitt', 'Albert Einstein', 'Georges Lemaître', 'Subrahmanyan Chandrasekhar'],
    referencesAndFurtherReading: [
      {
        title: 'Edwin Hubble — NASA History',
        url: 'https://science.nasa.gov/mission/hubble/overview/history/',
        platform: 'NASA',
        isAuthoritative: true,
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
    birthPlace: 'Lahore, Punjab, British India',
    nationality: 'Indian / American',
    category: 'astronomy',
    field: ['Astrophysics', 'Stellar Evolution', 'General Relativity'],
    historicalEra: 'modern_physics',
    eraName: 'Quantum Astrophysics Revolution',
    specialBadge: 'Discovered the Chandrasekhar Limit (1.44 Solar Masses) | Nobel Prize 1983',
    avatarIcon: 'Sun',
    tags: ['Nobel Laureate', 'Indian Pioneer', 'Chandrasekhar Limit', 'Black Holes', 'White Dwarfs'],
    tagline: 'Discovered the maximum mass limit of white dwarf stars (Chandrasekhar Limit), winning the 1983 Nobel Prize.',
    educationAndEarlyLife:
      'Nephew of Nobel laureate C.V. Raman. Completed his B.Sc. at Presidency College, Madras, at age 19, winning a government scholarship to Trinity College, Cambridge.',
    biography:
      'In 1930, on a boat voyage from India to England at age 19, Subrahmanyan Chandrasekhar combined special relativity with quantum mechanics to calculate that electron degeneracy pressure cannot support a white dwarf star exceeding 1.44 solar masses (the Chandrasekhar Limit). Stars above this limit must collapse into neutron stars or black holes. Despite fierce opposition from Arthur Eddington, Chandrasekhar’s calculations were proven completely correct, earning him the 1983 Nobel Prize in Physics.',
    nobelPrize: {
      year: 1983,
      category: 'Physics',
      citation: 'For his theoretical studies of the physical processes of the importance to the structure and evolution of the stars.',
    },
    discoveriesAndTheories: [
      {
        title: 'The Chandrasekhar Limit for White Dwarf Stars',
        type: 'discovery',
        year: 1930,
        description: 'Proved that a stable non-rotating white dwarf star cannot exceed 1.44 times the mass of the Sun before collapsing under its own gravity.',
        impact: 'Established the modern theory of stellar evolution, Type Ia supernovae, neutron stars, and black holes.',
      },
      {
        title: 'Mathematical Theory of Black Holes and Colliding Waves',
        type: 'theory',
        year: 1983,
        description: 'Authored The Mathematical Theory of Black Holes, providing the most comprehensive mathematical treatise on Kerr and Schwarzschild spacetime perturbations.',
        impact: 'The premier reference text in relativistic gravitational wave astrophysics.',
      },
    ],
    majorDiscoveries: [
      'The Chandrasekhar Mass Limit: M_limit ~ 1.44 Solar Masses',
      'Theory of Stellar Atmospheres and Radiative Transfer',
      'Hydrodynamic and Hydromagnetic Stability Theorems',
      'NASA’s Chandra X-ray Observatory named in his honor (1999)',
    ],
    famousEquations: [
      {
        name: 'The Chandrasekhar Mass Limit Formula',
        latex: 'M_{\\text{Ch}} \\approx \\frac{\\omega_3^0}{4\\pi} \\left( \\frac{h c}{G} \\right)^{3/2} \\frac{1}{(\\mu_e m_u)^2} \\approx 1.44 \\, M_\\odot',
        plainEnglish: 'The maximum mass of a white dwarf star, determined solely by fundamental constants of quantum mechanics, relativity, and gravity.',
        variables: [
          { symbol: 'M_{\\text{Ch}}', meaning: 'Chandrasekhar mass limit (~1.44 M_sun)' },
          { symbol: 'M_\\odot', meaning: 'Solar mass (1.989 x 10^30 kg)' },
          { symbol: '\\mu_e', meaning: 'Mean molecular weight per electron (~2 for carbon/oxygen)' },
        ],
      },
    ],
    keyEquations: [
      'M_{\\text{Ch}} \\approx 1.44 \\, M_\\odot',
      'P_{\\text{deg}} \\propto \\rho^{4/3} \\quad (\\text{Relativistic Degeneracy Pressure})',
    ],
    famousExperiments: [
      'Solving the non-linear Lane-Emden relativistic polytrope differential equations using paper and slide rules aboard the steamship S.S. Pilsna in 1930',
    ],
    modernApplications: [
      'Type Ia Supernovae used as "standard candles" to discover the Dark Energy accelerated expansion of the universe',
      'Chandra X-ray Space Telescope imaging supermassive black holes and supernova remnants',
    ],
    impactOnModernScience:
      'Chandrasekhar laid the theoretical foundation for the deaths of stars. His rigorous mathematical standards transformed astrophysics into an exact mathematical science.',
    verifiedFacts: [
      'In the 1940s at the University of Chicago, he drove 100 miles each way twice a week to teach a class of only two students: Tsung-Dao Lee and Chen-Ning Yang. The entire class of two won the Nobel Prize in Physics in 1957.',
      'He edited the Astrophysical Journal for 19 years, transforming it into the world\'s leading astronomical research journal.',
    ],
    relatedScientists: ['C.V. Raman', 'Arthur Eddington', 'Robert Oppenheimer', 'Albert Einstein'],
    referencesAndFurtherReading: [
      {
        title: 'Subrahmanyan Chandrasekhar — Nobel Prize Official Biography',
        url: 'https://www.nobelprize.org/prizes/physics/1983/chandrasekhar/biographical/',
        platform: 'NobelPrize.org',
        isAuthoritative: true,
      },
    ],
  },

  // =========================================================================
  // CHEMISTRY & MATERIALS
  // =========================================================================
  {
    id: 'mendeleev',
    name: 'Dmitri Mendeleev',
    fullName: 'Dmitri Ivanovich Mendeleev',
    lifespan: '1834 – 1907',
    birthYear: 1834,
    deathYear: 1907,
    birthPlace: 'Verkhnie Aremzyani, Tobolsk Governorate, Russian Empire',
    nationality: 'Russian',
    category: 'chemistry',
    field: ['Inorganic Chemistry', 'Periodic Law', 'Physical Chemistry'],
    historicalEra: 'classical',
    eraName: '19th Century Chemistry',
    specialBadge: 'Father of the Periodic Table of the Elements',
    avatarIcon: 'Layers',
    tags: ['Periodic Table', 'Chemistry Pioneer', 'Periodic Law', 'Predictive Science'],
    tagline: 'Created the Periodic Table of Elements, accurately predicting unknown elements before their discovery.',
    educationAndEarlyLife:
      'Youngest of 14 surviving children. His mother drove him across Russia by horse-drawn sleigh over 2,000 miles to Saint Petersburg to secure his admission to the Main Pedagogical Institute.',
    biography:
      'In 1869, while writing his textbook Principles of Chemistry, Dmitri Mendeleev organized the 63 known chemical elements by atomic mass and chemical valence into a grid: the Periodic Table. Seeing repeating cyclical patterns (the Periodic Law), Mendeleev took the audacious step of leaving blank spaces for undiscovered elements, predicting with breathtaking accuracy the atomic weights, densities, and chemical properties of "eka-aluminum" (Gallium, discovered 1875), "eka-boron" (Scandium, 1879), and "eka-silicon" (Germanium, 1886).',
    discoveriesAndTheories: [
      {
        title: 'The Periodic Law and Periodic Table of the Elements',
        type: 'discovery',
        year: 1869,
        description: 'Discovered that when elements are arranged in order of atomic weight, their chemical and physical properties recur periodically.',
        impact: 'The universal organizing chart of all chemistry, materials science, and atomic physics.',
      },
      {
        title: 'Prediction of Undiscovered Chemical Elements',
        type: 'discovery',
        year: 1871,
        description: 'Predicted the exact atomic weight, density, melting point, and chloride formulas of gallium, scandium, and germanium years before they were isolated.',
        impact: 'Conclusively established the predictive, falsifiable power of modern chemical science.',
      },
    ],
    majorDiscoveries: [
      'The Periodic Table of the Elements (1869)',
      'The Periodic Law of Chemical Elements',
      'Prediction of Gallium, Scandium, and Germanium',
      'Chemical element 101 named Mendelevium (Md) in his honor',
    ],
    famousEquations: [
      {
        name: 'The Periodic Law Statement',
        latex: '\\text{Chemical Properties} = f(\\text{Atomic Number } Z)',
        plainEnglish: 'The physical and chemical properties of elements are periodic functions of their atomic structure.',
        variables: [{ symbol: 'Z', meaning: 'Atomic number (proton count)' }],
      },
    ],
    keyEquations: [
      '\\text{Group Valence} = \\text{Periodic Function of Electron Shells}',
    ],
    famousExperiments: [
      'Writing the properties of all 63 known elements on cards and playing chemical solitaire ("patience") on trains until the periodic pattern crystallized in a dream',
    ],
    modernApplications: [
      'Semiconductor synthesis, catalyst design, alloy development, and pharmaceutical chemistry',
      'Synthetic transuranic superheavy element synthesis in nuclear particle accelerators',
    ],
    impactOnModernScience:
      'The Periodic Table hangs on the wall of every science laboratory and school on Earth. Element 101 was officially named Mendelevium (Md).',
    verifiedFacts: [
      'Mendeleev famously stated: "I saw in a dream a table where all the elements fell into place as required. Awakening, I immediately wrote it down on a piece of paper."',
      'In 1887, he made a solo flight in a hot-air balloon to an altitude of over 11,000 feet to observe a solar eclipse, having never flown a balloon before.',
    ],
    relatedScientists: ['Antoine Lavoisier', 'Marie Curie', 'Robert Boyle', 'Linus Pauling'],
    referencesAndFurtherReading: [
      {
        title: 'Dmitri Mendeleev — Royal Society of Chemistry',
        url: 'https://www.rsc.org/periodic-table/history/about',
        platform: 'RSC',
        isAuthoritative: true,
      },
    ],
  },
  {
    id: 'franklin',
    name: 'Rosalind Franklin',
    fullName: 'Rosalind Elsie Franklin',
    lifespan: '1920 – 1958',
    birthYear: 1920,
    deathYear: 1958,
    birthPlace: 'London, England',
    nationality: 'British',
    category: 'chemistry',
    field: ['X-ray Crystallography', 'Molecular Biology', 'Biophysics', 'Virology'],
    historicalEra: 'quantum_age',
    eraName: 'Mid-20th Century Molecular Biology',
    specialBadge: 'Captured Photo 51 & Discovered the Double Helix Structure of DNA',
    avatarIcon: 'Layers',
    tags: ['Women in Science', 'Photo 51', 'DNA Structure', 'Crystallography'],
    tagline: 'Captured Photo 51, the critical X-ray diffraction image that revealed the double-helix structure of DNA.',
    educationAndEarlyLife:
      'Educated at St Paul’s Girls’ School and Newnham College, Cambridge, earning her Ph.D. in physical chemistry in 1945 on the physical structure of coals and carbon.',
    biography:
      'Rosalind Franklin was a world-class physical chemist and X-ray crystallographer. Working at King’s College London in May 1952, she and her graduate student Raymond Gosling captured "Photo 51"—the most famous X-ray diffraction photograph in history. The unmistakable cross-shaped diffraction pattern proved that DNA is a double helix with phosphate groups on the outside. Shown Photo 51 without Franklin’s knowledge or permission by Maurice Wilkins, James Watson and Francis Crick used her precise quantitative measurements to build their celebrated DNA model in 1953.',
    discoveriesAndTheories: [
      {
        title: 'Photo 51 and the Helical Structure of B-DNA',
        type: 'discovery',
        year: 1952,
        description: 'Captured the razor-sharp X-ray diffraction photograph proving that the B-form of DNA has a double-helical structure with 10 base pairs per 3.4 nm helical turn.',
        impact: 'The critical experimental breakthrough that unlocked the molecular mechanism of genetic inheritance.',
      },
      {
        title: 'Discovery of the Phosphate Backbone Exterior of DNA',
        type: 'discovery',
        year: 1952,
        description: 'Proved via hydration thermodynamics that the hydrophilic sugar-phosphate backbones must face outward, with nitrogenous bases packed inside.',
        impact: 'Corrected Watson and Crick’s erroneous early inside-out model.',
      },
      {
        title: 'Molecular Structure of Tobacco Mosaic Virus (TMV) and Polio Virus',
        type: 'discovery',
        year: 1955,
        description: 'Mapped the precise helical protein coat and single-stranded RNA core of TMV, and initiated the X-ray crystallography of the polio virus.',
        impact: 'Founded structural virology and molecular virus crystallography.',
      },
    ],
    majorDiscoveries: [
      'Photo 51 (the definitive X-ray proof of DNA double helix)',
      'Identification of A-DNA and B-DNA conformational states',
      'Structural architecture of Tobacco Mosaic Virus (TMV)',
      'Structure of coals, carbons, and carbon molecular sieves',
    ],
    famousEquations: [
      {
        name: 'Bragg’s Law of X-ray Diffraction',
        latex: 'n \\lambda = 2d \\sin\\theta',
        plainEnglish: 'Constructive interference of scattered X-rays occurs when path difference equals integer wavelengths.',
        variables: [
          { symbol: '\\lambda', meaning: 'X-ray wavelength (1.54 Angstroms)' },
          { symbol: 'd', meaning: 'Atomic interplanar spacing in the crystal' },
          { symbol: '\\theta', meaning: 'Diffraction angle' },
        ],
      },
    ],
    keyEquations: [
      'n \\lambda = 2d \\sin\\theta \\quad (\\text{Bragg\'s Law})',
      '\\text{DNA Pitch} = 34 \\text{ \\AA}, \\quad \\text{Base Spacing} = 3.4 \\text{ \\AA}',
    ],
    famousExperiments: [
      'Exposing fine drawn DNA fibers to 92% relative humidity in a hydrogen-filled camera for over 60 hours under high-voltage X-ray beams to produce Photo 51',
    ],
    modernApplications: [
      'Genomics, DNA sequencing, CRISPR gene editing, and mRNA vaccines',
      'Structural biology and rational drug design using X-ray crystallography and cryo-EM',
    ],
    impactOnModernScience:
      'Franklin’s data was the indispensable empirical foundation for the discovery of the double helix. Today, she is honored worldwide as an icon of scientific excellence and integrity.',
    verifiedFacts: [
      'She died of ovarian cancer in 1958 at the tragically young age of 37, four years before the 1962 Nobel Prize was awarded to Watson, Crick, and Wilkins (Nobel rules do not permit posthumous nominations).',
      'The European Space Agency (ESA) named its ExoMars Mars rover the "Rosalind Franklin" in her honor.',
    ],
    relatedScientists: ['Francis Crick', 'James Watson', 'Dorothy Hodgkin', 'Marie Curie'],
    referencesAndFurtherReading: [
      {
        title: 'Rosalind Franklin: The Dark Lady of DNA (Brenda Maddox)',
        url: 'https://www.harpercollins.com/products/rosalind-franklin-brenda-maddox',
        platform: 'HarperCollins',
        isAuthoritative: true,
      },
      {
        title: 'Molecular Configuration in Sodium Thymonucleate (Franklin & Gosling Nature 1953)',
        url: 'https://www.nature.com/articles/171740a0',
        platform: 'Nature Archive',
      },
    ],
  },

  // =========================================================================
  // BIOLOGY & MEDICINE
  // =========================================================================
  {
    id: 'darwin',
    name: 'Charles Darwin',
    fullName: 'Charles Robert Darwin',
    lifespan: '1809 – 1882',
    birthYear: 1809,
    deathYear: 1882,
    birthPlace: 'Shrewsbury, Shropshire, England',
    nationality: 'English',
    category: 'biology_medicine',
    field: ['Evolutionary Biology', 'Natural History', 'Geology'],
    historicalEra: 'classical',
    eraName: '19th Century Natural Sciences',
    specialBadge: 'Father of Evolutionary Biology & Natural Selection',
    avatarIcon: 'Globe',
    tags: ['Evolution', 'Natural Selection', 'Origin of Species', 'Biology Pioneer'],
    tagline: 'Formulated the Theory of Evolution by Natural Selection, explaining the diversity of life on Earth.',
    educationAndEarlyLife:
      'Studied medicine at the University of Edinburgh and theology at Christ’s College, Cambridge, where his passion for geology and beetle collecting introduced him to professor John Stevens Henslow.',
    biography:
      'From 1831 to 1836, Charles Darwin sailed around the world on HMS Beagle as an unpaid naturalist. His observations of fossils, giant tortoises, and finches in the Galápagos Islands convinced him that species are not immutable creations, but evolve over generations from common ancestors. In 1859, he published On the Origin of Species by Means of Natural Selection, providing the unifying theory of all biological sciences: that organisms with heritable variations better adapted to their environment survive and reproduce more successfully.',
    discoveriesAndTheories: [
      {
        title: 'Theory of Evolution by Natural Selection',
        type: 'theory',
        year: 1859,
        description: 'Organisms produce more offspring than can survive; individuals with favorable heritable traits survive and reproduce at higher rates, driving evolutionary adaptation.',
        impact: 'The central unifying theory of all modern biology, genetics, and ecology.',
      },
      {
        title: 'Common Descent and the Tree of Life',
        type: 'theory',
        year: 1859,
        description: 'All living organisms on Earth are related and descended through branching lineages from a single common universal ancestor.',
        impact: 'United comparative anatomy, paleontology, and modern molecular DNA phylogenetics.',
      },
      {
        title: 'Sexual Selection and Human Origins',
        type: 'theory',
        year: 1871,
        description: 'In The Descent of Man, explained secondary sexual characteristics (peacock tails, horns) through mate choice and competition, establishing that humans evolved from ancestral primates.',
        impact: 'Founded evolutionary psychology and physical anthropology.',
      },
    ],
    majorDiscoveries: [
      'Theory of Evolution by Natural Selection',
      'The Universal Tree of Life (Common Ancestry)',
      'Sexual Selection and Differential Reproductive Success',
      'Formation of Coral Atolls by subsidence theory',
      'Author of On the Origin of Species (1859)',
    ],
    famousEquations: [
      {
        name: 'Fundamental Theorem of Natural Selection (R.A. Fisher formulation)',
        latex: '\\frac{d\\bar{w}}{dt} = \\text{Var}(w)',
        plainEnglish: 'The rate of increase in average population fitness is equal to the genetic variance in fitness.',
        variables: [
          { symbol: '\\bar{w}', meaning: 'Mean fitness of population' },
          { symbol: '\\text{Var}(w)', meaning: 'Genetic variance in fitness' },
        ],
      },
    ],
    keyEquations: [
      '\\text{Adaptation} = \\text{Variation} \\times \\text{Heritability} \\times \\text{Differential Reproduction}',
    ],
    famousExperiments: [
      'Breeding domestic fancy pigeons at Down House to study how artificial selection produces radical morphological variations',
      'Testing seeds in saltwater jars for months to prove plant species could disperse across oceans to volcanic islands',
    ],
    modernApplications: [
      'Tracking antibiotic resistance evolution in pathogenic bacteria and viral variants (COVID-19, influenza)',
      'Evolutionary algorithms and genetic optimization algorithms in artificial intelligence',
      'Conservation genetics and biodiversity preservation',
    ],
    impactOnModernScience:
      'Genetics pioneer Theodosius Dobzhansky famously wrote: "Nothing in biology makes sense except in the light of evolution." Darwin provided the unifying foundation of all life sciences.',
    verifiedFacts: [
      'He shares his exact birthday (February 12, 1809) with US President Abraham Lincoln.',
      'He delayed publishing his theory for over 20 years until 1858, when young naturalist Alfred Russel Wallace independently arrived at the same idea, prompting a joint announcement.',
    ],
    relatedScientists: ['Alfred Russel Wallace', 'Gregor Mendel', 'Charles Lyell', 'Thomas Henry Huxley'],
    referencesAndFurtherReading: [
      {
        title: 'Darwin Online — Complete Works of Charles Darwin',
        url: 'http://darwin-online.org.uk/',
        platform: 'University of Cambridge',
        isAuthoritative: true,
      },
      {
        title: 'On the Origin of Species (1859 First Edition)',
        url: 'https://archive.org/details/originofspecies00darw',
        platform: 'Internet Archive',
      },
    ],
  },
  {
    id: 'mendel',
    name: 'Gregor Mendel',
    fullName: 'Gregor Johann Mendel',
    lifespan: '1822 – 1884',
    birthYear: 1822,
    deathYear: 1884,
    birthPlace: 'Heinzendorf bei Odrau, Austrian Empire (modern Hynčice, Czech Republic)',
    nationality: 'Austrian / Moravian',
    category: 'biology_medicine',
    field: ['Genetics', 'Botany', 'Meteorology'],
    historicalEra: 'classical',
    eraName: '19th Century Natural Sciences',
    specialBadge: 'Father of Modern Genetics | Laws of Mendelian Inheritance',
    avatarIcon: 'Layers',
    tags: ['Father of Genetics', 'Mendelian Inheritance', 'Pea Plants', 'Dominant Recessive'],
    tagline: 'Father of Modern Genetics; discovered the laws of inheritance through breeding 28,000 pea plants.',
    educationAndEarlyLife:
      'Son of an impoverished peasant farmer. Entered St. Thomas’s Augustinian Abbey in Brno to pursue education, later studying physics and mathematics at the University of Vienna under Christian Doppler.',
    biography:
      'Between 1856 and 1863 in the monastery garden at Brno, Augustinian friar Gregor Mendel cultivated and cross-bred over 28,000 pea plants (Pisum sativum). Applying mathematical statistics to biology for the first time, he tracked seven distinct traits (e.g. smooth vs wrinkled seeds, tall vs short stems). He discovered that inheritance is particulate, not blending: traits are governed by discrete "factors" (genes) that segregate independently into dominant and recessive alleles, formulating the Law of Segregation and the Law of Independent Assortment.',
    discoveriesAndTheories: [
      {
        title: 'Law of Segregation (Mendel’s First Law)',
        type: 'discovery',
        year: 1865,
        description: 'Every individual possesses two alleles for each gene, which separate during gamete formation so each sperm/egg carries only one allele.',
        impact: 'Proved inheritance is particulate and non-blending; founded transmission genetics.',
      },
      {
        title: 'Law of Independent Assortment (Mendel’s Second Law)',
        type: 'discovery',
        year: 1865,
        description: 'Genes for different traits segregate independently during the formation of gametes, producing 9:3:3:1 phenotypic ratios in dihybrid crosses.',
        impact: 'Explains genetic recombination and immense biological diversity among offspring.',
      },
      {
        title: 'Concepts of Dominant and Recessive Alleles',
        type: 'discovery',
        year: 1865,
        description: 'Discovered that masked recessive traits do not disappear, but reappear intact in a 3:1 phenotypic ratio in the F2 generation.',
        impact: 'Explained the inheritance of thousands of human genetic traits and hereditary diseases.',
      },
    ],
    majorDiscoveries: [
      'Law of Segregation (3:1 monohybrid ratio)',
      'Law of Independent Assortment (9:3:3:1 dihybrid ratio)',
      'Discovery of Dominant and Recessive alleles',
      'The particulate gene concept (replacing blending inheritance)',
      'Rediscovered in 1900 by De Vries, Correns, and Tschermak',
    ],
    famousEquations: [
      {
        name: 'Mendelian Monohybrid Phenotypic Ratio',
        latex: 'Aa \\times Aa \\implies 1 \\, AA : 2 \\, Aa : 1 \\, aa \\implies 3 \\text{ Dominant} : 1 \\text{ Recessive}',
        plainEnglish: 'Crossing two heterozygous carriers produces 75% dominant phenotype and 25% recessive phenotype.',
        variables: [
          { symbol: 'A', meaning: 'Dominant allele' },
          { symbol: 'a', meaning: 'Recessive allele' },
        ],
      },
      {
        name: 'Hardy-Weinberg Genetic Equilibrium',
        latex: 'p^2 + 2pq + q^2 = 1, \\quad p + q = 1',
        plainEnglish: 'Allele and genotype frequencies in a population remain constant in the absence of evolutionary influences.',
        variables: [
          { symbol: 'p', meaning: 'Frequency of dominant allele A' },
          { symbol: 'q', meaning: 'Frequency of recessive allele a' },
        ],
      },
    ],
    keyEquations: [
      'P(\\text{Dominant}) : P(\\text{Recessive}) = 3 : 1',
      'p^2 + 2pq + q^2 = 1 \\quad (\\text{Hardy-Weinberg})',
    ],
    famousExperiments: [
      'Hand-pollinating 28,000 pea plants with a paintbrush over eight consecutive growing seasons in the 2-hectare monastery garden',
    ],
    modernApplications: [
      'Genetic counseling for hereditary disorders (cystic fibrosis, sickle cell anemia, Huntington’s disease)',
      'Agricultural crop hybridization and animal livestock breeding programs',
      'CRISPR gene editing allele targeting and human genome mapping',
    ],
    impactOnModernScience:
      'His 1866 paper Experiments on Plant Hybridization went unappreciated during his lifetime. When rediscovered in 1900, it merged with Darwin’s theory of natural selection to create the Modern Evolutionary Synthesis.',
    verifiedFacts: [
      'On his deathbed in 1884, he remarked with calm conviction: "My time will come."',
      'The monastery in Brno is now preserved as the Mendel Museum of Masaryk University.',
    ],
    relatedScientists: ['Charles Darwin', 'Thomas Hunt Morgan', 'James Watson', 'Francis Crick'],
    referencesAndFurtherReading: [
      {
        title: 'Gregor Mendel — Stanford Encyclopedia of Philosophy',
        url: 'https://plato.stanford.edu/entries/mendel/',
        platform: 'Stanford University',
        isAuthoritative: true,
      },
      {
        title: 'MendelWeb — Educational Resource for Classical Genetics',
        url: 'http://www.mendelweb.org/',
        platform: 'MendelWeb Archive',
      },
    ],
  },
  {
    id: 'pasteur',
    name: 'Louis Pasteur',
    fullName: 'Louis Pasteur',
    lifespan: '1822 – 1895',
    birthYear: 1822,
    deathYear: 1895,
    birthPlace: 'Dole, Jura, France',
    nationality: 'French',
    category: 'biology_medicine',
    field: ['Microbiology', 'Immunology', 'Stereochemistry'],
    historicalEra: 'classical',
    eraName: '19th Century Microbiology',
    specialBadge: 'Father of Microbiology & Germ Theory of Disease',
    avatarIcon: 'Heart',
    tags: ['Germ Theory', 'Pasteurization', 'Vaccines', 'Microbiology Pioneer'],
    tagline: 'Disproved spontaneous generation, developed pasteurization, and created the rabies and anthrax vaccines.',
    educationAndEarlyLife:
      'Graduated from the École Normale Supérieure in Paris in 1847 with doctorates in chemistry and physics, starting his career investigating optical isomerism in tartaric acid crystals.',
    biography:
      'Louis Pasteur saved more human lives than perhaps any other single scientist. In 1859, through his famous swan-neck flask experiments, he disproved the ancient myth of Spontaneous Generation, proving that microorganisms originate from other microbes. He established the Germ Theory of Disease, invented Pasteurization to sterilize beer, wine, and milk, and created the first laboratory vaccines for fowl cholera, anthrax, and rabies, saving 9-year-old Joseph Meister from a fatal rabid dog bite in 1885.',
    discoveriesAndTheories: [
      {
        title: 'The Germ Theory of Disease',
        type: 'discovery',
        year: 1862,
        description: 'Proved that infectious diseases are caused by microscopic living organisms (microbes), not "bad air" (miasma) or spontaneous generation.',
        impact: 'Revolutionized medicine, hospital sterilization, surgical hygiene, and public sanitation.',
      },
      {
        title: 'Invention of Pasteurization',
        type: 'invention',
        year: 1864,
        description: 'Discovered that heating liquids (wine, beer, milk) to 60-70°C for a short period kills harmful pathogens without altering nutritional flavor.',
        impact: 'Eradicated milk-borne tuberculosis, typhoid fever, and infant diarrheal mortality worldwide.',
      },
      {
        title: 'Development of Attenuated Vaccines (Rabies and Anthrax)',
        type: 'invention',
        year: 1885,
        description: 'Discovered that weakened (attenuated) microbes stimulate protective immunological memory without causing deadly disease.',
        impact: 'Founded modern immunology and preventive medicine.',
      },
      {
        title: 'Discovery of Molecular Chirality (Optical Isomerism)',
        type: 'discovery',
        year: 1848,
        description: 'Separated left- and right-handed tartrate crystals with tweezers under a microscope, discovering molecular chirality.',
        impact: 'Founded stereochemistry and modern pharmacology.',
      },
    ],
    majorDiscoveries: [
      'Germ Theory of Disease and fermentation',
      'Pasteurization process for milk and beverages',
      'The Rabies Vaccine (1885) and Anthrax Vaccine (1881)',
      'Disproof of Spontaneous Generation (Swan-neck flask experiment)',
      'Discovery of Molecular Chirality (Optical Isomerism)',
      'Founded the world-famous Institut Pasteur in Paris (1887)',
    ],
    famousEquations: [
      {
        name: 'The Pasteur Effect (Glycolysis Inhibition)',
        latex: '\\text{Glycolytic Rate (Anaerobic)} \\gg \\text{Glycolytic Rate (Aerobic with } \\text{O}_2)',
        plainEnglish: 'The slowing of fermentation and glucose consumption when oxygen is introduced.',
        variables: [{ symbol: '\\text{O}_2', meaning: 'Dissolved oxygen inhibiting fermentation' }],
      },
    ],
    keyEquations: [
      '\\text{Life only comes from pre-existing life}: \\text{Omne vivum ex vivo}',
    ],
    famousExperiments: [
      'Boiling nutrient broth in swan-neck flasks with S-shaped glass necks: air entered freely but dust and microbes settled in the curve, leaving broth sterile for years until the neck was snapped',
      'Injecting 9-year-old Joseph Meister with 13 successive daily inoculations of attenuated rabies virus from rabbit spinal cords, curing him completely',
    ],
    modernApplications: [
      'Mandatory pasteurization of milk, dairy, and juices preventing foodborne illness',
      'Sterilization autoclave protocols in hospitals, operating rooms, and dental clinics',
      'Vaccine manufacturing for viral and bacterial diseases (polio, MMR, influenza, rabies)',
    ],
    impactOnModernScience:
      'Pasteur’s famous aphorism: "Chance favors only the prepared mind." He shifted medicine from superstitious bloodletting to scientific microbiology.',
    verifiedFacts: [
      'He suffered a severe stroke in 1868 at age 45 that left him partially paralyzed on his left side, yet he made his greatest vaccine breakthroughs after his stroke.',
      'He is buried in a magnificent Byzantine crypt beneath the Institut Pasteur in Paris.',
    ],
    relatedScientists: ['Robert Koch', 'Edward Jenner', 'Alexander Fleming', 'Joseph Lister'],
    referencesAndFurtherReading: [
      {
        title: 'Institut Pasteur History — Paris',
        url: 'https://www.pasteur.fr/en/institut-pasteur/history',
        platform: 'Institut Pasteur',
        isAuthoritative: true,
      },
    ],
  },
  {
    id: 'fleming',
    name: 'Alexander Fleming',
    fullName: 'Sir Alexander Fleming',
    lifespan: '1881 – 1955',
    birthYear: 1881,
    deathYear: 1955,
    birthPlace: 'Lochfield, Ayrshire, Scotland',
    nationality: 'Scottish / British',
    category: 'biology_medicine',
    field: ['Bacteriology', 'Pharmacology', 'Immunology'],
    historicalEra: 'modern_physics',
    eraName: 'Mid-20th Century Medicine',
    specialBadge: 'Discovered Penicillin (The First Antibiotic) | Nobel Prize 1945',
    avatarIcon: 'Heart',
    tags: ['Nobel Laureate', 'Penicillin', 'Antibiotics Pioneer', 'Bacteriology'],
    tagline: 'Discovered Penicillin, the world’s first antibiotic, saving an estimated 200 million lives.',
    educationAndEarlyLife:
      'Grew up on a Scottish moorland farm. Worked as a shipping clerk before inheriting a small bequest that allowed him to enter St Mary’s Hospital Medical School in London.',
    biography:
      'On September 3, 1928, returning from a family summer holiday to his cluttered laboratory at St Mary’s Hospital in London, Alexander Fleming inspected a stack of Staphylococcus petri dishes on his bench. One dish had been contaminated with a stray airborne mold (Penicillium notatum); around the mold was a clear, bacteria-free halo where the staphylococcus colonies had dissolved. Fleming isolated the substance and named it Penicillin. Purified and mass-produced by Howard Florey and Ernst Chain during WWII, penicillin became the world’s first wonder-drug antibiotic, winning Fleming the 1945 Nobel Prize in Medicine.',
    nobelPrize: {
      year: 1945,
      category: 'Physiology or Medicine',
      citation: 'For the discovery of penicillin and its curative effect in various infectious diseases.',
    },
    discoveriesAndTheories: [
      {
        title: 'Discovery of Penicillin (The First Wonder Drug)',
        type: 'discovery',
        year: 1928,
        description: 'Identified the antibacterial secretion of Penicillium notatum mold that destroys the cell walls of Gram-positive pathogenic bacteria without toxicity to human tissue.',
        impact: 'Launched the antibiotic era; credited with saving over 200 million human lives.',
      },
      {
        title: 'Discovery of Lysozyme Enzyme',
        type: 'discovery',
        year: 1921,
        description: 'Discovered lysozyme, a natural antibacterial enzyme found in human tears, saliva, and nasal secretions.',
        impact: 'First demonstration of the innate biochemical immune barrier protecting the human body.',
      },
      {
        title: 'Warning on Antibiotic Resistance',
        type: 'theory',
        year: 1945,
        description: 'Warned in his 1945 Nobel lecture that under-dosing penicillin would inevitably select for mutant bacteria resistant to the drug.',
        impact: 'Accurately foresaw the global antimicrobial resistance (AMR) public health crisis.',
      },
    ],
    majorDiscoveries: [
      'Discovery of Penicillin from Penicillium mold (1928)',
      'Discovery of Lysozyme antibacterial enzyme in human tears (1921)',
      'Forewarning of bacterial antibiotic resistance',
      'Knighted by King George VI and awarded the 1945 Nobel Prize',
    ],
    famousEquations: [
      {
        name: 'Beta-Lactam Ring Mechanism of Action',
        latex: '\\text{Penicillin} + \\text{Transpeptidase Enzyme} \\to \\text{Inactivated Covalent Complex} \\implies \\text{Lysis}',
        plainEnglish: 'The beta-lactam core of penicillin binds irreversibly to transpeptidase, preventing bacterial cell wall cross-linking.',
        variables: [{ symbol: '\\text{Transpeptidase}', meaning: 'Enzyme responsible for bacterial peptidoglycan cell wall synthesis' }],
      },
    ],
    keyEquations: [
      '\\text{Penicillin inhibits bacterial peptidoglycan cross-linking}',
    ],
    famousExperiments: [
      'Preserving the contaminated petri dish of September 1928 showing the clear lysis halo of dissolved Staphylococcus around the blue-green mold colony',
    ],
    modernApplications: [
      'Antibiotic therapy for bacterial pneumonia, strep throat, syphilis, meningitis, and septicemia',
      'Prophylactic antibiotics making organ transplants, open-heart surgery, and chemotherapy possible',
    ],
    impactOnModernScience:
      'Before Fleming’s discovery, a simple scratch from a rose thorn or an infected blister could be fatal. Penicillin transformed infectious bacterial diseases from deadly plagues into easily curable infections.',
    verifiedFacts: [
      'Fleming famously quipped: "One sometimes finds what one is not looking for. When I woke up just after dawn on September 28, 1928, I certainly didn’t plan to revolutionize all medicine by discovering the world’s first antibiotic."',
      'Time magazine named Fleming one of the 100 Most Important People of the 20th Century.',
    ],
    relatedScientists: ['Howard Florey', 'Ernst Chain', 'Louis Pasteur', 'Edward Jenner'],
    referencesAndFurtherReading: [
      {
        title: 'Alexander Fleming — Nobel Prize Official Biography',
        url: 'https://www.nobelprize.org/prizes/medicine/1945/fleming/biographical/',
        platform: 'NobelPrize.org',
        isAuthoritative: true,
      },
    ],
  },
];
