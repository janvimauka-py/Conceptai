import { ArenaDifficulty } from './logicArenaCatalog';
import {
  createSeededRng,
  pickFreshTheme,
  pickOne,
  randInt,
  shuffleWithRng,
} from './scenarioGeneratorEngine';
import { HumanCharacterSpec } from '../../types/digitalTwin';

// ============================================================================
// GAME 6: STRATEGY ARENA — 5 Tactical Environments + Interactive Resource/Unit Board
// ============================================================================
export interface StrategyArenaScenario {
  seed: number;
  themeName: string;
  skyColor: string;
  groundColor: string;
  accentColor: string;
  initialPiles: [number, number, number];
  commanderName: string;
  commanderRole: HumanCharacterSpec['roleType'];
  unitLabel: string;
  missionBrief: string;
  hints: string[];
}

export function generateStrategyScenario(seed: number, difficulty: ArenaDifficulty): StrategyArenaScenario {
  const rng = createSeededRng(seed);
  const themes = [
    { id: 'protect_city', name: 'Metro Shield Defense Sector', unitLabel: 'Shield Cells', sky: '#091529', ground: '#1E293B', accent: '#38BDF8', role: 'engineer' as const, cmd: 'Commander Dev' },
    { id: 'remote_settlement', name: 'Arctic Base Power Allocation', unitLabel: 'Thermal Pods', sky: '#0C2438', ground: '#334155', accent: '#22D3EE', role: 'worker' as const, cmd: 'Chief Tara' },
    { id: 'expedition', name: 'Alpine Research Expedition', unitLabel: 'Supply Crates', sky: '#0B241E', ground: '#1B4332', accent: '#4ADE80', role: 'responder' as const, cmd: 'Lead Dr. Arjun' },
    { id: 'transit_net', name: 'Autonomous Rail Network', unitLabel: 'Transit Cars', sky: '#18112B', ground: '#1E1B4B', accent: '#A855F7', role: 'technician' as const, cmd: 'Dispatcher Priya' },
    { id: 'competitive_sim', name: 'Quantum Resource Arena', unitLabel: 'Core Stacks', sky: '#0F172A', ground: '#064E3B', accent: '#10B981', role: 'engineer' as const, cmd: 'Strategist Kabir' },
  ];
  const t = pickFreshTheme('strategy_arena', themes, rng);

  // Pick piles with non-zero Nim-XOR so first player has a true winning strategy!
  let p1 = randInt(2, 4, rng);
  let p2 = randInt(3, 5, rng);
  let p3 = randInt(4, 7, rng);
  if (difficulty === 'advanced') {
    p1 = randInt(1, 3, rng);
    p2 = randInt(2, 4, rng);
    p3 = randInt(3, 5, rng);
  } else if (difficulty === 'master') {
    p1 = randInt(3, 6, rng);
    p2 = randInt(4, 7, rng);
    p3 = randInt(5, 8, rng);
  }
  if ((p1 ^ p2 ^ p3) === 0) {
    p3 += 1;
  }

  return {
    seed,
    themeName: t.name,
    skyColor: t.sky,
    groundColor: t.ground,
    accentColor: t.accent,
    initialPiles: [p1, p2, p3],
    commanderName: t.cmd,
    commanderRole: t.role,
    unitLabel: t.unitLabel,
    missionBrief: `${t.name}: Command ${t.unitLabel} across 3 deployment sectors [${p1}, ${p2}, ${p3}]. Each turn extract 1+ ${t.unitLabel} from a single sector; claiming the final unit wins strategic control!`,
    hints: [
      `Compute binary XOR of all three sectors (${p1} ⊕ ${p2} ⊕ ${p3} = ${p1 ^ p2 ^ p3}).`,
      'Make a move that reduces one sector so the remaining XOR sum becomes 0.',
    ],
  };
}

// ============================================================================
// GAME 7: SPATIAL INTELLIGENCE — Fresh Rotating Polycube Structures & Die Nets
// ============================================================================
export interface SpatialScenario {
  seed: number;
  title: string;
  environmentName: string;
  mode: 'die_roll' | 'polycube_count' | 'net_fold';
  blocks: Array<[number, number, number]>;
  dieState: { top: number; front: number; right: number };
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
}

export function generateSpatialScenario(seed: number, difficulty: ArenaDifficulty): SpatialScenario {
  const rng = createSeededRng(seed);
  const envs = [
    { id: 'zerog', name: 'Zero-G Polycube Vault' },
    { id: 'holo_geo', name: 'Holographic Architecture Deck' },
    { id: 'orbital_cad', name: 'Orbital CAD Rotation Chamber' },
  ];
  const env = pickFreshTheme('spatial_intelligence', envs, rng);

  if (difficulty === 'advanced') {
    // Dynamic valid standard die faces (opposite faces sum to 7)
    const pairs: Array<[number, number, number]> = [
      [1, 2, 3],
      [2, 4, 1],
      [3, 1, 2],
      [5, 3, 1],
      [6, 2, 4],
    ];
    const [top, front, right] = pickOne(pairs, rng);
    const back = 7 - front;
    const prompt = `A standard 6-sided 3D cube (opposite faces sum to 7) shows TOP=${top}, FRONT=${front}, RIGHT=${right}. Rotate 90° FORWARD toward you. Which face lands on TOP?`;
    const distractors = shuffleWithRng(
      Array.from(new Set([String(back), String(front), String(7 - top), String(right), '6', '1'])).slice(0, 4),
      rng
    );
    if (!distractors.includes(String(back))) distractors[0] = String(back);
    return {
      seed,
      title: 'Standard 3D Die Forward Roll',
      environmentName: env.name,
      mode: 'die_roll',
      blocks: [[0, 0, 0]],
      dieState: { top, front, right },
      prompt,
      options: shuffleWithRng(distractors, rng),
      correctAnswer: String(back),
      explanation: `Opposite FRONT (${front}) is BACK = 7 - ${front} = ${back}. Rolling 90° forward brings BACK up to TOP (${back}).`,
      hints: ['Remember opposite faces sum to 7, so find 7 - FRONT.'],
    };
  }

  // Dynamic L/Tower Polycube assembly with randomized voxel count
  const armX = randInt(2, 4, rng);
  const armY = randInt(2, 4, rng);
  const armZ = difficulty === 'master' ? randInt(2, 3, rng) : 1;
  const blocks: Array<[number, number, number]> = [];
  for (let x = 0; x < armX; x++) blocks.push([x - 1, 0, 0]);
  for (let y = 1; y < armY; y++) blocks.push([-1, y, 0]);
  for (let z = 1; z < armZ; z++) blocks.push([armX - 2, 0, z]);
  const totalVoxels = blocks.length;

  const opts = shuffleWithRng(
    [String(totalVoxels), String(totalVoxels + 1), String(totalVoxels + 2), String(Math.max(3, totalVoxels - 1))],
    rng
  );
  return {
    seed,
    title: '3D Polycube Structural Audit',
    environmentName: env.name,
    mode: 'polycube_count',
    blocks,
    dieState: { top: 1, front: 2, right: 3 },
    prompt: `Rotate & inspect the 3D polycube assembly with X-axis=${armX} cubes, vertical tower Y=${armY} cubes${armZ > 1 ? `, Z-spur=${armZ}` : ''}. Wait: you can rotate it 360°! How many TOTAL unit cubes build this structure?`,
    options: opts,
    correctAnswer: String(totalVoxels),
    explanation: `Carefully avoid double-counting corner shared cubes: ${armX} along base + ${armY - 1} stacked above corner${armZ > 1 ? ` + ${armZ - 1} along Z-spur` : ''} = ${totalVoxels} total cubes.`,
    hints: ['Rotate around the corner intersection so shared corner cubes are only counted once!'],
  };
}

// ============================================================================
// GAME 8: MATH INTELLIGENCE — Interactive Dimension-Reactive 3D Solids & Torque
// ============================================================================
export interface Math3DScenario {
  seed: number;
  environmentName: string;
  mode: 'torque' | 'cylinder_volume';
  paramA: number; // mass1 or radius1
  paramB: number; // dist1 or height1
  paramC: number; // mass2 or radius2
  expectedAnswer: number;
  unit: string;
  prompt: string;
  explanation: string;
  hints: string[];
}

export function generateMathScenario(seed: number, difficulty: ArenaDifficulty): Math3DScenario {
  const rng = createSeededRng(seed);
  const studios = [
    { id: 'eng_lab', name: 'Engineering Torque Lab' },
    { id: 'arch_studio', name: 'Architecture Volume Studio' },
    { id: 'math_room', name: 'Archimedean Discovery Room' },
    { id: 'ind_meas', name: 'Industrial Metrology Bay' },
  ];
  const st = pickFreshTheme('math_intelligence', studios, rng);

  if (difficulty === 'advanced' || rng() < 0.5) {
    const d1 = pickOne([2, 3, 4], rng);
    const m2 = pickOne([4, 6, 8], rng);
    const d2Expected = pickOne([2, 3, 4, 5], rng);
    const m1 = Math.round((m2 * d2Expected) / d1);
    const exactAns = Number(((m1 * d1) / m2).toFixed(2));
    return {
      seed,
      environmentName: st.name,
      mode: 'torque',
      paramA: m1,
      paramB: d1,
      paramC: m2,
      expectedAnswer: exactAns,
      unit: 'm',
      prompt: `At ${st.name}: A ${m1} kg load sits ${d1} m LEFT of pivot. Adjust the 3D slider so a ${m2} kg counterweight on the RIGHT balances the beam horizontally (d₂ in meters).`,
      explanation: `Static torque equilibrium: m₁ × d₁ = m₂ × d₂ -> (${m1} × ${d1}) / ${m2} = ${exactAns} m.`,
      hints: [`Solve (${m1} × ${d1}) ÷ ${m2} and test your balance live using the 3D slider!`],
    };
  }

  const r1 = pickOne([2, 3, 4], rng);
  const r2 = r1 * 2;
  const h2Target = pickOne([2, 3, 4], rng);
  const h1 = h2Target * 4;
  return {
    seed,
    environmentName: st.name,
    mode: 'cylinder_volume',
    paramA: r1,
    paramB: h1,
    paramC: r2,
    expectedAnswer: h2Target,
    unit: 'cm',
    prompt: `At ${st.name}: Cylinder A (radius ${r1} cm, height ${h1} cm) is completely filled. Pouring into Cylinder B (radius ${r2} cm, twice as wide), what height h₂ (cm) does fluid reach?`,
    explanation: `Volume πr₁²h₁ = πr₂²h₂. Doubling radius multiplies cross-section area by 4, so height divides by 4: ${h1} / 4 = ${h2Target} cm.`,
    hints: [`Compare r₁² = ${r1 * r1} vs r₂² = ${r2 * r2}, then divide total r₁²h₁ by r₂².`],
  };
}

// ============================================================================
// GAME 9: OBSERVATION LAB — Detailed 3D Rooms + Human Props + Click-Anomaly Scan
// ============================================================================
export interface ObservationScenario {
  seed: number;
  environmentName: string;
  floorColor: string;
  props: Array<{ id: string; label: string; color: string; pos: [number, number, number]; isAnomaly: boolean; anomalyDesc: string }>;
  staffName: string;
  prompt: string;
  explanation: string;
}

export function generateObservationScenario(seed: number): ObservationScenario {
  const rng = createSeededRng(seed);
  const scenes = [
    { id: 'obs_lab', name: 'Cryogenic Research Lab', floor: '#0F172A', staff: 'Dr. Kavya' },
    { id: 'obs_museum', name: 'Natural History Exhibit', floor: '#292524', staff: 'Curator Raj' },
    { id: 'obs_class', name: 'Quantum Optics Classroom', floor: '#134E4A', staff: 'Prof. Sen' },
    { id: 'obs_rail', name: 'High-Speed Rail Dispatch', floor: '#1E293B', staff: 'Controller Dev' },
  ];
  const sc = pickFreshTheme('observation_lab', scenes, rng);
  const anomalyIdx = randInt(0, 3, rng);
  const positions: Array<[number, number, number]> = [
    [-2.7, 0.55, -1.0],
    [-0.9, 0.55, -1.6],
    [0.9, 0.55, -1.6],
    [2.7, 0.55, -1.0],
  ];
  const baseLabels = ['Telemetry Console', 'Optical Prism', 'Pressure Gauge', 'Backup Cell'];
  const anomalyColors = ['#06B6D4', '#38BDF8', '#10B981', '#6366F1'];

  const props = positions.map((pos, idx) => ({
    id: `obs_prop_${idx}`,
    label: baseLabels[idx],
    color: idx === anomalyIdx ? '#EF4444' : anomalyColors[idx],
    pos,
    isAnomaly: idx === anomalyIdx,
    anomalyDesc: `${baseLabels[idx]} exhibits off-axis tilt & crimson thermal anomaly alert!`,
  }));

  return {
    seed,
    environmentName: sc.name,
    floorColor: sc.floor,
    props,
    staffName: sc.staff,
    prompt: `Inspect the 3D ${sc.name} carefully: click directly on the single anomalous instrument station drifting out of calibration.`,
    explanation: `${props[anomalyIdx].label} shows both geometric misalignment and red thermal warning compared to the 3 stable nominal stations.`,
  };
}

// ============================================================================
// GAME 10: CODE LOGIC — Interactive 3D Compiler Pipeline + Dynamic Execution Trace
// ============================================================================
export interface CodeLogicScenario {
  seed: number;
  environmentName: string;
  codeLines: string[];
  stepOutputs: number[];
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
}

export function generateCodeLogicScenario(seed: number, difficulty: ArenaDifficulty): CodeLogicScenario {
  const rng = createSeededRng(seed);
  const envs = [
    { id: 'robot_arm', name: 'Robotic Assembly Controller' },
    { id: 'drone_nav', name: 'Autonomous Drone Pathing' },
    { id: 'reactor_loop', name: 'Coolant Pump Kernel' },
    { id: 'data_pipe', name: 'Distributed Stream Router' },
  ];
  const env = pickFreshTheme('code_logic', envs, rng);

  const initX = randInt(1, 3, rng);
  const mult = difficulty === 'advanced' ? 2 : pickOne([2, 3], rng);
  const addK = randInt(1, 3, rng);
  const iterations = difficulty === 'master' ? 4 : 3;

  const trace: number[] = [initX];
  let x = initX;
  for (let i = 1; i <= iterations; i++) {
    x = x * mult + (difficulty === 'advanced' ? addK : i * addK);
    trace.push(x);
  }
  const ans = trace[trace.length - 1];
  const codeLines =
    difficulty === 'advanced'
      ? [
          `let val = ${initX};`,
          `for (let step = 1; step <= ${iterations}; step++) {`,
          `  val = val * ${mult} + ${addK};`,
          `}`,
          `return val;`,
        ]
      : [
          `let val = ${initX};`,
          `for (let i = 1; i <= ${iterations}; i++) {`,
          `  val = val * ${mult} + i * ${addK};`,
          `}`,
          `emitToPipeline(val);`,
        ];

  const distractors = new Set<number>([ans]);
  while (distractors.size < 4) {
    const off = pickOne([-4, -2, 2, 4, 6, -3, 5], rng);
    if (ans + off > 0) distractors.add(ans + off);
  }

  return {
    seed,
    environmentName: env.name,
    codeLines,
    stepOutputs: trace,
    options: shuffleWithRng(Array.from(distractors).map(String), rng),
    correctAnswer: String(ans),
    explanation: `Execution trace across iterations: ${trace.join(' -> ')}. Final value emitted = ${ans}.`,
    hints: [`Press "Step Execute 3D Pipeline" to watch intermediate iterations before computing the final output.`],
  };
}

// ============================================================================
// GAME 11 & 12: CRITICAL THINKING & ESCAPE THE ROOM
// ============================================================================
export interface CriticalThinkingScenario {
  seed: number;
  environmentName: string;
  staffName: string;
  staffRole: HumanCharacterSpec['roleType'];
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
}

export function generateCriticalThinkingScenario(seed: number, difficulty: ArenaDifficulty): CriticalThinkingScenario {
  const rng = createSeededRng(seed);
  const scenarios: Array<Omit<CriticalThinkingScenario, 'seed'>> = [
    {
      environmentName: 'Urban Emergency Command',
      staffName: 'Director Maya',
      staffRole: 'responder',
      prompt: 'City sensors report ice cream sales AND heatstroke calls double together. A junior analyst suggests taxing ice cream to reduce heatstrokes. What critical reasoning error occurred?',
      options: [
        'Confusing correlation with causation (summer temperature drives both)',
        'Sample size is too large',
        'Ice cream directly warms ambient air',
        'Sensor telemetry inverted the signs',
      ],
      correctAnswer: 'Confusing correlation with causation (summer temperature drives both)',
      explanation: 'Ambient heatwave temperature is the hidden confounding variable driving both ice cream consumption and heat stress.',
      hints: ['Ask what shared environmental third factor increases both metrics in summer.'],
    },
    {
      environmentName: 'Aerospace Safety Review',
      staffName: 'Chief Engineer Nair',
      staffRole: 'engineer',
      prompt: 'Returning cargo planes show dense flak damage on wings & tail, zero damage on fuel pumps. To prevent crashes, where must engineers add armor?',
      options: [
        'Fuel pumps (survivorship bias: planes hit there never returned)',
        'Wings only where holes were observed',
        'Remove tail ribs to reduce weight',
        'Only paint fuel pumps orange',
      ],
      correctAnswer: 'Fuel pumps (survivorship bias: planes hit there never returned)',
      explanation: 'Returning aircraft survived wing hits; aircraft struck in fuel pumps crashed out of sight (Abraham Wald survivorship bias).',
      hints: ['Consider which aircraft are MISSING from your hangar inspection sample!'],
    },
    {
      environmentName: 'Clinical Diagnostics Audit',
      staffName: 'Dr. Elena',
      staffRole: 'doctor',
      prompt: 'A rare fault affects 1% of turbines. Sensor sensitivity & specificity are 90%. If 1,000 turbines are scanned and one flags RED, roughly how likely is a true fault?',
      options: [
        '~8.3% (9 true alerts vs 99 false positives)',
        '90% guaranteed fault',
        '100% fault',
        '1% exactly',
      ],
      correctAnswer: '~8.3% (9 true alerts vs 99 false positives)',
      explanation: 'Out of 1,000 turbines: 10 bad -> 9 flagged; 990 healthy -> 99 false alarms! True probability = 9 / (9 + 99) ≈ 8.3% (Base-Rate Fallacy).',
      hints: ['Count both true alerts (90% of 10) AND false alarms (10% of 990) in a 1,000-unit cohort.'],
    },
  ];
  const baseIdx = difficulty === 'advanced' ? 0 : difficulty === 'expert' ? 1 : 2;
  const chosen = rng() < 0.6 ? scenarios[baseIdx] : pickOne(scenarios, rng);
  return { seed, ...chosen };
}

export interface EscapeRoomScenario {
  seed: number;
  environmentName: string;
  floorColor: string;
  objects: Array<{ id: string; label: string; pos: [number, number, number]; clueText: string }>;
  codeDigits: string;
  prompt: string;
  explanation: string;
  hints: string[];
}

export function generateEscapeRoomScenario(seed: number, difficulty: ArenaDifficulty): EscapeRoomScenario {
  const rng = createSeededRng(seed);
  const rooms = [
    { id: 'esc_lab', name: 'Locked Bio-Research Lab', floor: '#0F172A' },
    { id: 'esc_chamber', name: 'Ancient Underground Vault', floor: '#292524' },
    { id: 'esc_ship', name: 'Orbital Airlock Deck', floor: '#090D16' },
    { id: 'esc_lib', name: 'Mysterious Archive Library', floor: '#1E1B4B' },
    { id: 'esc_hotel', name: 'Abandoned Observatory Suite', floor: '#1F2937' },
    { id: 'esc_bunker', name: 'Secret Cryo Bunker', floor: '#064E3B' },
  ];
  const room = pickFreshTheme('escape_room', rooms, rng);
  const d3 = randInt(2, 4, rng);
  const d1 = d3 * 2;
  const d2 = difficulty === 'master' ? randInt(6, 9, rng) : randInt(2, 5, rng);
  const sum = d1 + d2 + d3;
  const code = `${d1}${d2}${d3}`;

  return {
    seed,
    environmentName: room.name,
    floorColor: room.floor,
    objects: [
      { id: 'desk_drawer', label: 'Desk Drawer', pos: [-2.6, 0.5, 0.2], clueText: `Sticky Note inside Desk Drawer: "First digit is EXACTLY DOUBLE the third digit."` },
      { id: 'wall_painting', label: 'Wall Blueprint', pos: [0, 1.3, -2.5], clueText: `Blueprint Margin: "Middle keypad digit equals ${d2}."` },
      { id: 'cabinet_lock', label: 'Steel Cabinet', pos: [2.6, 0.8, -0.4], clueText: `Laser Etching on Cabinet: "All 3 keypad digits sum to ${sum}."` },
    ],
    codeDigits: code,
    prompt: `You are locked inside the ${room.name}! Click all 3 interactive 3D furniture items (Desk Drawer, Wall Blueprint, Steel Cabinet) to uncover clues and enter the 3-digit exit keypad code.`,
    explanation: `Let 3rd digit = x. First digit = 2x, Middle = ${d2}, Sum = 2x + ${d2} + x = ${sum} -> 3x = ${sum - d2} -> x = ${d3}. Exit Code = ${code}.`,
    hints: [`Inspect the Desk Drawer, Wall Blueprint, and Steel Cabinet inside the 3D scene to reveal all 3 constraints!`],
  };
}

// ============================================================================
// GAMES 13-17: DISASTER MISSION, QUANTUM LAB, CYBER HEIST, TIME TRAVELER, SPACE RESCUE
// ============================================================================
export interface DisasterMissionScenario {
  seed: number;
  environmentName: string;
  disasterType: 'flood' | 'earthquake' | 'cyclone' | 'supply';
  targetCount: number;
  routeARate: number;
  routeBRate: number;
  expectedHours: number;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
}

export function generateDisasterScenario(seed: number, difficulty: ArenaDifficulty): DisasterMissionScenario {
  const rng = createSeededRng(seed);
  const themes = [
    { id: 'd_flood', name: 'Riverside Urban Flood District', type: 'flood' as const },
    { id: 'd_quake', name: 'Faultline Bridge Earthquake Zone', type: 'earthquake' as const },
    { id: 'd_cyclone', name: 'Coastal Cyclone Evacuation Bay', type: 'cyclone' as const },
    { id: 'd_supply', name: 'Mountain Pass Relief Corridor', type: 'supply' as const },
  ];
  const th = pickFreshTheme('disaster_mission', themes, rng);
  const rA = pickOne([30, 40, 50], rng);
  const rB = pickOne([60, 70, 80], rng);
  const hrs = difficulty === 'advanced' ? 2 : difficulty === 'expert' ? 3 : 4;
  const totalPeople = (rA + rB) * hrs;
  const opts = shuffleWithRng(
    [`${hrs}.0 hours`, `${hrs + 1}.0 hours`, `${Math.max(1, hrs - 1)}.5 hours`, `${hrs + 2}.0 hours`],
    rng
  );
  return {
    seed,
    environmentName: th.name,
    disasterType: th.type,
    targetCount: totalPeople,
    routeARate: rA,
    routeBRate: rB,
    expectedHours: hrs,
    prompt: `${th.name}: Rescue choppers evacuate ${rA} citizens/hr and emergency boats/trucks move ${rB} citizens/hr simultaneously. How many hours to safely evacuate all ${totalPeople} stranded residents?`,
    options: opts,
    correctAnswer: `${hrs}.0 hours`,
    explanation: `Combined throughput = ${rA} + ${rB} = ${rA + rB} residents/hr. Evacuation time = ${totalPeople} / ${rA + rB} = ${hrs}.0 hours.`,
    hints: ['Sum helicopter and ground/boat evacuation capacities per hour first.'],
  };
}

export interface QuantumLabScenario {
  seed: number;
  environmentName: string;
  targetStateLabel: '1' | 'plus' | 'minus';
  gateQuestion: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
}

export function generateQuantumScenario(seed: number, difficulty: ArenaDifficulty): QuantumLabScenario {
  const rng = createSeededRng(seed);
  const envs = [
    { id: 'q1', name: 'Dilution Cryostat Qubit Bay' },
    { id: 'q2', name: 'Superconducting Ion Chamber' },
    { id: 'q3', name: 'Topological Quantum Vault' },
  ];
  const env = pickFreshTheme('quantum_lab', envs, rng);

  if (difficulty === 'advanced') {
    const useXFirst = rng() < 0.5;
    if (useXFirst) {
      return {
        seed,
        environmentName: env.name,
        targetStateLabel: 'minus',
        gateQuestion: 'Qubit starts in |0⟩ (North Pole). Apply X then Hadamard H live on the 3D Bloch Sphere! What state vector aligns along the -X axis?',
        options: ['|−⟩ = (|0⟩ − |1⟩)/√2', '|+⟩ = (|0⟩ + |1⟩)/√2', '|0⟩', '|1⟩'],
        correctAnswer: '|−⟩ = (|0⟩ − |1⟩)/√2',
        explanation: 'X flips |0⟩ to |1⟩ (South Pole), then H rotates |1⟩ onto the -X equator |−⟩.',
        hints: ['Click Gate X then Gate H inside the 3D Quantum viewport to watch the state arrow move!'],
      };
    }
    return {
      seed,
      environmentName: env.name,
      targetStateLabel: 'plus',
      gateQuestion: 'Starting from |0⟩, apply Hadamard H once on the 3D Bloch Sphere. What equal superposition emerges?',
      options: ['|+⟩ = (|0⟩ + |1⟩)/√2', '|−⟩ = (|0⟩ − |1⟩)/√2', '|1⟩', '|0⟩'],
      correctAnswer: '|+⟩ = (|0⟩ + |1⟩)/√2',
      explanation: 'Hadamard maps |0⟩ directly to the +X equator state |+⟩ with 50% |0⟩ and 50% |1⟩ probability.',
      hints: ['Click Gate H once from |0⟩ and observe the +X superposition state arrow.'],
    };
  }

  return {
    seed,
    environmentName: env.name,
    targetStateLabel: '1',
    gateQuestion:
      difficulty === 'expert'
        ? 'Which 3-gate quantum sequence H · Z · H flips |0⟩ identically into |1⟩?'
        : 'Two entangled Bell qubits are in (|00⟩ + |11⟩)/√2. Measuring Qubit A yields |1⟩. What MUST Qubit B measure?',
    options:
      difficulty === 'expert'
        ? ['Equivalent to Pauli-X (Bit-Flip)', 'Identity (returns |0⟩)', 'Hadamard only', 'Phase Z only']
        : ['|1⟩ with 100% probability', '|0⟩ with 100% probability', '50% / 50% random', '|+⟩ state'],
    correctAnswer:
      difficulty === 'expert' ? 'Equivalent to Pauli-X (Bit-Flip)' : '|1⟩ with 100% probability',
    explanation:
      difficulty === 'expert'
        ? 'H·Z·H = X converts a Z phase flip on |+⟩ into a clean bit flip from |0⟩ to |1⟩.'
        : 'Bell entanglement collapses Qubit B instantaneously to match Qubit A (|1⟩).',
    hints: ['Test X, H, and Z on the 3D Bloch sphere to see basis rotations live.'],
  };
}

export interface CyberHeistScenario {
  seed: number;
  environmentName: string;
  roguePort: number;
  cipherExponent: number;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
}

export function generateCyberScenario(seed: number, difficulty: ArenaDifficulty): CyberHeistScenario {
  const rng = createSeededRng(seed);
  const envs = [
    { id: 'c_soc', name: 'Tier-4 SOC Threat Center' },
    { id: 'c_bank', name: 'Interbank Vault Firewall Bay' },
    { id: 'c_cloud', name: 'Zero-Trust Cloud Core' },
  ];
  const env = pickFreshTheme('cyber_heist', envs, rng);
  const roguePort = pickOne([22, 445, 3389, 8080], rng);

  if (difficulty === 'advanced') {
    return {
      seed,
      environmentName: env.name,
      roguePort,
      cipherExponent: 0,
      prompt: `SOC Alert at ${env.name}: Malicious exfiltration packets probe Port ${roguePort}. Firewall runs top-down: [1] ALLOW TCP 443, [2] DENY TCP ${roguePort}, [3] ALLOW TCP ANY. Which rule drops the intrusion?`,
      options: [`Rule #2 (DENY TCP ${roguePort})`, 'Rule #1', 'Rule #3', 'Traffic slips past'],
      correctAnswer: `Rule #2 (DENY TCP ${roguePort})`,
      explanation: `Port ${roguePort} bypasses Rule #1 (443) and stops immediately on first matching Rule #2 (DENY TCP ${roguePort}).`,
      hints: ['Click the rogue firewall node in 3D to isolate Port traffic, then follow top-down firewall precedence.'],
    };
  }

  const base = 2;
  const exp = pickOne([5, 6, 7], rng);
  const mod = 33;
  const decrypted = Math.pow(base, exp) % mod;
  const distractors = shuffleWithRng(
    [String(decrypted), String((decrypted + 5) % mod), String((decrypted + 11) % mod), String((decrypted + 2) % mod)],
    rng
  );
  return {
    seed,
    environmentName: env.name,
    roguePort,
    cipherExponent: exp,
    prompt: `RSA Security Audit (${env.name}): Decrypt intercepted token C=${base} using private exponent d=${exp} mod n=${mod} (compute ${base}^${exp} mod ${mod}).`,
    options: distractors,
    correctAnswer: String(decrypted),
    explanation: `${base}^${exp} = ${Math.pow(base, exp)}. Dividing by ${mod} leaves exact remainder ${decrypted}.`,
    hints: [`Compute ${base}^${exp} = ${Math.pow(base, exp)}, then find remainder modulo ${mod}.`],
  };
}

export interface TimeTravelerScenario {
  seed: number;
  environmentName: string;
  eventsOrder: string[];
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
}

export function generateTimeTravelerScenario(seed: number): TimeTravelerScenario {
  const rng = createSeededRng(seed);
  const eras = [
    { id: 't_obs', name: '1890 Observatory Rift', events: ['Lens Forging', 'Star Charting', 'Orbit Proof', 'Launch'] },
    { id: 't_city', name: '2099 Metro Reactor Timeline', events: ['Grid Design', 'Battery Build', 'Clean Sync', 'City Power'] },
    { id: 't_lab', name: '1927 Quantum Solvay Rift', events: ['Wave Model', 'Matrix Proof', 'Laser Lab', 'Qubit Chip'] },
  ];
  const era = pickFreshTheme('time_traveler', eras, rng);
  const correctSeq = era.events.join(' → ');
  const alt1 = [era.events[1], era.events[0], era.events[2], era.events[3]].join(' → ');
  const alt2 = [era.events[0], era.events[2], era.events[1], era.events[3]].join(' → ');
  const alt3 = [era.events[3], era.events[1], era.events[2], era.events[0]].join(' → ');

  return {
    seed,
    environmentName: era.name,
    eventsOrder: era.events,
    prompt: `${era.name}: Align the causal dependency portals in strict chronological DAG order: "${era.events[0]}" precedes "${era.events[1]}", which precedes "${era.events[2]}", culminating in "${era.events[3]}".`,
    options: shuffleWithRng([correctSeq, alt1, alt2, alt3], rng),
    correctAnswer: correctSeq,
    explanation: `Topologically valid causal ordering (${correctSeq}) preserves every ancestor dependency without closed loops.`,
    hints: ['Verify each consecutive arrow goes from earlier discovery -> dependent breakthrough.'],
  };
}

export interface SpaceRescueScenario {
  seed: number;
  environmentName: string;
  crewCount: number;
  burnRateKgHr: number;
  targetHours: number;
  o2ReserveKg: number;
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  hints: string[];
}

export function generateSpaceRescueScenario(seed: number, difficulty: ArenaDifficulty): SpaceRescueScenario {
  const rng = createSeededRng(seed);
  const envs = [
    { id: 'sr_iss', name: 'Damaged Orbital Research Station' },
    { id: 'sr_sat', name: 'High-Orbit GPS Relay Repair' },
    { id: 'sr_moon', name: 'Lunar Gateway Docking Corridor' },
    { id: 'sr_belt', name: 'Asteroid Belt Rescue Trajectory' },
  ];
  const env = pickFreshTheme('space_rescue', envs, rng);
  const crew = difficulty === 'advanced' ? 2 : difficulty === 'expert' ? 3 : 4;
  const burn = pickOne([0.6, 0.8, 1.0], rng);
  const hrs = randInt(8, 16, rng);
  const o2 = Number((crew * burn * hrs).toFixed(1));

  const opts = shuffleWithRng(
    [`${hrs}.0 hours`, `${hrs + 2}.0 hours`, `${Math.max(2, hrs - 3)}.0 hours`, `${hrs + 4}.0 hours`],
    rng
  );
  return {
    seed,
    environmentName: env.name,
    crewCount: crew,
    burnRateKgHr: burn,
    targetHours: hrs,
    o2ReserveKg: o2,
    prompt: `${env.name}: ${crew} astronauts require ${burn} kg O₂/hr each. Remaining cabin tank holds ${o2} kg O₂. How many hours can life support sustain the crew before rescue docking?`,
    options: opts,
    correctAnswer: `${hrs}.0 hours`,
    explanation: `Total crew O₂ consumption = ${crew} × ${burn} = ${(crew * burn).toFixed(1)} kg/hr. Autonomy = ${o2} / ${(crew * burn).toFixed(1)} = ${hrs}.0 hours.`,
    hints: [`Multiply crew count (${crew}) by per-astronaut burn (${burn} kg/hr) first.`],
  };
}
