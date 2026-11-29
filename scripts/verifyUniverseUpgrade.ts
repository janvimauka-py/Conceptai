import { UNIVERSAL_PROBLEMS_REGISTRY, getProblemsForEnvironment } from '../src/services/simulationEngines/universalProblemSolutionRegistry';
import { ENVIRONMENTS_CATALOG } from '../src/services/simulationEngines/environmentsCatalog';
import assert from 'node:assert';

console.log('--- 1. Testing Universal Problem-Solution Registry across all 17 Twins ---');

const expected17Envs = [
  'smart_city',
  'smart_university',
  'smart_factory',
  'data_center',
  'mining_facility',
  'automotive_ev',
  'airport_hub',
  'railway_network',
  'ocean_port',
  'smart_agriculture',
  'renewable_energy',
  'water_management',
  'earth_climate',
  'hospital_facility',
  'infrastructure_bridge',
  'space_mission',
  'disaster_management',
];

assert.strictEqual(ENVIRONMENTS_CATALOG.length, 17, 'Catalog must contain exactly 17 environments');

for (const envId of expected17Envs) {
  const problems = getProblemsForEnvironment(envId as any);
  assert(problems.length >= 1, `Environment ${envId} must have at least 1 real-world problem defined`);

  for (const prob of problems) {
    assert(prob.id, `Problem in ${envId} must have an ID`);
    assert(prob.title, `Problem in ${envId} must have a title`);
    assert(prob.icon, `Problem in ${envId} must have an icon`);
    assert(prob.whatIsTheProblem.length > 20, `Problem ${prob.id} must have simple English explanation`);
    assert(prob.whyDoesItHappen.length > 20, `Problem ${prob.id} must have why it happens explanation`);
    assert(prob.whatHappensInRealLife.length > 20, `Problem ${prob.id} must have real life consequences`);
    assert(prob.whoIsAffected.length >= 1, `Problem ${prob.id} must list affected human characters`);
    assert(prob.howCanWeSolveIt.length > 20, `Problem ${prob.id} must have realistic solution`);
    assert(prob.prevention.length > 20, `Problem ${prob.id} must have prevention plan`);
    assert(prob.simulationAction.length > 20, `Problem ${prob.id} must have 3D simulation action`);
    assert(prob.beforeVsAfter.before, `Problem ${prob.id} must specify before metrics`);
    assert(prob.beforeVsAfter.after, `Problem ${prob.id} must specify after metrics`);
  }
}
console.log(`✓ All 17 environments have verified Real-World Problem -> Explanation -> Solution definitions.`);

console.log('--- 2. Testing API Concept Generation for the 6 Example Topics ---');

const sampleTopics = [
  'How does a nuclear power plant work?',
  'Explain quantum computing.',
  'How does rainfall affect a city?',
  'How does an electric vehicle work?',
  'Explain black holes.',
  'How does the human heart function?',
];

async function testBackendEndpoints() {
  for (const topic of sampleTopics) {
    try {
      const res = await fetch('http://localhost:3001/api/gemini-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      });
      assert(res.ok, `HTTP status for "${topic}" must be OK, got ${res.status}`);
      const data = await res.json();
      assert(data.concept, `Response must contain concept object for "${topic}"`);
      assert(data.concept.simpleExplanation.length > 20, `Must have simple explanation for "${topic}"`);
      assert(data.concept.importantConcepts.length >= 2, `Must have important concepts for "${topic}"`);
      assert(data.concept.realWorldApplications.length >= 2, `Must have real-world applications for "${topic}"`);
      assert(data.concept.diagram, `Must have diagram for "${topic}"`);
      assert(data.concept.interactive3DConcept, `Must have 3D concept for "${topic}"`);
      assert(data.concept.followUpQuestions.length >= 2, `Must have follow-up questions for "${topic}"`);
      console.log(`  ✓ Topic Verified: "${topic}" -> Model: ${data.concept.interactive3DConcept?.modelType} (${data.provider})`);
    } catch (err: any) {
      console.error(`  ✗ Failed on topic "${topic}":`, err.message);
      throw err;
    }
  }
  console.log('✓ All 6 core concept topics verified successfully on backend API.');
}

testBackendEndpoints().then(() => {
  console.log('\n=========================================');
  console.log('ALL SIMULATION UNIVERSE UPGRADE TESTS PASSED!');
  console.log('=========================================');
});
