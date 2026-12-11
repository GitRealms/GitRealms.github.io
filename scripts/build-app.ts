import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
// The software lives in its own checkout; only its build output is included.
const source = resolve(process.argv[2] || '.software');
const env = { ...process.env };
delete env.GITHUB_SHA; // Vite reads the software checkout's actual commit, not the site's SHA.
const run = (command: string, args: string[]) =>
  execFileSync(command, args, { cwd: source, env, stdio: 'inherit' });
run('npm', ['run', 'version:check']);
run('npx', ['tsc', '--noEmit']);
run('npx', ['vite', 'build', '--base', '/app/']);
run('node', ['scripts/service-worker.js']);
