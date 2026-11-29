export interface EquationSymbol {
  symbol: string;
  meaning: string;
  siUnit: string;
}

export interface EquationCalculatorVar {
  id: string;
  label: string;
  unit: string;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
}

export interface EquationItem {
  id: string;
  name: string;
  subject: 'Physics' | 'Mathematics' | 'Computer Science';
  branch: string;
  scientist: string;
  formula: string;
  plainEnglish: string;
  symbols: EquationSymbol[];
  conditions: string;
  derivation: string;
  numericalExample: {
    problem: string;
    solution: string;
  };
  realWorldApplication: string;
  relatedEquations: string[];
  calculator?: {
    variables: EquationCalculatorVar[];
    calculate: (vars: Record<string, number>) => {
      result: number;
      unit: string;
      formulaDisplay: string;
    };
  };
}

export const EQUATIONS_CATALOG: EquationItem[] = [
  // 1. Newton's Second Law
  {
    id: 'newton_second_law',
    name: "Newton's Second Law of Motion",
    subject: 'Physics',
    branch: 'Classical Mechanics',
    scientist: 'Isaac Newton (1687)',
    formula: 'F = m \\cdot a',
    plainEnglish: 'The net force acting on an object is equal to the mass of the object multiplied by its acceleration. To change an object’s motion faster or move a heavier object, you need more force.',
    symbols: [
      { symbol: 'F', meaning: 'Net applied force', siUnit: 'Newtons (N = kg·m/s²)' },
      { symbol: 'm', meaning: 'Inertial mass', siUnit: 'Kilograms (kg)' },
      { symbol: 'a', meaning: 'Acceleration', siUnit: 'Meters per second squared (m/s²)' },
    ],
    conditions: 'Valid for inertial reference frames and non-relativistic speeds (v << c) with constant mass.',
    derivation: 'Newton originally stated F = dp/dt (rate of change of linear momentum). Since p = mv, by the product rule F = m(dv/dt) + v(dm/dt). For constant mass dm/dt = 0, leaving F = m·a.',
    numericalExample: {
      problem: 'Calculate the net force required to accelerate a 1200 kg electric vehicle from 0 to 20 m/s in 4 seconds (a = 5 m/s²).',
      solution: 'F = m · a = 1200 kg × 5 m/s² = 6,000 N (6 kN).',
    },
    realWorldApplication: 'Sizing electric vehicle traction motors, calculating rocket launch thrust, and structural safety load design.',
    relatedEquations: ['p = mv', 'KE = 0.5*m*v^2', 'W = F*s*cos(theta)'],
    calculator: {
      variables: [
        { id: 'm', label: 'Mass (m)', unit: 'kg', defaultValue: 1200, min: 1, max: 50000, step: 10 },
        { id: 'a', label: 'Acceleration (a)', unit: 'm/s²', defaultValue: 5, min: 0.1, max: 100, step: 0.1 },
      ],
      calculate: (v) => ({
        result: parseFloat((v.m * v.a).toFixed(2)),
        unit: 'N (Newtons)',
        formulaDisplay: `${v.m} kg × ${v.a} m/s² = ${(v.m * v.a).toLocaleString()} N`,
      }),
    },
  },

  // 2. Universal Gravitation
  {
    id: 'universal_gravitation',
    name: 'Newton’s Law of Universal Gravitation',
    subject: 'Physics',
    branch: 'Classical Mechanics',
    scientist: 'Isaac Newton (1687)',
    formula: 'F = G \\cdot \\frac{m_1 \\cdot m_2}{r^2}',
    plainEnglish: 'Every particle attracts every other particle with a gravitational force directly proportional to the product of their masses and inversely proportional to the square of the distance between them.',
    symbols: [
      { symbol: 'F', meaning: 'Gravitational attraction force', siUnit: 'Newtons (N)' },
      { symbol: 'G', meaning: 'Gravitational Constant (6.67430 × 10⁻¹¹)', siUnit: 'N·m²/kg²' },
      { symbol: 'm₁', meaning: 'Mass of first body', siUnit: 'Kilograms (kg)' },
      { symbol: 'm₂', meaning: 'Mass of second body', siUnit: 'Kilograms (kg)' },
      { symbol: 'r', meaning: 'Center-to-center distance', siUnit: 'Meters (m)' },
    ],
    conditions: 'Applies to point masses or spherically symmetric masses outside their radii (Shell Theorem). Non-relativistic.',
    derivation: 'Deduced by Newton by combining Kepler’s Third Law of planetary orbits (T² proportional to r³) with the centripetal acceleration formula (a = v²/r = 4π²r/T²), proving an inverse-square force law.',
    numericalExample: {
      problem: 'Compute the gravitational attraction between Earth (5.97e24 kg) and a 1000 kg satellite in Low Earth Orbit (r = 7.0e6 m).',
      solution: 'F = (6.674e-11 × 5.97e24 × 1000) / (7.0e6)² = 3.98e17 / 4.9e13 ≈ 8,131 N.',
    },
    realWorldApplication: 'Orbital mechanics for satellite constellations, interplanetary probes, and lunar landing trajectories.',
    relatedEquations: ['v_orbital = sqrt(GM/r)', 'g = GM/R^2', 'T^2 = (4pi^2/GM)r^3'],
    calculator: {
      variables: [
        { id: 'm1', label: 'Mass 1 (m₁)', unit: 'kg', defaultValue: 1000000, min: 100, max: 1e9, step: 1000 },
        { id: 'm2', label: 'Mass 2 (m₂)', unit: 'kg', defaultValue: 500000, min: 100, max: 1e9, step: 1000 },
        { id: 'r', label: 'Distance (r)', unit: 'm', defaultValue: 50, min: 1, max: 10000, step: 1 },
      ],
      calculate: (v) => {
        const G = 6.6743e-11;
        const force = (G * v.m1 * v.m2) / (v.r * v.r);
        return {
          result: parseFloat(force.toExponential(4)),
          unit: 'N',
          formulaDisplay: `(6.674e-11 × ${v.m1} × ${v.m2}) / (${v.r})² = ${force.toExponential(3)} N`,
        };
      },
    },
  },

  // 3. Kinetic Energy
  {
    id: 'kinetic_energy',
    name: 'Kinetic Energy Formula',
    subject: 'Physics',
    branch: 'Classical Mechanics',
    scientist: 'Gottfried Leibniz & Thomas Young',
    formula: 'KE = \\frac{1}{2} \\cdot m \\cdot v^2',
    plainEnglish: 'The energy an object possesses due to its motion. Notice that doubling speed quadruples the kinetic energy (quadratic dependence).',
    symbols: [
      { symbol: 'KE', meaning: 'Kinetic energy', siUnit: 'Joules (J = kg·m²/s²)' },
      { symbol: 'm', meaning: 'Mass of the moving object', siUnit: 'Kilograms (kg)' },
      { symbol: 'v', meaning: 'Velocity / speed', siUnit: 'Meters per second (m/s)' },
    ],
    conditions: 'Valid for speeds much lower than the speed of light (v << c).',
    derivation: 'W = Integral F dx = Integral (m · dv/dt) dx = Integral m · v dv from 0 to v = 1/2 · m · v² (Work-Energy Theorem).',
    numericalExample: {
      problem: 'Find the kinetic energy of a 1500 kg car traveling at highway speed 30 m/s (108 km/h).',
      solution: 'KE = 0.5 × 1500 kg × (30 m/s)² = 0.5 × 1500 × 900 = 675,000 J (675 kJ).',
    },
    realWorldApplication: 'Vehicle braking distance calculations, wind turbine aerodynamic power capture, and meteorite impact energy.',
    relatedEquations: ['W = Delta KE', 'p = mv', 'E = gamma*m*c^2'],
    calculator: {
      variables: [
        { id: 'm', label: 'Mass (m)', unit: 'kg', defaultValue: 1500, min: 1, max: 20000, step: 10 },
        { id: 'v', label: 'Velocity (v)', unit: 'm/s', defaultValue: 30, min: 0, max: 200, step: 1 },
      ],
      calculate: (v) => {
        const ke = 0.5 * v.m * v.v * v.v;
        return {
          result: parseFloat(ke.toFixed(1)),
          unit: 'Joules (J)',
          formulaDisplay: `0.5 × ${v.m} kg × (${v.v} m/s)² = ${ke.toLocaleString()} J`,
        };
      },
    },
  },

  // 4. Hooke's Law
  {
    id: 'hookes_law',
    name: "Hooke's Law of Elasticity",
    subject: 'Physics',
    branch: 'Classical Mechanics',
    scientist: 'Robert Hooke (1678)',
    formula: 'F = -k \\cdot x',
    plainEnglish: 'The restoring force exerted by an elastic spring is directly proportional to its displacement from equilibrium and acts in the opposite direction.',
    symbols: [
      { symbol: 'F', meaning: 'Restoring spring force', siUnit: 'Newtons (N)' },
      { symbol: 'k', meaning: 'Spring stiffness constant', siUnit: 'Newtons per meter (N/m)' },
      { symbol: 'x', meaning: 'Displacement from equilibrium', siUnit: 'Meters (m)' },
    ],
    conditions: 'Valid within the proportional elastic limit of the material (no permanent plastic deformation).',
    derivation: 'Empirically derived from Taylor expansion of an interatomic potential energy curve near its minimum U(x) ≈ U(0) + 0.5·k·x², where force F = -dU/dx = -k·x.',
    numericalExample: {
      problem: 'A car suspension spring has k = 35,000 N/m. How much force is exerted when compressed by 0.08 m (8 cm)?',
      solution: 'F = -k · x = -35,000 N/m × 0.08 m = -2,800 N (upward supporting force).',
    },
    realWorldApplication: 'Automotive shock absorbers, earthquake isolators under buildings, and mechanical scale balances.',
    relatedEquations: ['PE_spring = 0.5*k*x^2', 'T = 2pi*sqrt(m/k)', 'sigma = E * epsilon'],
    calculator: {
      variables: [
        { id: 'k', label: 'Spring Constant (k)', unit: 'N/m', defaultValue: 35000, min: 10, max: 200000, step: 100 },
        { id: 'x', label: 'Displacement (x)', unit: 'm', defaultValue: 0.08, min: -1, max: 1, step: 0.01 },
      ],
      calculate: (v) => {
        const force = -v.k * v.x;
        return {
          result: parseFloat(force.toFixed(2)),
          unit: 'N',
          formulaDisplay: `-${v.k} N/m × ${v.x} m = ${force.toFixed(1)} N`,
        };
      },
    },
  },

  // 5. Angular Momentum
  {
    id: 'angular_momentum',
    name: 'Angular Momentum',
    subject: 'Physics',
    branch: 'Classical Mechanics',
    scientist: 'Leonhard Euler & Isaac Newton',
    formula: 'L = I \\cdot \\omega',
    plainEnglish: 'The rotational analog of linear momentum. In the absence of external torque, angular momentum is conserved (explaining why spinning figure skaters speed up when pulling in their arms).',
    symbols: [
      { symbol: 'L', meaning: 'Angular momentum', siUnit: 'kg·m²/s' },
      { symbol: 'I', meaning: 'Moment of inertia (rotational mass distribution)', siUnit: 'kg·m²' },
      { symbol: 'ω', meaning: 'Angular velocity', siUnit: 'Radians per second (rad/s)' },
    ],
    conditions: 'Valid for rigid body rotation around a principal axis in an inertial reference frame.',
    derivation: 'For a system of particles, L = sum(r_i x p_i) = sum(r_i x (m_i * (omega x r_i))) = (sum m_i r_i^2) * omega = I * omega.',
    numericalExample: {
      problem: 'A satellite reaction wheel with moment of inertia I = 0.05 kg·m² spins at 600 rad/s (~5730 RPM). What is its angular momentum?',
      solution: 'L = I · ω = 0.05 kg·m² × 600 rad/s = 30 kg·m²/s.',
    },
    realWorldApplication: 'Spacecraft attitude orientation via reaction wheels, gyroscope navigation, and helicopter tail rotors.',
    relatedEquations: ['tau = dL/dt = I*alpha', 'KE_rot = 0.5*I*omega^2'],
    calculator: {
      variables: [
        { id: 'I', label: 'Moment of Inertia (I)', unit: 'kg·m²', defaultValue: 0.05, min: 0.001, max: 10, step: 0.005 },
        { id: 'w', label: 'Angular Velocity (ω)', unit: 'rad/s', defaultValue: 600, min: 1, max: 3000, step: 10 },
      ],
      calculate: (v) => ({
        result: parseFloat((v.I * v.w).toFixed(3)),
        unit: 'kg·m²/s',
        formulaDisplay: `${v.I} kg·m² × ${v.w} rad/s = ${(v.I * v.w).toFixed(2)} kg·m²/s`,
      }),
    },
  },

  // 6. Coulomb's Law
  {
    id: 'coulombs_law',
    name: "Coulomb's Law of Electrostatics",
    subject: 'Physics',
    branch: 'Electromagnetism',
    scientist: 'Charles-Augustin de Coulomb (1785)',
    formula: 'F = k_e \\cdot \\frac{|q_1 \\cdot q_2|}{r^2}',
    plainEnglish: 'The electrostatic force between two stationary electric charges is proportional to the product of their charges and inversely proportional to the square of their distance.',
    symbols: [
      { symbol: 'F', meaning: 'Electrostatic force', siUnit: 'Newtons (N)' },
      { symbol: 'k_e', meaning: 'Coulomb constant (8.98755 × 10⁹)', siUnit: 'N·m²/C²' },
      { symbol: 'q₁, q₂', meaning: 'Electric charges', siUnit: 'Coulombs (C)' },
      { symbol: 'r', meaning: 'Distance between charges', siUnit: 'Meters (m)' },
    ],
    conditions: 'Valid for point charges at rest in vacuum or linear isotropic dielectric media.',
    derivation: 'Deduced experimentally using a sensitive torsion balance in 1785, later derived as the spherically symmetric solution to Gauss’s Law: Integral E·dA = q/epsilon_0 => E(4*pi*r^2) = q/epsilon_0 => F = q2*E = (1/(4*pi*epsilon_0)) * (q1*q2/r^2).',
    numericalExample: {
      problem: 'Find the repulsive force between two charges of +2 μC (2e-6 C) separated by 0.1 m.',
      solution: 'F = (8.99e9 × 2e-6 × 2e-6) / (0.1)² = (8.99e9 × 4e-12) / 0.01 = 0.03596 / 0.01 = 3.60 N.',
    },
    realWorldApplication: 'Semiconductor electrostatic discharge protection, atomic bonding models, and laser printer toner deposition.',
    relatedEquations: ['E = F/q', 'V = k*q/r', 'div(E) = rho/epsilon_0'],
    calculator: {
      variables: [
        { id: 'q1', label: 'Charge 1 (q₁)', unit: 'μC', defaultValue: 2, min: 0.1, max: 100, step: 0.1 },
        { id: 'q2', label: 'Charge 2 (q₂)', unit: 'μC', defaultValue: 2, min: 0.1, max: 100, step: 0.1 },
        { id: 'r', label: 'Distance (r)', unit: 'm', defaultValue: 0.1, min: 0.01, max: 5, step: 0.01 },
      ],
      calculate: (v) => {
        const k = 8.98755e9;
        const q1C = v.q1 * 1e-6;
        const q2C = v.q2 * 1e-6;
        const force = (k * q1C * q2C) / (v.r * v.r);
        return {
          result: parseFloat(force.toFixed(3)),
          unit: 'N',
          formulaDisplay: `(8.99e9 × ${v.q1}μC × ${v.q2}μC) / (${v.r} m)² = ${force.toFixed(3)} N`,
        };
      },
    },
  },

  // 7. Ohm's Law
  {
    id: 'ohms_law',
    name: "Ohm's Law",
    subject: 'Physics',
    branch: 'Electromagnetism',
    scientist: 'Georg Simon Ohm (1827)',
    formula: 'V = I \\cdot R',
    plainEnglish: 'The electrical potential difference (voltage) across a conductor is directly proportional to the current flowing through it, with resistance as the constant of proportionality.',
    symbols: [
      { symbol: 'V', meaning: 'Voltage (potential difference)', siUnit: 'Volts (V = J/C)' },
      { symbol: 'I', meaning: 'Electric current', siUnit: 'Amperes (A = C/s)' },
      { symbol: 'R', meaning: 'Electrical resistance', siUnit: 'Ohms (Ω = V/A)' },
    ],
    conditions: 'Applies to ohmic conductors at constant temperature (negligible thermal resistance drift).',
    derivation: 'Microscopic Drude model of electron drift: current density J = n·e·v_d = (n·e²·tau / m)·E = sigma·E. Integrating along wire length L and area A gives V = E·L = (J/sigma)·L = (I/(sigma·A))·L = I·R.',
    numericalExample: {
      problem: 'A heating element connected to a 230 V power outlet draws 10 Amperes. What is its resistance and power consumption?',
      solution: 'R = V / I = 230 V / 10 A = 23 Ω. Power P = V · I = 230 × 10 = 2,300 W (2.3 kW).',
    },
    realWorldApplication: 'Circuit board resistor sizing, household wiring breakers, and battery management system load modeling.',
    relatedEquations: ['P = V*I = I^2*R', 'J = sigma * E', 'R = rho * L / A'],
    calculator: {
      variables: [
        { id: 'I', label: 'Current (I)', unit: 'A', defaultValue: 10, min: 0.1, max: 100, step: 0.5 },
        { id: 'R', label: 'Resistance (R)', unit: 'Ω', defaultValue: 23, min: 0.5, max: 1000, step: 0.5 },
      ],
      calculate: (v) => {
        const voltage = v.I * v.R;
        const power = voltage * v.I;
        return {
          result: parseFloat(voltage.toFixed(2)),
          unit: 'Volts (V)',
          formulaDisplay: `${v.I} A × ${v.R} Ω = ${voltage.toFixed(1)} V (Power: ${power.toFixed(0)} W)`,
        };
      },
    },
  },

  // 8. Lorentz Force
  {
    id: 'lorentz_force',
    name: 'Lorentz Force Law',
    subject: 'Physics',
    branch: 'Electromagnetism',
    scientist: 'Hendrik Lorentz (1895)',
    formula: '\\vec{F} = q \\cdot (\\vec{E} + \\vec{v} \\times \\vec{B})',
    plainEnglish: 'The total electromagnetic force on a charged particle is the sum of the electric force (in line with the E-field) and the magnetic force (perpendicular to both velocity and the B-field).',
    symbols: [
      { symbol: 'F', meaning: 'Total electromagnetic force vector', siUnit: 'Newtons (N)' },
      { symbol: 'q', meaning: 'Charge of particle', siUnit: 'Coulombs (C)' },
      { symbol: 'E', meaning: 'Electric field vector', siUnit: 'Volts per meter (V/m)' },
      { symbol: 'v', meaning: 'Velocity vector', siUnit: 'Meters per second (m/s)' },
      { symbol: 'B', meaning: 'Magnetic flux density', siUnit: 'Tesla (T)' },
    ],
    conditions: 'Valid in classical relativistic electrodynamics for point charges.',
    derivation: 'Arises naturally from the relativistic transformation of the electromagnetic field tensor F_mu_nu acting on four-velocity u^nu: dp^mu/dtau = q * F^mu_nu * u^nu.',
    numericalExample: {
      problem: 'An electron (q = -1.602e-19 C) moves at 3.0e6 m/s perpendicular to a 0.5 T magnetic field with zero electric field. What is the magnetic force?',
      solution: 'F = q · v · B · sin(90°) = 1.602e-19 C × 3.0e6 m/s × 0.5 T = 2.403 × 10⁻¹³ N.',
    },
    realWorldApplication: 'Particle cyclotrons, mass spectrometers, cathode ray tubes, and plasma magnetic confinement in Tokamak fusion reactors.',
    relatedEquations: ['r_cyclotron = mv / (qB)', 'EMF = -dPhi/dt'],
    calculator: {
      variables: [
        { id: 'v', label: 'Velocity (v)', unit: 'm/s', defaultValue: 3000000, min: 1000, max: 2e7, step: 50000 },
        { id: 'B', label: 'Magnetic Field (B)', unit: 'T', defaultValue: 0.5, min: 0.01, max: 10, step: 0.05 },
      ],
      calculate: (v) => {
        const q = 1.60218e-19;
        const force = q * v.v * v.B;
        return {
          result: parseFloat(force.toExponential(4)),
          unit: 'N',
          formulaDisplay: `(1.602e-19 C) × (${v.v.toLocaleString()} m/s) × (${v.B} T) = ${force.toExponential(3)} N`,
        };
      },
    },
  },

  // 9. Faraday's Law
  {
    id: 'faradays_law',
    name: "Faraday's Law of Electromagnetic Induction",
    subject: 'Physics',
    branch: 'Electromagnetism',
    scientist: 'Michael Faraday (1831)',
    formula: '\\mathcal{E} = -N \\cdot \\frac{d\\Phi_B}{dt}',
    plainEnglish: 'A changing magnetic flux through a wire loop induces an electromotive force (voltage). The negative sign (Lenz’s Law) indicates that the induced current creates a magnetic field opposing the change.',
    symbols: [
      { symbol: 'E', meaning: 'Induced electromotive force (voltage)', siUnit: 'Volts (V)' },
      { symbol: 'N', meaning: 'Number of wire turns in coil', siUnit: 'Dimensionless' },
      { symbol: 'Φ_B', meaning: 'Magnetic flux (B · A)', siUnit: 'Webers (Wb = T·m²)' },
      { symbol: 't', meaning: 'Time', siUnit: 'Seconds (s)' },
    ],
    conditions: 'Valid for all closed contours in time-dependent magnetic fields.',
    derivation: 'Differential Maxwell-Faraday equation: curl(E) = -dB/dt. Taking surface integral over area A and applying Stokes’ Theorem gives line integral E·dr = -d/dt (surface integral B·dA) => EMF = -dPhi_B/dt.',
    numericalExample: {
      problem: 'A coil of 500 turns experiences a magnetic flux change of 0.04 Webers over 0.02 seconds. What EMF is induced?',
      solution: 'EMF = -500 × (0.04 Wb / 0.02 s) = -500 × 2 = -1,000 Volts (1 kV).',
    },
    realWorldApplication: 'Electric generators in hydro/nuclear dams, high-voltage transformers, and induction cooking tops.',
    relatedEquations: ['curl(E) = -dB/dt', 'Phi_B = B * A * cos(theta)', 'V_secondary = V_prim * (N_sec/N_prim)'],
    calculator: {
      variables: [
        { id: 'N', label: 'Coil Turns (N)', unit: 'turns', defaultValue: 500, min: 1, max: 5000, step: 10 },
        { id: 'dPhi', label: 'Flux Change (ΔΦ)', unit: 'Wb', defaultValue: 0.04, min: 0.001, max: 2, step: 0.005 },
        { id: 'dt', label: 'Time (Δt)', unit: 's', defaultValue: 0.02, min: 0.001, max: 2, step: 0.005 },
      ],
      calculate: (v) => {
        const emf = Math.abs((v.N * v.dPhi) / v.dt);
        return {
          result: parseFloat(emf.toFixed(1)),
          unit: 'Volts (V)',
          formulaDisplay: `${v.N} × (${v.dPhi} Wb / ${v.dt} s) = ${emf.toLocaleString()} V`,
        };
      },
    },
  },

  // 10. First Law of Thermodynamics
  {
    id: 'first_law_thermodynamics',
    name: 'First Law of Thermodynamics',
    subject: 'Physics',
    branch: 'Thermodynamics',
    scientist: 'Rudolf Clausius & James Joule (1850)',
    formula: '\\Delta U = Q - W',
    plainEnglish: 'The change in internal energy of a closed system equals the net heat added to the system minus the work done by the system on its surroundings (conservation of thermal energy).',
    symbols: [
      { symbol: 'ΔU', meaning: 'Change in internal energy', siUnit: 'Joules (J)' },
      { symbol: 'Q', meaning: 'Net heat transferred into system', siUnit: 'Joules (J)' },
      { symbol: 'W', meaning: 'Work done by the system', siUnit: 'Joules (J)' },
    ],
    conditions: 'Valid for any thermodynamic process in a closed system (no mass exchange).',
    derivation: 'Expression of the conservation of energy principle: Total energy can neither be created nor destroyed; heat and work are path-dependent transfer mechanisms altering the state function U.',
    numericalExample: {
      problem: 'A gas cylinder absorbs 800 J of heat while expanding and doing 350 J of mechanical work pushing a piston. What is the change in internal energy?',
      solution: 'ΔU = Q - W = 800 J - 350 J = +450 Joules.',
    },
    realWorldApplication: 'Internal combustion engine efficiency analysis, gas turbine thermodynamic cycles, and HVAC heat pump design.',
    relatedEquations: ['PV = nRT', 'W = Integral P dV', 'Delta_S = Q_rev / T'],
    calculator: {
      variables: [
        { id: 'Q', label: 'Heat Influx (Q)', unit: 'J', defaultValue: 800, min: -5000, max: 20000, step: 50 },
        { id: 'W', label: 'Work Done (W)', unit: 'J', defaultValue: 350, min: -5000, max: 20000, step: 50 },
      ],
      calculate: (v) => {
        const du = v.Q - v.W;
        return {
          result: parseFloat(du.toFixed(1)),
          unit: 'Joules (J)',
          formulaDisplay: `${v.Q} J - ${v.W} J = ${du.toLocaleString()} J`,
        };
      },
    },
  },

  // 11. Ideal Gas Law
  {
    id: 'ideal_gas_law',
    name: 'Ideal Gas Law',
    subject: 'Physics',
    branch: 'Thermodynamics',
    scientist: 'Benoît Paul Émile Clapeyron (1834)',
    formula: 'P \\cdot V = n \\cdot R \\cdot T',
    plainEnglish: 'The pressure multiplied by volume of an ideal gas is directly proportional to the molar quantity of gas and its absolute temperature in Kelvin.',
    symbols: [
      { symbol: 'P', meaning: 'Absolute gas pressure', siUnit: 'Pascals (Pa = N/m²)' },
      { symbol: 'V', meaning: 'Gas volume', siUnit: 'Cubic meters (m³)' },
      { symbol: 'n', meaning: 'Amount of substance', siUnit: 'Moles (mol)' },
      { symbol: 'R', meaning: 'Universal gas constant (8.314462)', siUnit: 'J/(mol·K)' },
      { symbol: 'T', meaning: 'Absolute temperature', siUnit: 'Kelvin (K = °C + 273.15)' },
    ],
    conditions: 'Valid at low pressures and high temperatures where molecular volume and intermolecular attractive forces are negligible.',
    derivation: 'Combination of Boyle’s Law (P proportional to 1/V), Charles’s Law (V proportional to T), and Avogadro’s Law (V proportional to n), unified into PV = nRT.',
    numericalExample: {
      problem: 'Calculate the pressure of 2.0 moles of gas occupying 0.05 m³ at 300 K (27°C).',
      solution: 'P = (n · R · T) / V = (2.0 × 8.314 × 300) / 0.05 = 4988.4 / 0.05 = 99,768 Pa (~1.0 atm).',
    },
    realWorldApplication: 'Scuba diving tank safety pressure ratings, hot air balloon buoyancy, and aerosol canister burst calculations.',
    relatedEquations: ['(P + a/V^2)(V - b) = RT', 'v_rms = sqrt(3RT/M)'],
    calculator: {
      variables: [
        { id: 'n', label: 'Moles (n)', unit: 'mol', defaultValue: 2, min: 0.1, max: 100, step: 0.5 },
        { id: 'T', label: 'Temperature (T)', unit: 'K', defaultValue: 300, min: 50, max: 2000, step: 10 },
        { id: 'V', label: 'Volume (V)', unit: 'm³', defaultValue: 0.05, min: 0.001, max: 5, step: 0.005 },
      ],
      calculate: (v) => {
        const R = 8.31446;
        const pressure = (v.n * R * v.T) / v.V;
        return {
          result: parseFloat(pressure.toFixed(1)),
          unit: 'Pa',
          formulaDisplay: `(${v.n} mol × 8.314 × ${v.T} K) / ${v.V} m³ = ${pressure.toLocaleString()} Pa (${(pressure / 101325).toFixed(2)} atm)`,
        };
      },
    },
  },

  // 12. Carnot Efficiency
  {
    id: 'carnot_efficiency',
    name: 'Carnot Maximum Thermal Efficiency',
    subject: 'Physics',
    branch: 'Thermodynamics',
    scientist: 'Nicolas Léonard Sadi Carnot (1824)',
    formula: '\\eta_{Carnot} = 1 - \\frac{T_c}{T_h}',
    plainEnglish: 'The maximum theoretical efficiency of any heat engine operating between a hot reservoir (T_h) and a cold reservoir (T_c). No engine can be 100% efficient unless the cold reservoir is at absolute zero (0 K).',
    symbols: [
      { symbol: 'η', meaning: 'Carnot thermal efficiency fraction', siUnit: 'Dimensionless (0 to 1)' },
      { symbol: 'T_c', meaning: 'Cold reservoir temperature', siUnit: 'Kelvin (K)' },
      { symbol: 'T_h', meaning: 'Hot reservoir temperature', siUnit: 'Kelvin (K)' },
    ],
    conditions: 'Applies to fully reversible cycles with zero frictional or thermal dissipation losses.',
    derivation: 'Efficiency eta = W / Q_h = (Q_h - Q_c) / Q_h = 1 - Q_c / Q_h. In a reversible Carnot cycle, Delta_S_total = Q_h/T_h - Q_c/T_c = 0 => Q_c/Q_h = T_c/T_h. Thus eta = 1 - T_c / T_h.',
    numericalExample: {
      problem: 'A steam turbine operates between steam at 550°C (823 K) and cooling water at 25°C (298 K). What is its maximum possible efficiency?',
      solution: 'η = 1 - (298 / 823) = 1 - 0.362 = 0.638 (63.8% theoretical maximum).',
    },
    realWorldApplication: 'Thermal power plant optimization, jet engine turbine temperature thresholds, and cryogenic coolers.',
    relatedEquations: ['Delta_S = Q/T', 'COP_refrig = T_c / (T_h - T_c)'],
    calculator: {
      variables: [
        { id: 'Th', label: 'Hot Reservoir (T_h)', unit: 'K', defaultValue: 823, min: 300, max: 2500, step: 10 },
        { id: 'Tc', label: 'Cold Reservoir (T_c)', unit: 'K', defaultValue: 298, min: 10, max: 800, step: 5 },
      ],
      calculate: (v) => {
        const eff = Math.max(0, 1 - v.Tc / v.Th);
        return {
          result: parseFloat((eff * 100).toFixed(2)),
          unit: '%',
          formulaDisplay: `1 - (${v.Tc} K / ${v.Th} K) = ${(eff * 100).toFixed(1)}%`,
        };
      },
    },
  },

  // 13. Boltzmann Entropy
  {
    id: 'boltzmann_entropy',
    name: 'Boltzmann Entropy Formula',
    subject: 'Physics',
    branch: 'Thermodynamics',
    scientist: 'Ludwig Boltzmann (1877)',
    formula: 'S = k_B \\cdot \\ln(\\Omega)',
    plainEnglish: 'Entropy is a measure of the number of microscopic ways (microstates, Ω) the particles of a system can be arranged while yielding the same macroscopic appearance.',
    symbols: [
      { symbol: 'S', meaning: 'Statistical entropy', siUnit: 'Joules per Kelvin (J/K)' },
      { symbol: 'k_B', meaning: 'Boltzmann constant (1.380649 × 10⁻²³)', siUnit: 'J/K' },
      { symbol: 'Ω', meaning: 'Number of accessible microscopic states', siUnit: 'Dimensionless' },
    ],
    conditions: 'Valid for microcanonical ensembles in thermodynamic equilibrium.',
    derivation: 'Assuming entropy is an extensive additive property: S(A+B) = S(A) + S(B). The composite number of microstates is multiplicative: Omega(A+B) = Omega(A) * Omega(B). The unique continuous function satisfying f(x*y) = f(x) + f(y) is the logarithm: S = k_B * ln(Omega).',
    numericalExample: {
      problem: 'Calculate the entropy of a system with 1.0 × 10²³ accessible quantum microstates.',
      solution: 'S = 1.3806e-23 J/K × ln(1.0e23) = 1.3806e-23 × 52.96 = 7.31 × 10⁻²² J/K.',
    },
    realWorldApplication: 'Information theory data compression limits (Shannon Entropy), crystal melting, and protein folding thermodynamics.',
    relatedEquations: ['H(X) = -sum p(x) log2 p(x)', 'Delta_S = Q_rev / T'],
    calculator: {
      variables: [
        { id: 'log10Omega', label: 'Log₁₀ of Microstates (log₁₀Ω)', unit: 'exponent', defaultValue: 23, min: 1, max: 100, step: 1 },
      ],
      calculate: (v) => {
        const kB = 1.380649e-23;
        const lnOmega = v.log10Omega * Math.LN10;
        const entropy = kB * lnOmega;
        return {
          result: parseFloat(entropy.toExponential(4)),
          unit: 'J/K',
          formulaDisplay: `(1.38e-23 J/K) × ln(10^${v.log10Omega}) = ${entropy.toExponential(3)} J/K`,
        };
      },
    },
  },

  // 14. Mass-Energy Equivalence
  {
    id: 'mass_energy_equivalence',
    name: 'Mass-Energy Equivalence',
    subject: 'Physics',
    branch: 'Special Relativity',
    scientist: 'Albert Einstein (1905)',
    formula: 'E = m \\cdot c^2',
    plainEnglish: 'Mass is concentrated energy. Because the speed of light squared (c² ≈ 9 × 10¹⁶ m²/s²) is gigantic, a tiny amount of mass holds a tremendous reservoir of energy.',
    symbols: [
      { symbol: 'E', meaning: 'Rest-mass energy equivalent', siUnit: 'Joules (J)' },
      { symbol: 'm', meaning: 'Rest mass', siUnit: 'Kilograms (kg)' },
      { symbol: 'c', meaning: 'Speed of light in vacuum (299,792,458)', siUnit: 'Meters per second (m/s)' },
    ],
    conditions: 'Applies to any body at rest in its inertial frame. For moving particles, use E² = (pc)² + (mc²)².',
    derivation: 'In Einstein’s 1905 derivation, considering a body emitting light radiation in opposite directions: conservation of energy and relativistic Doppler momentum shifts demonstrated that if a body gives off energy L in the form of radiation, its mass diminishes by L/c².',
    numericalExample: {
      problem: 'How much energy is released if 1 gram (0.001 kg) of matter is completely converted to energy?',
      solution: 'E = 0.001 kg × (2.998e8 m/s)² = 0.001 × 8.988e16 = 8.99 × 10¹³ Joules (~21.5 kilotons of TNT, equivalent to an atomic bomb).',
    },
    realWorldApplication: 'Nuclear fission reactors, solar core fusion generating sunlight, and PET medical positron scanners.',
    relatedEquations: ['E^2 = (p*c)^2 + (m*c^2)^2', 'gamma = 1 / sqrt(1 - v^2/c^2)'],
    calculator: {
      variables: [
        { id: 'm', label: 'Mass (m)', unit: 'grams', defaultValue: 1, min: 0.001, max: 1000, step: 0.1 },
      ],
      calculate: (v) => {
        const c = 299792458;
        const massKg = v.m * 0.001;
        const energyJ = massKg * c * c;
        return {
          result: parseFloat(energyJ.toExponential(4)),
          unit: 'Joules (J)',
          formulaDisplay: `${v.m} g × c² = ${energyJ.toExponential(3)} J (~${(energyJ / 4.184e12).toFixed(1)} tons of TNT)`,
        };
      },
    },
  },

  // 15. Lorentz Factor & Time Dilation
  {
    id: 'lorentz_time_dilation',
    name: 'Relativistic Time Dilation & Lorentz Factor',
    subject: 'Physics',
    branch: 'Special Relativity',
    scientist: 'Albert Einstein & Hendrik Lorentz (1905)',
    formula: '\\Delta t = \\gamma \\cdot \\Delta t_0 = \\frac{\\Delta t_0}{\\sqrt{1 - \\frac{v^2}{c^2}}}',
    plainEnglish: 'A clock moving relative to an observer ticks slower than a stationary clock. As speed approaches light speed (v -> c), the Lorentz factor γ approaches infinity.',
    symbols: [
      { symbol: 'Δt', meaning: 'Dilated time interval measured by outside stationary observer', siUnit: 'Seconds (s)' },
      { symbol: 'Δt₀', meaning: 'Proper time interval measured in the moving frame', siUnit: 'Seconds (s)' },
      { symbol: 'γ', meaning: 'Lorentz factor: 1 / sqrt(1 - v²/c²)', siUnit: 'Dimensionless (>= 1)' },
      { symbol: 'v', meaning: 'Relative velocity', siUnit: 'Meters per second (m/s)' },
      { symbol: 'c', meaning: 'Speed of light', siUnit: 'm/s' },
    ],
    conditions: 'Valid for inertial reference frames in flat Minkowski spacetime.',
    derivation: 'Consider a light clock bouncing a photon between two mirrors separated by distance L. In the moving frame, proper time Delta_t_0 = 2L/c. For a stationary observer, the light traverses a hypotenuse path sqrt(L² + (v*Delta_t/2)²). Using Pythagoras: (c*Delta_t/2)² = L² + (v*Delta_t/2)², which rearranges directly to Delta_t = Delta_t_0 / sqrt(1 - v²/c²).',
    numericalExample: {
      problem: 'An astronaut travels in a rocket at 80% light speed (v = 0.8c). If 10 years pass on Earth, how much time passes for the astronaut?',
      solution: 'γ = 1 / sqrt(1 - 0.8²) = 1 / sqrt(0.36) = 1 / 0.6 = 1.667. Astronaut time Δt₀ = 10 yr / 1.667 = 6.0 years.',
    },
    realWorldApplication: 'GPS satellite atomic clock corrections (relativistic time dilation makes satellite clocks gain ~38 microseconds/day without software correction), particle accelerator muon lifetimes.',
    relatedEquations: ['L = L_0 / gamma', 'p = gamma * m * v', 'ds^2 = -c^2*dt^2 + dx^2'],
    calculator: {
      variables: [
        { id: 'v_frac', label: 'Speed Fraction (v / c)', unit: 'fraction of c', defaultValue: 0.8, min: 0.01, max: 0.999, step: 0.01 },
        { id: 'dt0', label: 'Proper Time (Δt₀)', unit: 'years', defaultValue: 1, min: 0.1, max: 100, step: 0.5 },
      ],
      calculate: (v) => {
        const gamma = 1 / Math.sqrt(1 - v.v_frac * v.v_frac);
        const dilatedTime = gamma * v.dt0;
        return {
          result: parseFloat(dilatedTime.toFixed(3)),
          unit: 'years',
          formulaDisplay: `γ = ${gamma.toFixed(3)} => ${v.dt0} yr × ${gamma.toFixed(2)} = ${dilatedTime.toFixed(2)} yr`,
        };
      },
    },
  },

  // 16. Einstein Field Equations
  {
    id: 'einstein_field_equations',
    name: 'Einstein Field Equations of General Relativity',
    subject: 'Physics',
    branch: 'General Relativity',
    scientist: 'Albert Einstein (1915)',
    formula: 'G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}',
    plainEnglish: 'Matter and energy tell spacetime how to curve (energy-momentum tensor T_μν); curved spacetime tells matter and energy how to move (Einstein curvature tensor G_μν).',
    symbols: [
      { symbol: 'G_μν', meaning: 'Einstein curvature tensor (Ricci tensor R_μν - 0.5·R·g_μν)', siUnit: '1/m²' },
      { symbol: 'Λ', meaning: 'Cosmological constant (Dark Energy density)', siUnit: '1/m²' },
      { symbol: 'g_μν', meaning: 'Spacetime metric tensor defining 4D distance', siUnit: 'Dimensionless' },
      { symbol: 'T_μν', meaning: 'Stress-energy-momentum tensor', siUnit: 'J/m³ or N/m²' },
      { symbol: 'G', meaning: 'Newtonian gravitational constant', siUnit: 'N·m²/kg²' },
    ],
    conditions: 'Valid across four-dimensional pseudo-Riemannian spacetime geometry.',
    derivation: 'Derived by requiring that the field equations satisfy energy-momentum conservation (divergence of T_μν = 0), yield Newtonian gravity in the weak-field low-velocity limit, and derive from the Einstein-Hilbert action S = Integral (R - 2*Lambda) * sqrt(-g) d^4x.',
    numericalExample: {
      problem: 'Calculate the Schwarzschild event horizon radius R_s = 2GM/c² for our Sun (M = 1.989 × 10³⁰ kg).',
      solution: 'R_s = (2 × 6.674e-11 × 1.989e30) / (2.998e8)² = 2.655e20 / 8.988e16 ≈ 2,954 meters (~2.95 km).',
    },
    realWorldApplication: 'Gravitational wave detection (LIGO), black hole imaging by the Event Horizon Telescope, and GPS satellite gravitational potential frequency adjustments.',
    relatedEquations: ['R_s = 2GM/c^2', 'Delta_f / f = g*h/c^2', 'ds^2 = g_mu_nu dx^mu dx^nu'],
    calculator: {
      variables: [
        { id: 'solar_masses', label: 'Mass in Solar Masses (M_☉)', unit: 'M_sun', defaultValue: 1, min: 0.1, max: 1000000000, step: 1 },
      ],
      calculate: (v) => {
        const rsPerSolarMass = 2954; // meters
        const rs = v.solar_masses * rsPerSolarMass;
        return {
          result: parseFloat((rs / 1000).toFixed(2)),
          unit: 'km (Schwarzschild Radius)',
          formulaDisplay: `2GM/c² = ${(rs / 1000).toLocaleString()} km event horizon radius`,
        };
      },
    },
  },

  // 17. Schrödinger Wave Equation
  {
    id: 'schrodinger_equation',
    name: 'Time-Dependent Schrödinger Equation',
    subject: 'Physics',
    branch: 'Quantum Mechanics',
    scientist: 'Erwin Schrödinger (1926)',
    formula: 'i\\hbar \\frac{\\partial \\psi}{\\partial t} = \\hat{H} \\psi = \\left( -\\frac{\\hbar^2}{2m} \\nabla^2 + V(\\vec{r}, t) \\right) \\psi',
    plainEnglish: 'The fundamental law of quantum mechanics describing how the quantum state (wave function ψ) of a physical system evolves deterministically over time.',
    symbols: [
      { symbol: 'i', meaning: 'Imaginary unit (sqrt(-1))', siUnit: 'Dimensionless' },
      { symbol: 'ℏ', meaning: 'Reduced Planck constant (h / 2π = 1.05457 × 10⁻³⁴)', siUnit: 'J·s' },
      { symbol: 'ψ', meaning: 'Wave function probability amplitude', siUnit: '1/m^(3/2)' },
      { symbol: 'Ĥ', meaning: 'Hamiltonian operator (total energy = kinetic + potential)', siUnit: 'Joules (J)' },
      { symbol: 'm', meaning: 'Mass of the quantum particle', siUnit: 'kg' },
      { symbol: 'V', meaning: 'Potential energy function', siUnit: 'Joules (J)' },
    ],
    conditions: 'Valid for non-relativistic quantum particles. For relativistic particles, use the Dirac or Klein-Gordon equations.',
    derivation: 'Constructed by analogy with classical Hamiltonian mechanics and de Broglie wave relations: replace energy E with operator i*hbar*(d/dt) and momentum p with operator -i*hbar*grad in the classical relation E = p²/(2m) + V.',
    numericalExample: {
      problem: 'Find the ground-state energy E₁ of an electron (m = 9.109e-31 kg) trapped in a 1D quantum well of width L = 1.0 nanometer (1e-9 m).',
      solution: 'E₁ = (1² × h²) / (8 × m × L²) = (6.626e-34)² / (8 × 9.109e-31 × 1e-18) = 4.39e-67 / 7.287e-48 = 6.02 × 10⁻²⁰ J ≈ 0.376 eV.',
    },
    realWorldApplication: 'Semiconductor transistor quantum modeling, chemical bond simulation in pharmaceuticals, and quantum computing qubit gate design.',
    relatedEquations: ['P(x) = |psi(x)|^2', 'H*psi = E*psi', 'Delta_x * Delta_p >= hbar/2'],
    calculator: {
      variables: [
        { id: 'L_nm', label: 'Quantum Well Width (L)', unit: 'nm', defaultValue: 1.0, min: 0.1, max: 20, step: 0.1 },
        { id: 'n', label: 'Quantum Level (n)', unit: 'integer', defaultValue: 1, min: 1, max: 10, step: 1 },
      ],
      calculate: (v) => {
        const h = 6.62607e-34;
        const me = 9.10938e-31;
        const L = v.L_nm * 1e-9;
        const energyJ = (v.n * v.n * h * h) / (8 * me * L * L);
        const energyEV = energyJ / 1.60218e-19;
        return {
          result: parseFloat(energyEV.toFixed(3)),
          unit: 'eV',
          formulaDisplay: `E_${v.n} = ${energyEV.toFixed(3)} eV (${energyJ.toExponential(3)} J)`,
        };
      },
    },
  },

  // 18. Heisenberg Uncertainty Principle
  {
    id: 'heisenberg_uncertainty',
    name: 'Heisenberg Uncertainty Principle',
    subject: 'Physics',
    branch: 'Quantum Mechanics',
    scientist: 'Werner Heisenberg (1927)',
    formula: '\\Delta x \\cdot \\Delta p \\ge \\frac{\\hbar}{2}',
    plainEnglish: 'You cannot simultaneously know both the precise position and precise momentum of a quantum particle. The more accurately you pinpoint where it is, the less accurately you can know how fast it is moving.',
    symbols: [
      { symbol: 'Δx', meaning: 'Standard deviation (uncertainty) in position', siUnit: 'Meters (m)' },
      { symbol: 'Δp', meaning: 'Standard deviation (uncertainty) in momentum', siUnit: 'kg·m/s' },
      { symbol: 'ℏ', meaning: 'Reduced Planck constant (1.05457 × 10⁻³⁴)', siUnit: 'J·s' },
    ],
    conditions: 'Fundamental mathematical property of any wave-like system (Fourier transform duality).',
    derivation: 'Derived rigorously by Kennard and Robertson using operator non-commutativity: [x̂, p̂] = i·ℏ. For any two Hermitian operators A and B, the Robertson relation states: sigma_A · sigma_B >= 0.5 · |<[A, B]>|.',
    numericalExample: {
      problem: 'If an electron’s position is measured within Δx = 1.0 × 10⁻¹⁰ m (atomic diameter), what is its minimum momentum uncertainty and velocity uncertainty?',
      solution: 'Δp >= ℏ / (2 · Δx) = 1.054e-34 / (2 × 1.0e-10) = 5.27 × 10⁻²⁵ kg·m/s. Δv = Δp / m = 5.27e-25 / 9.109e-31 ≈ 5.79 × 10⁵ m/s (~579 km/s).',
    },
    realWorldApplication: 'Explains why atomic electrons do not spiral into the nucleus, scanning tunneling microscope resolution limits, and laser cavity shot noise.',
    relatedEquations: ['Delta_E * Delta_t >= hbar/2', 'lambda = h/p', '[x, p] = i*hbar'],
    calculator: {
      variables: [
        { id: 'dx_pm', label: 'Position Uncertainty (Δx)', unit: 'picometers (pm)', defaultValue: 100, min: 1, max: 10000, step: 10 },
      ],
      calculate: (v) => {
        const hbar = 1.0545718e-34;
        const me = 9.10938e-31;
        const dx = v.dx_pm * 1e-12;
        const dp = hbar / (2 * dx);
        const dv = dp / me;
        return {
          result: parseFloat((dv / 1000).toFixed(1)),
          unit: 'km/s (Velocity uncertainty Δv)',
          formulaDisplay: `Δp = ${dp.toExponential(2)} kg·m/s => Δv >= ${(dv / 1000).toFixed(0)} km/s`,
        };
      },
    },
  },

  // 19. de Broglie Wavelength
  {
    id: 'de_broglie_wavelength',
    name: 'de Broglie Matter Wavelength',
    subject: 'Physics',
    branch: 'Quantum Mechanics',
    scientist: 'Louis de Broglie (1924)',
    formula: '\\lambda = \\frac{h}{p} = \\frac{h}{m \\cdot v}',
    plainEnglish: 'All matter exhibits wave characteristics. The wavelength of any particle is inversely proportional to its momentum. Heavy baseballs have undetectable wavelengths, but electrons have wavelengths comparable to atomic spacing.',
    symbols: [
      { symbol: 'λ', meaning: 'de Broglie wavelength', siUnit: 'Meters (m)' },
      { symbol: 'h', meaning: 'Planck constant (6.62607 × 10⁻³⁴)', siUnit: 'Joule·seconds (J·s)' },
      { symbol: 'p', meaning: 'Momentum (m · v)', siUnit: 'kg·m/s' },
    ],
    conditions: 'Valid for all particles. Relativistic momentum p = γmv must be used near light speed.',
    derivation: 'For a photon, E = hf = hc/lambda and E = pc. Equating them gives pc = hc/lambda => lambda = h/p. De Broglie boldly hypothesized that this relationship applies universally to all material particles.',
    numericalExample: {
      problem: 'Compute the de Broglie wavelength of an electron (m = 9.109e-31 kg) accelerated to 1.0 × 10⁶ m/s.',
      solution: 'λ = h / (m · v) = 6.626e-34 / (9.109e-31 × 1.0e6) = 6.626e-34 / 9.109e-25 = 7.27 × 10⁻¹⁰ m (0.727 nm).',
    },
    realWorldApplication: 'Transmission electron microscopes (TEM) achieving 100,000x greater magnification than light microscopes, and neutron scattering crystallography.',
    relatedEquations: ['E = hf', 'p = hbar * k', 'Delta_x * Delta_p >= hbar/2'],
    calculator: {
      variables: [
        { id: 'v_kms', label: 'Electron Velocity (v)', unit: 'km/s', defaultValue: 1000, min: 10, max: 50000, step: 50 },
      ],
      calculate: (v) => {
        const h = 6.62607e-34;
        const me = 9.10938e-31;
        const vel = v.v_kms * 1000;
        const wavelength = h / (me * vel);
        const wavelengthNm = wavelength * 1e9;
        return {
          result: parseFloat(wavelengthNm.toFixed(4)),
          unit: 'nanometers (nm)',
          formulaDisplay: `h / (m_e × ${v.v_kms} km/s) = ${wavelengthNm.toFixed(3)} nm (${(wavelength * 1e12).toFixed(1)} pm)`,
        };
      },
    },
  },

  // 20. Radioactive Decay Law
  {
    id: 'radioactive_decay',
    name: 'Radioactive Decay Law',
    subject: 'Physics',
    branch: 'Atomic & Nuclear Physics',
    scientist: 'Ernest Rutherford & Frederick Soddy (1902)',
    formula: 'N(t) = N_0 \\cdot e^{-\\lambda \\cdot t} = N_0 \\cdot \\left(\\frac{1}{2}\\right)^{t / t_{1/2}}',
    plainEnglish: 'The number of unstable radioactive nuclei remaining decreases exponentially with time. Each radioactive isotope has a constant half-life (t_1/2) during which half of the sample decays.',
    symbols: [
      { symbol: 'N(t)', meaning: 'Number of undecayed nuclei at time t', siUnit: 'Dimensionless count' },
      { symbol: 'N₀', meaning: 'Initial number of radioactive nuclei', siUnit: 'Dimensionless count' },
      { symbol: 'λ', meaning: 'Decay constant (ln(2) / t_1/2)', siUnit: '1/seconds (s⁻¹)' },
      { symbol: 't_1/2', meaning: 'Half-life', siUnit: 'Seconds, days, or years' },
    ],
    conditions: 'Valid for large ensembles of independent radioactive nuclei.',
    derivation: 'The probability of any nucleus decaying in time dt is proportional to dt: dN = -lambda * N * dt. Separating variables: dN / N = -lambda * dt. Integrating both sides from 0 to t gives ln(N/N_0) = -lambda * t => N(t) = N_0 * exp(-lambda * t).',
    numericalExample: {
      problem: 'Carbon-14 has a half-life of 5,730 years. What percentage of original Carbon-14 remains in an ancient wooden artifact after 11,460 years (2 half-lives)?',
      solution: 'N(t) / N₀ = (1/2)^(11,460 / 5,730) = (1/2)² = 1/4 = 25.0%.',
    },
    realWorldApplication: 'Radiometric Carbon-14 archaeological dating, medical radioisotope shelf-life, and nuclear waste storage safety planning.',
    relatedEquations: ['t_half = ln(2) / lambda', 'Activity A = lambda * N'],
    calculator: {
      variables: [
        { id: 'N0', label: 'Initial Amount (N₀)', unit: 'units', defaultValue: 1000, min: 10, max: 100000, step: 10 },
        { id: 't_half', label: 'Half-Life (t₁/₂)', unit: 'years', defaultValue: 5730, min: 1, max: 50000, step: 50 },
        { id: 't_elapsed', label: 'Elapsed Time (t)', unit: 'years', defaultValue: 5730, min: 0, max: 100000, step: 100 },
      ],
      calculate: (v) => {
        const remaining = v.N0 * Math.pow(0.5, v.t_elapsed / v.t_half);
        const percent = (remaining / v.N0) * 100;
        return {
          result: parseFloat(remaining.toFixed(1)),
          unit: 'units remaining',
          formulaDisplay: `${v.N0} × (0.5)^(${v.t_elapsed}/${v.t_half}) = ${remaining.toFixed(1)} (${percent.toFixed(1)}% remaining)`,
        };
      },
    },
  },

  // 21. Euler's Identity
  {
    id: 'eulers_identity',
    name: "Euler's Identity",
    subject: 'Mathematics',
    branch: 'Complex Analysis',
    scientist: 'Leonhard Euler (1748)',
    formula: 'e^{i\\pi} + 1 = 0',
    plainEnglish: 'Hailed as the most beautiful formula in mathematics, it unifies the five most fundamental mathematical constants: e (base of natural log), i (imaginary unit), π (circle ratio), 1 (multiplicative identity), and 0 (additive identity).',
    symbols: [
      { symbol: 'e', meaning: 'Euler’s number (~2.71828)', siUnit: 'Mathematical constant' },
      { symbol: 'i', meaning: 'Imaginary unit (sqrt(-1))', siUnit: 'Mathematical constant' },
      { symbol: 'π', meaning: 'Pi ratio of circumference to diameter (~3.14159)', siUnit: 'Mathematical constant' },
    ],
    conditions: 'Special case of Euler’s formula e^(i·theta) = cos(theta) + i·sin(theta) evaluated at theta = pi.',
    derivation: 'Taylor series of e^x, cos(x), and sin(x): e^(i*x) = 1 + ix + (ix)^2/2! + (ix)^3/3! + ... = (1 - x^2/2! + x^4/4!...) + i(x - x^3/3! + x^5/5!...) = cos(x) + i*sin(x). Setting x = pi: e^(i*pi) = cos(pi) + i*sin(pi) = -1 + 0 = -1 => e^(i*pi) + 1 = 0.',
    numericalExample: {
      problem: 'Evaluate e^(i · pi / 2) on the complex plane.',
      solution: 'e^(i · pi / 2) = cos(pi/2) + i · sin(pi/2) = 0 + i · 1 = i (a 90° counter-clockwise rotation).',
    },
    realWorldApplication: 'Fourier transforms, AC electrical impedance analysis (phasors), signal processing, and quantum mechanical wave functions.',
    relatedEquations: ['e^(ix) = cos(x) + i*sin(x)', 'z = r * e^(i*theta)'],
  },

  // 22. Shannon Entropy
  {
    id: 'shannon_entropy',
    name: 'Shannon Information Entropy',
    subject: 'Computer Science',
    branch: 'Information Theory',
    scientist: 'Claude Shannon (1948)',
    formula: 'H(X) = -\\sum_{i=1}^{n} P(x_i) \\log_2 P(x_i)',
    plainEnglish: 'Quantifies the expected information content, surprise, or uncertainty in a message. Forms the fundamental mathematical limit on lossless data compression (ZIP, MP3, PNG).',
    symbols: [
      { symbol: 'H(X)', meaning: 'Information entropy', siUnit: 'Bits per symbol' },
      { symbol: 'P(x_i)', meaning: 'Probability of occurrence of symbol x_i', siUnit: 'Dimensionless (0 to 1)' },
      { symbol: 'log₂', meaning: 'Base-2 logarithm', siUnit: 'Dimensionless' },
    ],
    conditions: 'Valid for discrete memoryless source distributions.',
    derivation: 'Derived by Shannon demanding three axioms: continuity in probabilities, monotonicity in equal choices, and composability of conditional branching. The unique functional form is H = -sum P_i log2(P_i).',
    numericalExample: {
      problem: 'Calculate the entropy of a fair coin flip where P(Heads) = 0.5 and P(Tails) = 0.5.',
      solution: 'H(X) = -[0.5 · log₂(0.5) + 0.5 · log₂(0.5)] = -[0.5 × (-1) + 0.5 × (-1)] = -(-1.0) = 1.0 bit.',
    },
    realWorldApplication: 'Lossless data compression (Gzip, Brotli, Zstandard), cryptography key entropy checks, and decision tree splitting in machine learning.',
    relatedEquations: ['S = k_B * ln(Omega)', 'I(X; Y) = H(X) - H(X|Y)'],
    calculator: {
      variables: [
        { id: 'p_heads', label: 'Probability of Outcome A', unit: 'prob (0-1)', defaultValue: 0.5, min: 0.01, max: 0.99, step: 0.01 },
      ],
      calculate: (v) => {
        const p1 = v.p_heads;
        const p2 = 1 - p1;
        const h = -(p1 * Math.log2(p1) + p2 * Math.log2(p2));
        return {
          result: parseFloat(h.toFixed(3)),
          unit: 'bits',
          formulaDisplay: `-[${p1.toFixed(2)}·log₂(${p1.toFixed(2)}) + ${p2.toFixed(2)}·log₂(${p2.toFixed(2)})] = ${h.toFixed(3)} bits`,
        };
      },
    },
  },

  // 23. Master Theorem for Divide-and-Conquer
  {
    id: 'master_theorem',
    name: 'Master Theorem for Divide-and-Conquer Recurrences',
    subject: 'Computer Science',
    branch: 'Algorithms & Complexity',
    scientist: 'Jon Bentley, Dorothea Blostein & James Saxe (1980)',
    formula: 'T(n) = a \\cdot T\\left(\\frac{n}{b}\\right) + O(n^d)',
    plainEnglish: 'Provides an immediate asymptotic Big-O runtime for divide-and-conquer algorithms (like MergeSort or Binary Search) by comparing subproblem branching (a), subproblem shrink factor (b), and recombine cost exponent (d).',
    symbols: [
      { symbol: 'T(n)', meaning: 'Total algorithm execution time on input size n', siUnit: 'Time complexity steps' },
      { symbol: 'a', meaning: 'Number of recursive subproblems generated (>= 1)', siUnit: 'Count' },
      { symbol: 'b', meaning: 'Factor by which input size is divided (> 1)', siUnit: 'Factor' },
      { symbol: 'd', meaning: 'Exponent of work needed to divide and combine', siUnit: 'Power' },
    ],
    conditions: 'Valid when a >= 1 and b > 1 are constants, and f(n) is asymptotically polynomial.',
    derivation: 'Evaluated by summing geometric series across the recursion tree depth of log_b(n). If log_b(a) > d, leaves dominate -> O(n^(log_b a)). If log_b(a) = d, all levels equal -> O(n^d · log n). If log_b(a) < d, root dominates -> O(n^d).',
    numericalExample: {
      problem: 'Determine runtime of MergeSort where a = 2 subproblems, b = 2 division factor, and linear combine work d = 1: T(n) = 2T(n/2) + O(n).',
      solution: 'log_b(a) = log₂(2) = 1. Since log_b(a) = d = 1, case 2 applies: T(n) = O(n¹ · log n) = O(n log n).',
    },
    realWorldApplication: 'Analyzing runtime bounds for fast Fourier transform (FFT), Strassen matrix multiplication, binary search, and quickselect algorithms.',
    relatedEquations: ['O(log n)', 'O(n log n)', 'O(n^2)'],
  },
];
