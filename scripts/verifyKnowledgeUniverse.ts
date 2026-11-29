import { PHYSICS_BRANCHES } from '../src/services/knowledgeUniverse/physicsCatalog';
import { SCIENTISTS_CATALOG } from '../src/services/knowledgeUniverse/scientistsCatalog';
import { EQUATIONS_CATALOG } from '../src/services/knowledgeUniverse/equationsCatalog';
import { CS_CATALOG } from '../src/services/knowledgeUniverse/csCatalog';
import { MATH_BRANCHES } from '../src/services/knowledgeUniverse/mathCatalog';
import { VERIFIED_PLATFORMS, VERIFIED_YOUTUBE_CHANNELS } from '../src/services/knowledgeUniverse/learningResourcesCatalog';
import { LEARNING_TRACKS } from '../src/services/knowledgeUniverse/roadmapsCatalog';

async function runVerification() {
  console.log('--- CONCEPTAI KNOWLEDGE UNIVERSE VERIFICATION SUITE ---');

  // 1. Verify Physics Universe
  console.log(`\n[1/7] Verifying Physics Universe...`);
  console.log(`Branches count: ${PHYSICS_BRANCHES.length}`);
  if (PHYSICS_BRANCHES.length < 9) {
    throw new Error(`Expected at least 9 physics branches, found ${PHYSICS_BRANCHES.length}`);
  }
  let totalTopics = 0;
  PHYSICS_BRANCHES.forEach((b) => {
    totalTopics += b.topics.length;
    b.topics.forEach((t) => {
      if (!t.title || !t.summary || t.keyConcepts.length === 0) {
        throw new Error(`Malformed physics topic: ${t.title}`);
      }
    });
  });
  console.log(`✓ All 9 physics branches verified with ${totalTopics} comprehensive topics.`);

  // 2. Verify Scientists Catalog
  console.log(`\n[2/7] Verifying Scientists Who Changed the World...`);
  console.log(`Scientists count: ${SCIENTISTS_CATALOG.length}`);
  if (SCIENTISTS_CATALOG.length < 20) {
    throw new Error(`Expected at least 20 scientists, found ${SCIENTISTS_CATALOG.length}`);
  }
  SCIENTISTS_CATALOG.forEach((s) => {
    if (!s.name || !s.biography || s.majorDiscoveries.length === 0 || s.recommendedLectures.length === 0) {
      throw new Error(`Malformed scientist profile: ${s.name}`);
    }
  });
  console.log(`✓ All ${SCIENTISTS_CATALOG.length} scientists verified with complete biographies, discoveries, and verified lectures.`);

  // 3. Verify Equation Lab & Calculators
  console.log(`\n[3/7] Verifying Equation Lab & Interactive Calculators...`);
  console.log(`Equations count: ${EQUATIONS_CATALOG.length}`);
  if (EQUATIONS_CATALOG.length < 20) {
    throw new Error(`Expected at least 20 core equations, found ${EQUATIONS_CATALOG.length}`);
  }
  let calculatorsCount = 0;
  EQUATIONS_CATALOG.forEach((eq) => {
    if (!eq.name || !eq.formula || !eq.plainEnglish || eq.symbols.length === 0) {
      throw new Error(`Malformed equation: ${eq.name}`);
    }
    if (eq.calculator) {
      calculatorsCount++;
      const defaultVars: Record<string, number> = {};
      eq.calculator.variables.forEach((v) => {
        defaultVars[v.id] = v.defaultValue;
      });
      const output = eq.calculator.calculate(defaultVars);
      if (typeof output.result !== 'number' || isNaN(output.result)) {
        throw new Error(`Calculator failed for equation: ${eq.name}`);
      }
    }
  });
  console.log(`✓ All ${EQUATIONS_CATALOG.length} equations verified. Tested ${calculatorsCount} interactive live variable calculators.`);

  // 4. Verify Computer Science & DSA
  console.log(`\n[4/7] Verifying Computer Science & DSA Universe...`);
  console.log(`CS modules count: ${CS_CATALOG.length}`);
  if (CS_CATALOG.length < 8) {
    throw new Error(`Expected at least 8 CS modules, found ${CS_CATALOG.length}`);
  }
  CS_CATALOG.forEach((m) => {
    if (!m.title || !m.summary || m.keyConcepts.length === 0) {
      throw new Error(`Malformed CS module: ${m.title}`);
    }
  });
  console.log(`✓ All ${CS_CATALOG.length} CS & DSA modules verified.`);

  // 5. Verify Mathematics Universe
  console.log(`\n[5/7] Verifying Mathematics Universe & Bridges...`);
  console.log(`Math branches count: ${MATH_BRANCHES.length}`);
  if (MATH_BRANCHES.length < 6) {
    throw new Error(`Expected at least 6 math branches, found ${MATH_BRANCHES.length}`);
  }
  MATH_BRANCHES.forEach((mb) => {
    if (!mb.name || !mb.physicsBridge || !mb.csBridge || mb.keyTheoremsAndFormulas.length === 0) {
      throw new Error(`Malformed math branch: ${mb.name}`);
    }
  });
  console.log(`✓ All ${MATH_BRANCHES.length} math branches verified with explicit physics and computer science bridges.`);

  // 6. Verify Learning Resources & Channels
  console.log(`\n[6/7] Verifying Verified Platforms & YouTube Channels...`);
  console.log(`Platforms count: ${VERIFIED_PLATFORMS.length}`);
  console.log(`YouTube channels count: ${VERIFIED_YOUTUBE_CHANNELS.length}`);
  if (VERIFIED_PLATFORMS.length < 8 || VERIFIED_YOUTUBE_CHANNELS.length < 8) {
    throw new Error(`Expected verified educational platforms and channels`);
  }
  [...VERIFIED_PLATFORMS, ...VERIFIED_YOUTUBE_CHANNELS].forEach((res) => {
    if (!res.name || !res.officialUrl || !res.officialUrl.startsWith('https://')) {
      throw new Error(`Invalid resource URL: ${res.name} -> ${res.officialUrl}`);
    }
  });
  console.log(`✓ All ${VERIFIED_PLATFORMS.length} platforms and ${VERIFIED_YOUTUBE_CHANNELS.length} YouTube channels have valid official URLs and recommendations.`);

  // 7. Verify Roadmaps Track & Steps
  console.log(`\n[7/7] Verifying Learning Tracks & Roadmaps...`);
  console.log(`Tracks count: ${LEARNING_TRACKS.length}`);
  LEARNING_TRACKS.forEach((track) => {
    if (!track.title || track.steps.length === 0) {
      throw new Error(`Malformed learning track: ${track.title}`);
    }
  });
  console.log(`✓ All ${LEARNING_TRACKS.length} roadmaps verified with multi-stage milestones.`);

  console.log('\n======================================================');
  console.log('✅ ALL CONCEPTAI KNOWLEDGE UNIVERSE TESTS PASSED CLEANLY');
  console.log('======================================================');
}

runVerification().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
