export interface PhysicsTopic {
  id: string;
  title: string;
  summary: string;
  keyConcepts: string[];
  keyEquations: string[];
  realWorldApplications: string[];
}

export interface PhysicsBranch {
  id: string;
  name: string;
  icon: string;
  shortDescription: string;
  overview: string;
  topics: PhysicsTopic[];
}

export const PHYSICS_BRANCHES: PhysicsBranch[] = [
  {
    id: 'classical_mechanics',
    name: 'Classical Mechanics',
    icon: 'Orbit',
    shortDescription: 'The science of motion, forces, momentum, energy, and gravitation from macroscopic bodies to planetary orbits.',
    overview:
      'Classical mechanics describes the physical laws governing the motion of bodies under the influence of a system of forces. Founded upon the mathematical principles of Isaac Newton, Galileo, and later extended by Lagrange and Hamilton, it forms the bedrock of civil, mechanical, aerospace, and robotics engineering.',
    topics: [
      {
        id: 'cm_kinematics',
        title: 'Kinematics & Motion',
        summary: 'Mathematical description of motion without considering the forces causing it: displacement, velocity, acceleration, and projectile trajectories.',
        keyConcepts: ['Displacement vs Distance', 'Instantaneous Velocity (v = dx/dt)', 'Acceleration (a = dv/dt)', 'Constant Acceleration Equations (SUVAT)', 'Projectile Parabolic Trajectory'],
        keyEquations: ['v = u + at', 's = ut + 0.5*a*t^2', 'v^2 = u^2 + 2as'],
        realWorldApplications: ['Autonomous vehicle path tracking', 'Missile and satellite trajectory computation', 'Elevator acceleration profiling'],
      },
      {
        id: 'cm_newton_laws',
        title: "Newton's Three Laws of Motion",
        summary: 'The foundational axioms establishing inertia, the mathematical relation between net force and rate of momentum change, and action-reaction pairs.',
        keyConcepts: ['First Law (Law of Inertia)', 'Second Law (F = dp/dt = ma)', 'Third Law (Action and Reaction are equal and opposite)', 'Normal and Frictional Forces'],
        keyEquations: ['F_net = m * a', 'F_AB = -F_BA', 'f_friction <= mu * N'],
        realWorldApplications: ['Vehicle crumple zone design', 'Rocket launch thrust reaction', 'Structural load balancing in bridges'],
      },
      {
        id: 'cm_gravitation',
        title: 'Universal Law of Gravitation & Orbits',
        summary: 'Every point mass attracts every other point mass by a force directly proportional to the product of their masses and inversely proportional to the square of their distance.',
        keyConcepts: ['Inverse-Square Law', "Gravitational Constant G = 6.67430e-11 N*m^2/kg^2", "Kepler's Three Laws of Planetary Motion", 'Escape Velocity', 'Geostationary Orbits'],
        keyEquations: ['F = G * m1 * m2 / r^2', 'v_escape = sqrt(2 * G * M / R)', 'T^2 = (4 * pi^2 / (G * M)) * a^3'],
        realWorldApplications: ['GPS satellite constellation orbital positioning', 'Interplanetary gravity-assist slingshots', 'Tidal energy prediction'],
      },
      {
        id: 'cm_energy_work',
        title: 'Work, Energy & Conservation of Energy',
        summary: 'Work done by forces transfers energy between kinetic, potential, and thermal forms, with the total energy of an isolated system remaining invariant.',
        keyConcepts: ['Work as Dot Product (W = F · s)', 'Kinetic Energy (0.5*m*v^2)', 'Gravitational Potential Energy (m*g*h)', 'Conservative vs Non-Conservative Forces', 'Power as Work Rate (P = dW/dt)'],
        keyEquations: ['W = F * s * cos(theta)', 'KE = 0.5 * m * v^2', 'PE = m * g * h', 'E_total = KE + PE = Constant'],
        realWorldApplications: ['Hydropower dam generation', 'Roller coaster gravity loops', 'Regenerative braking in electric vehicles'],
      },
      {
        id: 'cm_momentum_collisions',
        title: 'Linear Momentum & Collisions',
        summary: 'In the absence of external net forces, total linear momentum is conserved in all collisions (elastic, inelastic, and explosive).',
        keyConcepts: ['Momentum (p = mv)', 'Impulse-Momentum Theorem (J = Integral F dt = Delta p)', 'Elastic Collisions (Kinetic energy conserved)', 'Completely Inelastic Collisions (Objects stick together)', 'Center of Mass Reference Frame'],
        keyEquations: ['p = m * v', 'J = F_avg * Delta_t = Delta_p', 'm1*u1 + m2*u2 = m1*v1 + m2*v2'],
        realWorldApplications: ['Automotive safety airbags', 'Particle collider physics', 'Ballistics analysis'],
      },
      {
        id: 'cm_rotational',
        title: 'Rotational Dynamics & Angular Momentum',
        summary: 'The rotational analog of linear mechanics: torque causes angular acceleration, with moment of inertia acting as rotational resistance.',
        keyConcepts: ['Torque (tau = r x F)', 'Moment of Inertia (I = sum m*r^2)', 'Rotational Kinetic Energy (0.5*I*omega^2)', 'Conservation of Angular Momentum (L = I*omega)', 'Gyroscopic Precession'],
        keyEquations: ['tau = I * alpha', 'L = I * omega', 'KE_rot = 0.5 * I * omega^2'],
        realWorldApplications: ['Spacecraft reaction wheels for attitude control', 'Turbine flywheel energy storage', 'Helicopter tail rotor counter-torque'],
      },
      {
        id: 'cm_oscillations_shm',
        title: 'Oscillations & Simple Harmonic Motion (SHM)',
        summary: 'Periodic motion driven by a restoring force proportional to displacement (Hooke’s Law), modeling pendulums, springs, and acoustic vibrations.',
        keyConcepts: ['Restoring Force (Hooke’s Law: F = -kx)', 'Natural Frequency & Period', 'Damped Oscillations', 'Resonance and Driving Forces', 'Torsional Pendulums'],
        keyEquations: ['F = -k * x', 'omega = sqrt(k / m)', 'T = 2 * pi * sqrt(m / k)', 'x(t) = A * cos(omega * t + phi)'],
        realWorldApplications: ['Tuned mass dampers in skyscrapers (Taipei 101)', 'Automotive suspension shock absorbers', 'Atomic force microscopy'],
      },
      {
        id: 'cm_fluids',
        title: 'Fluid Mechanics & Hydrodynamics',
        summary: 'Behavior of fluids (liquids and gases) at rest and in motion: hydrostatic pressure, Pascal’s principle, Archimedes’ buoyancy, and Bernoulli’s equation.',
        keyConcepts: ['Hydrostatic Pressure (P = rho*g*h)', "Archimedes' Buoyancy Principle", 'Continuity Equation (A1*v1 = A2*v2)', "Bernoulli's Conservation of Fluid Energy", 'Viscosity and Navier-Stokes introduction'],
        keyEquations: ['P = P_0 + rho * g * h', 'P + 0.5*rho*v^2 + rho*g*h = Constant', 'A1 * v1 = A2 * v2'],
        realWorldApplications: ['Aircraft wing aerodynamic lift', 'Submarine ballast diving control', 'Municipal water distribution networks'],
      },
    ],
  },
  {
    id: 'electromagnetism',
    name: 'Electromagnetism',
    icon: 'Zap',
    shortDescription: 'Electric charges, currents, magnetic fields, induction, and Maxwell’s unification of light and electromagnetism.',
    overview:
      'Electromagnetism governs the interactions of charged particles and electromagnetic radiation. Formulated by Coulomb, Ampère, Faraday, and synthesized into four elegant differential equations by James Clerk Maxwell, it powers all modern electronics, telecommunications, electric motors, and photonics.',
    topics: [
      {
        id: 'em_electrostatics',
        title: 'Electric Charge, Coulomb’s Law & Electric Fields',
        summary: 'Fundamental stationary charges produce electrostatic forces and field lines that permeate surrounding space.',
        keyConcepts: ['Elementary Charge (e = 1.602e-19 C)', "Coulomb's Law", 'Electric Field Intensity (E = F/q)', 'Electric Potential (Voltage)', 'Equipotential Surfaces & Capacitors'],
        keyEquations: ['F = (1 / (4*pi*epsilon_0)) * (q1 * q2 / r^2)', 'E = F / q', 'V = -Integral E · dr'],
        realWorldApplications: ['Capacitive smartphone touchscreens', 'Xerox photocopiers and laser printers', 'Electrostatic precipitators in clean air power plants'],
      },
      {
        id: 'em_gauss_law',
        title: "Gauss's Law for Electricity & Magnetism",
        summary: 'The total electric flux through any closed surface is proportional to the enclosed charge; magnetic field lines have no beginning or end (no magnetic monopoles).',
        keyConcepts: ['Electric Flux (Phi_E)', 'Gaussian Surface Symmetry', 'Zero Electric Field Inside Conductors', 'Non-existence of isolated magnetic charges'],
        keyEquations: ['Integral E · dA = Q_enclosed / epsilon_0', 'Integral B · dA = 0'],
        realWorldApplications: ['Faraday cage lightning protection', 'Shielded coaxial cables', 'MRI magnet gradient design'],
      },
      {
        id: 'em_magnetism_lorentz',
        title: 'Magnetic Fields & The Lorentz Force',
        summary: 'Moving charges generate magnetic fields, and magnetic fields exert a perpendicular force on moving charged particles.',
        keyConcepts: ['Lorentz Force (F = q(E + v x B))', 'Right-Hand Rule', 'Magnetic Dipoles & Ferromagnetism', 'Biot-Savart Law', "Ampère's Circuital Law"],
        keyEquations: ['F = q * (E + v x B)', 'B = (mu_0 * I) / (2 * pi * r) for straight wire', 'tau = m_dipole x B'],
        realWorldApplications: ['Electric motors and actuators', 'Mass spectrometers for isotope detection', 'Tokamak fusion magnetic confinement'],
      },
      {
        id: 'em_induction_faraday',
        title: "Electromagnetic Induction & Faraday's Law",
        summary: 'A time-varying magnetic flux induces an electromotive force (EMF) and electric current in an electrical circuit, governed by Lenz’s opposition law.',
        keyConcepts: ['Magnetic Flux (Phi_B = B · A)', "Faraday's Law of Induction", "Lenz's Law (Opposition to flux change)", 'Self and Mutual Inductance', 'Eddy Currents'],
        keyEquations: ['EMF = -N * (dPhi_B / dt)', 'V_L = -L * (di / dt)'],
        realWorldApplications: ['Grid power transformers', 'Hydroelectric and wind turbine electrical generators', 'Wireless Qi induction charging pads'],
      },
      {
        id: 'em_maxwell_equations',
        title: "Maxwell's Four Equations & Electromagnetic Waves",
        summary: 'The grand synthesis demonstrating that oscillating electric and magnetic fields sustain each other through space as light traveling at speed c.',
        keyConcepts: ['Displacement Current (Maxwell correction)', 'Self-Sustaining Wave Propagation', 'Speed of Light c = 1 / sqrt(mu_0 * epsilon_0)', 'Poynting Vector (Energy flux density)'],
        keyEquations: [
          'div(E) = rho / epsilon_0',
          'div(B) = 0',
          'curl(E) = -dB/dt',
          'curl(B) = mu_0*J + mu_0*epsilon_0*(dE/dt)',
          'c = 1 / sqrt(mu_0 * epsilon_0) = 299,792,458 m/s',
        ],
        realWorldApplications: ['5G mobile telecommunications & Wi-Fi', 'Fiber-optic internet', 'Radar systems and astronomical radio telescopes'],
      },
    ],
  },
  {
    id: 'thermodynamics',
    name: 'Thermodynamics & Statistical Mechanics',
    icon: 'Flame',
    shortDescription: 'Heat, work, entropy, temperature, engines, and the microscopic statistical behavior of matter.',
    overview:
      'Thermodynamics describes the macroscopic relationships between heat, internal energy, work, and entropy. Formulated by Carnot, Clausius, Kelvin, and Boltzmann, its laws dictate the fundamental limits of energy conversion, chemical reactions, and the directional arrow of time.',
    topics: [
      {
        id: 'th_laws',
        title: 'The Four Laws of Thermodynamics',
        summary: 'Zeroth Law defines temperature; First Law conserves energy; Second Law demands non-decreasing entropy; Third Law establishes absolute zero.',
        keyConcepts: ['Zeroth Law (Thermal Equilibrium)', 'First Law (Delta U = Q - W)', 'Second Law (Entropy of an isolated system never decreases)', 'Third Law (S approaches constant as T approaches 0 K)', 'State Functions vs Path Functions'],
        keyEquations: ['Delta_U = Q - W', 'Delta_S_universe >= 0', 'PV = n * R * T'],
        realWorldApplications: ['Thermal power generation cycles', 'Refrigerator and heat pump design', 'Chemical reaction spontaneity (Gibbs Free Energy)'],
      },
      {
        id: 'th_entropy_carnot',
        title: 'Entropy, Heat Engines & The Carnot Cycle',
        summary: 'The Carnot cycle defines the theoretical upper bound for efficiency of any heat engine operating between two temperatures.',
        keyConcepts: ['Carnot Reversible Cycle (2 Isothermal + 2 Adiabatic steps)', 'Carnot Efficiency', 'Microscopic Entropy (S = k_B * ln Omega)', 'The Arrow of Time', 'Exergy and Irreversibility'],
        keyEquations: ['eta_Carnot = 1 - (T_cold / T_hot)', 'Delta_S = Q_rev / T', 'S = k_B * ln(Omega)'],
        realWorldApplications: ['Combined-cycle gas turbines', 'Geothermal power generation', 'Cryogenic liquefaction of hydrogen and helium'],
      },
      {
        id: 'th_statistical_mechanics',
        title: 'Statistical Mechanics & Boltzmann Distribution',
        summary: 'Connecting microscopic molecular velocities and quantum states to macroscopic thermodynamic properties like temperature and pressure.',
        keyConcepts: ['Maxwell-Boltzmann Speed Distribution', 'Partition Function (Z)', 'Equipartition of Energy', 'Degrees of Freedom', 'Fermi-Dirac and Bose-Einstein Statistics intro'],
        keyEquations: ['P(E_i) = (1 / Z) * exp(-E_i / (k_B * T))', 'KE_avg = 1.5 * k_B * T', 'v_rms = sqrt(3 * k_B * T / m)'],
        realWorldApplications: ['Semiconductor carrier transport', 'Atmospheric gas retention on planets', 'Nanotechnology molecular modeling'],
      },
    ],
  },
  {
    id: 'waves_optics',
    name: 'Waves, Acoustics & Optics',
    icon: 'Radio',
    shortDescription: 'Wave mechanics, sound, interference, diffraction, lenses, lasers, and the electromagnetic spectrum.',
    overview:
      'Waves transport energy through matter or vacuum without transporting net matter. From acoustic pressure waves to laser interferometry, understanding wave interference, diffraction, and Snell’s refraction is essential to imaging, telecommunications, and quantum mechanics.',
    topics: [
      {
        id: 'wo_wave_mechanics',
        title: 'Wave Fundamentals & Superposition',
        summary: 'Transverse and longitudinal oscillations, wave velocity, wavelength, frequency, constructive and destructive interference.',
        keyConcepts: ['Wave Equation (v = f * lambda)', 'Phase Difference & Path Difference', 'Principle of Linear Superposition', 'Standing Waves & Harmonics', 'Doppler Effect'],
        keyEquations: ['v = f * lambda', 'y(x,t) = A * sin(k*x - omega*t)', 'f_observed = f_source * ((v +/- v_obs) / (v -/+ v_source))'],
        realWorldApplications: ['Active noise-canceling headphones', 'Ultrasound medical diagnostic imaging', 'Radar speed guns and cosmological redshift'],
      },
      {
        id: 'wo_geometric_optics',
        title: 'Geometric Optics, Reflection & Refraction',
        summary: 'Light rays traversing media boundaries: Snell’s law of refraction, total internal reflection, focal lenses, and curved mirrors.',
        keyConcepts: ["Snell's Law of Refraction", 'Index of Refraction (n = c/v)', 'Total Internal Reflection & Critical Angle', 'Thin Lens Formula', 'Chromatic Aberration'],
        keyEquations: ['n1 * sin(theta1) = n2 * sin(theta2)', 'sin(theta_c) = n2 / n1', '(1 / f) = (1 / v) - (1 / u)'],
        realWorldApplications: ['Subsea fiber-optic communication cables', 'Camera lenses and microscope optics', 'Endoscopic medical instruments'],
      },
      {
        id: 'wo_wave_optics',
        title: 'Physical Optics: Interference, Diffraction & Lasers',
        summary: 'Wave nature of light: Young’s double-slit experiment, diffraction gratings, polarization, stimulated emission, and holography.',
        keyConcepts: ["Young's Double-Slit Fringe Spacing", 'Single-Slit Diffraction Minimum', 'Diffraction Grating Resolution', 'Polarization by Reflection (Brewster’s Angle)', 'Stimulated Emission (Laser action)'],
        keyEquations: ['y_fringe = (m * lambda * D) / d', 'a * sin(theta) = m * lambda', 'tan(theta_B) = n2 / n1'],
        realWorldApplications: ['LIGO gravitational wave laser interferometry', 'Semiconductor photolithography for microchips', 'Spectrophotometry for chemical analysis'],
      },
    ],
  },
  {
    id: 'special_relativity',
    name: 'Special Relativity',
    icon: 'FastForward',
    shortDescription: 'Einstein’s 1905 revolution: invariance of the speed of light, spacetime dilation, length contraction, and E = mc².',
    overview:
      'Formulated by Albert Einstein in 1905, Special Relativity rests on two postulates: the laws of physics are identical in all inertial reference frames, and the speed of light in vacuum is constant for all observers regardless of motion. It reveals that space and time are inextricably woven into four-dimensional spacetime.',
    topics: [
      {
        id: 'sr_postulates_lorentz',
        title: 'Postulates & The Lorentz Transformation',
        summary: 'Why Galilean relativity breaks down near the speed of light, necessitating Lorentz boosts that mix space and time coordinates.',
        keyConcepts: ['Postulate 1: Equivalence of Inertial Frames', 'Postulate 2: Constancy of c', 'Lorentz Factor gamma = 1 / sqrt(1 - v^2/c^2)', 'Spacetime Invariant Interval (ds^2 = -c^2*dt^2 + dx^2 + dy^2 + dz^2)', 'Light Cones and Causality'],
        keyEquations: ['gamma = 1 / sqrt(1 - (v^2 / c^2))', "x' = gamma * (x - v*t)", "t' = gamma * (t - (v*x / c^2))"],
        realWorldApplications: ['Relativistic corrections in GPS satellite clocks', 'Particle accelerator beam synchronization (CERN LHC)', 'Synchrotron radiation facilities'],
      },
      {
        id: 'sr_dilation_contraction',
        title: 'Time Dilation & Length Contraction',
        summary: 'Clocks in relative motion run slower, and moving rulers contract along their direction of motion relative to stationary observers.',
        keyConcepts: ['Proper Time vs Dilated Time', 'Relativistic Length Contraction', 'Atmospheric Muon Decay Experiment', 'The Twin Paradox Resolution'],
        keyEquations: ['Delta_t = gamma * Delta_t_0', 'L = L_0 / gamma'],
        realWorldApplications: ['Atmospheric cosmic ray muon detection at sea level', 'Relativistic heavy ion collisions', 'Deep space relativistic communication planning'],
      },
      {
        id: 'sr_energy_momentum',
        title: 'Relativistic Momentum & Mass-Energy Equivalence',
        summary: 'Mass is concentrated energy: the celebrated relation E = mc² and the complete energy-momentum dispersion relation.',
        keyConcepts: ['Relativistic Momentum (p = gamma * m * v)', 'Rest Mass Energy (E_0 = m * c^2)', 'Total Relativistic Energy (E^2 = (pc)^2 + (mc^2)^2)', 'Mass Defect in Nuclear Reactions', 'Zero-mass particles (Photons: E = pc)'],
        keyEquations: ['E = m * c^2', 'E = gamma * m * c^2', 'E^2 = (p * c)^2 + (m * c^2)^2'],
        realWorldApplications: ['Nuclear fission nuclear power plants', 'Positron Emission Tomography (PET medical scans)', 'Solar core hydrogen thermonuclear fusion'],
      },
    ],
  },
  {
    id: 'general_relativity',
    name: 'General Relativity & Gravitation',
    icon: 'Compass',
    shortDescription: 'Spacetime curvature, Einstein’s field equations, gravitational lensing, black holes, and gravitational waves.',
    overview:
      'Published by Einstein in 1915, General Relativity describes gravity not as an invisible force acting across distance, but as the geometric curvature of four-dimensional spacetime caused by mass, momentum, and energy. Mass tells spacetime how to curve; curved spacetime tells mass how to move.',
    topics: [
      {
        id: 'gr_equivalence_curvature',
        title: 'Equivalence Principle & Spacetime Curvature',
        summary: 'Locally, gravitational acceleration is indistinguishable from an accelerated frame of reference; geometry replaces Newtonian attraction.',
        keyConcepts: ['Strong & Weak Equivalence Principles', 'Geodesics (Straightest paths in curved spacetime)', 'Riemann Curvature Tensor', 'Gravitational Redshift', 'Bending of Light around Stars'],
        keyEquations: ['G_mu_nu + Lambda * g_mu_nu = (8 * pi * G / c^4) * T_mu_nu', 'Delta_f / f = g * h / c^2'],
        realWorldApplications: ['High-precision atomic clock altitude correction', 'Gravitational lensing mapping of dark matter', 'Solar system perihelion precession tracking'],
      },
      {
        id: 'gr_black_holes',
        title: 'Black Holes, Event Horizons & Singularities',
        summary: 'When mass is compressed beyond the Schwarzschild radius, gravity creates an event horizon from which nothing can escape.',
        keyConcepts: ['Schwarzschild Radius (R_s = 2GM/c^2)', 'Event Horizon (Null hypersurface)', 'Gravitational Singularity', 'Rotating Kerr Black Holes & Ergosphere', 'Hawking Radiation quantum evaporation'],
        keyEquations: ['R_s = (2 * G * M) / c^2', 'T_Hawking = (hbar * c^3) / (8 * pi * G * M * k_B)'],
        realWorldApplications: ['Event Horizon Telescope radio imaging (M87*, Sgr A*)', 'Supermassive black hole galactic core regulation', 'Testing quantum gravity hypotheses'],
      },
      {
        id: 'gr_gravitational_waves',
        title: 'Gravitational Waves & Extreme Astrophysics',
        summary: 'Accelerating non-axisymmetric masses radiate ripples through the fabric of spacetime traveling at light speed.',
        keyConcepts: ['Spacetime Metric Perturbation h', 'Quadrupole Radiation Formula', 'Binary Black Hole & Neutron Star Mergers', 'LIGO and Virgo Laser Interferometry', 'Pulsar Timing Arrays'],
        keyEquations: ['h ~ (G / (c^4 * r)) * d^2(Q_ij) / dt^2', 'P_GW = -(32/5) * (G^4/c^5) * (m1^2 * m2^2 * (m1+m2) / r^5)'],
        realWorldApplications: ['Multi-messenger astronomy', 'Neutron star kilonova heavy element (gold, platinum) origin confirmation', 'Cosmological expansion rate measurement'],
      },
    ],
  },
  {
    id: 'quantum_mechanics',
    name: 'Quantum Mechanics',
    icon: 'Atom',
    shortDescription: 'Wave-particle duality, uncertainty principle, Schrödinger equation, wave functions, tunneling, and entanglement.',
    overview:
      'Quantum mechanics describes the fundamental physical properties of nature at the atomic and subatomic scales. It replaces deterministic trajectories with complex probability amplitudes, quantization of observables, and non-local entanglement, underpinning all modern solid-state electronics, lasers, and quantum computing.',
    topics: [
      {
        id: 'qm_duality_uncertainty',
        title: 'Wave-Particle Duality & Heisenberg Uncertainty',
        summary: 'Particles exhibit wave behaviors (de Broglie wavelength) and photons exhibit particle behaviors; position and momentum cannot be simultaneously measured with arbitrary precision.',
        keyConcepts: ['Photoelectric Effect (E = hf)', 'de Broglie Wavelength (lambda = h/p)', "Heisenberg Uncertainty Principle (Delta_x * Delta_p >= hbar/2)", 'Energy-Time Uncertainty (Delta_E * Delta_t >= hbar/2)', 'Wave Packet Dispersion'],
        keyEquations: ['E = h * f', 'lambda = h / p', 'Delta_x * Delta_p >= hbar / 2', 'hbar = h / (2 * pi) = 1.05457e-34 J*s'],
        realWorldApplications: ['Scanning Electron Microscopes (SEM)', 'Quantum dot displays (QLED TVs)', 'Photoelectric solar panels'],
      },
      {
        id: 'qm_schrodinger',
        title: 'The Schrödinger Equation & Wave Functions',
        summary: 'The fundamental differential equation governing the time evolution of a quantum state, whose squared modulus gives probability density.',
        keyConcepts: ['Time-Dependent Schrödinger Equation', 'Time-Independent Schrödinger Equation (H*psi = E*psi)', 'Wave Function Born Interpretation (|psi|^2)', 'Normalization Condition', 'Particle in a Box & Quantized Energy Levels'],
        keyEquations: ['i * hbar * (d_psi / dt) = H_hat * psi', 'H_hat * psi = E * psi', 'P(x) = |psi(x)|^2', 'E_n = (n^2 * h^2) / (8 * m * L^2) for 1D box'],
        realWorldApplications: ['Atomic orbital chemistry models', 'Semiconductor bandgap engineering', 'Solid-state transistor physics'],
      },
      {
        id: 'qm_tunneling_entanglement',
        title: 'Quantum Tunneling, Superposition & Entanglement',
        summary: 'Subatomic particles can penetrate energy barriers higher than their kinetic energy; entangled particles exhibit correlated states regardless of distance.',
        keyConcepts: ['Quantum Barrier Tunneling', 'Superposition Principle (|psi> = alpha|0> + beta|1>)', 'Quantum Entanglement & Bell Inequality', 'EPR Paradox & Non-locality', 'Quantum Decoherence'],
        keyEquations: ['T_tunnel ~ exp(-2 * K * L)', 'K = sqrt(2*m*(V_0 - E)) / hbar', '|Psi> = (1/sqrt(2)) * (|00> + |11>)'],
        realWorldApplications: ['Flash memory NAND floating-gate write operations', 'Scanning Tunneling Microscopes (STM) imaging individual atoms', 'Superconducting quantum computers (IBM, Google) and QKD encryption'],
      },
    ],
  },
  {
    id: 'atomic_nuclear',
    name: 'Atomic & Nuclear Physics',
    icon: 'Radioactive',
    shortDescription: 'Atomic spectra, Bohr model, radioactivity, half-life, nuclear binding energy, fission, and fusion.',
    overview:
      'Atomic and nuclear physics explore the interior architecture of atoms—electron shells, the dense nucleus composed of protons and neutrons, the strong and weak fundamental forces, radioactive transmutation, and the immense energy released by restructuring nuclear bonds.',
    topics: [
      {
        id: 'an_bohr_orbitals',
        title: 'Bohr Atomic Model & Quantum Orbitals',
        summary: 'Quantized angular momentum explains discrete emission and absorption spectral lines in hydrogen and multi-electron elements.',
        keyConcepts: ['Bohr Quantization of Angular Momentum (L = n*hbar)', 'Rydberg Formula for Spectral Lines', 'Quantum Numbers (n, l, m_l, m_s)', 'Pauli Exclusion Principle', 'Aufbau Principle and Electron Shells'],
        keyEquations: ['1 / lambda = R_H * ((1 / n1^2) - (1 / n2^2))', 'r_n = n^2 * a_0', 'E_n = -13.6 eV / n^2 for Hydrogen'],
        realWorldApplications: ['Astronomical stellar spectroscopy (identifying elements in stars)', 'Laser atomic clocks', 'Fluorescent and LED lighting'],
      },
      {
        id: 'an_radioactivity_halflife',
        title: 'Radioactivity, Decay Modes & Half-Life',
        summary: 'Unstable atomic nuclei undergo spontaneous transmutation, emitting alpha particles, beta electrons/positrons, or gamma rays according to exponential decay laws.',
        keyConcepts: ['Alpha Decay (Helium nucleus emission)', 'Beta Minus/Plus Decay & Neutrinos', 'Gamma Ray De-excitation', 'Decay Constant and Half-Life', 'Radiometric Carbon Dating'],
        keyEquations: ['N(t) = N_0 * exp(-lambda * t)', 't_half = ln(2) / lambda = 0.693 / lambda', 'Activity A = lambda * N'],
        realWorldApplications: ['Archaeological Carbon-14 dating', 'Cancer radiation oncology (Cobalt-60)', 'Industrial weld inspection radiography'],
      },
      {
        id: 'an_fission_fusion',
        title: 'Nuclear Binding Energy, Fission & Fusion',
        summary: 'The mass defect per nucleon reaches a maximum near Iron-56; splitting heavy nuclei (fission) or joining light nuclei (fusion) converts mass defect into tremendous energy.',
        keyConcepts: ['Mass Defect (Delta_m = Z*m_p + N*m_n - m_nucleus)', 'Binding Energy Curve & Iron Peak', 'Nuclear Fission Chain Reaction (U-235)', 'Nuclear Fusion (Deuterium-Tritium plasma)', 'Coulomb Barrier & Lawson Criterion for Ignition'],
        keyEquations: ['BE = Delta_m * c^2', '2_H + 3_H -> 4_He (3.5 MeV) + n (14.1 MeV)', 'Q_reaction = (m_reactants - m_products) * c^2'],
        realWorldApplications: ['Commercial clean-energy nuclear power reactors', 'ITER and SPARC magnetic confinement fusion reactors', 'Medical radioisotope generation'],
      },
    ],
  },
  {
    id: 'modern_cosmology',
    name: 'Modern Physics & Cosmology',
    icon: 'Sparkles',
    shortDescription: 'The Standard Model of particle physics, Higgs boson, Dark Matter, Dark Energy, and the Cosmic Microwave Background.',
    overview:
      'Modern physics explores the ultimate frontier of matter, spacetime, and cosmic evolution: classifying the elementary particles of nature through Quantum Field Theory, uncovering the elusive nature of Dark Matter and Dark Energy, and charting cosmic history from the Big Bang to the accelerated expansion of the universe.',
    topics: [
      {
        id: 'mp_standard_model',
        title: 'The Standard Model of Elementary Particles',
        summary: 'The triumphant quantum framework classifying all known elementary matter into quarks, leptons, and gauge bosons mediating the fundamental forces.',
        keyConcepts: ['Quarks (Up, Down, Charm, Strange, Top, Bottom)', 'Leptons (Electron, Muon, Tau, Neutrinos)', 'Gauge Bosons (Photon, Gluons, W/Z Bosons)', 'Higgs Boson & Electroweak Symmetry Breaking', 'Strong, Weak, and Electromagnetic Unification'],
        keyEquations: ['L_SM = L_gauge + L_fermion + L_Higgs + L_Yukawa'],
        realWorldApplications: ['CERN Large Hadron Collider discovery physics', 'Precision neutrino oscillation detectors', 'Advanced superconducting magnet engineering'],
      },
      {
        id: 'mp_dark_universe',
        title: 'Dark Matter, Dark Energy & Cosmic Expansion',
        summary: 'Observations reveal that ordinary visible baryonic matter makes up only 5% of the universe; 27% is cold Dark Matter and 68% is Dark Energy accelerating cosmic expansion.',
        keyConcepts: ['Galaxy Rotation Curves & Mass Discrepancy', 'Cosmological Constant Lambda', "Hubble-Lemaître Law (v = H_0 * d)", 'Cosmic Microwave Background (CMB) 2.725 K', 'Accelerating Universe Type Ia Supernovae'],
        keyEquations: ['v = H_0 * d', 'Omega_total = Omega_matter + Omega_dark_matter + Omega_Lambda ~ 1', 'H(z) = H_0 * sqrt(Omega_m*(1+z)^3 + Omega_r*(1+z)^4 + Omega_Lambda)'],
        realWorldApplications: ['James Webb Space Telescope (JWST) deep field imaging', 'Euclid and Vera Rubin Observatory dark survey telescopes', 'Precision cosmological parameter estimation'],
      },
    ],
  },
];
