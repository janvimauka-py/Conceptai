import { ArenaDifficulty } from './logicArenaCatalog';
import {
  createSeededRng,
  pickFreshTheme,
  randInt,
} from './scenarioGeneratorEngine';

export interface SuspectAppearance {
  coatColor: string;
  shirtColor: string;
  pantsColor: string;
  skinColor: string;
  hairColor: string;
  hairStyle: 'silver_swept' | 'parted_neat' | 'wavy_young' | 'bob_cut';
  hasGlasses: boolean;
  hasBeard: boolean;
  outfitStyle: 'lab_coat' | 'hoodie' | 'suit' | 'trenchcoat';
  idlePose: 'arms_crossed' | 'thinking_chin' | 'relaxed_alert';
}

export interface InterrogationQA {
  id: string;
  questionLabel: string;
  responseText: string;
  reactionMood: 'calm' | 'nervous' | 'defensive' | 'helpful';
  clueUnlocked: string;
}

export interface MysterySuspectProfile {
  id: string;
  name: string;
  roleTitle: string;
  badgeCode: string;
  position: [number, number, number];
  appearance: SuspectAppearance;
  greetingLine: string;
  questions: InterrogationQA[];
  isCulprit: boolean;
}

export interface MysteryEvidenceItem {
  id: string;
  name: string;
  stationLabel: string;
  position: [number, number, number];
  findingText: string;
  keyDetail: string;
}

export interface RichMysteryCase {
  seed: number;
  caseId: string;
  title: string;
  environmentName: string;
  objectiveText: string;
  detectiveName: string;
  detectiveOpening: string;
  stolenArtifactName: string;
  stolenArtifactPresent: boolean;
  incidentTime: string;
  suspects: MysterySuspectProfile[];
  evidence: MysteryEvidenceItem[];
  culpritName: string;
  explanation: string;
  hints: string[];
}

export function generateRichMysteryCase(
  seed: number,
  difficulty: ArenaDifficulty,
  isInitialDefault = false
): RichMysteryCase {
  const rng = createSeededRng(seed);

  const CASE_TEMPLATES = [
    {
      id: 'prototype_chip_theft',
      title: 'The Stolen Prototype Chip',
      environmentName: 'ConceptAI Quantum Research Facility',
      objectiveText: 'Identify the culprit behind the prototype chip theft.',
      detectiveName: 'Detective Meera',
      detectiveOpening:
        'A major prototype chip has been stolen from our research lab. Talk to the suspects and find out the truth!',
      artifactName: 'PROTOTYPE CHIP',
      suspects: [
        {
          name: 'Dr. Rao',
          roleTitle: 'Research Scientist',
          appearance: {
            coatColor: '#F8FAFC',
            shirtColor: '#3B82F6',
            pantsColor: '#1E293B',
            skinColor: '#E0AC69',
            hairColor: '#CBD5E1',
            hairStyle: 'silver_swept' as const,
            hasGlasses: true,
            hasBeard: true,
            outfitStyle: 'lab_coat' as const,
            idlePose: 'arms_crossed' as const,
          },
        },
        {
          name: 'Dr. Patel',
          roleTitle: 'Lead Researcher',
          appearance: {
            coatColor: '#F1F5F9',
            shirtColor: '#6366F1',
            pantsColor: '#1E293B',
            skinColor: '#E8B88A',
            hairColor: '#1E293B',
            hairStyle: 'parted_neat' as const,
            hasGlasses: true,
            hasBeard: false,
            outfitStyle: 'lab_coat' as const,
            idlePose: 'thinking_chin' as const,
          },
        },
        {
          name: 'Analyst Kabir',
          roleTitle: 'Data Analyst',
          appearance: {
            coatColor: '#1E293B',
            shirtColor: '#0F172A',
            pantsColor: '#0F172A',
            skinColor: '#D69E66',
            hairColor: '#0F172A',
            hairStyle: 'wavy_young' as const,
            hasGlasses: false,
            hasBeard: true,
            outfitStyle: 'hoodie' as const,
            idlePose: 'arms_crossed' as const,
          },
        },
      ],
    },
    {
      id: 'cryo_sensor_breach',
      title: 'Cryo-Lab Firmware Sabotage',
      environmentName: 'Cryogenic Optics Research Wing',
      objectiveText: 'Uncover who altered the cryo-chamber thermal telemetry.',
      detectiveName: 'Detective Meera',
      detectiveOpening:
        'Critical calibration data inside our cryo wing was overwritten last night. Question the researchers and inspect the security feeds!',
      artifactName: 'CRYO CORE MODULE',
      suspects: [
        {
          name: 'Dr. Kavya',
          roleTitle: 'Cryogenics Director',
          appearance: {
            coatColor: '#F8FAFC',
            shirtColor: '#0EA5E9',
            pantsColor: '#1E293B',
            skinColor: '#E0AC69',
            hairColor: '#1E293B',
            hairStyle: 'bob_cut' as const,
            hasGlasses: true,
            hasBeard: false,
            outfitStyle: 'lab_coat' as const,
            idlePose: 'thinking_chin' as const,
          },
        },
        {
          name: 'Dr. Nair',
          roleTitle: 'Systems Architect',
          appearance: {
            coatColor: '#1E3A8A',
            shirtColor: '#FFFFFF',
            pantsColor: '#0F172A',
            skinColor: '#C68642',
            hairColor: '#94A3B8',
            hairStyle: 'silver_swept' as const,
            hasGlasses: true,
            hasBeard: true,
            outfitStyle: 'suit' as const,
            idlePose: 'arms_crossed' as const,
          },
        },
        {
          name: 'Tech Devansh',
          roleTitle: 'Firmware Technician',
          appearance: {
            coatColor: '#334155',
            shirtColor: '#0284C7',
            pantsColor: '#1E293B',
            skinColor: '#F1C27D',
            hairColor: '#0F172A',
            hairStyle: 'wavy_young' as const,
            hasGlasses: false,
            hasBeard: false,
            outfitStyle: 'hoodie' as const,
            idlePose: 'relaxed_alert' as const,
          },
        },
      ],
    },
    {
      id: 'museum_vault_incident',
      title: 'Missing Navigation Astrolabe',
      environmentName: 'Historical Science Archive Lab',
      objectiveText: 'Determine which specialist secretly removed the astrolabe lens.',
      detectiveName: 'Detective Meera',
      detectiveOpening:
        'An ancient brass optical lens disappeared from the glass pedestal after hours. Interview everyone on duty and audit the cameras!',
      artifactName: 'ASTROLABE LENS',
      suspects: [
        {
          name: 'Prof. Sen',
          roleTitle: 'Senior Archivist',
          appearance: {
            coatColor: '#475569',
            shirtColor: '#F8FAFC',
            pantsColor: '#1E293B',
            skinColor: '#E0AC69',
            hairColor: '#CBD5E1',
            hairStyle: 'silver_swept' as const,
            hasGlasses: true,
            hasBeard: true,
            outfitStyle: 'suit' as const,
            idlePose: 'thinking_chin' as const,
          },
        },
        {
          name: 'Restorer Aria',
          roleTitle: 'Optical Conservator',
          appearance: {
            coatColor: '#F8FAFC',
            shirtColor: '#8B5CF6',
            pantsColor: '#1E293B',
            skinColor: '#F1C27D',
            hairColor: '#334155',
            hairStyle: 'bob_cut' as const,
            hasGlasses: false,
            hasBeard: false,
            outfitStyle: 'lab_coat' as const,
            idlePose: 'relaxed_alert' as const,
          },
        },
        {
          name: 'Guard Rohan',
          roleTitle: 'Night Security Lead',
          appearance: {
            coatColor: '#0F172A',
            shirtColor: '#3B82F6',
            pantsColor: '#0F172A',
            skinColor: '#C68642',
            hairColor: '#0F172A',
            hairStyle: 'parted_neat' as const,
            hasGlasses: false,
            hasBeard: true,
            outfitStyle: 'hoodie' as const,
            idlePose: 'arms_crossed' as const,
          },
        },
      ],
    },
    {
      id: 'smart_grid_override',
      title: 'Unauthorized Grid Key Injection',
      environmentName: 'Metro Grid Security Center',
      objectiveText: 'Trace the insider who disabled Substation 4 safety locks.',
      detectiveName: 'Detective Meera',
      detectiveOpening:
        'Someone injected an unauthorized test override key into the main facility display. Compare alibis carefully against the badge logs!',
      artifactName: 'ENCRYPTED HARDWARE KEY',
      suspects: [
        {
          name: 'Engineer Tarun',
          roleTitle: 'Grid Protection Lead',
          appearance: {
            coatColor: '#1E293B',
            shirtColor: '#F59E0B',
            pantsColor: '#0F172A',
            skinColor: '#E0AC69',
            hairColor: '#1E293B',
            hairStyle: 'parted_neat' as const,
            hasGlasses: true,
            hasBeard: false,
            outfitStyle: 'suit' as const,
            idlePose: 'arms_crossed' as const,
          },
        },
        {
          name: 'Dr. Vikram',
          roleTitle: 'Power AI Researcher',
          appearance: {
            coatColor: '#F8FAFC',
            shirtColor: '#0EA5E9',
            pantsColor: '#334155',
            skinColor: '#C68642',
            hairColor: '#94A3B8',
            hairStyle: 'silver_swept' as const,
            hasGlasses: true,
            hasBeard: true,
            outfitStyle: 'lab_coat' as const,
            idlePose: 'thinking_chin' as const,
          },
        },
        {
          name: 'Analyst Elena',
          roleTitle: 'Telemetry Specialist',
          appearance: {
            coatColor: '#312E81',
            shirtColor: '#E0E7FF',
            pantsColor: '#0F172A',
            skinColor: '#F1C27D',
            hairColor: '#451A03',
            hairStyle: 'wavy_young' as const,
            hasGlasses: false,
            hasBeard: false,
            outfitStyle: 'hoodie' as const,
            idlePose: 'relaxed_alert' as const,
          },
        },
      ],
    },
  ];

  const tmpl = isInitialDefault
    ? CASE_TEMPLATES[0]
    : pickFreshTheme('mystery_detective', CASE_TEMPLATES, rng);

  // Culprit rotates unpredictably across seeds (for initial default case, seed selects Kabir or Patel cleanly)
  const culpritIdx = isInitialDefault ? 2 : randInt(0, 2, rng);
  const culprit = tmpl.suspects[culpritIdx];
  const witnessA = tmpl.suspects[(culpritIdx + 1) % 3];
  const witnessB = tmpl.suspects[(culpritIdx + 2) % 3];

  const hour = randInt(21, 23, rng);
  const minute = randInt(11, 44, rng);
  const incidentTime = `${hour}:${minute}`;
  const preMinute = `${hour}:${minute - 3}`;
  const culpritBadge = `SEC-${randInt(410, 899, rng)}`;
  const positions: Array<[number, number, number]> = [
    [-2.35, 0, 0.2],
    [0.0, 0, 0.15],
    [2.35, 0, 0.2],
  ];

  const suspects: MysterySuspectProfile[] = tmpl.suspects.map((s, idx) => {
    const isC = idx === culpritIdx;
    const myBadge = isC ? culpritBadge : `SEC-${105 + idx * 111}`;
    const otherBadge = `SEC-${105 + ((idx + 1) % 3) * 111}`;

    return {
      id: `suspect_${idx}`,
      name: s.name,
      roleTitle: s.roleTitle,
      badgeCode: myBadge,
      position: positions[idx],
      appearance: s.appearance,
      isCulprit: isC,
      greetingLine: isC
        ? `"Detective, I was nowhere near the ${tmpl.artifactName} case tonight. Ask me whatever you need."`
        : `"Glad you're here, Detective. Let's look closely at the lab logs — I have nothing to hide."`,
      questions: [
        {
          id: 'q_whereabouts',
          questionLabel: `Where were you around ${incidentTime}?`,
          responseText: isC
            ? `"I stayed in the outer Break Lounge on Level 1 the whole time between ${preMinute} and ${hour}:55. I didn't step inside this lab."`
            : idx === (culpritIdx + 1) % 3
            ? `"I was calibrating instruments in the Server Alcove with ${witnessB.name} visible on CAM 02 until ${hour}:50."`
            : `"I remained at the East Desk preparing weekly logs while ${witnessA.name} waved from the CAM 02 alcove."`,
          reactionMood: isC ? 'nervous' : 'calm',
          clueUnlocked: isC
            ? `${s.name} claims they stayed outside in Break Lounge around ${incidentTime}.`
            : `${s.name} gives mutually corroborated alcove/desk alibi for CAM 02.`,
        },
        {
          id: 'q_access',
          questionLabel: 'What happened to your Security Keycard badge?',
          responseText: isC
            ? `"My badge ${myBadge} stayed clipped right on my pocket! Wait — maybe the door terminal scanner glitched or cloned someone's ID?"`
            : `"My badge ${myBadge} never touched the ${tmpl.artifactName} cabinet. Check the door telemetry terminal — it records exact unlock codes!"`,
          reactionMood: isC ? 'defensive' : 'helpful',
          clueUnlocked: `${s.name}'s ID badge is ${myBadge}.`,
        },
        {
          id: 'q_saw_who',
          questionLabel: `Did you notice anyone near the ${tmpl.artifactName} pedestal?`,
          responseText: isC
            ? `"Honestly, everything looked dark to me from outside. Maybe check ${otherBadge} instead of questioning me?"`
            : idx === (culpritIdx + 1) % 3
            ? `"Around ${preMinute}, I noticed ${culprit.name} walking rapidly past the glass display case carrying an anti-static pouch!"`
            : `"I heard the glass pedestal alarm chirp briefly right around ${incidentTime}, and ${culprit.name} wasn't in the lounge anymore!"`,
          reactionMood: isC ? 'defensive' : 'helpful',
          clueUnlocked: isC
            ? `${s.name} deflects blame without citing verifiable timestamps.`
            : `${s.name} noticed suspicious movement around ${preMinute}–${incidentTime}.`,
        },
        {
          id: 'q_cctv',
          questionLabel: 'How do you explain the CAM 01 / CAM 03 corridor logs?',
          responseText: isC
            ? `"Wait... why are you asking about CAM 03?! If a silhouette appeared near the pedestal at ${incidentTime}, those cameras have awful shadow glare!"`
            : `"CAM 02 confirms my position cleanly, while CAM 03 covers the ${tmpl.artifactName} glass pedestal directly."`,
          reactionMood: isC ? 'nervous' : 'calm',
          clueUnlocked: isC
            ? `${s.name} grows visibly anxious when pressed on CAM 03 timestamps.`
            : `${s.name} points cleanly to CAM 03 coverage over the display pedestal.`,
        },
      ],
    };
  });

  const evidence: MysteryEvidenceItem[] = [
    {
      id: 'ev_cctv',
      name: '4-Channel CCTV Monitor Array',
      stationLabel: 'Left Security Console (CAM 01–04)',
      position: [-4.1, 0, -2.1],
      findingText: `CAM 03 Frame @ ${incidentTime}: Clear solo figure wearing ${culprit.appearance.outfitStyle.replace('_', ' ')} (${culprit.name}) unlocking the ${tmpl.artifactName} pedestal. Meanwhile, CAM 02 confirms ${witnessA.name} & ${witnessB.name} in the Server Alcove!`,
      keyDetail: `CAM 03 @ ${incidentTime} places ${culprit.name} alone at the pedestal.`,
    },
    {
      id: 'ev_board',
      name: 'TOP SECRET Evidence Board',
      stationLabel: 'Back Lab Corkboard',
      position: [0, 0, -3.2],
      findingText: `Access Terminal Printout: Door & glass vault deactivated at ${preMinute} using active badge ${culpritBadge} registered exclusively to ${culprit.name} (${culprit.roleTitle}). No cloning errors reported.`,
      keyDetail: `Badge ${culpritBadge} belongs solely to ${culprit.name}.`,
    },
    {
      id: 'ev_case',
      name: `${tmpl.artifactName} Display Pedestal`,
      stationLabel: 'Right Glass Vitrine',
      position: [4.1, 0, -1.3],
      findingText: `Digital Latch & Micro-Thermal Scan: Vault hinge opened at ${incidentTime}; anti-static trace matches residue recorded near ${culprit.name}'s station.`,
      keyDetail: `Vault opened cleanly at ${incidentTime} by insider badge.`,
    },
    {
      id: 'ev_desk',
      name: 'Forensics Desk & Terminal',
      stationLabel: 'Front Laboratory Desk',
      position: [0, 0, 2.3],
      findingText:
        difficulty === 'master'
          ? `Master Audit Cross-Check: Lounge coffee card logs prove ${culprit.name} exited the Break Lounge at ${hour}:05, contradicting their ${incidentTime} lounge alibi.`
          : `Break Lounge Exit Log confirms nobody matching ${culprit.name} remained in the lounge at ${incidentTime}.`,
      keyDetail: `Lounge exit logs disprove ${culprit.name}'s Break Lounge alibi.`,
    },
  ];

  return {
    seed,
    caseId: `${tmpl.id}_${seed}`,
    title: tmpl.title,
    environmentName: tmpl.environmentName,
    objectiveText: tmpl.objectiveText,
    detectiveName: tmpl.detectiveName,
    detectiveOpening: tmpl.detectiveOpening,
    stolenArtifactName: tmpl.artifactName,
    stolenArtifactPresent: false,
    incidentTime,
    suspects,
    evidence,
    culpritName: culprit.name,
    explanation: `Contradiction verified: ${culprit.name} claimed to remain in the Break Lounge through ${incidentTime}, yet CAM 03 timestamp (${incidentTime}), security badge ${culpritBadge}, and Break Lounge exit telemetry prove ${culprit.name} unlocked the ${tmpl.artifactName} pedestal.`,
    hints: [
      `Click each suspect in 3D and ask both "Where were you around ${incidentTime}?" and "Security Keycard badge".`,
      `Inspect the 4-Channel CCTV Monitor Array on the left wall and the TOP SECRET Evidence Board behind the suspects.`,
    ],
  };
}
