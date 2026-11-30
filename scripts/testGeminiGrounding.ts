import dotenv from 'dotenv';
dotenv.config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

async function generateWithGemini(prompt: string, withGrounding = true) {
  const model = 'gemini-3.5-flash-lite';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
  
  const body: any = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
  };

  if (withGrounding) {
    // Note: Search grounding doesn't support responseMimeType: 'application/json' in some versions
    delete body.generationConfig.responseMimeType;
    body.tools = [{ googleSearch: {} }];
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  const data = await res.json();
  return { status: res.status, ok: res.ok, data };
}

async function test() {
  console.log('1. Trying with grounding...');
  const res1 = await generateWithGemini('What are the latest developments in AI?', true);
  console.log('Status 1:', res1.status, res1.ok);
  if (!res1.ok) {
    console.log('Grounding failed with:', res1.data.error?.message?.substring(0, 80));
    console.log('Retrying without tools (standard Gemini)...');
    const res2 = await generateWithGemini('What are the latest developments in AI?', false);
    console.log('Status 2:', res2.status, res2.ok);
    console.log('Success without tools:', Boolean(res2.data.candidates?.[0]?.content));
  }
}

test();
