import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const python = process.env.JISR_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
const env = { ...process.env, PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(root, '.cache', 'playwright') };

for (const args of [
  ['-m', 'pip', 'install', '-r', 'scripts/requirements-browser.txt'],
  ['-m', 'playwright', 'install', 'chromium']
]) {
  const result = spawnSync(python, args, { cwd: root, env, stdio: 'inherit', shell: false });
  if (result.error) {
    process.stderr.write(`Could not start ${python}: ${result.error.message}\n`);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status || 1);
}

process.stdout.write(`Chromium installed for the live research browser at ${env.PLAYWRIGHT_BROWSERS_PATH}\n`);
