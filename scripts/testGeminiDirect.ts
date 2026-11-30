import dotenv from 'dotenv';
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

function sanitizeAndParseJson(raw: string): any {
  if (!raw) return null;
  let cleaned = raw.trim();

  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  try {
    return JSON.parse(cleaned);
  } catch (err1) {
    try {
      const fixed = cleaned
        .replace(/\\(?!["\\/bfnrt]|u[0-9a-fA-F]{4})/g, '\\\\')
        .replace(/,\s*([}\]])/g, '$1');
      return JSON.parse(fixed);
    } catch (err2) {
      const strippedNewlines = cleaned
        .replace(/\\(?!["\\/bfnrt]|u[0-9a-fA-F]{4})/g, '\\\\')
        .replace(/[\x00-\x1F\x7F-\x9F]/g, (c) => (c === '\n' ? '\\n' : c === '\r' ? '\\r' : c === '\t' ? '\\t' : ''))
        .replace(/,\s*([}\]])/g, '$1');
      return JSON.parse(strippedNewlines);
    }
  }
}

async function testQuery(topic: string) {
  const systemPrompt = `You are the Lead Scientific & Engineering Visual Architect for ConceptAI Knowledge Universe.
Analyze the user's educational query: "${topic}".
Selected Academic Difficulty Level: "intermediate".

Return ONLY valid JSON adhering strictly to this schema:
{
  "topic": "${topic}",
  "subject": "Physics / Mathematics / Computer Science / Engineering / Biology / Chemistry",
  "difficultyLevel": "intermediate",
  "simpleExplanation": "Clear, engaging 2-3 sentence overview explaining what it is and how it functions",
  "detailedExplanation": "A deep, rigorous multi-paragraph scientific explanation detailing the mechanism, principles, and theoretical foundations at the intermediate level",
  "equations": [
    {
      "name": "Core Governing Equation Name",
      "formula": "Clean formula representation (e.g. F = m * a or E = m * c^2 or PV = nRT)",
      "plainEnglish": "What this equation expresses physically in plain English",
      "symbols": [
        {"symbol": "Symbol 1", "meaning": "Physical quantity name", "siUnit": "SI unit e.g. kg, m/s^2, J"}
      ],
      "conditions": "Assumptions and domain of validity",
      "derivation": "Step-by-step derivation outline",
      "numericalExample": {
        "problem": "Clear numerical practice problem with given values",
        "solution": "Step-by-step numerical calculation"
      }
    }
  ],
  "importantConcepts": [
    {"title": "Key Concept 1", "explanation": "Clear explanation", "icon": "Atom"}
  ],
  "realWorldApplications": [
    {"title": "Application 1", "description": "Practical impact in society/engineering/technology"}
  ],
  "diagram": {
    "type": "flowchart",
    "title": "Diagram Title",
    "content": "graph TD\\n  A --> B",
    "caption": "Brief technical explanation of the diagram"
  },
  "learningResources": [
    {
      "title": "Resource title",
      "platform": "MIT OCW",
      "url": "https://ocw.mit.edu",
      "type": "Full Course",
      "whyRecommended": "Why recommended"
    }
  ],
  "followUpQuestions": [
    "Question 1",
    "Question 2"
  ]
}`;

  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
    GEMINI_API_KEY
  )}`;

  console.log(`Sending query: ${topic}...`);
  const res = await fetch(geminiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: systemPrompt }] }],
      generationConfig: { temperature: 0.3, responseMimeType: 'application/json' },
    }),
  });

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  console.log(`Raw text length: ${rawText.length}`);

  let parsed: any;
  try {
    parsed = JSON.parse(rawText);
    console.log('Standard JSON.parse: SUCCESS');
  } catch (e: any) {
    console.log('Standard JSON.parse failed with:', e.message);
    parsed = sanitizeAndParseJson(rawText);
    console.log('sanitizeAndParseJson: SUCCESS! Extracted topic:', parsed?.topic);
  }
}

async function run() {
  await testQuery('How does quantum computing work?');
  await testQuery('How does rainfall affect urban infrastructure?');
}
run();
