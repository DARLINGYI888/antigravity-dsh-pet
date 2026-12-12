import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DEFAULTS = {
  protocol: 'openai-compatible',
  baseUrl: '',
  model: '',
  apiKey: '',
  enabled: false,
  automaticWhispers: false,
  whisperIntervalSec: 300,
  maxTokens: 1024,
  timeoutMs: 30000,
};

function sanitizeBaseUrl(value) {
  const s = String(value ?? '').trim().replace(/\/+$/, '');
  if (!s) return '';
  const u = new URL(s);
  if (!['http:', 'https:'].includes(u.protocol) || u.username || u.password || u.search || u.hash) {
    throw new Error('接口地址必须是 HTTP(S) 地址，且不能含账号、查询参数或片段');
  }
  return s;
}

function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isInteger(n) || n < min || n > max) return fallback;
  return n;
}

function normalizeMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .map((m) => {
      const role = m?.role === 'assistant' ? 'assistant' : 'user';
      const content =
        typeof m?.content === 'string'
          ? m.content
          : Array.isArray(m?.content)
            ? m.content
                .map((b) => (b && typeof b === 'object' && b.type === 'text' && typeof b.text === 'string' ? b.text : ''))
                .join('')
            : '';
      return { role, content: content.trim() };
    })
    .filter((m) => m.content.length > 0);
}

async function callModelOnce({ protocol, baseUrl, model, apiKey, system, messages, maxTokens, timeoutMs, signal }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('请求超时')), timeoutMs || 30000);
  if (signal) {
    if (signal.aborted) controller.abort(signal.reason);
    else signal.addEventListener('abort', () => controller.abort(signal.reason), { once: true });
  }

  try {
    if (protocol === 'anthropic') {
      const endpoint = baseUrl.endsWith('/v1') ? `${baseUrl}/messages` : `${baseUrl}/v1/messages`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens || 1024,
          ...(system ? { system } : {}),
          messages,
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        const text = await res.text().catch(() => '');
        throw new Error(`HTTP ${res.status}${text ? `: ${text.slice(0, 180)}` : ''}`);
      }
      const data = await res.json();
      const blocks = Array.isArray(data?.content) ? data.content : [];
      return blocks.filter((b) => b?.type === 'text' && typeof b.text === 'string').map((b) => b.text).join('');
    }

    // OpenAI-compatible
    const endpoint = `${baseUrl}/chat/completions`;
    const fullMessages = [...(system ? [{ role: 'system', content: system }] : []), ...messages];
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: maxTokens || 1024,
        messages: fullMessages,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status}${text ? `: ${text.slice(0, 180)}` : ''}`);
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    return typeof content === 'string' ? content : '';
  } finally {
    clearTimeout(timer);
  }
}

export function createLocalAiService(dshHome) {
  const dir = join(dshHome, 'dsh-pet');
  const file = join(dir, 'standalone-ai.json');

  let state = { ...DEFAULTS };
  try {
    if (existsSync(file)) {
      const raw = JSON.parse(readFileSync(file, 'utf8'));
      if (raw && typeof raw === 'object') {
        state = {
          protocol: raw.protocol === 'anthropic' ? 'anthropic' : 'openai-compatible',
          baseUrl: typeof raw.baseUrl === 'string' ? raw.baseUrl : '',
          model: typeof raw.model === 'string' ? raw.model : '',
          apiKey: typeof raw.apiKey === 'string' ? raw.apiKey : '',
          enabled: raw.enabled === true,
          automaticWhispers: raw.automaticWhispers === true,
          whisperIntervalSec: clampInt(raw.whisperIntervalSec, 60, 86400, 300),
          maxTokens: clampInt(raw.maxTokens, 128, 4096, 1024),
          timeoutMs: clampInt(raw.timeoutMs, 1000, 60000, 30000),
        };
      }
    }
  } catch {}

  const isReady = () => Boolean(state.enabled && state.baseUrl && state.model && state.apiKey);
  const canWhisper = () => Boolean(isReady() && state.automaticWhispers);

  const getPublicSettings = () => ({
    protocol: state.protocol,
    baseUrl: state.baseUrl,
    model: state.model,
    enabled: state.enabled,
    automaticWhispers: state.automaticWhispers,
    whisperIntervalSec: state.whisperIntervalSec,
    maxTokens: state.maxTokens,
    timeoutMs: state.timeoutMs,
    hasKey: Boolean(state.apiKey),
  });

  const saveSettings = async (input) => {
    if (!input || typeof input !== 'object') throw new Error('无效的设置对象');
    const next = { ...state };
    if (input.protocol !== undefined) {
      if (!['openai-compatible', 'anthropic'].includes(input.protocol)) throw new Error('不支持的协议');
      next.protocol = input.protocol;
    }
    if (input.baseUrl !== undefined) next.baseUrl = sanitizeBaseUrl(input.baseUrl);
    if (input.model !== undefined) next.model = String(input.model).trim().slice(0, 200);
    if (input.clearApiKey === true) {
      next.apiKey = '';
      next.enabled = false;
      next.automaticWhispers = false;
    } else if (typeof input.apiKey === 'string' && input.apiKey.trim().length > 0) {
      next.apiKey = input.apiKey.trim();
    }
    if (input.clearApiKey !== true) {
      if (typeof input.enabled === 'boolean') next.enabled = input.enabled;
      if (typeof input.automaticWhispers === 'boolean') next.automaticWhispers = input.automaticWhispers;
    }
    if (input.whisperIntervalSec !== undefined) {
      const v = Number(input.whisperIntervalSec);
      if (!Number.isInteger(v) || v < 60 || v > 86400) throw new Error('碎碎念间隔需为 60–86400 秒');
      next.whisperIntervalSec = v;
    }
    if (input.maxTokens !== undefined) {
      const v = Number(input.maxTokens);
      if (!Number.isInteger(v) || v < 128 || v > 4096) throw new Error('输出上限需为 128–4096');
      next.maxTokens = v;
    }
    if (input.timeoutMs !== undefined) {
      const v = Number(input.timeoutMs);
      if (!Number.isInteger(v) || v < 1000 || v > 60000) throw new Error('超时需为 1000–60000 毫秒');
      next.timeoutMs = v;
    }

    mkdirSync(dir, { recursive: true });
    writeFileSync(file, JSON.stringify(next, null, 2), { encoding: 'utf8', mode: 0o600 });
    state = next;
    return getPublicSettings();
  };

  const testConnection = async (input = {}) => {
    const protocol = input.protocol === 'anthropic' ? 'anthropic' : input.protocol === 'openai-compatible' ? 'openai-compatible' : state.protocol;
    const baseUrl = sanitizeBaseUrl(input.baseUrl || state.baseUrl);
    const model = String(input.model || state.model || '').trim();
    const apiKey = String(input.apiKey || '').trim() || state.apiKey;
    if (!baseUrl || !model || !apiKey) {
      return { ok: false, message: '请先填写完整的接口地址、模型名称和 API 密钥' };
    }
    try {
      const reply = await callModelOnce({
        protocol,
        baseUrl,
        model,
        apiKey,
        messages: [{ role: 'user', content: '请只回复：连接成功' }],
        maxTokens: 64,
        timeoutMs: 15000,
      });
      return { ok: true, message: '连接测试通过', reply: reply.trim().slice(0, 80) };
    } catch (err) {
      return { ok: false, message: err instanceof Error ? err.message : String(err) };
    }
  };

  const stream = (options) => {
    const opts = options && typeof options === 'object' ? options : {};
    return {
      async *[Symbol.asyncIterator]() {
        if (!isReady()) {
          throw new Error('请先在桌宠右键「打开网站 / AI 设置」中配置并启用本机 API');
        }
        const messages = normalizeMessages(opts.messages);
        if (messages.length === 0) throw new Error('对话内容为空');
        const text = await callModelOnce({
          protocol: state.protocol,
          baseUrl: state.baseUrl,
          model: state.model,
          apiKey: state.apiKey,
          system: typeof opts.system === 'string' ? opts.system : '',
          messages,
          maxTokens: state.maxTokens,
          timeoutMs: state.timeoutMs,
          signal: opts.signal,
        });
        if (text) yield { type: 'text', text };
      },
    };
  };

  return {
    isReady,
    canWhisper,
    getModel: () => (isReady() ? state.model : ''),
    getSettings: () => ({ ...state }),
    getPublicSettings,
    saveSettings,
    testConnection,
    listProviders: () => (isReady() ? [{ id: 'antigravity', name: 'Local AI' }] : []),
    listModels: async () => (isReady() ? [{ id: state.model, name: state.model }] : []),
    resolveModelInfo: async () => (isReady() ? { id: state.model, name: state.model } : undefined),
    stream,
  };
}

export const SETTINGS_PAGE_HTML = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>桌宠 AI 设置</title><link rel="stylesheet" href="/standalone-ai/settings.css">
<script src="/standalone-ai/settings.js" defer></script></head><body>
<main><header><span class="fish" aria-hidden="true">🐾</span><p class="local">Antigravity 桌宠 / 本机设置</p>
<h1>桌宠 AI 设置</h1><p class="intro">配置大模型 API 接口，开启桌面聊天与定时碎碎念；Antigravity 剩余额度与工作状态联动无需配置即可直接使用。<br>所有设置仅保存在本机，支持即时测试连接。</p></header>
<form id="settings" aria-describedby="privacy">
<fieldset><legend>模型连接</legend>
<label for="protocol">接口协议</label><select id="protocol" name="protocol"><option value="openai-compatible">OpenAI 兼容（DeepSeek / OpenAI / 中转站）</option><option value="anthropic">Anthropic</option></select>
<label for="baseUrl">接口地址（Base URL）</label><input id="baseUrl" name="baseUrl" type="url" placeholder="https://api.deepseek.com/v1" maxlength="2048" spellcheck="false" aria-describedby="endpoint-note"><p class="hint" id="endpoint-note">填写服务商提供的基础接口地址（支持 HTTP 与 HTTPS，通常以 /v1 结尾）。不要把密钥放进地址。</p>
<label for="model">模型名称</label><input id="model" name="model" type="text" maxlength="200" placeholder="例如 deepseek-chat / gpt-4o-mini" spellcheck="false">
<div class="key-heading"><label for="apiKey">API 密钥</label><span id="key-state" class="hint">尚未读取</span></div>
<input id="apiKey" name="apiKey" type="password" autocomplete="new-password" maxlength="8192" placeholder="留空保留已保存的密钥" aria-describedby="key-note">
<p id="key-note" class="hint">密钥只写入本机配置，不会回显。留空不会删除旧密钥。</p>
<label class="check clear"><input id="clearApiKey" type="checkbox">清除已保存的密钥，并关闭 AI</label>
<label class="check enabled"><input id="enabled" type="checkbox">启用 AI 对话</label>
<div class="test-row"><button id="test-btn" type="button">测试连接</button><span id="test-result" class="test-result" role="status" aria-live="polite"></span></div>
</fieldset>
<fieldset><legend>定时自动碎碎念</legend>
<label class="check"><input id="automaticWhispers" type="checkbox" aria-describedby="cost">开启自动碎碎念</label>
<p id="cost" class="notice">开启后，桌宠会按设定间隔定时调用模型并在桌面上说话冒泡（产生 API 费用）。默认关闭；右键菜单中的手动对话与手动碎碎念不受此开关限制。</p>
<div class="pair"><div><label for="whisperIntervalSec">碎碎念间隔（秒）</label><input id="whisperIntervalSec" type="number" min="60" max="86400" step="1" value="300" required></div>
<div><label for="maxTokens">单次输出上限（tokens）</label><input id="maxTokens" type="number" min="128" max="4096" step="1" value="1024" required></div></div>
<p class="hint">间隔至少 60 秒，默认 300 秒。输出上限越小，单次回复越简短。</p>
</fieldset>
<footer><p id="privacy">所有配置与密钥仅保存在当前机器。<br>关闭 AI 后，Antigravity 额度监控与动作联动照常运行。</p><button id="save" type="submit" disabled>保存到本机</button></footer>
<p id="status" role="status" aria-live="polite">正在读取本机设置…</p>
</form><noscript>需要启用 JavaScript 才能保存设置。请从桌宠菜单打开本页。</noscript></main></body></html>`;

export const SETTINGS_PAGE_CSS = `
:root{color-scheme:light;--ink:#203b4b;--muted:#526a78;--blue:#12618b;--line:#cbdce5;--paper:#fff;--water:#edf5fa}
*{box-sizing:border-box}body{margin:0;background:var(--water);color:var(--ink);font:16px/1.6 "Microsoft YaHei UI","PingFang SC",sans-serif}
main{max-width:720px;margin:48px auto;padding:0 24px 32px}header{padding:0 12px 28px}.fish{display:block;font:700 29px/1.3 Georgia,serif;color:var(--blue);letter-spacing:2px;margin-bottom:24px}.local{font-size:13px;color:var(--muted);margin:0 0 10px}h1{font-size:32px;line-height:1.3;letter-spacing:-1px;margin:0 0 16px;font-weight:700}.intro{margin:0;color:var(--muted)}
form{background:var(--paper);border:1px solid var(--line);border-radius:16px 16px 6px 6px;padding:28px 32px 20px}fieldset{padding:0 0 28px;margin:0 0 24px;border:0;border-bottom:1px solid var(--line);min-width:0}legend{font-size:19px;font-weight:700;margin-bottom:18px;padding:0}label{display:block;font-weight:600;font-size:14px;margin:14px 0 6px}input:not([type=checkbox]),select{display:block;width:100%;min-height:44px;border:1px solid #a5bdcb;border-radius:6px;background:#fff;color:var(--ink);padding:9px 12px;font:inherit;font-size:15px}input::placeholder{color:#6a7e8b}input[type=checkbox]{accent-color:var(--blue);width:18px;height:18px;flex-shrink:0;margin:0}.check{display:flex;align-items:center;gap:10px;min-height:32px;cursor:pointer}.enabled{margin-top:24px}.clear{font-weight:400;color:var(--muted);font-size:13px}.hint{font-size:12px;line-height:1.6;color:var(--muted);margin:7px 0 0}.key-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px}.key-heading label{margin:0 0 6px}.key-heading .hint{margin:0 0 6px}.notice{font-size:13px;color:#704b13;background:#fff7e7;border-left:3px solid #c18e36;margin:12px 0 16px;padding:12px 14px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px}footer{display:flex;align-items:center;justify-content:space-between;gap:18px}footer p{font-size:12px;color:var(--muted);margin:0}button{border:0;border-radius:7px;min-height:44px;padding:10px 20px;background:var(--blue);color:#fff;font:600 15px/1.5 inherit;white-space:nowrap;cursor:pointer}button:hover{background:#0b4e73}button:disabled{opacity:.55;cursor:wait}:focus-visible{outline:3px solid #3a94c4;outline-offset:3px}#status{font-size:13px;min-height:24px;margin:18px 0 0;color:var(--blue)}#status[data-error=true]{color:#a13b30}
.test-row{display:flex;align-items:center;gap:14px;margin:20px 0 6px;flex-wrap:wrap}#test-btn{background:#fff;color:var(--blue);border:1.5px solid var(--blue);min-height:38px;padding:6px 18px;font-size:14px;border-radius:6px;cursor:pointer;font-weight:600}#test-btn:hover{background:#edf5fa}#test-btn:disabled{opacity:.6;cursor:wait}.test-result{font-size:13px;line-height:1.5;min-height:22px;flex:1 1 200px}.test-success{color:#1a7f37;font-weight:600}.test-error{color:#cf222e}.reply-preview{display:block;color:var(--muted);font-weight:normal;font-size:12px;margin-top:4px;word-break:break-all}
@media(max-width:560px){main{margin:24px auto;padding:0 14px 24px}header{padding:0 8px 24px}h1{font-size:28px}form{padding:24px 20px 16px}.pair{grid-template-columns:1fr;gap:0}footer{align-items:stretch;flex-direction:column}button{width:100%}.fish{margin-bottom:18px}}
`;

export const SETTINGS_PAGE_JS = `'use strict';
(() => {
  const token = new URLSearchParams(location.hash.slice(1)).get('token') || '';
  history.replaceState(null, '', location.pathname);
  const get = id => document.getElementById(id);
  const form = get('settings');
  const status = get('status');
  const save = get('save');
  const testBtn = get('test-btn');
  const testResult = get('test-result');
  function message(text, error = false) { status.textContent = text; status.dataset.error = String(error); }
  async function request(method, body) {
    const response = await fetch('/standalone-ai/settings', {
      method, credentials: 'omit', cache: 'no-store', redirect: 'error',
      headers: { 'X-DSH-Pet-Token': token, ...(body ? {'Content-Type': 'application/json'} : {}) },
      ...(body ? {body: JSON.stringify(body)} : {})
    });
    if (!response.ok) {
      if (response.status === 403) throw new Error('打开凭据已失效。请从桌宠菜单重新打开设置。');
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || '设置未保存，请检查接口地址、模型名称与密钥。');
    }
    return response.json();
  }
  function populate(data) {
    for (const id of ['protocol','baseUrl','model','whisperIntervalSec','maxTokens']) {
      if (data[id] !== undefined) get(id).value = String(data[id]);
    }
    for (const id of ['enabled','automaticWhispers']) get(id).checked = data[id] === true;
    get('key-state').textContent = data.hasKey ? '已保存 · 不回显' : '尚未设置';
    get('apiKey').value = '';
    get('clearApiKey').checked = false;
  }
  get('clearApiKey').addEventListener('change', () => {
    get('apiKey').disabled = get('clearApiKey').checked;
    if (get('clearApiKey').checked) {
      get('apiKey').value = '';
      get('enabled').checked = false;
      get('automaticWhispers').checked = false;
    }
  });
  if (testBtn && testResult) {
    testBtn.addEventListener('click', async () => {
      testBtn.disabled = true;
      testResult.className = 'test-result';
      testResult.textContent = '正在测试连接，请稍候…';
      const input = {
        protocol: get('protocol').value,
        baseUrl: get('baseUrl').value.trim(),
        model: get('model').value.trim(),
        apiKey: get('apiKey').value.trim(),
      };
      try {
        const response = await fetch('/standalone-ai/test', {
          method: 'POST', credentials: 'omit', cache: 'no-store',
          headers: { 'X-DSH-Pet-Token': token, 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = await response.json();
        if (data.ok) {
          testResult.className = 'test-result test-success';
          testResult.textContent = '✓ ' + data.message;
          if (data.reply) {
            const preview = document.createElement('span');
            preview.className = 'reply-preview';
            preview.textContent = '回复: ' + data.reply;
            testResult.appendChild(preview);
          }
        } else {
          testResult.className = 'test-result test-error';
          testResult.textContent = '✗ ' + (data.message || data.error || '测试失败');
        }
      } catch (error) {
        testResult.className = 'test-result test-error';
        testResult.textContent = '✗ 请求异常：' + (error && error.message ? error.message : String(error));
      } finally {
        testBtn.disabled = false;
      }
    });
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    save.disabled = true;
    message('正在保存到本机…');
    const input = {
      protocol: get('protocol').value, baseUrl: get('baseUrl').value.trim(), model: get('model').value.trim(),
      apiKey: get('apiKey').value, clearApiKey: get('clearApiKey').checked,
      enabled: get('enabled').checked, automaticWhispers: get('automaticWhispers').checked,
      whisperIntervalSec: Number(get('whisperIntervalSec').value), maxTokens: Number(get('maxTokens').value)
    };
    get('apiKey').value = '';
    try {
      populate(await request('POST', input));
      get('apiKey').disabled = false;
      message('已保存到本机。');
    } catch (error) { message(error.message, true); }
    finally { save.disabled = false; }
  });
  if (!token) { message('请从桌宠菜单打开设置，以获得本次运行的访问凭据。', true); return; }
  request('GET').then(data => { populate(data); save.disabled = false; message('设置只在本机保存。'); })
    .catch(error => message(error.message, true));
})();`;
