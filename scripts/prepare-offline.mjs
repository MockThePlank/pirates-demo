// Baut die Pirate App aus einem lokalen Checkout und legt das Ergebnis nach
// `app/`, damit das Demo ohne Internet läuft. Einmal vor dem Vortrag ausführen.
//
//   PIRATE_APP_DIR=../pirateApp npm run offline:prepare
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const appDir = resolve(process.env.PIRATE_APP_DIR ?? '../pirateApp');
const target = resolve('app');

if (!existsSync(resolve(appDir, 'package.json'))) {
  console.error(`Pirate App nicht gefunden unter ${appDir}. PIRATE_APP_DIR auf den Checkout setzen.`);
  process.exit(1);
}

function run(...args) {
  console.log(`> npm ${args.join(' ')}  (in ${appDir})`);
  const result = spawnSync('npm', args, { cwd: appDir, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (!existsSync(resolve(appDir, 'node_modules'))) run('ci');
run('run', 'build');

rmSync(target, { recursive: true, force: true });
cpSync(resolve(appDir, 'out'), target, { recursive: true });
console.log(`⚓ Lokale Kopie liegt in ${target}. Start mit: npm run test:offline`);
