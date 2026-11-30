const queries = [
  "Explain Einstein's photoelectric effect.",
  'How does quantum computing work?',
  "Explain Schrödinger's equation.",
  'How does rainfall affect urban infrastructure?',
  'What are the latest developments in AI?'
];

async function run() {
  console.log('=== STARTING TEST OF 5 MANDATED LIVE QUERIES ===\n');
  let passCount = 0;

  for (let i = 0; i < queries.length; i++) {
    const q = queries[i];
    console.log(`[Query ${i + 1}/${queries.length}]: "${q}"`);
    try {
      const res = await fetch('http://localhost:3001/api/gemini-concept', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: q, difficultyLevel: 'intermediate' }),
      });

      console.log(`HTTP Status: ${res.status}`);
      const data = await res.json();

      console.log(`Provider: ${data.provider}`);
      console.log(`Model: ${data.model}`);
      console.log(`Topic: ${data.concept?.topic}`);
      console.log(`Subject: ${data.concept?.subject}`);
      console.log(`Overview: ${data.concept?.simpleExplanation?.substring(0, 150)}...`);
      console.log(`Equations Count: ${data.concept?.equations?.length || 0}`);
      if (data.concept?.equations?.[0]) {
        console.log(`  - Formula 1: ${data.concept.equations[0].name} => ${data.concept.equations[0].formula}`);
      }
      console.log(`Important Concepts: ${data.concept?.importantConcepts?.length || 0}`);
      console.log(`Real-world Applications: ${data.concept?.realWorldApplications?.length || 0}`);
      console.log(`Diagram Type: ${data.concept?.diagram?.type} | Title: ${data.concept?.diagram?.title}`);
      console.log(`Learning Resources: ${data.concept?.learningResources?.length || 0}`);
      console.log(`Follow-up Questions: ${data.concept?.followUpQuestions?.length || 0}`);

      if (res.status === 200 && data.provider === 'gemini') {
        passCount++;
        console.log(`>>> RESULT: PASSED (Genuine Gemini Generation)\n`);
      } else {
        console.error(`>>> RESULT: FAILED (Expected provider 'gemini', received '${data.provider}')\n`);
      }
    } catch (e: any) {
      console.error(`>>> ERROR: ${e.message}\n`);
    }
  }

  console.log(`=== SUMMARY: ${passCount} / ${queries.length} QUERIES PASSED WITH GENUINE GEMINI AI ===`);
}

run();
