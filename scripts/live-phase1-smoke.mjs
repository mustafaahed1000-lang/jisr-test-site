import fs from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { analyzeAts } from '../career-portal/ats.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
try {
  const lines = (await fs.readFile(path.join(root, '.env'), 'utf8')).split(/\r?\n/);
  for (const line of lines) {
    const pair = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (pair && !(pair[1] in process.env)) process.env[pair[1]] = pair[2].replace(/^(['"])(.*)\1$/, '$2');
  }
} catch { /* The provider helper will return a non-secret setup error. */ }

if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY) {
  process.env.SUPABASE_URL = 'https://local-auth-mock.invalid';
  process.env.SUPABASE_ANON_KEY = 'local-auth-only';
}
const configured = Boolean(process.env.GEMINI_API_KEYS || process.env.OPENAI_API_KEY || process.env.MISTRAL_API_KEY || process.env.DASHSCOPE_API_KEY || process.env.HUGGINGFACE_API_KEYS);
if (!configured) { process.stderr.write('AI providers are not configured in local environment.\n'); process.exit(2); }

const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  if (String(input).endsWith('/auth/v1/user')) return new Response(JSON.stringify({ id: 'local-smoke-graduate' }), { status: 200, headers: { 'content-type': 'application/json' } });
  return originalFetch(input, init);
};

try {
  const [{ default: generateResume }, { default: improveResume }] = await Promise.all([
    import(pathToFileURL(path.join(root, 'oracle/functions/resume-generate.mjs'))),
    import(pathToFileURL(path.join(root, 'oracle/functions/resume-improve.mjs')))
  ]);
  const request = new Request('http://localhost/api/ai/create-resume', {
    method: 'POST', headers: { authorization: 'Bearer local-smoke-token', 'content-type': 'application/json' },
    body: JSON.stringify({ language: 'en', profile: {
      fullName: 'Sample Graduate', email: 'sample@example.test', phone: '+970 599 000 000', location: 'Ramallah',
      major: 'Computer Science', targetTitle: 'Frontend Developer', summary: 'Recent Computer Science graduate building accessible web interfaces.',
      skills: ['JavaScript', 'React', 'CSS', 'Git', 'Accessibility'],
      education: [{ institution: 'QOU', degree: 'Bachelor of Computer Science', startDate: '2021', endDate: '2025' }],
      experiences: [{ title: 'Web Development Intern', organization: 'University Project Lab', startDate: '2024', endDate: '2025', description: 'Built responsive React pages with JavaScript and CSS; collaborated through Git and reviewed accessibility.' }],
      projects: [{ name: 'Student Portal', description: 'Created responsive React pages with JavaScript, CSS, accessibility checks, and Git.' }],
      certificates: [], languages: [{ name: 'English', proficiency: 'Professional' }]
    } })
  });
  const response = await generateResume(request), result = await response.json();
  if (!response.ok) throw new Error(result.error || `Resume generation returned HTTP ${response.status}`);
  const jobDescription = 'Frontend Developer role requiring a Computer Science degree, JavaScript, React, CSS, responsive web development, accessibility, Git and collaboration.';
  const before = analyzeAts(result.draft, jobDescription);
  const improveRequest = new Request('http://localhost/api/ai/improve-resume', {
    method: 'POST', headers: { authorization: 'Bearer local-smoke-token', 'content-type': 'application/json' },
    body: JSON.stringify({ resume: result.draft, jobDescription, language: 'en' })
  });
  const improveResponse = await improveResume(improveRequest), improvements = await improveResponse.json();
  if (!improveResponse.ok) throw new Error(improvements.error || `Resume improvement returned HTTP ${improveResponse.status}`);
  const acceptedDraft = structuredClone(result.draft);
  let acceptedSuggestions = 0;
  for (const suggestion of improvements.suggestions || []) {
    if (suggestion.target === 'summary' && acceptedDraft.summary.includes(suggestion.original)) {
      acceptedDraft.summary = acceptedDraft.summary.replace(suggestion.original, suggestion.proposed); acceptedSuggestions++;
    } else {
      const match = String(suggestion.target).match(/^(experience|project):(\d+):description$/);
      if (!match) continue;
      const rows = acceptedDraft[match[1] === 'experience' ? 'experiences' : 'projects'];
      const row = rows?.[Number(match[2])];
      if (row?.description?.includes(suggestion.original)) { row.description = row.description.replace(suggestion.original, suggestion.proposed); acceptedSuggestions++; }
    }
  }
  const after = analyzeAts(acceptedDraft, jobDescription);
  process.stdout.write(JSON.stringify({
    aiRequest: 'successful real provider response', resumeDraft: 'created (not saved)',
    summaryReturned: Boolean(result.draft.summary), realImprovementSuggestions: improvements.suggestions?.length || 0,
    acceptedForLocalComparison: acceptedSuggestions, atsBefore: before.score, atsAfter: after.score,
    atsChange: after.score - before.score, jobMatchBefore: before.jobMatchScore, jobMatchAfter: after.jobMatchScore,
    keywordScoreBefore: before.dimensions.keywords, skillScoreBefore: before.dimensions.skills,
    presentKeywordsBefore: before.presentKeywords.length, missingKeywordsBefore: before.missingKeywords,
    disclaimer: before.disclaimer
  }, null, 2) + '\n');
} catch (error) {
  process.stderr.write(`Live AI smoke check failed: ${String(error?.message || error).replace(/AIza[A-Za-z0-9_-]+|hf_[A-Za-z0-9]+|sk-[A-Za-z0-9_-]+/g, '[redacted]')}\n`);
  process.exitCode = 1;
} finally { globalThis.fetch = originalFetch; }
