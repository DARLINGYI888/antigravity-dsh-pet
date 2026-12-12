import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = dirname(__dirname);
const PID_FILE = join(PLUGIN_ROOT, '.daemon.pid');

export function resolveDshHome() {
  if (process.env.DSH_HOME) return process.env.DSH_HOME;
  return join(homedir(), '.dsh');
}

export function resolveStandaloneEntry(dshHome) {
  const candidates = [
    process.env.DSH_PET_STANDALONE,
    join(PLUGIN_ROOT, 'node_modules', 'dsh-pet', 'lib', 'standalone.js'),
    join(dshHome, 'profiles', 'desktop', 'node_modules', 'dsh-pet', 'lib', 'standalone.js'),
    join(dshHome, 'profiles', 'web', 'node_modules', 'dsh-pet', 'lib', 'standalone.js'),
  ].filter(Boolean);

  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  return null;
}

const DSH_HOME = resolveDshHome();
const RUNTIME_FILE = join(DSH_HOME, 'dsh-pet', 'standalone-runtime.json');

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function isAntigravityRunning() {
  try {
    if (process.platform === 'win32') {
      const out = execFileSync(
        'tasklist',
        ['/FI', 'IMAGENAME eq Antigravity.exe', '/NH'],
        { encoding: 'utf8', windowsHide: true, timeout: 3000 }
      );
      return out.toLowerCase().includes('antigravity.exe');
    }
    execFileSync('pgrep', ['-f', 'Antigravity'], { stdio: 'ignore', timeout: 3000 });
    return true;
  } catch {
    return process.platform === 'win32';
  }
}

function readRuntime() {
  try {
    if (!existsSync(RUNTIME_FILE)) return null;
    const data = JSON.parse(readFileSync(RUNTIME_FILE, 'utf8'));
    if (data && isPidAlive(Number(data.pid))) return data;
  } catch {}
  return null;
}

// Guard against duplicate daemons
try {
  if (existsSync(PID_FILE)) {
    const oldPid = Number(readFileSync(PID_FILE, 'utf8').trim());
    if (oldPid !== process.pid && isPidAlive(oldPid)) {
      process.exit(0);
    }
  }
  writeFileSync(PID_FILE, String(process.pid), 'utf8');
} catch {}

function cleanupPid() {
  try {
    if (existsSync(PID_FILE) && Number(readFileSync(PID_FILE, 'utf8').trim()) === process.pid) {
      unlinkSync(PID_FILE);
    }
  } catch {}
}

const existing = readRuntime();
let child = null;

if (!existing) {
  const entry = resolveStandaloneEntry(DSH_HOME);
  if (!entry) {
    console.error('[antigravity-dsh-pet] Could not locate dsh-pet/lib/standalone.js. Run `npm install` in the plugin directory or set DSH_HOME / DSH_PET_STANDALONE.');
    cleanupPid();
    process.exit(1);
  }

  child = spawn(process.execPath, [entry], {
    env: { ...process.env, DSH_HOME },
    stdio: 'ignore',
    windowsHide: true,
  });

  child.on('exit', () => {
    cleanupPid();
    process.exit(0);
  });
}

async function shutdownAll() {
  const rt = readRuntime();
  if (rt && rt.port && rt.token) {
    try {
      await fetch(`http://127.0.0.1:${rt.port}/shutdown`, {
        method: 'POST',
        headers: { 'x-dsh-pet-token': rt.token },
        signal: AbortSignal.timeout(2000),
      });
    } catch {}
  }
  if (child && !child.killed) {
    try { child.kill(); } catch {}
  }
  cleanupPid();
  process.exit(0);
}

process.on('SIGINT', shutdownAll);
process.on('SIGTERM', shutdownAll);

// Watch Antigravity lifecycle: shut down cleanly if Antigravity stays closed for 2 consecutive checks (~30s)
let missCount = 0;
const watchTimer = setInterval(() => {
  if (isAntigravityRunning()) {
    missCount = 0;
  } else {
    missCount += 1;
    if (missCount >= 2) {
      clearInterval(watchTimer);
      shutdownAll();
    }
  }
}, 15000);
watchTimer.unref();
