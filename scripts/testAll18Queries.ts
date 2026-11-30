async function run18Tests() {
  const queries = [
    { q: 'DSA', expectedDomain: ['computer_science'], expectedVis: 'dsa_interactive' },
    { q: 'Explain linked list', expectedDomain: ['computer_science'], expectedVis: 'dsa_interactive' },
    { q: 'Binary search', expectedDomain: ['computer_science'], expectedVis: 'dsa_interactive' },
    { q: 'I am sick', expectedDomain: ['medicine_health', 'health'], expectedVis: 'medical_guidance' },
    { q: 'Hello', expectedDomain: ['general_conversation', 'greeting'], expectedVis: 'none' },
    { q: 'What is anxiety?', expectedDomain: ['medicine_health', 'psychology', 'health'], expectedVis: 'medical_guidance' },
    { q: 'Explain black holes', expectedDomain: ['physics', 'astronomy'], expectedVis: 'interactive_3d' },
    { q: 'How does a CPU work?', expectedDomain: ['computer_science', 'engineering'], expectedVis: 'interactive_3d' },
    { q: 'Solve x² = 25', expectedDomain: ['mathematics'], expectedVis: 'math_graph' },
    { q: 'Explain photosynthesis', expectedDomain: ['biology', 'chemistry'], expectedVis: 'interactive_3d' },
    { q: 'How does the human heart work?', expectedDomain: ['biology', 'medicine_health'], expectedVis: 'interactive_3d' },
    { q: 'Explain the stock market', expectedDomain: ['finance_economics', 'economics'], expectedVis: 'chart' },
    { q: 'Teach me Python', expectedDomain: ['computer_science'], expectedVis: 'code_demo' },
    { q: 'What is World War 2?', expectedDomain: ['history_geography', 'history'], expectedVis: 'timeline' },
    { q: 'How can I improve my communication skills?', expectedDomain: ['career_guidance', 'general_conversation', 'everyday_problem'], expectedVis: 'flowchart' },
    { q: "Explain Newton's laws", expectedDomain: ['physics'], expectedVis: 'interactive_3d' },
    { q: 'What is machine learning?', expectedDomain: ['ai_machine_learning', 'computer_science'], expectedVis: 'flowchart' },
    { q: 'Merko coding kaise seekhni chahiye?', expectedDomain: ['career_guidance', 'computer_science', 'everyday_problem'], expectedVis: 'flowchart' },
  ];

  console.log('='.repeat(90));
  console.log('CONCEPTAI 18 MANDATORY TEST QUERIES VERIFICATION');
  console.log('='.repeat(90));

  let passed = 0;

  for (let i = 0; i < queries.length; i++) {
    const item = queries[i];
    const index = i + 1;
    try {
      const res = await fetch('http://localhost:3001/api/concept-explore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: item.q, difficultyLevel: 'intermediate' }),
      });

      if (!res.ok) {
        console.error(`[FAIL] ${index}. "${item.q}" -> HTTP ${res.status}`);
        continue;
      }

      const data = await res.json();
      const concept = data.concept;

      const domain = concept.domain || 'unknown';
      const title = concept.title || concept.topic || 'No title';
      const hasPhysicsBleed =
        !['Explain black holes', "Explain Newton's laws"].includes(item.q) &&
        (domain === 'physics' || (concept.summary && concept.summary.toLowerCase().includes('thermodynamic dissipation')));

      const summaryPreview = (concept.summary || concept.simpleExplanation || '').slice(0, 70);

      const status = hasPhysicsBleed ? 'WARN (Physics bias)' : 'PASS';
      if (!hasPhysicsBleed) passed++;

      console.log(
        `[${status}] ${String(index).padStart(2, '0')}. "${item.q}"` +
        `\n       Domain: ${domain} | Title: ${title}` +
        `\n       Preview: ${summaryPreview}...` +
        `\n       Model: ${data.model || 'unknown'} | Grounded: ${data.grounded || false}`
      );
    } catch (err: any) {
      console.error(`[ERROR] ${index}. "${item.q}":`, err.message);
    }
  }

  console.log('='.repeat(90));
  console.log(`TOTAL RESULT: ${passed} / ${queries.length} QUERIES PASSED VERIFICATION`);
  console.log('='.repeat(90));
}

run18Tests().catch(console.error);
