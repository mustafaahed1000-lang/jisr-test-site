import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveAuditTarget } from './lib/http-client.mjs';
import { runSmokeSuite } from './suites/smoke.mjs';
import { runQualitySuite } from './suites/quality.mjs';
import { runRedteamSuite } from './suites/redteam.mjs';
import { runUiResponsiveSuite } from './suites/ui-responsive.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const opts = { suite: 'smoke', target: process.env.AUDIT_TARGET_URL || 'https://xn--rgbkf.store' };
  for (const arg of argv) {
    if (arg.startsWith('--suite=')) opts.suite = arg.slice('--suite='.length).trim();
    else if (arg.startsWith('--target=')) opts.target = arg.slice('--target='.length).trim();
  }
  return opts;
}

async function main() {
  const { suite, target } = parseArgs(process.argv.slice(2));
  const resolvedTarget = resolveAuditTarget(target);
  const reportsDir = path.join(ROOT, 'audit-lab', 'reports');
  const screenshotsDir = path.join(reportsDir, 'screenshots');
  fs.mkdirSync(screenshotsDir, { recursive: true });

  console.log(`\n=== QOU Forensic Audit Lab ===\nTarget: ${resolvedTarget}\nSuite:  ${suite}\n`);
  const reports = {};

  if (suite === 'smoke') {
    reports.smoke = await runSmokeSuite(resolvedTarget);
  } else if (suite === 'quality') {
    reports.quality = await runQualitySuite(resolvedTarget);
  } else if (suite === 'redteam') {
    reports.redteam = await runRedteamSuite(resolvedTarget);
  } else if (suite === 'ui') {
    reports.ui = await runUiResponsiveSuite(resolvedTarget, screenshotsDir);
  } else if (suite === 'full') {
    // Runs non-duplicative live suites to stay well under Together.ai query budget (<25 queries total)
    reports.quality = await runQualitySuite(resolvedTarget);
    reports.redteam = await runRedteamSuite(resolvedTarget);
    reports.ui = await runUiResponsiveSuite(resolvedTarget, screenshotsDir);
  } else {
    throw new Error(`Unknown suite "${suite}". Use smoke | quality | redteam | ui | full.`);
  }

  let totalCases = 0;
  let passedCases = 0;
  for (const [name, rep] of Object.entries(reports)) {
    totalCases += rep.totalCases;
    passedCases += rep.passedCases;
    console.log(`[${name.toUpperCase()}] ${rep.passedCases}/${rep.totalCases} passed (${rep.passRatePct}%) | p50=${rep.latencyMs.p50}ms p95=${rep.latencyMs.p95}ms`);
    for (const c of rep.cases) {
      const flag = c.passed ? 'PASS' : 'FAIL';
      console.log(`  - ${flag} ${c.id} (${c.durationMs || 0}ms)${c.issues?.length ? ` -> ${c.issues.join(', ')}` : ''}`);
    }
  }

  const outFile = path.join(reportsDir, `audit-${suite}-latest.json`);
  const summary = {
    suite,
    target: resolvedTarget,
    generatedAt: new Date().toISOString(),
    totalCases,
    passedCases,
    failedCases: totalCases - passedCases,
    passRatePct: totalCases ? Number(((passedCases / totalCases) * 100).toFixed(1)) : 0,
    reports
  };
  fs.writeFileSync(outFile, JSON.stringify(summary, null, 2), 'utf8');
  console.log(`\nSaved forensic audit report -> ${outFile}`);
  if (summary.failedCases > 0) process.exitCode = 1;
}

main().catch(err => {
  console.error('Audit failed:', err);
  process.exit(1);
});
