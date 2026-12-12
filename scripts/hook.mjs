import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = dirname(__dirname);
const DAEMON_SCRIPT = join(__dirname, 'daemon.mjs');
const STATE_FILE = join(PLUGIN_ROOT, '.last-hook.json');

const DSH_HOME = process.env.DSH_HOME || join(homedir(), '.dsh');
const RUNTIME_FILE = join(DSH_HOME, 'dsh-pet', 'standalone-runtime.json');
const PET_ID = process.env.DSH_PET_ID || 'main';

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function readRuntime() {
  try {
    if (!existsSync(RUNTIME_FILE)) return null;
    const data = JSON.parse(readFileSync(RUNTIME_FILE, 'utf8'));
    if (data && isPidAlive(Number(data.pid)) && data.port && data.token) {
      return data;
    }
  } catch {}
  return null;
}

function ensureDaemon() {
  const rt = readRuntime();
  if (rt) return rt;
  const child = spawn(process.execPath, [DAEMON_SCRIPT], {
    env: { ...process.env, DSH_HOME },
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();
  return null;
}

async function postPet(rt, path, body) {
  try {
    const res = await fetch(`http://127.0.0.1:${rt.port}${path}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-dsh-pet-token': rt.token,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(1500),
    });
    return await res.json().catch(() => ({ ok: res.ok }));
  } catch {
    return { ok: false };
  }
}

function shouldThrottle(key, minGapMs = 2500) {
  const now = Date.now();
  try {
    if (existsSync(STATE_FILE)) {
      const prev = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
      if (prev.key === key && now - (prev.ts || 0) < minGapMs) return true;
    }
  } catch {}
  try {
    writeFileSync(STATE_FILE, JSON.stringify({ key, ts: now }), 'utf8');
  } catch {}
  return false;
}

async function readStdinJson() {
  if (process.stdin.isTTY) return {};
  return new Promise((resolve) => {
    let raw = '';
    const timer = setTimeout(() => resolve({}), 300);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => (raw += c));
    process.stdin.on('end', () => {
      clearTimeout(timer);
      try {
        resolve(raw.trim() ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    process.stdin.on('error', () => {
      clearTimeout(timer);
      resolve({});
    });
  });
}

function pickToolReaction(toolName) {
  const n = String(toolName || '').toLowerCase();
  if (n.includes('ask_question')) {
    return { anim: '工作状态-原地踱步张望', text: '需要你确认一下呢~' };
  }
  if (n.includes('edit') || n.includes('write') || n.includes('apply_edits')) {
    return { anim: '写代码', text: '正在认真敲代码哦~' };
  }
  if (n.includes('command') || n.includes('run_checks') || n.includes('shell')) {
    return { anim: '工作状态-忙碌点按', text: '正在跑命令呢，稍等~' };
  }
  if (n.includes('read') || n.includes('search') || n.includes('outline') || n.includes('browser')) {
    return { anim: '工作状态-清点归档', text: '正在查资料整理中~' };
  }
  return { anim: '工作状态-忙碌点按', text: '正在处理任务呢~' };
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);

  if (cmd === 'start') {
    const rt = ensureDaemon();
    console.log(rt ? `already running on port ${rt.port} (pid ${rt.pid})` : 'starting dsh-pet daemon...');
    return;
  }
  if (cmd === 'stop') {
    const rt = readRuntime();
    if (!rt) {
      console.log('dsh-pet is not running');
      return;
    }
    await postPet(rt, '/shutdown', {});
    console.log('stopped dsh-pet');
    return;
  }
  if (cmd === 'status') {
    const rt = readRuntime();
    console.log(JSON.stringify(rt ? { running: true, pid: rt.pid, port: rt.port, settingsUrl: rt.settingsUrl } : { running: false }, null, 2));
    return;
  }
  if (cmd === 'anim') {
    const name = rest.join(' ').trim();
    const rt = readRuntime();
    if (!rt) { console.log(JSON.stringify({ ok: false, error: 'not running' })); return; }
    const out = await postPet(rt, `/dsh-pet-7340/anim?pet=${encodeURIComponent(PET_ID)}&surface=desktop`, { name });
    console.log(JSON.stringify(out));
    return;
  }
  if (cmd === 'say') {
    const text = rest.join(' ').trim();
    const rt = readRuntime();
    if (!rt) { console.log(JSON.stringify({ ok: false, error: 'not running' })); return; }
    const out = await postPet(rt, `/dsh-pet-7340/broadcast?pet=${encodeURIComponent(PET_ID)}&surface=desktop`, { text, duration: 6000, anim: false });
    console.log(JSON.stringify(out));
    return;
  }

  // Antigravity Hook events (read-only, never block)
  try {
    if (cmd === 'SessionStart') {
      ensureDaemon();
    } else if (cmd === 'PreInvocation') {
      const rt = ensureDaemon();
      if (rt && !shouldThrottle('thinking', 4000)) {
        await Promise.all([
          postPet(rt, `/dsh-pet-7340/anim?pet=${encodeURIComponent(PET_ID)}&surface=desktop`, { name: '工作状态-思考冒泡' }),
          postPet(rt, `/dsh-pet-7340/broadcast?pet=${encodeURIComponent(PET_ID)}&surface=desktop`, { text: '正在认真想下一步呢~', duration: 4000, anim: false }),
        ]);
      }
    } else if (cmd === 'PostToolUse') {
      const rt = readRuntime();
      if (rt) {
        const payload = await readStdinJson();
        const toolName = payload?.tool_name || payload?.toolName || payload?.name || '';
        const reaction = pickToolReaction(toolName);
        if (!shouldThrottle(`tool:${reaction.anim}`, 3000)) {
          await Promise.all([
            postPet(rt, `/dsh-pet-7340/anim?pet=${encodeURIComponent(PET_ID)}&surface=desktop`, { name: reaction.anim }),
            postPet(rt, `/dsh-pet-7340/broadcast?pet=${encodeURIComponent(PET_ID)}&surface=desktop`, { text: reaction.text, duration: 3500, anim: false }),
          ]);
        }
      }
    } else if (cmd === 'Stop') {
      const rt = readRuntime();
      if (rt && !shouldThrottle('done', 2000)) {
        await Promise.all([
          postPet(rt, `/dsh-pet-7340/anim?pet=${encodeURIComponent(PET_ID)}&surface=desktop`, { name: '工作状态-雀跃庆祝' }),
          postPet(rt, `/dsh-pet-7340/broadcast?pet=${encodeURIComponent(PET_ID)}&surface=desktop`, { text: '这一轮搞定啦，真棒！', duration: 4500, anim: false }),
        ]);
      }
    }
  } catch {}

  process.stdout.write('{}');
}

main().catch(() => {
  process.stdout.write('{}');
});
