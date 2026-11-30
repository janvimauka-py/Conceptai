function sanitizeAndParseJson(raw: string): any {
  if (!raw) return null;
  let cleaned = raw.trim();

  // Strip markdown code blocks
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }

  // Find outermost JSON object
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    cleaned = cleaned.slice(firstBrace, lastBrace + 1);
  }

  // First pass: standard JSON.parse
  try {
    return JSON.parse(cleaned);
  } catch (err1) {
    // Second pass: sanitize invalid backslash escapes (e.g. \psi, \hbar, \Delta, \alpha, \frac, etc.)
    try {
      // In JSON, valid escape chars are: " \ / b f n r t uXXXX
      // Replace any backslash not followed by valid escape chars with a double backslash
      const fixed = cleaned
        .replace(/\\(?!["\\/bfnrt]|u[0-9a-fA-F]{4})/g, '\\\\')
        .replace(/,\s*([}\]])/g, '$1'); // also fix trailing commas
      return JSON.parse(fixed);
    } catch (err2) {
      // Third pass: handle unescaped control characters/newlines in string literals
      const strippedNewlines = cleaned
        .replace(/\\(?!["\\/bfnrt]|u[0-9a-fA-F]{4})/g, '\\\\')
        .replace(/[\x00-\x1F\x7F-\x9F]/g, (c) => (c === '\n' ? '\\n' : c === '\r' ? '\\r' : c === '\t' ? '\\t' : ''))
        .replace(/,\s*([}\]])/g, '$1');
      return JSON.parse(strippedNewlines);
    }
  }
}

// Test with invalid escape characters like LaTeX math
const sampleWithLaTeX = '{\n  "formula": "\\psi(x) = A e^{i k x} + \\hbar",\n  "name": "Schrödinger \\Delta",\n  "trailing": true,\n}';
console.log('Testing sample with invalid escapes & trailing comma:');
try {
  const res = sanitizeAndParseJson(sampleWithLaTeX);
  console.log('SUCCESS:', res);
} catch (e: any) {
  console.error('FAILED:', e.message);
}
