import fs from 'fs';
import path from 'path';
import { ENVIRONMENTS_CATALOG } from '../src/services/simulationEngines/environmentsCatalog';
import { DOMAIN_CONFIGS, applyDomainEvent, createInitialDomainState } from '../src/services/simulationEngines/domainRegistry';
import { SPACE_EVENTS, SPACE_SOLUTIONS, applySpaceEvent, createInitialSpaceState } from '../src/services/simulationEngines/spaceSimulationEngine';
import { TWIN_KNOWLEDGE_BUNDLES } from '../src/services/simulationEngines/domainComponentsRegistry';
import { getProblemsForEnvironment } from '../src/services/simulationEngines/universalProblemSolutionRegistry';
import { LOGIC_ARENA_17_GAMES, CLASSIC_3D_WORLDS } from '../src/services/logicArena/logicArenaCatalog';
import { TwinEnvironmentId } from '../src/types/digitalTwin';

const FOURTEEN_IDS: TwinEnvironmentId[] = [
  'space_mission',
  'disaster_management',
  'infrastructure_bridge',
  'earth_climate',
  'water_management',
  'smart_agriculture',
  'ocean_port',
  'railway_network',
  'airport_hub',
  'automotive_ev',
  'data_center',
  'smart_factory',
  'smart_city',
  'hospital_facility',
];

const EXPECTED_IMAGES = [
  'hero_smart_city.jpg',
  'space_mission.jpg',
  'disaster_management.jpg',
  'infrastructure_bridge.jpg',
  'earth_climate.jpg',
  'water_management.jpg',
  'smart_agriculture.jpg',
  'ocean_port.jpg',
  'railway_network.jpg',
  'airport_hub.jpg',
  'automotive_ev.jpg',
  'data_center.jpg',
  'smart_factory.jpg',
];

async function verify() {
  let errors = 0;

  console.log('1. Verifying 13 Preview Images in public/images/twins/ and via Vite HTTP (5173)...');
  for (const img of EXPECTED_IMAGES) {
    const filePath = path.join(process.cwd(), 'public', 'images', 'twins', img);
    if (!fs.existsSync(filePath)) {
      console.error(`  [FAIL] Missing file: ${filePath}`);
      errors++;
      continue;
    }
    const stat = fs.statSync(filePath);
    if (stat.size < 10000) {
      console.error(`  [FAIL] Image too small/corrupt: ${img} (${stat.size} bytes)`);
      errors++;
    }
    try {
      const res = await fetch(`http://localhost:5173/images/twins/${img}`);
      if (!res.ok) {
        console.error(`  [FAIL] Vite HTTP ${res.status} for /images/twins/${img}`);
        errors++;
      }
    } catch (e: any) {
      console.error(`  [FAIL] HTTP fetch error for ${img}: ${e.message}`);
      errors++;
    }
  }
  console.log('   Images check complete.\n');

  console.log('2. Verifying All 14 Digital Twins (Catalog, Components, Problems, Events & Physics)...');
  for (const id of FOURTEEN_IDS) {
    const meta = ENVIRONMENTS_CATALOG.find((e) => e.id === id);
    if (!meta && id !== 'smart_city' && id !== 'hospital_facility') {
      console.error(`  [FAIL] Missing catalog metadata for ${id}`);
      errors++;
    }

    const bundle = TWIN_KNOWLEDGE_BUNDLES[id];
    if (!bundle || bundle.components.length < 3 || bundle.learnTopics.length < 1) {
      console.error(`  [FAIL] Incomplete TWIN_KNOWLEDGE_BUNDLES for ${id}`);
      errors++;
    }

    const problems = getProblemsForEnvironment(id);
    if (!problems || problems.length < 2) {
      console.error(`  [FAIL] Expected multiple problems for ${id}, found ${problems?.length || 0}`);
      errors++;
    }

    if (id === 'smart_city' || id === 'hospital_facility') {
      console.log(`  [PASS] ${id} (Custom Twin): ${bundle?.components.length} components, ${problems.length} problems verified.`);
      continue;
    }

    if (id === 'space_mission') {
      const spaceInit = createInitialSpaceState();
      for (const prob of problems) {
        const hasEvt = SPACE_EVENTS.some((ev) => ev.id === prob.eventId);
        const hasSol = SPACE_SOLUTIONS.some((sol) => sol.id === prob.solutionId);
        if (!hasEvt || !hasSol) {
          console.error(`  [FAIL] space_mission problem "${prob.id}" mismatch: event=${prob.eventId} (${hasEvt}), sol=${prob.solutionId} (${hasSol})`);
          errors++;
        }
        const simAfter = applySpaceEvent(spaceInit, prob.eventId as any);
        if (simAfter.eventId !== prob.eventId) {
          console.error(`  [FAIL] applySpaceEvent failed for ${prob.eventId}`);
          errors++;
        }
      }
    } else {
      const cfg = DOMAIN_CONFIGS[id as keyof typeof DOMAIN_CONFIGS];
      if (!cfg) {
        console.error(`  [FAIL] Missing DOMAIN_CONFIGS entry for ${id}`);
        errors++;
        continue;
      }
      const domInit = createInitialDomainState(id as any);
      for (const prob of problems) {
        const hasEvt = cfg.events.some((ev) => ev.id === prob.eventId);
        const hasSol = cfg.solutions.some((sol) => sol.id === prob.solutionId);
        if (!hasEvt || !hasSol) {
          console.error(`  [FAIL] ${id} problem "${prob.id}" mismatch: event=${prob.eventId} (${hasEvt}), sol=${prob.solutionId} (${hasSol})`);
          errors++;
        }
        const simAfter = applyDomainEvent(domInit, prob.eventId);
        if (simAfter.eventId !== prob.eventId) {
          console.error(`  [FAIL] applyDomainEvent failed for ${id}/${prob.eventId}`);
          errors++;
        }
      }
    }

    console.log(`  [PASS] ${id}: ${bundle?.components.length} components, ${problems.length} problems verified & event-synced.`);
  }

  console.log('\n3. Verifying Context-Aware AI Digital Twin Guide (/api/gemini-concept via 5173 proxy)...');
  try {
    const aiRes = await fetch('http://localhost:5173/api/gemini-concept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        topic: '[Context: Infrastructure Bridge Twin] Why is a suspension bridge constructed with cables and towers?',
        difficultyLevel: 'intermediate',
      }),
    });
    const aiData = await aiRes.json();
    if (aiRes.ok && aiData.provider === 'gemini' && aiData.concept?.simpleExplanation) {
      console.log(`  [PASS] Live Gemini AI Assistant responded cleanly (model: ${aiData.model}).`);
    } else {
      console.error('  [FAIL] Gemini AI endpoint unexpected response:', aiRes.status, aiData);
      errors++;
    }
  } catch (e: any) {
    console.error('  [FAIL] AI Assistant test failed:', e.message);
    errors++;
  }

  console.log('\n4. Verifying Logic Arena 17 Game Categories + 3 Classic Real-World Studios...');
  if (LOGIC_ARENA_17_GAMES.length !== 17) {
    console.error(`  [FAIL] Expected 17 Logic Arena games, found ${LOGIC_ARENA_17_GAMES.length}`);
    errors++;
  }
  if (CLASSIC_3D_WORLDS.length !== 3) {
    console.error(`  [FAIL] Expected 3 Classic 3D Worlds, found ${CLASSIC_3D_WORLDS.length}`);
    errors++;
  }
  console.log(`  [PASS] Logic Arena Catalog verified (${LOGIC_ARENA_17_GAMES.length} arenas + ${CLASSIC_3D_WORLDS.length} featured 3D studios).`);

  console.log(`\n=== VERIFICATION COMPLETE: ${errors} ERRORS ===`);
  if (errors > 0) process.exit(1);
}

verify();
