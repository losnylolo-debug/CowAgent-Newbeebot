#!/usr/bin/env node
/**
 * 游戏制作 helper —— 游戏模型区 / 工具检测 / 建项目 / 本地预览 / 打包
 * 用法: node game.mjs '<json args>'
 * Node 24+（桌面客户端已内置）
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, '..');

function findCowRoot(start) {
  let d = path.resolve(start);
  for (;;) {
    if (fs.existsSync(path.join(d, 'system', 'game-models.json')) || fs.existsSync(path.join(d, 'system', 'models.json'))) return d;
    const p = path.dirname(d);
    if (p === d) return null;
    d = p;
  }
}

const COW_ROOT = findCowRoot(__dirname) || findCowRoot(process.cwd()) || '';

// 工作空间：优先 cwd（助理在自身工作空间里调用时），否则 agents/game
function pickWorkspace() {
  const cwd = process.cwd();
  if (cwd !== COW_ROOT && fs.existsSync(path.join(cwd, 'AGENT.md'))) return cwd;
  if (process.env.GAME_WORKSPACE) return process.env.GAME_WORKSPACE;
  return COW_ROOT ? path.join(COW_ROOT, 'agents', 'game') : cwd;
}
const WORKSPACE = pickWorkspace();
const GAMES_DIR = path.join(WORKSPACE, 'games');
const WEBSITES_DIR = path.join(WORKSPACE, 'websites');

// 游戏模型区数据：工作空间 system/game-models.json 优先，其次随技能分发的那份
const ZONE_CANDIDATES = [
  process.env.GAME_ZONE_FILE,
  COW_ROOT ? path.join(COW_ROOT, 'system', 'game-models.json') : '',
  path.join(SKILL_DIR, 'game-models.json'),
].filter(Boolean);
const ZONE_FILE = ZONE_CANDIDATES.find((p) => fs.existsSync(p)) || ZONE_CANDIDATES[ZONE_CANDIDATES.length - 1];

const out = (obj) => console.log(JSON.stringify(obj, null, 2));
const fail = (msg, extra) => { out({ ok: false, error: msg, ...(extra ? { detail: extra } : {}) }); process.exit(1); };
const slugOk = (s) => /^[a-z0-9][a-z0-9-]{1,40}$/.test(s || '');

function arg(name, def) {
  const v = process.argv[2] ? JSON.parse(process.argv[2])[name] : undefined;
  return v === undefined || v === null || v === '' ? def : v;
}
function args() {
  // 参数优先取命令行；Windows 下引号常被 shell 吃掉，可用环境变量 GAME_ARGS 传同一份 JSON
  const raw = process.argv[2] || process.env.GAME_ARGS || '';
  if (!raw) fail('用法: node game.mjs \'{"action":"zone"}\'（或设 GAME_ARGS 环境变量）');
  try { return JSON.parse(raw); } catch (e) { fail('参数不是合法 JSON', String(e.message || e)); }
}

/* ---------------- zone：游戏模型区 ---------------- */
function loadZone() {
  if (!fs.existsSync(ZONE_FILE)) fail('找不到游戏模型区数据 game-models.json', ZONE_CANDIDATES);
  const raw = fs.readFileSync(ZONE_FILE, 'utf8');
  return JSON.parse(raw);
}

function cmdZone() {
  const zone = loadZone();
  const det = detectClis();
  let total = 0, available = 0;
  const sections = zone.sections.map(sec => ({
    id: sec.id,
    title: sec.title,
    items: sec.items.map(it => {
      total++;
      const cli = it.bin && it.bin !== 'game.mjs' ? det.clis[it.bin] : null;
      const installed = cli ? !!cli.installed : (it.id === 'game-builtin');
      let status = it.status || 'unknown';
      if (it.id === 'game-builtin') status = 'available';
      else if (cli && installed) status = 'installed';
      else if (status === 'available') status = 'available';
      if (status === 'available' || status === 'installed') available++;
      return {
        id: it.id, name: it.name, vendor: it.vendor, kind: it.kind,
        access: it.access, install: it.install, bin: it.bin,
        price: it.price, price_known: !!it.price_known, pay: it.pay,
        status, installed: !!installed, verified: it.verified, note: it.note
      };
    })
  }));
  out({
    ok: true,
    updated: zone.updated,
    note: zone.note,
    total, available,
    sections
  });
}

/* ---------------- detect：本机工具检测 ---------------- */
function which(bin) {
  if (!bin) return null;
  try {
    if (process.platform === 'win32') {
      const r = spawnSync('where', [bin], { encoding: 'utf8', windowsHide: true });
      if (r.status === 0) {
        const first = (r.stdout || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean)[0];
        return first || null;
      }
      return null;
    }
    const r = spawnSync('sh', ['-lc', `command -v ${bin}`], { encoding: 'utf8' });
    return r.status === 0 ? (r.stdout || '').trim().split('\n')[0] : null;
  } catch (_) { return null; }
}

function detectClis() {
  const bins = ['qwen', 'cbc', 'codebuddy', 'kimi', 'iflow', 'taro', 'tma', 'coze', 'miniprogram-ci', 'hf'];
  const clis = {};
  for (const b of bins) {
    const p = which(b);
    clis[b] = { installed: !!p, path: p };
  }
  let gpu = null;
  try {
    const r = spawnSync('nvidia-smi', ['--query-gpu=name,memory.total', '--format=csv,noheader'], { encoding: 'utf8', windowsHide: true });
    if (r.status === 0 && (r.stdout || '').trim()) gpu = r.stdout.trim().split(/\r?\n/)[0];
  } catch (_) {}
  return { clis, gpu, node: process.version, platform: process.platform };
}

function cmdDetect() {
  const d = detectClis();
  out({
    ok: true,
    node: d.node,
    platform: d.platform,
    gpu: d.gpu || '未检测到 NVIDIA 显卡（本地 3D 生成不可用，走云 API）',
    clis: d.clis,
    workspace: WORKSPACE,
    games_dir: GAMES_DIR,
    templates: listTemplates()
  });
}

/* ---------------- templates / new ---------------- */
function listTemplates() {
  const dir = path.join(SKILL_DIR, 'templates');
  try {
    return fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name);
  } catch (_) { return []; }
}

function cmdNew() {
  const a = args();
  const slug = a.slug;
  const template = a.template || 'puzzle-2048';
  if (!slugOk(slug)) fail('slug 要小写字母/数字/短横线，2–41 位，如 my-first-game');
  const tplDir = path.join(SKILL_DIR, 'templates', template);
  if (!fs.existsSync(tplDir)) fail(`没有模板 ${template}，可选：${listTemplates().join(' / ')}`);
  const dest = path.join(GAMES_DIR, slug);
  if (fs.existsSync(dest) && !a.force) fail(`游戏目录已存在：${dest}（换一个 slug，或传 "force":true 覆盖）`);
  fs.mkdirSync(dest, { recursive: true });
  const title = String(a.title || slug).slice(0, 40);
  for (const f of fs.readdirSync(tplDir)) {
    const src = path.join(tplDir, f);
    const tar = path.join(dest, f);
    if (fs.statSync(src).isFile()) {
      let content = fs.readFileSync(src, 'utf8');
      content = content.replaceAll('{{TITLE}}', title).replaceAll('{{SLUG}}', slug);
      fs.writeFileSync(tar, content, 'utf8');
    }
  }
  out({
    ok: true, slug, template, title,
    dir: dest,
    entry: path.join(dest, 'index.html'),
    next: `用 serve 起本地预览，或直接改 index.html 继续做`
  });
}

function cmdList() {
  if (!fs.existsSync(GAMES_DIR)) { out({ ok: true, games: [] }); return; }
  const games = [];
  for (const e of fs.readdirSync(GAMES_DIR, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const dir = path.join(GAMES_DIR, e.name);
    const idx = path.join(dir, 'index.html');
    const st = fs.existsSync(idx) ? fs.statSync(idx) : null;
    games.push({
      slug: e.name,
      entry: fs.existsSync(idx) ? idx : null,
      size_bytes: st ? st.size : 0,
      modified: st ? st.mtime.toISOString() : null
    });
  }
  games.sort((x, y) => String(y.modified || '').localeCompare(String(x.modified || '')));
  out({ ok: true, games_dir: GAMES_DIR, count: games.length, games });
}

/* ---------------- lint：交付前自检 ---------------- */
function cmdLint() {
  const a = args();
  const slug = a.slug;
  if (!slugOk(slug)) fail('需要 slug');
  const dir = path.join(GAMES_DIR, slug);
  const idx = path.join(dir, 'index.html');
  if (!fs.existsSync(idx)) fail(`找不到 ${idx}`);
  const html = fs.readFileSync(idx, 'utf8');
  const warnings = [];
  if (!/<meta[^>]+name=["']viewport["']/i.test(html)) warnings.push('缺 viewport meta（手机上会缩成小字）');
  if (/https?:\/\/(?!www\.w3\.org)/i.test(html)) warnings.push('引用了外部 URL（离线/内网会打不开，尽量内联）');
  if (!/<title>[^<]*<\/title>/i.test(html)) warnings.push('缺 <title>');
  if (/\{\{[A-Z_]+\}\}/.test(html)) warnings.push('还有未替换的模板占位符 {{...}}');
  if (fs.statSync(idx).size > 600 * 1024) warnings.push('index.html 超过 600KB，手机加载会慢');
  out({
    ok: true, slug,
    bytes: fs.statSync(idx).size,
    warnings,
    passed: warnings.length === 0,
    hint: warnings.length ? '修完 warnings 再打包' : '可以打包了'
  });
}

/* ---------------- pack：打成 zip 放进 websites/ ---------------- */
function cmdPack() {
  const a = args();
  const slug = a.slug;
  if (!slugOk(slug)) fail('需要 slug');
  const dir = path.join(GAMES_DIR, slug);
  if (!fs.existsSync(path.join(dir, 'index.html'))) fail(`找不到 ${slug}/index.html`);
  fs.mkdirSync(WEBSITES_DIR, { recursive: true });
  const zip = path.join(WEBSITES_DIR, `${slug}.zip`);
  try { fs.rmSync(zip, { force: true }); } catch (_) {}
  let r;
  if (process.platform === 'win32') {
    const cmd = `Compress-Archive -Path '${dir}\\*' -DestinationPath '${zip}' -Force`;
    r = spawnSync('powershell', ['-NoProfile', '-Command', cmd], { encoding: 'utf8', windowsHide: true });
  } else {
    r = spawnSync('zip', ['-r', '-q', zip, '.'], { cwd: dir, encoding: 'utf8' });
  }
  if (r.status !== 0 || !fs.existsSync(zip)) fail('打包失败', (r.stderr || r.stdout || '').slice(0, 400));
  out({ ok: true, slug, zip, bytes: fs.statSync(zip).size, dir });
}

/* ---------------- serve：本地预览 ---------------- */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.wav': 'audio/wav' };

function cmdServe() {
  const a = args();
  const slug = a.slug;
  const port = Number(a.port || 8777);
  if (!slugOk(slug)) fail('需要 slug');
  const dir = path.join(GAMES_DIR, slug);
  if (!fs.existsSync(path.join(dir, 'index.html'))) fail(`找不到 ${slug}/index.html`);
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    let file = path.join(dir, urlPath === '/' ? 'index.html' : urlPath);
    if (!path.resolve(file).startsWith(path.resolve(dir))) { res.writeHead(403); res.end('forbidden'); return; }
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  server.listen(port, '127.0.0.1', () => {
    out({ ok: true, slug, url: `http://127.0.0.1:${port}/`, dir, note: '按 Ctrl+C 停止预览' });
  });
  server.on('error', (e) => fail('端口被占用或启动失败', String(e.message || e)));
}

/* ---------------- main ---------------- */
const a = args();
switch (a.action) {
  case 'zone': case 'models': cmdZone(); break;
  case 'detect': cmdDetect(); break;
  case 'new': cmdNew(); break;
  case 'list': cmdList(); break;
  case 'lint': cmdLint(); break;
  case 'pack': cmdPack(); break;
  case 'serve': cmdServe(); break;
  default:
    fail(`未知 action: ${a.action}。可用：zone | detect | new | list | lint | pack | serve`);
}
