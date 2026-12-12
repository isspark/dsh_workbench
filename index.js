// Host half of the UI prototype bundle.
//
// Serves the small, local-only HTTP surface the browser half needs:
//   GET  /health
//   GET  /meta                      workspace root, platform, shell label
//   GET  /search?q=&mode=&limit=    file name / file content search
//   GET  /file?path=&line=          text preview of one workspace file
//   POST /exec                      run one shell command for the terminal drawer
//   GET  /notifications             notification center feed
//   POST /notifications/read        mark one / all notifications read
//   POST /notifications/clear       drop every notification
//
// Every route is loopback-only and refuses cross-site browser requests: the
// search route reads arbitrary workspace files and /exec runs local commands.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const BASE_PATH = '/api/dsh-ui-prototype';
const PLUGIN_DIR = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.join(PLUGIN_DIR, 'assets');
// The manifest is the one source of truth for the version: README, package.json
// and the running shell must never disagree again.
const PLUGIN_VERSION = (() => {
  try {
    const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_DIR, 'package.json'), 'utf8'));
    return typeof manifest.version === 'string' && manifest.version ? manifest.version : '0.0.0';
  } catch {
    return '0.0.0';
  }
})();
const COLORWAYS = new Set(['graphite', 'nocturne', 'moss']);
const APPEARANCE_MODES = new Set(['system', 'light', 'dark']);
const APPEARANCE_DENSITIES = new Set(['cozy', 'compact']);
const MAX_SEARCH_FILES = 8000;
const MAX_NAME_RESULTS = 80;
const MAX_TREE_ENTRIES = 600;
const MAX_CONTENT_RESULTS = 90;
const MAX_CONTENT_PER_FILE = 4;
const MAX_PREVIEW_BYTES = 512 * 1024;
const MAX_PREVIEW_LINES = 4000;
const MAX_GIT_ENTRIES = 400;
const MAX_GIT_DIFF_CHARS = 400 * 1024;
const MAX_COMMAND_BYTES = 8 * 1024;
const MAX_OUTPUT_BYTES = 256 * 1024;
const COMMAND_TIMEOUT_MS = 120_000;

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  '.hg',
  '.svn',
  'dist',
  'build',
  'out',
  'coverage',
  '.next',
  '.nuxt',
  '.cache',
  '.turbo',
  '.venv',
  '__pycache__',
  'target',
  '.idea',
  '.vscode',
  '.dsh-probe',
  '.dsh',
]);

const TEXT_EXTENSIONS = new Set([
  '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx', '.json', '.jsonc', '.md', '.mdx',
  '.css', '.scss', '.less', '.html', '.htm', '.xml', '.svg', '.yml', '.yaml',
  '.toml', '.ini', '.cfg', '.txt', '.log', '.sh', '.bash', '.zsh', '.ps1', '.psm1',
  '.py', '.rb', '.go', '.rs', '.java', '.kt', '.c', '.h', '.cpp', '.hpp', '.cs',
  '.sql', '.graphql', '.gql', '.env', '.gitignore', '.gitattributes', '.editorconfig',
  '.lock', '.conf', '.properties', '.vue', '.svelte', '.astro', '.lua', '.php',
  '.swift', '.dart', '.ex', '.exs', '.erl', '.clj', '.scala', '.r', '.jl',
]);

// Plugin installs stream pnpm output for tens of seconds and must survive the
// browser closing the dialog, so each one is a job the routes poll instead of
// an await inside one request. Bounds keep a chatty install from growing the
// Host's memory without limit.
const INSTALL_LOG_LIMIT = 320;
const INSTALL_LOG_CHARS = 160 * 1024;
const INSTALL_JOBS_KEEP = 8;
const pluginInstallJobs = new Map();

const notifications = [];
const seenNotifications = new Set();
const runningSessions = new Map();
let notificationSeq = 0;
let sharedRoot = null;
let disposeRoutes = null;
let sessionQueryService = null;
let sessionControllerService = null;
let pluginManagerService = null;
let scheduleService = null;
let skillsService = null;
let workspaceRegistryService = null;
const sessionRoots = new Map();
let appearanceCache = null;

const DEFAULT_APPEARANCE = {
  colorway: 'graphite',
  mode: 'system',
  density: 'cozy',
  motion: true,
  accent: null,
  winOpacity: 1,
  bg: { name: '', fit: 'cover', opacity: 0.55, blur: 0, dim: 0.35, rev: 0 },
  dock: { form: 'dock', size: 'md', orient: 'h', labels: true, snap: true, opacity: 94 },
};

const DOCK_FORMS = new Set(['dock', 'bar']);
const DOCK_SIZES = new Set(['sm', 'md', 'lg']);
const DOCK_ORIENTS = new Set(['h', 'v']);

const BACKGROUND_STEM = 'ui-prototype-background';
const BACKGROUND_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};
const BACKGROUND_MAX_BYTES = 16 * 1024 * 1024;
const BACKGROUND_FITS = new Set(['cover', 'contain', 'tile']);

// Window opacity is applied through Win32 instead of Electron: the desktop
// shell runs in a separate process and only its native window is reachable.
const WIN_OPACITY_MIN = 0.3;
const GWL_EXSTYLE = -20;
const WS_EX_LAYERED = 0x00080000;
const LWA_ALPHA = 0x00000002;
const GW_HWNDNEXT = 2;
const PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;

function appearanceFilePath() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
  return path.join(home, 'ui-prototype-appearance.json');
}

// The wallpaper lives next to the appearance file, never inside the JSON: the
// appearance route keeps a small body limit and a data URL would bloat it.
function backgroundFilePath() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
  for (const ext of Object.keys(BACKGROUND_TYPES)) {
    const candidate = path.join(home, `${BACKGROUND_STEM}${ext}`);
    try {
      if (fs.statSync(candidate).isFile()) return candidate;
    } catch {
      // try the next extension
    }
  }
  return path.join(home, `${BACKGROUND_STEM}.png`);
}

// Session numbers: a short, stable label per conversation so one session can
// address another ("@12 …"). Numbers are handed out in order of first sight and
// never reused, so an archived conversation keeps the number it was known by.
function sessionIndexFilePath() {
  const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
  return path.join(home, 'ui-prototype-sessions.json');
}

let sessionIndexCache = null;

function readSessionIndex() {
  if (sessionIndexCache) return sessionIndexCache;
  let parsed = null;
  try {
    parsed = JSON.parse(fs.readFileSync(sessionIndexFilePath(), 'utf8'));
  } catch {
    parsed = null;
  }
  const numbers = {};
  const raw = parsed && parsed.numbers && typeof parsed.numbers === 'object' ? parsed.numbers : {};
  let max = 0;
  for (const [id, value] of Object.entries(raw)) {
    const num = Number(value);
    if (!Number.isInteger(num) || num <= 0) continue;
    numbers[id] = num;
    if (num > max) max = num;
  }
  const stored = parsed && Number.isInteger(parsed.next) ? parsed.next : 1;
  sessionIndexCache = { numbers, next: Math.max(stored, max + 1) };
  return sessionIndexCache;
}

function writeSessionIndex(state) {
  sessionIndexCache = state;
  try {
    fs.writeFileSync(sessionIndexFilePath(), `${JSON.stringify(state, null, 2)}\n`, 'utf8');
  } catch {
    // A read-only home still numbers the live process; the file is a cache.
  }
}

function assignSessionNumber(state, sessionId) {
  if (!sessionId) return 0;
  const known = state.numbers[sessionId];
  if (Number.isInteger(known)) return known;
  const num = state.next;
  state.numbers[sessionId] = num;
  state.next = num + 1;
  return num;
}

// One number lookup that swallows malformed input, for the delivery route.
function sessionNumberLookup() {
  const state = readSessionIndex();
  const byNumber = new Map();
  for (const [id, num] of Object.entries(state.numbers)) byNumber.set(num, id);
  return { state, byNumber };
}

function clampNumber(value, min, max, fallback) {
  const num = typeof value === 'number' ? value : Number.parseFloat(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function sanitizeAppearanceBg(value) {
  const source = value && typeof value === 'object' ? value : {};
  const next = { ...DEFAULT_APPEARANCE.bg };
  if (typeof source.name === 'string' && /^[A-Za-z0-9._-]+\.(png|jpe?g|webp|gif|avif)$/i.test(source.name)) {
    next.name = source.name;
  }
  if (BACKGROUND_FITS.has(source.fit)) next.fit = source.fit;
  next.opacity = clampNumber(source.opacity, 0, 1, next.opacity);
  next.blur = clampNumber(source.blur, 0, 24, next.blur);
  next.dim = clampNumber(source.dim, 0, 0.85, next.dim);
  next.rev = Math.max(0, Math.floor(clampNumber(source.rev, 0, Number.MAX_SAFE_INTEGER, 0)));
  return next;
}

function sanitizeAppearanceDock(value) {
  const source = value && typeof value === 'object' ? value : {};
  const next = { ...DEFAULT_APPEARANCE.dock };
  if (DOCK_FORMS.has(source.form)) next.form = source.form;
  if (DOCK_SIZES.has(source.size)) next.size = source.size;
  if (DOCK_ORIENTS.has(source.orient)) next.orient = source.orient;
  if (typeof source.labels === 'boolean') next.labels = source.labels;
  if (typeof source.snap === 'boolean') next.snap = source.snap;
  next.opacity = Math.round(clampNumber(source.opacity, 40, 100, next.opacity));
  return next;
}

function sanitizeAppearance(value) {
  const source = value && typeof value === 'object' ? value : {};
  const next = { ...DEFAULT_APPEARANCE };
  if (COLORWAYS.has(source.colorway)) next.colorway = source.colorway;
  if (APPEARANCE_MODES.has(source.mode)) next.mode = source.mode;
  if (APPEARANCE_DENSITIES.has(source.density)) next.density = source.density;
  if (typeof source.motion === 'boolean') next.motion = source.motion;
  if (typeof source.accent === 'string' && /^#[0-9a-f]{6}$/i.test(source.accent.trim())) {
    next.accent = source.accent.trim().toLowerCase();
  }
  next.winOpacity = Math.round(clampNumber(source.winOpacity, WIN_OPACITY_MIN, 1, next.winOpacity) * 1000) / 1000;
  next.bg = sanitizeAppearanceBg(source.bg);
  next.dock = sanitizeAppearanceDock(source.dock);
  return next;
}


function readAppearance() {
  if (appearanceCache) return appearanceCache;
  try {
    const raw = fs.readFileSync(appearanceFilePath(), 'utf8');
    appearanceCache = sanitizeAppearance(JSON.parse(raw));
  } catch {
    appearanceCache = { ...DEFAULT_APPEARANCE };
  }
  return appearanceCache;
}

function writeAppearance(value) {
  appearanceCache = sanitizeAppearance(value);
  try {
    const file = appearanceFilePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, `${JSON.stringify(appearanceCache, null, 2)}\n`, 'utf8');
  } catch {
    // Persisting preferences is best effort; the in-memory value still applies.
  }
  return appearanceCache;
}

// ── Window opacity ──────────────────────────────────────────────────────────
// The desktop shell and this host run in different processes, so the window is
// reached through user32: the top-level window is switched to WS_EX_LAYERED and
// its alpha is set with SetLayeredWindowAttributes. koffi ships with the desktop
// runtime; when it cannot be loaded the setting stays inert instead of breaking
// the appearance routes.
let win32Api;
let win32Ready = false;
let windowOpacityTimer = null;
let windowOpacityApplied = false;
let appMenuHandle = null;
let appMenuTemplate = null;
let appMenuDetached = false;

function loadWin32() {
  if (win32Ready) return win32Api;
  win32Ready = true;
  if (process.platform !== 'win32') return null;
  try {
    const req = createRequire(path.join(PLUGIN_DIR, 'noop.cjs'));
    const searchPaths = [PLUGIN_DIR];
    if (process.argv[1]) searchPaths.unshift(path.dirname(process.argv[1]));
    searchPaths.push(path.join(path.dirname(process.execPath), 'resources', 'app', 'dsh', 'node_modules'));
    const koffi = req(req.resolve('koffi', { paths: searchPaths }));
    const user32 = koffi.load('user32.dll');
    const kernel32 = koffi.load('kernel32.dll');
    win32Api = {
      GetTopWindow: user32.func('void * __stdcall GetTopWindow(void *hWnd)'),
      GetWindow: user32.func('void * __stdcall GetWindow(void *hWnd, uint32 uCmd)'),
      GetWindowThreadProcessId: user32.func(
        'uint32 __stdcall GetWindowThreadProcessId(void *hWnd, _Out_ uint32 *pid)',
      ),
      IsWindowVisible: user32.func('bool __stdcall IsWindowVisible(void *hWnd)'),
      GetWindowLongPtrW: user32.func('int64 __stdcall GetWindowLongPtrW(void *hWnd, int nIndex)'),
      SetWindowLongPtrW: user32.func('int64 __stdcall SetWindowLongPtrW(void *hWnd, int nIndex, int64 dwNewLong)'),
      SetLayeredWindowAttributes: user32.func(
        'bool __stdcall SetLayeredWindowAttributes(void *hWnd, uint32 crKey, uint8 bAlpha, uint32 dwFlags)',
      ),
      GetMenu: user32.func('void * __stdcall GetMenu(void *hWnd)'),
      SetMenu: user32.func('bool __stdcall SetMenu(void *hWnd, void *hMenu)'),
      DrawMenuBar: user32.func('bool __stdcall DrawMenuBar(void *hWnd)'),
      OpenProcess: kernel32.func('void * __stdcall OpenProcess(uint32 access, bool inherit, uint32 pid)'),
      QueryFullProcessImageNameW: kernel32.func(
        'bool __stdcall QueryFullProcessImageNameW(void *process, uint32 flags, void *buffer, _Inout_ uint32 *size)',
      ),
      CloseHandle: kernel32.func('bool __stdcall CloseHandle(void *handle)'),
    };
  } catch {
    win32Api = null;
  }
  return win32Api;
}

function processImageName(api, pid) {
  let handle = null;
  try {
    handle = api.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid);
    if (!handle) return '';
    const buffer = Buffer.alloc(2048);
    const size = [1024];
    if (!api.QueryFullProcessImageNameW(handle, 0, buffer, size)) return '';
    return buffer.toString('utf16le', 0, size[0] * 2);
  } catch {
    return '';
  } finally {
    if (handle) {
      try {
        api.CloseHandle(handle);
      } catch {
        // nothing to release
      }
    }
  }
}

// The host is spawned by the desktop shell, so the shell's pid is process.ppid;
// matching the executable path is only a fallback for unusual launch modes.
function findAppWindow(api) {
  const parentPid = process.ppid || 0;
  const execName = path.basename(process.execPath).toLowerCase();
  const pidOut = [0];
  let fallback = null;
  let hwnd = api.GetTopWindow(null);
  let guard = 0;
  while (hwnd && guard < 4096) {
    guard += 1;
    try {
      if (api.IsWindowVisible(hwnd)) {
        api.GetWindowThreadProcessId(hwnd, pidOut);
        const pid = pidOut[0];
        if (pid && pid === parentPid) return hwnd;
        if (!fallback && pid) {
          const image = processImageName(api, pid);
          if (image && path.basename(image).toLowerCase() === execName) fallback = hwnd;
        }
      }
    } catch {
      // Keep walking the window list.
    }
    hwnd = api.GetWindow(hwnd, GW_HWNDNEXT);
  }
  return fallback;
}

function applyWindowOpacity(value) {
  const api = loadWin32();
  if (!api) return false;
  const ratio = clampNumber(value, WIN_OPACITY_MIN, 1, 1);
  try {
    const hwnd = findAppWindow(api);
    if (!hwnd) return false;
    const style = Number(api.GetWindowLongPtrW(hwnd, GWL_EXSTYLE)) || 0;
    const layered = (style & WS_EX_LAYERED) !== 0;
    if (ratio >= 0.999) {
      // At 100% the layered style is removed again, so a window that never
      // leaves the default keeps its original style and rendering path.
      if (layered) {
        api.SetWindowLongPtrW(hwnd, GWL_EXSTYLE, BigInt(style & ~WS_EX_LAYERED));
      }
      windowOpacityApplied = false;
      return true;
    }
    if (!layered) {
      api.SetWindowLongPtrW(hwnd, GWL_EXSTYLE, BigInt(style | WS_EX_LAYERED));
      windowOpacityApplied = true;
    }
    api.SetLayeredWindowAttributes(hwnd, 0, Math.round(ratio * 255), LWA_ALPHA);
    return true;
  } catch {
    return false;
  }
}

// The overview wants a clean titlebar, without the app menu bar. On Windows an
// Electron menu may be drawn by Chromium (no HMENU at all), so user32 alone
// cannot see it: prefer the Electron window API and keep the Win32 handle path
// as a fallback for builds that still attach a real native menu.
let electronShell;
function loadElectronShell() {
  if (electronShell !== undefined) return electronShell;
  electronShell = null;
  try {
    const req = createRequire(path.join(PLUGIN_DIR, 'noop.cjs'));
    const searchPaths = [PLUGIN_DIR];
    if (process.argv[1]) searchPaths.unshift(path.dirname(process.argv[1]));
    let electron = null;
    try {
      electron = req('electron');
    } catch {
      electron = req(req.resolve('electron', { paths: searchPaths }));
    }
    if (electron && electron.BrowserWindow && electron.Menu) electronShell = electron;
  } catch {
    electronShell = null;
  }
  return electronShell;
}

// The overview wants a clean titlebar, without the app menu bar. This is
// intentionally scoped: never touch the menu for other tabs. Two layers:
// the Electron window API hides the bar Chromium draws inside the client
// area, and the Win32 HMENU detach covers builds with a real native menu.
function applyAppMenu(visible) {
  const electron = loadElectronShell();
  if (electron) {
    try {
      const windows = electron.BrowserWindow.getAllWindows().filter((win) => !win.isDestroyed());
      for (const win of windows) {
        win.setAutoHideMenuBar(!visible);
        win.setMenuBarVisibility(visible);
      }
      if (!visible) {
        if (!appMenuDetached) {
          appMenuTemplate = electron.Menu.getApplicationMenu();
          appMenuDetached = true;
        }
        electron.Menu.setApplicationMenu(null);
      } else if (appMenuDetached) {
        electron.Menu.setApplicationMenu(appMenuTemplate || null);
        appMenuDetached = false;
        appMenuTemplate = null;
      }
      return true;
    } catch {
      // Fall through to the Win32 HMENU path.
    }
  }
  const api = loadWin32();
  if (!api) return false;
  try {
    const hwnd = findAppWindow(api);
    if (!hwnd) return false;
    if (!visible) {
      if (!appMenuHandle) appMenuHandle = api.GetMenu(hwnd);
      if (!appMenuHandle) return true;
      api.SetMenu(hwnd, null);
      api.DrawMenuBar(hwnd);
      return true;
    }
    if (appMenuHandle) {
      api.SetMenu(hwnd, appMenuHandle);
      api.DrawMenuBar(hwnd);
      appMenuHandle = null;
    }
    return true;
  } catch {
    return false;
  }
}

// A reload or a recreated window drops WS_EX_LAYERED; while the stored value is
// translucent, re-check the window on a slow tick.
function startWindowOpacityWatch() {
  if (windowOpacityTimer || process.platform !== 'win32') return;
  windowOpacityTimer = setInterval(() => {
    try {
      const api = loadWin32();
      if (!api) return;
      const current = readAppearance().winOpacity;
      const hwnd = findAppWindow(api);
      if (!hwnd) return;
      const style = Number(api.GetWindowLongPtrW(hwnd, GWL_EXSTYLE)) || 0;
      const layered = (style & WS_EX_LAYERED) !== 0;
      if (current >= 1) {
        // A window recreated while the value is opaque must not stay layered.
        if (layered) applyWindowOpacity(1);
        return;
      }
      if (!layered) applyWindowOpacity(current);
    } catch {
      // The window may be mid-recreate; the next tick retries.
    }
  }, 5000);
  if (typeof windowOpacityTimer.unref === 'function') windowOpacityTimer.unref();
}

// The search / terminal root follows the session that asks for it: the plugin
// route is shared by every session, so `?session=` selects the workspace.
async function rootForRequest(req, config) {
  const fallback = resolveRoot(config);
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const raw = url.searchParams.get('session') || req.headers['x-dsh-session'] || '';
    const sessionId = typeof raw === 'string' ? raw.trim() : '';
    if (!sessionId || !sessionQueryService) return fallback;
    const cached = sessionRoots.get(sessionId);
    if (cached) return cached;
    const observation = await sessionQueryService.observeSession(sessionId, { projectionMode: 'none' });
    let cwd = '';
    try {
      cwd = observation && observation.header && typeof observation.header.cwd === 'string'
        ? observation.header.cwd
        : '';
    } finally {
      try {
        if (observation && typeof observation.dispose === 'function') observation.dispose();
      } catch {
        // Releasing the observation lease is best effort.
      }
    }
    const resolved = cwd ? path.resolve(cwd) : fallback;
    if (sessionRoots.size > 200) sessionRoots.clear();
    sessionRoots.set(sessionId, resolved);
    return resolved;
  } catch {
    return fallback;
  }
}


function resolveRoot(config) {
  const configured = config && typeof config.root === 'string' ? config.root.trim() : '';
  if (configured) return path.resolve(configured);
  if (sharedRoot) return sharedRoot;
  try {
    return process.cwd();
  } catch {
    return os.homedir();
  }
}

function toPosix(value) {
  return value.split(path.sep).join('/');
}

function relativeToRoot(root, target) {
  const rel = path.relative(root, target);
  return toPosix(rel || '.');
}

function isInside(root, target) {
  const rel = path.relative(root, target);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function resolveInside(root, rel) {
  if (typeof rel !== 'string' || rel.length === 0) return root;
  if (rel.includes('\0')) return null;
  const target = path.resolve(root, rel);
  return isInside(root, target) ? target : null;
}

function looksTextual(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext && TEXT_EXTENSIONS.has(ext)) return true;
  if (!ext) return true;
  return false;
}

function readTextCapped(filePath, maxBytes) {
  const stat = fs.statSync(filePath);
  if (!stat.isFile()) return null;
  if (stat.size > maxBytes) return null;
  const buffer = fs.readFileSync(filePath);
  if (buffer.includes(0)) return null;
  return buffer.toString('utf8');
}

function collectFiles(root, budget) {
  const files = [];
  const stack = [root];
  while (stack.length > 0 && files.length < budget) {
    const dir = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (files.length >= budget) break;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(entry.name)) continue;
        if (entry.name.startsWith('.') && entry.name !== '.github') continue;
        stack.push(full);
      } else if (entry.isFile()) {
        if (entry.name.startsWith('.') && entry.name !== '.gitignore' && entry.name !== '.env') continue;
        files.push(full);
      }
    }
  }
  return files;
}

function scoreName(relPath, query) {
  const lowerPath = relPath.toLowerCase();
  const q = query.toLowerCase();
  const base = path.basename(relPath).toLowerCase();
  let score = 0;
  if (base === q) score += 100;
  else if (base.startsWith(q)) score += 70;
  else if (base.includes(q)) score += 50;
  else if (lowerPath.includes(q)) score += 20;
  else return -1;
  score -= relPath.length * 0.05;
  return score;
}

function searchNames(root, query, limit) {
  const files = collectFiles(root, MAX_SEARCH_FILES);
  const hits = [];
  for (const full of files) {
    const rel = relativeToRoot(root, full);
    const score = scoreName(rel, query);
    if (score >= 0) hits.push({ path: rel, score });
  }
  hits.sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));
  return hits.slice(0, limit).map((hit) => ({ path: hit.path }));
}

function searchContents(root, query, limit, deadline) {
  const files = collectFiles(root, MAX_SEARCH_FILES);
  const needle = query.toLowerCase();
  const items = [];
  let scanned = 0;
  for (const full of files) {
    if (items.length >= limit) break;
    if (Date.now() > deadline) break;
    if (!looksTextual(full)) continue;
    let text;
    try {
      text = readTextCapped(full, 1024 * 1024);
    } catch {
      continue;
    }
    if (!text) continue;
    scanned += 1;
    const rel = relativeToRoot(root, full);
    const lines = text.split(/\r?\n/);
    let perFile = 0;
    for (let index = 0; index < lines.length; index += 1) {
      if (perFile >= MAX_CONTENT_PER_FILE) break;
      if (items.length >= limit) break;
      const line = lines[index];
      const at = line.toLowerCase().indexOf(needle);
      if (at < 0) continue;
      perFile += 1;
      const start = Math.max(0, at - 40);
      const snippet = line.slice(start, start + 220).trim();
      items.push({ path: rel, line: index + 1, text: snippet });
    }
  }
  return { items, scanned };
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 128 * 1024) {
        reject(new Error('request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function readBinaryBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('request body too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function readJsonBody(req) {
  return parseBody(req).then((raw) => {
    if (!raw.trim()) return {};
    try {
      return JSON.parse(raw);
    } catch {
      throw new Error('invalid JSON body');
    }
  });
}

function sendJson(res, status, payload, method) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
    'x-content-type-options': 'nosniff',
  });
  if (method === 'HEAD') res.end();
  else res.end(body);
}

function guardRequest(req) {
  const remote = (req.socket && req.socket.remoteAddress) || '';
  const loopback =
    remote === '127.0.0.1' || remote === '::1' || remote === '::ffff:127.0.0.1' || remote === '';
  if (!loopback) return { status: 403, error: 'only local requests are allowed' };
  const site = String((req.headers && req.headers['sec-fetch-site']) || '').toLowerCase();
  if (site === 'cross-site') return { status: 403, error: 'cross-site requests are refused' };
  return null;
}

function rootLabel(root) {
  try {
    const home = os.homedir();
    if (isInside(home, root)) {
      const rel = relativeToRoot(home, root);
      return rel === '.' ? '~' : `~/${rel}`;
    }
  } catch {
    // fall through to the absolute label
  }
  return toPosix(root);
}

function displayPath(root, rel) {
  const label = rootLabel(root);
  return rel === '.' ? label : `${label}/${rel}`;
}

// ── terminal ──────────────────────────────────────────────────────────────
function expandHome(value) {
  if (value === '~') return os.homedir();
  if (value.startsWith('~/') || value.startsWith('~\\')) {
    return path.join(os.homedir(), value.slice(2));
  }
  return value;
}

function unquote(value) {
  const trimmed = value.trim();
  if (trimmed.length >= 2) {
    const first = trimmed[0];
    const last = trimmed[trimmed.length - 1];
    if ((first === '"' && last === '"') || (first === "'" && last === "'")) {
      return trimmed.slice(1, -1);
    }
  }
  return trimmed;
}

function resolveShell() {
  if (process.platform !== 'win32') return { file: '/bin/sh', args: (command) => ['-lc', command] };
  const pwsh = path.join(process.env.ProgramFiles || 'C:\\Program Files', 'PowerShell', '7', 'pwsh.exe');
  const file = fs.existsSync(pwsh) ? pwsh : 'powershell.exe';
  return {
    file,
    args: (command) => [
      '-NoLogo',
      '-NoProfile',
      '-NonInteractive',
      '-ExecutionPolicy',
      'Bypass',
      '-Command',
      `chcp 65001 > $null; [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false); $OutputEncoding = [Text.UTF8Encoding]::new($false); ${command}`,
    ],
  };
}

function killTree(child) {
  try {
    if (process.platform === 'win32' && child.pid) {
      spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore', windowsHide: true });
      return;
    }
    child.kill('SIGKILL');
  } catch {
    // best effort
  }
}

function runCommand(root, command, cwd) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const shell = resolveShell();
    let child;
    try {
      child = spawn(shell.file, shell.args(command), {
        cwd,
        windowsHide: true,
        env: { ...process.env, TERM: 'dumb', NO_COLOR: '1', CLICOLOR: '0' },
      });
    } catch (error) {
      resolve({ output: `无法启动 shell：${error && error.message ? error.message : error}`, code: -1, cwd });
      return;
    }
    let output = '';
    let truncated = false;
    let timedOut = false;
    const append = (chunk) => {
      output += chunk.toString('utf8');
      if (output.length > MAX_OUTPUT_BYTES) {
        output = output.slice(0, MAX_OUTPUT_BYTES);
        truncated = true;
      }
    };
    child.stdout.on('data', append);
    child.stderr.on('data', append);
    const timer = setTimeout(() => {
      timedOut = true;
      killTree(child);
    }, COMMAND_TIMEOUT_MS);
    child.on('error', (error) => {
      clearTimeout(timer);
      resolve({ output: `无法启动 shell：${error && error.message ? error.message : error}`, code: -1, cwd });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      const clean = output.replace(/\r\n/g, '\n').replace(/\s+$/, '');
      resolve({
        output: clean,
        code: timedOut ? 124 : typeof code === 'number' ? code : -1,
        cwd,
        durationMs: Date.now() - startedAt,
        timedOut,
        truncated,
      });
    });
  });
}

async function handleExec(root, body) {
  const command = typeof body.command === 'string' ? body.command : '';
  if (!command.trim()) return { output: '', code: 0, cwd: body.cwd || root };
  if (Buffer.byteLength(command, 'utf8') > MAX_COMMAND_BYTES) {
    return { output: '命令过长，已拒绝执行。', code: -1, cwd: body.cwd || root };
  }
  let cwd = root;
  if (typeof body.cwd === 'string' && body.cwd.trim()) {
    const resolved = path.resolve(expandHome(body.cwd));
    try {
      if (fs.statSync(resolved).isDirectory()) cwd = resolved;
    } catch {
      // keep the workspace root
    }
  }
  const cd = /^cd(?:\s+(.*))?$/i.exec(command.trim());
  if (cd) {
    const target = unquote((cd[1] || '').trim()) || os.homedir();
    const next = path.resolve(cwd, expandHome(target));
    try {
      if (!fs.statSync(next).isDirectory()) {
        return { output: `cd: not a directory: ${target}`, code: 1, cwd };
      }
    } catch {
      return { output: `cd: no such file or directory: ${target}`, code: 1, cwd };
    }
    return { output: '', code: 0, cwd: next, display: displayPath(root, relativeToRoot(root, next)) };
  }
  return runCommand(root, command, cwd);
}

// ── notifications ─────────────────────────────────────────────────────────
function pushNotification(kind, title, detail, sessionId) {
  notificationSeq += 1;
  const key = `${kind}|${title}|${detail}|${sessionId || ''}`;
  const now = Date.now();
  if (seenNotifications.has(key)) return;
  seenNotifications.add(key);
  const item = {
    id: `n${notificationSeq}`,
    kind,
    title,
    detail: detail || '',
    sessionId: sessionId || null,
    time: now,
    read: false,
  };
  notifications.unshift(item);
  while (notifications.length > 120) {
    const dropped = notifications.pop();
    if (dropped) seenNotifications.delete(`${dropped.kind}|${dropped.title}|${dropped.detail}|${dropped.sessionId || ''}`);
  }
}

function notificationPayload() {
  const unread = notifications.reduce((count, item) => count + (item.read ? 0 : 1), 0);
  return {
    items: notifications.map((item) => ({
      id: item.id,
      kind: item.kind,
      title: item.title,
      detail: item.detail,
      sessionId: item.sessionId,
      time: item.time,
      read: item.read,
    })),
    unread,
  };
}

function describeError(error) {
  if (!error) return '未知错误';
  if (typeof error === 'string') return error;
  if (error instanceof Error) return error.message;
  if (typeof error.message === 'string') return error.message;
  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

function watchNotifications(ctx) {
  const offStatus = ctx.on('api-session/status', (sessionId, running) => {
    const previous = runningSessions.get(sessionId) === true;
    runningSessions.set(sessionId, running === true);
    if (running && !previous) {
      pushNotification('info', '会话开始运行', '助手正在处理这一轮请求。', sessionId);
    } else if (!running && previous) {
      pushNotification('ok', '回合已完成', '会话回到空闲状态，可以继续输入。', sessionId);
    }
  });
  const offApiError = ctx.on('api-session/error', (sessionId, message) => {
    pushNotification('fail', '会话出错', String(message || '运行失败'), sessionId);
  });
  const offAgentError = ctx.on('agent/error', (payload) => {
    const sessionId = payload && payload.agent ? payload.agent.sessionId : null;
    const message = describeError(payload && payload.error);
    pushNotification('fail', '步骤执行失败', message, sessionId);
  });
  const offWorkflow = ctx.on('workflow/end', (info, result) => {
    const name = info && info.name ? info.name : '工作流';
    const stop = result && result.stopReason ? String(result.stopReason) : '';
    const kind = stop && /error|fail|cancel/i.test(stop) ? 'warn' : 'ok';
    pushNotification(kind, `工作流结束 · ${name}`, stop ? `结束原因：${stop}` : '脚本已运行完毕。');
  });
  const offPlugins = ctx.on('plugin-manager/changed', (change) => {
    const action = change && change.action ? String(change.action) : '更新';
    pushNotification('info', '插件配置已更新', `插件管理器完成了一次${action}操作。`);
  });
  return () => {
    offStatus();
    offApiError();
    offAgentError();
    offWorkflow();
    offPlugins();
  };
}

// ── git helpers ───────────────────────────────────────────────────────────
// The workbench can point its "Changes" pane at any local checkout; the renderer
// runs inside this app, so a loopback-only request may name the repository root.
function runGit(repo, args, timeoutMs = 20000) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn('git', ['-C', repo, ...args], { windowsHide: true });
    } catch (error) {
      resolve({ code: -1, stdout: '', stderr: '', error: describeError(error) });
      return;
    }
    let stdout = '';
    let stderr = '';
    let settled = false;
    const finish = (code, error) => {
      if (settled) return;
      settled = true;
      resolve({
        code: typeof code === 'number' ? code : -1,
        stdout,
        stderr,
        error: error ? describeError(error) : '',
      });
    };
    const timer = setTimeout(() => {
      try {
        child.kill();
      } catch {}
      finish(-1, new Error('git timed out'));
    }, timeoutMs);
    if (child.stdout) {
      child.stdout.on('data', (chunk) => {
        if (stdout.length < MAX_GIT_DIFF_CHARS) stdout += chunk.toString('utf8');
      });
    }
    if (child.stderr) {
      child.stderr.on('data', (chunk) => {
        if (stderr.length < 8000) stderr += chunk.toString('utf8');
      });
    }
    child.on('error', (error) => {
      clearTimeout(timer);
      finish(-1, error);
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      finish(code);
    });
  });
}

async function resolveGitRoot(candidate) {
  const raw = typeof candidate === 'string' ? candidate.trim() : '';
  if (!raw || !path.isAbsolute(raw)) return null;
  let stat;
  try {
    stat = fs.statSync(raw);
  } catch {
    return null;
  }
  if (!stat.isDirectory()) return null;
  const top = await runGit(raw, ['rev-parse', '--show-toplevel'], 8000);
  if (top.code !== 0) return null;
  const toplevel = String(top.stdout || '').trim();
  if (!toplevel) return null;
  try {
    return fs.realpathSync(toplevel);
  } catch {
    return path.resolve(toplevel);
  }
}

function gitStatusLetter(code) {
  const value = String(code || '');
  if (value.includes('?')) return '?';
  if (value.includes('A')) return 'A';
  if (value.includes('D')) return 'D';
  if (value.includes('R')) return 'R';
  if (value.includes('U')) return 'U';
  return 'M';
}

function parsePorcelainZ(text) {
  const parts = String(text || '').split('\0');
  const entries = [];
  for (let index = 0; index < parts.length; index += 1) {
    const item = parts[index];
    if (!item || item.length < 4) continue;
    const x = item[0];
    const y = item[1];
    const file = item.slice(3);
    if (x === 'R' || x === 'C' || y === 'R' || y === 'C') index += 1;
    entries.push({ path: toPosix(file), code: `${x}${y}`.trim() });
  }
  return entries;
}

// ── routes ────────────────────────────────────────────────────────────────
function localizedText(value, fallback = '') {
  if (typeof value === 'string' && value) return value;
  if (value && typeof value === 'object') {
    const preferred = [value.zh, value['zh-CN'], value['zh-cn'], value.en];
    for (const item of preferred) {
      if (typeof item === 'string' && item) return item;
    }
    for (const item of Object.values(value)) {
      if (typeof item === 'string' && item) return item;
    }
  }
  return fallback;
}

// The skills registry hands back classes with readonly getters and a large
// body; the browser only needs plain values it can JSON-encode, so project a
// flat summary per row and keep `content` for the detail route alone.
function projectSkillSummary(skill) {
  const invocation = skill && skill.invocation ? skill.invocation : {};
  const resource = skill && skill.resourceBase ? skill.resourceBase : null;
  let resourceBase = null;
  if (resource && resource.kind === 'directory') {
    resourceBase = { kind: 'directory', path: String(resource.path || '') };
  } else if (resource && resource.kind === 'url') {
    resourceBase = { kind: 'url', url: String(resource.url || '') };
  } else if (resource && resource.kind === 'opaque') {
    resourceBase = { kind: 'opaque', description: String(resource.description || '') };
  }
  return {
    name: String((skill && skill.name) || ''),
    description: String((skill && skill.description) || ''),
    whenToUse: String((skill && skill.whenToUse) || ''),
    source: String((skill && skill.source) || ''),
    provider: String((skill && skill.provider) || ''),
    path: skill && skill.path ? String(skill.path) : '',
    modelInvocable: invocation.modelInvocable !== false,
    userInvocable: invocation.userInvocable !== false,
    resourceBase,
  };
}

    function automationRequest(body) {
      const title = body && typeof body.title === 'string' ? body.title.trim() : '';
      const prompt = body && typeof body.prompt === 'string' ? body.prompt.trim() : '';
      const timing = body && body.timing && typeof body.timing === 'object' ? body.timing : null;
      if (!title) return { error: 'title-required' };
      if (!prompt) return { error: 'prompt-required' };
      if (!timing) return { error: 'timing-required' };
      const kind = String(timing.kind || '');
      let normalized = null;
      if (kind === 'every') {
        const seconds = Number(timing.every_seconds);
        if (Number.isFinite(seconds) && seconds >= 60) normalized = { kind, every_seconds: Math.round(seconds) };
      } else if (kind === 'after') {
        const seconds = Number(timing.after_seconds);
        if (Number.isFinite(seconds) && seconds >= 1) normalized = { kind, after_seconds: Math.round(seconds) };
      } else if (kind === 'daily') {
        const time = timing.daily && typeof timing.daily.time === 'string' ? timing.daily.time : '';
        const zone = timing.daily && typeof timing.daily.time_zone === 'string' ? timing.daily.time_zone : '';
        if (/^\d{2}:\d{2}$/.test(time) && zone) normalized = { kind, daily: { time, time_zone: zone } };
      }
      if (!normalized) return { error: 'timing-invalid' };
      const request = { title: title.slice(0, 120), prompt: prompt.slice(0, 4000), timing: normalized };
      const target = body && body.target;
      if (target && typeof target === 'object' && (target.kind === 'new' || target.kind === 'new_once')) {
        request.target = { kind: target.kind };
      }
      return { value: request };
    }

// The files pane follows the workspace selected in the sidebar header, which
// is not always the active session's cwd (a workspace can be picked before its
// session becomes active). `/tree`, `/file` and `/search` therefore accept an
// explicit `root=` directory; it must resolve to an existing directory.
function requestRootOverride(url) {
  const raw = (url.searchParams.get('root') || '').trim();
  if (!raw) return '';
  try {
    const resolved = path.resolve(raw);
    if (fs.statSync(resolved).isDirectory()) return resolved;
  } catch {
    return '';
  }
  return '';
}

// ── plugin installs ─────────────────────────────────────────────────────
// `installBundle` is long-running and streams pnpm output through Cordis
// events; the routes below start a job, poll it, and cancel it. The two
// `plugin-manager/install-*` listeners in the plugin apply feed the jobs.
function pluginRegistryLabel(entry) {
  if (typeof entry === 'string') return entry;
  if (!entry || typeof entry !== 'object') return '';
  return String(entry.url || entry.name || entry.host || '');
}

function pluginRegistryList(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const rows = [];
  for (const entry of value) {
    const label = pluginRegistryLabel(entry);
    if (!label || seen.has(label)) continue;
    seen.add(label);
    rows.push(label);
    if (rows.length >= 12) break;
  }
  return rows;
}

// The browser only needs the decision and the labels; the manager result also
// carries host objects that must not cross the JSON boundary.
function sanitizePluginInspect(value) {
  const source = value && typeof value === 'object' ? value : {};
  const accepted = source.status === 'accepted';
  return {
    status: accepted ? 'accepted' : 'refused',
    problem: source.problem ? String(source.problem) : '',
    reason: source.reason ? String(source.reason) : '',
    kind: source.kind ? String(source.kind) : '',
    name: source.name ? String(source.name) : '',
    version: source.version ? String(source.version) : '',
    description: source.description ? String(source.description) : '',
    bundle: typeof source.bundle === 'boolean' ? source.bundle : null,
    registry: source.registry ? String(source.registry) : '',
    host: source.host ? String(source.host) : '',
    registries: pluginRegistryList(source.registries),
  };
}

// A ChangeResult is small except for `packageResult.output` (already streamed
// as install log lines), so drop that and keep everything the dialog shows.
function sanitizePluginChangeResult(value) {
  const source = value && typeof value === 'object' ? value : {};
  const error = source.error && typeof source.error === 'object'
    ? {
        code: source.error.code ? String(source.error.code) : '',
        diagnostic: source.error.diagnostic ? String(source.error.diagnostic).slice(0, 2000) : '',
        incompatible: Boolean(source.error.incompatible),
      }
    : null;
  const packageResult = source.packageResult && typeof source.packageResult === 'object'
    ? {
        exitCode: typeof source.packageResult.exitCode === 'number' ? source.packageResult.exitCode : null,
        timedOut: Boolean(source.packageResult.timedOut),
        incompatible: Boolean(source.packageResult.incompatible),
        unmet: source.packageResult.unmet ? String(source.packageResult.unmet) : '',
        logPath: source.packageResult.logPath ? String(source.packageResult.logPath) : '',
        truncated: Boolean(source.packageResult.truncated),
      }
    : null;
  return {
    changed: Boolean(source.changed),
    application: source.application ? String(source.application) : '',
    stage: source.stage ? String(source.stage) : '',
    target: source.target ? String(source.target) : '',
    enabled: typeof source.enabled === 'boolean' ? source.enabled : null,
    bundle: source.bundle ? String(source.bundle) : '',
    version: source.version ? String(source.version) : '',
    warnings: Array.isArray(source.warnings)
      ? source.warnings.filter((entry) => typeof entry === 'string' && entry).slice(0, 12)
      : [],
    pendingBuilds: Array.isArray(source.pendingBuilds)
      ? source.pendingBuilds.filter((entry) => typeof entry === 'string' && entry).slice(0, 40)
      : [],
    approvedBuilds: Array.isArray(source.approvedBuilds)
      ? source.approvedBuilds.filter((entry) => typeof entry === 'string' && entry).slice(0, 40)
      : [],
    registries: pluginRegistryList(source.registries),
    failedAt: source.failedAt ? String(source.failedAt) : '',
    error,
    packageResult,
  };
}

function createPluginInstallJob(requestId, spec) {
  const now = Date.now();
  return {
    requestId,
    spec,
    status: 'running',
    phase: '',
    attempt: null,
    cancelState: '',
    error: '',
    result: null,
    log: [],
    logChars: 0,
    truncated: false,
    startedAt: now,
    updatedAt: now,
    finishedAt: 0,
  };
}

// Keep a few finished jobs so a reopened dialog can still read its tail.
function trimPluginInstallJobs() {
  const finished = [...pluginInstallJobs.values()]
    .filter((job) => job.status !== 'running')
    .sort((left, right) => right.finishedAt - left.finishedAt);
  for (const job of finished.slice(INSTALL_JOBS_KEEP)) pluginInstallJobs.delete(job.requestId);
  const cutoff = Date.now() - 30 * 60 * 1000;
  for (const [requestId, job] of pluginInstallJobs) {
    if (job.status !== 'running' && job.finishedAt && job.finishedAt < cutoff) pluginInstallJobs.delete(requestId);
  }
}

function activePluginInstallJob(requestId) {
  const id = requestId === undefined || requestId === null ? '' : String(requestId);
  if (id) return pluginInstallJobs.get(id) || null;
  const running = [...pluginInstallJobs.values()].filter((job) => job.status === 'running');
  return running.length === 1 ? running[0] : null;
}

function stripTerminalEscapes(text) {
  return String(text || '').replace(/\u001b\[[0-9;?]*[A-Za-z]/g, '').replace(/\r/g, '\n').replace(/\n{3,}/g, '\n\n');
}

function recordPluginInstallLog(chunk) {
  const job = activePluginInstallJob(chunk && chunk.requestId);
  if (!job || !chunk) return;
  const text = stripTerminalEscapes(chunk.text);
  if (!text) return;
  job.log.push({ stream: chunk.stream === 'stderr' ? 'stderr' : 'stdout', text: text.slice(0, 12 * 1024) });
  job.logChars += text.length;
  job.updatedAt = Date.now();
  while (job.log.length > INSTALL_LOG_LIMIT || job.logChars > INSTALL_LOG_CHARS) {
    const dropped = job.log.shift();
    job.logChars -= dropped.text.length;
    job.truncated = true;
  }
}

function recordPluginInstallState(progress) {
  const job = activePluginInstallJob(progress && progress.requestId);
  if (!job || !progress) return;
  if (progress.phase) job.phase = String(progress.phase);
  const attempt = progress.attempt;
  job.attempt = attempt && typeof attempt === 'object'
    ? {
        registry: attempt.registry ? String(attempt.registry) : '',
        index: Number(attempt.index) || 0,
        total: Number(attempt.total) || 0,
      }
    : null;
  job.updatedAt = Date.now();
}

function pluginInstallSnapshot(job) {
  return {
    requestId: job.requestId,
    spec: job.spec,
    status: job.status,
    phase: job.phase || '',
    attempt: job.attempt || null,
    cancelState: job.cancelState || '',
    error: job.error || '',
    result: job.result || null,
    log: job.log.map((entry) => ({ stream: entry.stream, text: entry.text })),
    logTruncated: Boolean(job.truncated),
    startedAt: job.startedAt,
    updatedAt: job.updatedAt,
    durationMs: (job.finishedAt || Date.now()) - job.startedAt,
  };
}

// ── media previews ───────────────────────────────────────────────────────
// `/file` keeps returning text lines; `/raw` streams the original bytes so the
// client can render images, audio, video and PDFs natively (Range support lets
// audio/video seek without downloading the whole file).
const MEDIA_MIME_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.bmp': 'image/bmp',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.oga': 'audio/ogg',
  '.opus': 'audio/opus',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.flac': 'audio/flac',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.ogv': 'video/ogg',
  '.mov': 'video/quicktime',
  '.mkv': 'video/x-matroska',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

function mediaKindFor(mime) {
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('audio/')) return 'audio';
  if (mime.startsWith('video/')) return 'video';
  if (mime === 'application/pdf') return 'pdf';
  return 'binary';
}

function fileMediaInfo(filePath) {
  const ext = path.extname(String(filePath || '')).toLowerCase();
  const mime = MEDIA_MIME_TYPES[ext] || '';
  if (mime) return { ext, mime, kind: mediaKindFor(mime) };
  const textual = TEXT_EXTENSIONS.has(ext) || !ext;
  return {
    ext,
    mime: textual ? 'text/plain; charset=utf-8' : 'application/octet-stream',
    kind: textual ? 'text' : 'binary',
  };
}

// Hand a workspace file to whatever application the OS associates with it. When
// the host runs inside the desktop shell Electron's shell.openPath is the nicest
// route (it reports a string error); `dsh web` and the headless harness fall back
// to the platform opener so the button never silently does nothing.
function openWithSystemApp(target) {
  try {
    const requireFromHere = createRequire(import.meta.url);
    const electron = requireFromHere('electron');
    if (electron && electron.shell && typeof electron.shell.openPath === 'function') {
      return Promise.resolve(electron.shell.openPath(target)).then((failure) => {
        if (failure) throw new Error(String(failure));
      });
    }
  } catch {
    // Not running inside Electron — use the platform opener below.
  }
  const command = process.platform === 'win32' ? 'explorer.exe' : process.platform === 'darwin' ? 'open' : 'xdg-open';
  return new Promise((resolve, reject) => {
    try {
      const child = spawn(command, [target], { detached: true, stdio: 'ignore' });
      child.on('error', reject);
      child.unref();
      // Detach: the launcher exits immediately on some platforms, so do not wait
      // for its exit code to answer the request.
      setTimeout(() => resolve(), 60);
    } catch (error) {
      reject(error);
    }
  });
}

function sendRawFile(req, res, target, stat, method) {
  const info = fileMediaInfo(target);
  const total = stat.size;
  const rangeHeader = String(req.headers.range || '').trim();
  let start = 0;
  let end = total - 1;
  let partial = false;
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader);
    let valid = false;
    if (match && total > 0) {
      if (match[1] === '' && match[2] !== '') {
        const suffix = Number(match[2]);
        if (Number.isFinite(suffix) && suffix > 0) {
          start = Math.max(0, total - suffix);
          end = total - 1;
          valid = true;
        }
      } else if (match[1] !== '') {
        const from = Number(match[1]);
        const to = match[2] === '' ? total - 1 : Number(match[2]);
        if (Number.isFinite(from) && Number.isFinite(to) && from <= to && from < total) {
          start = from;
          end = Math.min(to, total - 1);
          valid = true;
        }
      }
    }
    if (!valid) {
      res.statusCode = 416;
      res.setHeader('content-range', `bytes */${total}`);
      res.setHeader('content-length', '0');
      res.end();
      return;
    }
    partial = true;
  }
  const length = total === 0 ? 0 : end - start + 1;
  res.statusCode = partial ? 206 : 200;
  res.setHeader('content-type', info.mime);
  res.setHeader('content-length', String(length));
  res.setHeader('accept-ranges', 'bytes');
  res.setHeader('cache-control', 'private, max-age=60');
  res.setHeader('x-content-type-options', 'nosniff');
  if (partial) res.setHeader('content-range', `bytes ${start}-${end}/${total}`);
  if (method === 'HEAD' || total === 0) {
    res.end();
    return;
  }
  const stream = partial ? fs.createReadStream(target, { start, end }) : fs.createReadStream(target);
  stream.on('error', () => {
    try {
      res.destroy();
    } catch {}
  });
  stream.pipe(res);
}

function createHandler(getRoot) {
  return async function handler(req, res) {
    const method = req.method || 'GET';
    try {
      const denied = guardRequest(req);
      if (denied) {
        sendJson(res, denied.status, { ok: false, error: denied.error }, method);
        return;
      }
      const url = new URL(req.url || '/', 'http://localhost');
      const pathname = url.pathname.startsWith(BASE_PATH)
        ? url.pathname.slice(BASE_PATH.length) || '/'
        : url.pathname;
      const root = await getRoot(req);

      if (pathname === '/health') {
        sendJson(res, 200, { ok: true, root: rootLabel(root) }, method);
        return;
      }
      // Temporary diagnostics for the sidebar geometry work: the client cannot
      // report its own DOM any other way, since the desktop renderer exposes no
      // debugging port. Writes one JSON line per report.
      if (pathname === '/audit' && method === 'POST') {
        const body = await readJsonBody(req);
        const file = path.join(PLUGIN_DIR, '.dsh-probe', 'live-audit.jsonl');
        try {
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.appendFileSync(file, JSON.stringify({ at: new Date().toISOString(), body }) + '\n');
          sendJson(res, 200, { ok: true, file }, method);
        } catch (error) {
          sendJson(res, 500, { ok: false, error: String(error && error.message) }, method);
        }
        return;
      }

      if (pathname === '/meta' && (method === 'GET' || method === 'HEAD')) {
        sendJson(
          res,
          200,
          {
            ok: true,
            root,
            rootLabel: rootLabel(root),
            platform: process.platform,
            home: os.homedir(),
            cwd: process.cwd(),
            shell: resolveShell().file,
            pluginVersion: PLUGIN_VERSION,
          },
          method,
        );
        return;
      }

      if (pathname === '/appearance' && (method === 'GET' || method === 'HEAD')) {
        // Re-assert the native alpha on every read: a reloaded client fetches
        // this before painting, and a recreated window loses the layered style.
        applyWindowOpacity(readAppearance().winOpacity);
        sendJson(res, 200, { ok: true, appearance: readAppearance() }, method);
        return;
      }

      if (pathname === '/appearance' && method === 'POST') {
        const body = await readJsonBody(req);
        const saved = writeAppearance(body && body.appearance ? body.appearance : body);
        applyWindowOpacity(saved.winOpacity);
        sendJson(res, 200, { ok: true, appearance: saved }, method);
        return;
      }

      if (pathname === '/menu' && method === 'POST') {
        const body = await readJsonBody(req);
        const visible = !(body && body.visible === false);
        const applied = applyAppMenu(visible);
        sendJson(res, 200, { ok: true, visible, applied }, method);
        return;
      }

      if (pathname === '/overview' && (method === 'GET' || method === 'HEAD')) {
        try {
          const projectId = url.searchParams.get('project') || '';
          // Async: the cold scan yields between transcripts so a first paint
          // does not freeze every other Host request behind it.
          const stats = overviewPayloadAsync ? await overviewPayloadAsync(projectId) : overviewPayload(projectId);
          sendJson(res, 200, Object.assign({ ok: true }, stats), method);
        } catch (error) {
          sendJson(
            res,
            500,
            { ok: false, error: error && error.message ? String(error.message) : 'overview-failed' },
            method,
          );
        }
        return;
      }

      if (pathname === '/session-index' && (method === 'GET' || method === 'HEAD')) {
        // Numbers are handed out in activity order the first time a session is
        // seen, so an existing backlog numbers 1..n instead of by luck.
        const state = readSessionIndex();
        let rows = [];
        if (sessionControllerService && typeof sessionControllerService.list === 'function') {
          try {
            const value = await sessionControllerService.list({}, new AbortController().signal);
            rows = Array.isArray(value && value.items) ? value.items : [];
          } catch {
            rows = [];
          }
        }
        const ordered = rows
          .slice()
          .sort((a, b) => (Number(a && a.updatedAt) || 0) - (Number(b && b.updatedAt) || 0));
        let changed = false;
        for (const row of ordered) {
          const id = row && row.sessionId ? String(row.sessionId) : '';
          if (!id || Number.isInteger(state.numbers[id])) continue;
          assignSessionNumber(state, id);
          changed = true;
        }
        if (changed) writeSessionIndex(state);
        sendJson(res, 200, { ok: true, numbers: state.numbers, next: state.next }, method);
        return;
      }

      if (pathname === '/session-task' && method === 'POST') {
        // "@12 去改一下登录页" is admitted into session 12 as a normal queued
        // prompt, exactly as if that conversation had been typed into.
        const body = await readJsonBody(req);
        const sessionId = body && typeof body.sessionId === 'string' ? body.sessionId.trim() : '';
        const text = body && typeof body.text === 'string' ? body.text : '';
        const mode = body && body.mode === 'steer' ? 'steer' : 'queue';
        if (!sessionId) {
          sendJson(res, 400, { ok: false, error: 'session-required' }, method);
          return;
        }
        if (!text.trim()) {
          sendJson(res, 400, { ok: false, error: 'text-required' }, method);
          return;
        }
        const controller = sessionControllerService;
        if (!controller || typeof controller.prompt !== 'function') {
          sendJson(res, 503, { ok: false, error: 'prompt-unavailable' }, method);
          return;
        }
        try {
          const value = await controller.prompt(
            {
              requestId: `dshx-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
              sessionId,
              mode,
              content: [{ type: 'text', text }],
            },
            new AbortController().signal,
          );
          sendJson(res, 200, { ok: true, accepted: Boolean(value && value.accepted) }, method);
        } catch (error) {
          sendJson(
            res,
            500,
            { ok: false, error: error && error.message ? String(error.message) : 'prompt-failed' },
            method,
          );
        }
        return;
      }

      if (pathname === '/background' && (method === 'GET' || method === 'HEAD')) {
        const file = backgroundFilePath();
        let stat;
        try {
          stat = fs.statSync(file);
        } catch {
          sendJson(res, 404, { ok: false, error: 'no background image' }, method);
          return;
        }
        if (!stat.isFile()) {
          sendJson(res, 404, { ok: false, error: 'no background image' }, method);
          return;
        }
        res.statusCode = 200;
        res.setHeader('content-type', BACKGROUND_TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream');
        res.setHeader('cache-control', 'private, max-age=31536000, immutable');
        res.setHeader('content-length', stat.size);
        res.setHeader('x-content-type-options', 'nosniff');
        if (method === 'HEAD') {
          res.end();
          return;
        }
        res.end(fs.readFileSync(file));
        return;
      }

      if (pathname === '/background' && method === 'POST') {
        const type = String(req.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
        const ext = type === 'image/png'
          ? '.png'
          : type === 'image/jpeg'
            ? '.jpg'
            : type === 'image/webp'
              ? '.webp'
              : type === 'image/gif'
                ? '.gif'
                : type === 'image/avif'
                  ? '.avif'
                  : '';
        if (!ext) {
          sendJson(res, 415, { ok: false, error: 'unsupported image type' }, method);
          return;
        }
        let buffer;
        try {
          buffer = await readBinaryBody(req, BACKGROUND_MAX_BYTES);
        } catch (error) {
          sendJson(res, 413, { ok: false, error: error && error.message ? error.message : 'image too large' }, method);
          return;
        }
        if (!buffer || buffer.length < 32) {
          sendJson(res, 400, { ok: false, error: 'empty image' }, method);
          return;
        }
        try {
          const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
          fs.mkdirSync(home, { recursive: true });
          for (const staleExt of Object.keys(BACKGROUND_TYPES)) {
            try {
              fs.unlinkSync(path.join(home, `${BACKGROUND_STEM}${staleExt}`));
            } catch {
              // nothing to replace
            }
          }
          const name = `${BACKGROUND_STEM}${ext}`;
          fs.writeFileSync(path.join(home, name), buffer);
          sendJson(res, 200, { ok: true, name, size: buffer.length, rev: Date.now() }, method);
        } catch (error) {
          sendJson(res, 500, { ok: false, error: error && error.message ? error.message : 'write failed' }, method);
        }
        return;
      }

      if (pathname === '/background' && method === 'DELETE') {
        const home = process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
        let removed = 0;
        for (const ext of Object.keys(BACKGROUND_TYPES)) {
          try {
            fs.unlinkSync(path.join(home, `${BACKGROUND_STEM}${ext}`));
            removed += 1;
          } catch {
            // already gone
          }
        }
        sendJson(res, 200, { ok: true, removed }, method);
        return;
      }

      if (pathname.startsWith('/assets/') && (method === 'GET' || method === 'HEAD')) {
        const name = pathname.slice('/assets/'.length);
        if (!/^[A-Za-z0-9._-]+$/.test(name)) {
          sendJson(res, 400, { ok: false, error: 'bad asset name' }, method);
          return;
        }
        const file = path.join(ASSETS_DIR, name);
        let stat;
        try {
          stat = fs.statSync(file);
        } catch {
          sendJson(res, 404, { ok: false, error: 'asset not found' }, method);
          return;
        }
        if (!stat.isFile()) {
          sendJson(res, 400, { ok: false, error: 'not a file' }, method);
          return;
        }
        const types = {
          '.woff2': 'font/woff2',
          '.woff': 'font/woff',
          '.svg': 'image/svg+xml',
          '.png': 'image/png',
          '.webp': 'image/webp',
          '.css': 'text/css; charset=utf-8',
          '.json': 'application/json; charset=utf-8',
        };
        const type = types[path.extname(name).toLowerCase()] || 'application/octet-stream';
        res.statusCode = 200;
        res.setHeader('content-type', type);
        res.setHeader('cache-control', 'private, max-age=86400');
        res.setHeader('x-content-type-options', 'nosniff');
        if (method === 'HEAD') {
          res.end();
          return;
        }
        res.end(fs.readFileSync(file));
        return;
      }

      if (pathname === '/search' && (method === 'GET' || method === 'HEAD')) {
        const searchRoot = requestRootOverride(url) || root;
        const query = (url.searchParams.get('q') || '').trim();
        const mode = url.searchParams.get('mode') === 'content' ? 'content' : 'name';
        const startedAt = Date.now();
        if (!query) {
          sendJson(res, 200, { ok: true, mode, query, items: [], truncated: false, ms: 0 }, method);
          return;
        }
        if (mode === 'name') {
          const items = searchNames(searchRoot, query, MAX_NAME_RESULTS);
          sendJson(
            res,
            200,
            { ok: true, mode, query, items, truncated: items.length >= MAX_NAME_RESULTS, ms: Date.now() - startedAt },
            method,
          );
          return;
        }
        const { items, scanned } = searchContents(searchRoot, query, MAX_CONTENT_RESULTS, startedAt + 5000);
        sendJson(
          res,
          200,
          {
            ok: true,
            mode,
            query,
            items,
            scanned,
            truncated: items.length >= MAX_CONTENT_RESULTS,
            ms: Date.now() - startedAt,
          },
          method,
        );
        return;
      }

      if (pathname === '/tree' && (method === 'GET' || method === 'HEAD')) {
        const treeRoot = requestRootOverride(url) || root;
        const dir = resolveInside(treeRoot, url.searchParams.get('path') || '');
        if (!dir) {
          sendJson(res, 400, { ok: false, error: 'path is outside the workspace' }, method);
          return;
        }
        let dirents;
        try {
          dirents = fs.readdirSync(dir, { withFileTypes: true });
        } catch {
          sendJson(res, 404, { ok: false, error: 'directory not found' }, method);
          return;
        }
        const entries = [];
        let truncated = false;
        for (const dirent of dirents) {
          if (dirent.name.startsWith('.') || IGNORED_DIRS.has(dirent.name)) continue;
          if (entries.length >= MAX_TREE_ENTRIES) {
            truncated = true;
            break;
          }
          const absolute = path.join(dir, dirent.name);
          const isDir = dirent.isDirectory();
          let size = 0;
          let mtime = 0;
          try {
            const stat = fs.statSync(absolute);
            size = isDir ? 0 : stat.size;
            mtime = stat.mtimeMs;
          } catch {
            // a vanished or unreadable entry still shows up, just without stats
          }
          entries.push({ name: dirent.name, path: relativeToRoot(treeRoot, absolute), dir: isDir, size, mtime });
        }
        entries.sort((a, b) => (a.dir === b.dir ? a.name.localeCompare(b.name) : a.dir ? -1 : 1));
        sendJson(
          res,
          200,
          { ok: true, root: toPosix(treeRoot), path: relativeToRoot(treeRoot, dir), entries, truncated },
          method,
        );
        return;
      }

      if (pathname === '/file' && (method === 'GET' || method === 'HEAD')) {
        const fileRoot = requestRootOverride(url) || root;
        const rel = url.searchParams.get('path') || '';
        const target = resolveInside(fileRoot, rel);
        if (!target) {
          sendJson(res, 400, { ok: false, error: 'path is outside the workspace' }, method);
          return;
        }
        let stat;
        try {
          stat = fs.statSync(target);
        } catch {
          sendJson(res, 404, { ok: false, error: 'file not found' }, method);
          return;
        }
        if (!stat.isFile()) {
          sendJson(res, 400, { ok: false, error: 'not a file' }, method);
          return;
        }
        const info = fileMediaInfo(target);
        // Media extensions win over the text probe: an SVG (or a huge media file that
        // happens to be NUL-free) must be classified by type, not by whether it reads
        // as text — otherwise it would render as source instead of in the media viewer.
        const text = info.kind === 'text' ? readTextCapped(target, MAX_PREVIEW_BYTES) : null;
        if (text === null) {
          sendJson(
            res,
            200,
            {
              ok: true,
              path: rel,
              lines: [],
              truncated: true,
              binary: true,
              size: stat.size,
              mime: info.mime,
              kind: info.kind,
            },
            method,
          );
          return;
        }
        const focus = Number(url.searchParams.get('line') || '0') || 0;
        const all = text.split(/\r?\n/);
        let start = 0;
        if (focus > 0 && all.length > MAX_PREVIEW_LINES) {
          start = Math.max(0, Math.min(focus - 200, all.length - MAX_PREVIEW_LINES));
        }
        const slice = all.slice(start, start + MAX_PREVIEW_LINES);
        sendJson(
          res,
          200,
          {
            ok: true,
            path: rel,
            lines: slice.map((line, index) => ({ n: start + index + 1, text: line })),
            total: all.length,
            truncated: start + slice.length < all.length,
            size: stat.size,
            mime: 'text/plain; charset=utf-8',
            kind: 'text',
          },
          method,
        );
        return;
      }

      if (pathname === '/raw' && (method === 'GET' || method === 'HEAD')) {
        const rawRoot = requestRootOverride(url) || root;
        const rel = url.searchParams.get('path') || '';
        const target = resolveInside(rawRoot, rel);
        if (!target) {
          sendJson(res, 400, { ok: false, error: 'path is outside the workspace' }, method);
          return;
        }
        let stat;
        try {
          stat = fs.statSync(target);
        } catch {
          sendJson(res, 404, { ok: false, error: 'file not found' }, method);
          return;
        }
        if (!stat.isFile()) {
          sendJson(res, 400, { ok: false, error: 'not a file' }, method);
          return;
        }
        sendRawFile(req, res, target, stat, method);
        return;
      }

      if (pathname === '/open' && method === 'POST') {
        const openRoot = requestRootOverride(url) || root;
        const rel = url.searchParams.get('path') || '';
        const target = resolveInside(openRoot, rel);
        if (!target) {
          sendJson(res, 400, { ok: false, error: 'path is outside the workspace' }, method);
          return;
        }
        let stat;
        try {
          stat = fs.statSync(target);
        } catch {
          sendJson(res, 404, { ok: false, error: 'file not found' }, method);
          return;
        }
        if (!stat.isFile()) {
          sendJson(res, 400, { ok: false, error: 'not a file' }, method);
          return;
        }
        openWithSystemApp(target).then(
          () => sendJson(res, 200, { ok: true, opened: true, path: rel }, method),
          (error) => sendJson(res, 500, { ok: false, error: String((error && error.message) || error) }, method),
        );
        return;
      }

      if (pathname === '/git/status' && (method === 'GET' || method === 'HEAD')) {
        const candidate = url.searchParams.get('root') || root;
        const repo = await resolveGitRoot(candidate);
        if (!repo) {
          sendJson(res, 200, { ok: true, repo: null, reason: 'not-a-repository', root: toPosix(candidate) }, method);
          return;
        }
        const [status, branch] = await Promise.all([
          runGit(repo, ['status', '--porcelain=v1', '-z', '--untracked-files=normal']),
          runGit(repo, ['symbolic-ref', '--short', 'HEAD'], 8000),
        ]);
        if (status.code !== 0) {
          sendJson(res, 200, { ok: false, repo: toPosix(repo), error: status.stderr || status.error || 'git status failed' }, method);
          return;
        }
        const parsed = parsePorcelainZ(status.stdout);
        const entries = parsed.slice(0, MAX_GIT_ENTRIES).map((entry) => ({
          path: entry.path,
          name: path.posix.basename(entry.path),
          code: entry.code,
          status: gitStatusLetter(entry.code),
        }));
        sendJson(
          res,
          200,
          {
            ok: true,
            repo: toPosix(repo),
            branch: String(branch.stdout || '').trim() || 'HEAD',
            entries,
            total: parsed.length,
            truncated: parsed.length > entries.length,
          },
          method,
        );
        return;
      }

      if (pathname === '/git/diff' && (method === 'GET' || method === 'HEAD')) {
        const repo = await resolveGitRoot(url.searchParams.get('root') || root);
        if (!repo) {
          sendJson(res, 200, { ok: false, repo: null, error: 'not-a-repository' }, method);
          return;
        }
        const rel = toPosix(String(url.searchParams.get('path') || '')).trim();
        if (!rel || rel.startsWith('/') || rel.split('/').includes('..')) {
          sendJson(res, 400, { ok: false, error: 'bad path' }, method);
          return;
        }
        const staged = url.searchParams.get('staged') === '1';
        const args = ['diff', '--no-color', '--no-ext-diff'];
        if (staged) args.push('--cached');
        args.push('--', rel);
        const out = await runGit(repo, args);
        if (out.code !== 0 && !out.stdout) {
          sendJson(res, 200, { ok: false, repo: toPosix(repo), path: rel, error: out.stderr || out.error || 'git diff failed' }, method);
          return;
        }
        const raw = String(out.stdout || '');
        let untracked = false;
        if (!raw.trim()) {
          const tracked = await runGit(repo, ['ls-files', '--error-unmatch', '--', rel], 8000);
          untracked = tracked.code !== 0;
        }
        const diff = untracked ? '' : raw.slice(0, MAX_GIT_DIFF_CHARS);
        let additions = 0;
        let deletions = 0;
        for (const line of diff.split('\n')) {
          if (line.startsWith('+') && !line.startsWith('+++')) additions += 1;
          else if (line.startsWith('-') && !line.startsWith('---')) deletions += 1;
        }
        sendJson(
          res,
          200,
          {
            ok: true,
            repo: toPosix(repo),
            path: rel,
            diff,
            additions,
            deletions,
            untracked,
            truncated: !untracked && raw.length > MAX_GIT_DIFF_CHARS,
          },
          method,
        );
        return;
      }

      // ── skills ─────────────────────────────────────────────────────────
      // The registry merges the host layer with the viewing scope's layer
      // chain, and `cwd` selects project-rooted skills, so both routes pass the
      // request root (which already follows the live session's own cwd).
      if (pathname === '/skills' && (method === 'GET' || method === 'HEAD')) {
        const registry = skillsService;
        if (!registry || typeof registry.list !== 'function') {
          sendJson(
            res,
            200,
            { ok: true, available: false, reason: 'skill-registry-unavailable', skills: [] },
            method,
          );
          return;
        }
        let rows = [];
        try {
          rows = await registry.list({ cwd: root });
        } catch (error) {
          sendJson(
            res,
            200,
            { ok: true, available: false, reason: describeError(error), skills: [] },
            method,
          );
          return;
        }
        const skills = (Array.isArray(rows) ? rows : []).map(projectSkillSummary).filter((row) => row.name);
        sendJson(
          res,
          200,
          {
            ok: true,
            available: true,
            root: rootLabel(root),
            counts: {
              total: skills.length,
              modelInvocable: skills.filter((row) => row.modelInvocable).length,
              userInvocable: skills.filter((row) => row.userInvocable).length,
            },
            skills,
          },
          method,
        );
        return;
      }

      if (pathname === '/skills/detail' && (method === 'GET' || method === 'HEAD')) {
        const registry = skillsService;
        const name = typeof url.searchParams.get('name') === 'string' ? url.searchParams.get('name').trim() : '';
        if (!name) {
          sendJson(res, 200, { ok: false, error: 'skill-name-required' }, method);
          return;
        }
        if (!registry || typeof registry.get !== 'function') {
          sendJson(res, 200, { ok: false, error: 'skill-registry-unavailable' }, method);
          return;
        }
        let skill = null;
        try {
          skill = await registry.get(name, { cwd: root });
        } catch (error) {
          sendJson(res, 200, { ok: false, error: describeError(error) }, method);
          return;
        }
        if (!skill) {
          sendJson(res, 404, { ok: false, error: 'skill-not-found', name }, method);
          return;
        }
        sendJson(
          res,
          200,
          {
            ok: true,
            skill: Object.assign(projectSkillSummary(skill), { content: String(skill.content || '') }),
          },
          method,
        );
        return;
      }

      if (pathname === '/plugins' && (method === 'GET' || method === 'HEAD')) {
        const manager = pluginManagerService;
        if (!manager || typeof manager.listPlugins !== 'function') {
          sendJson(res, 200, { ok: true, available: false, reason: 'plugin-manager-unavailable', plugins: [], bundles: [] }, method);
          return;
        }
        const pluginsResult = await Promise.resolve()
          .then(() => manager.listPlugins())
          .catch(() => []);
        const bundlesResult = typeof manager.listBundles === 'function'
          ? await Promise.resolve().then(() => manager.listBundles()).catch(() => [])
          : [];
        const plugins = (Array.isArray(pluginsResult) ? pluginsResult : []).map((entry) => ({
          id: String(entry.entryId || ''),
          moduleName: String(entry.moduleName || ''),
          title: localizedText(entry.meta && entry.meta.title, String(entry.moduleName || '')),
          description: localizedText(entry.meta && entry.meta.description, ''),
          enabled: entry.enabled !== false,
          fiberPhase: entry.fiberPhase || null,
          readOnly: Boolean(entry.readOnlyReason),
          diagnostic: entry.diagnostic ? String(entry.diagnostic) : '',
        }));
        const bundles = (Array.isArray(bundlesResult) ? bundlesResult : []).map((bundle) => ({
          name: String(bundle.name || ''),
          title: localizedText(bundle.meta && bundle.meta.title, String(bundle.name || '')),
          description: String(bundle.description || localizedText(bundle.meta && bundle.meta.description, '')),
          version: bundle.version ? String(bundle.version) : '',
          official: Boolean(bundle.official),
          availability: String(bundle.availability || ''),
          enabled: Boolean(bundle.enabled),
          installed: Boolean(bundle.installed),
          removable: Boolean(bundle.removable),
          rows: Array.isArray(bundle.rows) ? bundle.rows.length : 0,
        }));
        sendJson(
          res,
          200,
          {
            ok: true,
            available: true,
            plugins,
            bundles,
            counts: {
              plugins: plugins.length,
              active: plugins.filter((row) => row.fiberPhase === 'active').length,
              bundles: bundles.length,
              bundlesEnabled: bundles.filter((row) => row.enabled).length,
            },
          },
          method,
        );
        return;
      }

      if (pathname === '/plugins/toggle' && method === 'POST') {
        const manager = pluginManagerService;
        const body = await readJsonBody(req);
        const id = body && body.id ? String(body.id) : '';
        const bundle = body && body.bundle ? String(body.bundle) : '';
        const enabled = Boolean(body && body.enabled);
        const setBundle = Boolean(bundle);
        if (!manager || !(setBundle ? typeof manager.setBundleEnabled === 'function' : typeof manager.setPluginEnabled === 'function') || (!setBundle && !id)) {
          sendJson(res, 200, { ok: false, error: 'plugin-manager-unavailable' }, method);
          return;
        }
        try {
          const result = setBundle ? await manager.setBundleEnabled(bundle, enabled) : await manager.setPluginEnabled(id, enabled);
          const failure = result && result.error ? describeError(result.error) : '';
          sendJson(
            res,
            200,
            {
              ok: !failure,
              target: setBundle ? bundle : id,
              kind: setBundle ? 'bundle' : 'plugin',
              enabled: result && typeof result.enabled === 'boolean' ? result.enabled : enabled,
              changed: Boolean(result && result.changed),
              application: result && result.application ? String(result.application) : '',
              error: failure,
            },
            method,
          );
        } catch (error) {
          sendJson(res, 200, { ok: false, error: describeError(error) }, method);
        }
        return;
      }

      // ── plugin installs ────────────────────────────────────────────────
      // The dialog first asks the manager whether a source is installable, so
      // a typo or a non-bundle package is reported before pnpm runs.
      if (pathname === '/plugins/inspect' && method === 'POST') {
        const manager = pluginManagerService;
        const body = await readJsonBody(req);
        const spec = body && typeof body.spec === 'string' ? body.spec.trim() : '';
        const registry = body && typeof body.registry === 'string' ? body.registry.trim() : '';
        if (!manager || typeof manager.inspect !== 'function') {
          sendJson(res, 200, { ok: false, error: 'plugin-manager-unavailable' }, method);
          return;
        }
        if (!spec) {
          sendJson(res, 200, { ok: false, error: 'spec-required' }, method);
          return;
        }
        try {
          const inspected = await manager.inspect(spec, registry ? { registry } : undefined);
          sendJson(res, 200, { ok: true, inspect: sanitizePluginInspect(inspected) }, method);
        } catch (error) {
          sendJson(res, 200, { ok: false, error: describeError(error) }, method);
        }
        return;
      }

      // Starting an install returns immediately; progress arrives through the
      // GET route below, because pnpm can run for minutes.
      if (pathname === '/plugins/install' && method === 'POST') {
        const manager = pluginManagerService;
        const body = await readJsonBody(req);
        const spec = body && typeof body.spec === 'string' ? body.spec.trim() : '';
        const registry = body && typeof body.registry === 'string' ? body.registry.trim() : '';
        const approvedBuilds = Array.isArray(body && body.approvedBuilds)
          ? body.approvedBuilds
              .filter((name) => typeof name === 'string' && name.trim())
              .map((name) => name.trim())
              .slice(0, 40)
          : [];
        const requestedId = body && typeof body.requestId === 'string' && /^[A-Za-z0-9._-]{1,80}$/.test(body.requestId)
          ? body.requestId
          : '';
        if (!manager || typeof manager.installBundle !== 'function') {
          sendJson(res, 200, { ok: false, error: 'plugin-manager-unavailable' }, method);
          return;
        }
        if (!spec) {
          sendJson(res, 200, { ok: false, error: 'spec-required' }, method);
          return;
        }
        let job = requestedId ? pluginInstallJobs.get(requestedId) : null;
        if (job && job.status !== 'running') job = null;
        if (!job) {
          const requestId = requestedId || `ui-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
          job = createPluginInstallJob(requestId, spec);
          pluginInstallJobs.set(requestId, job);
          trimPluginInstallJobs();
          const options = { requestId };
          if (registry) options.registry = registry;
          if (approvedBuilds.length) options.approvedBuilds = approvedBuilds;
          // The promise is deliberately detached: only its outcome lands in the
          // job, so a slow install never holds this response open.
          Promise.resolve()
            .then(() => manager.installBundle(spec, options))
            .then((result) => {
              job.result = sanitizePluginChangeResult(result);
              job.status = 'done';
              job.phase = '';
              job.finishedAt = Date.now();
              job.updatedAt = job.finishedAt;
            })
            .catch((error) => {
              job.error = describeError(error);
              job.status = 'done';
              job.phase = '';
              job.finishedAt = Date.now();
              job.updatedAt = job.finishedAt;
            })
            .then(() => trimPluginInstallJobs());
        }
        sendJson(res, 200, { ok: true, requestId: job.requestId, job: pluginInstallSnapshot(job) }, method);
        return;
      }

      if (pathname === '/plugins/install' && (method === 'GET' || method === 'HEAD')) {
        const requestId = (url.searchParams.get('request') || '').trim();
        const job = requestId ? pluginInstallJobs.get(requestId) : null;
        if (!job) {
          sendJson(res, 200, { ok: true, found: false, requestId, status: 'unknown' }, method);
          return;
        }
        sendJson(res, 200, { ok: true, found: true, requestId, job: pluginInstallSnapshot(job) }, method);
        return;
      }

      if (pathname === '/plugins/install/cancel' && method === 'POST') {
        const manager = pluginManagerService;
        const body = await readJsonBody(req);
        const requestId = body && typeof body.requestId === 'string' ? body.requestId.trim() : '';
        const job = requestId ? pluginInstallJobs.get(requestId) : null;
        if (!manager || typeof manager.cancelInstall !== 'function') {
          sendJson(res, 200, { ok: false, error: 'plugin-manager-unavailable' }, method);
          return;
        }
        if (!job || job.status !== 'running') {
          sendJson(res, 200, { ok: true, status: 'not-running' }, method);
          return;
        }
        try {
          const outcome = await manager.cancelInstall(requestId);
          job.cancelState = outcome && outcome.status ? String(outcome.status) : 'unknown';
          job.updatedAt = Date.now();
          sendJson(res, 200, { ok: true, status: job.cancelState }, method);
        } catch (error) {
          sendJson(res, 200, { ok: false, error: describeError(error) }, method);
        }
        return;
      }

      if (pathname === '/automations' && (method === 'GET' || method === 'HEAD')) {
        const scheduler = scheduleService;
        if (!scheduler || typeof scheduler.catalog !== 'function') {
          sendJson(res, 200, { ok: true, available: false, reason: 'schedule-unavailable', tasks: [] }, method);
          return;
        }
        try {
          const catalog = await scheduler.catalog();
          const tasks = (Array.isArray(catalog) ? catalog : []).map((task) => ({
            id: String(task.id || ''),
            kind: String(task.kind || ''),
            title: String(task.title || ''),
            prompt: String(task.prompt || '').slice(0, 240),
            status: String(task.status || ''),
            scheduledAt: task.scheduledAt || '',
            createdAt: task.createdAt || '',
            updatedAt: task.updatedAt || '',
            executionActive: Boolean(task.executionActive),
            target: task.target && task.target.kind ? String(task.target.kind) : '',
            targetSessionId: task.target && task.target.sessionId ? String(task.target.sessionId) : '',
            everySeconds: Number(task.everySeconds || 0),
            afterSeconds: Number(task.afterSeconds || 0),
            expression: String(task.expression || task.rrule || ''),
            time: String(task.time || ''),
            timeZone: String(task.timeZone || ''),
            weekdays: Array.isArray(task.weekdays) ? task.weekdays.slice(0, 7) : [],
            lastDeliveredAt: task.lastDelivery && task.lastDelivery.deliveredAt ? String(task.lastDelivery.deliveredAt) : '',
          }));
          sendJson(
            res,
            200,
            {
              ok: true,
              available: true,
              tasks,
              counts: {
                total: tasks.length,
                active: tasks.filter((row) => row.status === 'active').length,
                paused: tasks.filter((row) => row.status === 'paused').length,
                ended: tasks.filter((row) => row.status === 'ended').length,
              },
            },
            method,
          );
        } catch (error) {
          sendJson(res, 200, { ok: false, error: error && error.message ? String(error.message) : String(error) }, method);
        }
        return;
      }

      if (pathname === '/automations/run' && method === 'POST') {
        const scheduler = scheduleService;
        const body = await readJsonBody(req);
        const id = body && body.id ? String(body.id) : '';
        if (!scheduler || typeof scheduler.run !== 'function' || !id) {
          sendJson(res, 200, { ok: false, error: 'schedule-unavailable' }, method);
          return;
        }
        try {
          const result = await scheduler.run({ id });
          const code = result && result.code ? String(result.code) : '';
          sendJson(res, 200, { ok: !code, code, status: result && result.status ? String(result.status) : '' }, method);
        } catch (error) {
          sendJson(res, 200, { ok: false, error: error && error.message ? String(error.message) : String(error) }, method);
        }
        return;
      }

      if (pathname === '/automations/create' && method === 'POST') {
        const scheduler = scheduleService;
        const body = await readJsonBody(req);
        if (!scheduler || typeof scheduler.create !== 'function') {
          sendJson(res, 200, { ok: false, error: 'schedule-unavailable' }, method);
          return;
        }
        const request = automationRequest(body);
        if (request.error) {
          sendJson(res, 200, { ok: false, error: request.error }, method);
          return;
        }
        try {
          const task = await scheduler.create(request.value);
          sendJson(
            res,
            200,
            {
              ok: true,
              id: task && task.id ? String(task.id) : '',
              kind: task && task.kind ? String(task.kind) : '',
              status: task && task.status ? String(task.status) : '',
              scheduledAt: task && task.scheduledAt ? String(task.scheduledAt) : '',
            },
            method,
          );
        } catch (error) {
          sendJson(res, 200, { ok: false, error: describeError(error) }, method);
        }
        return;
      }

      if (pathname === '/automations/update' && method === 'POST') {
        const scheduler = scheduleService;
        const body = await readJsonBody(req);
        const id = body && body.id ? String(body.id) : '';
        const patch = body && body.patch && typeof body.patch === 'object' ? body.patch : null;
        if (!scheduler || typeof scheduler.edit !== 'function' || !id || !patch) {
          sendJson(res, 200, { ok: false, error: 'schedule-unavailable' }, method);
          return;
        }
        try {
          const request = { id, action: 'update', patch };
          if (body && body.expectedUpdatedAt) request.expectedUpdatedAt = String(body.expectedUpdatedAt);
          const result = await scheduler.edit(request);
          const code = result && result.code ? String(result.code) : '';
          sendJson(
            res,
            200,
            {
              ok: !code,
              id: result && result.id ? String(result.id) : id,
              code,
              status: result && result.status ? String(result.status) : '',
            },
            method,
          );
        } catch (error) {
          sendJson(res, 200, { ok: false, error: describeError(error) }, method);
        }
        return;
      }

      if (pathname === '/automations/delete' && method === 'POST') {
        const scheduler = scheduleService;
        const body = await readJsonBody(req);
        const id = body && body.id ? String(body.id) : '';
        if (!scheduler || typeof scheduler.edit !== 'function' || !id) {
          sendJson(res, 200, { ok: false, error: 'schedule-unavailable' }, method);
          return;
        }
        try {
          const result = await scheduler.edit({ id, action: 'delete' });
          const code = result && result.code ? String(result.code) : '';
          const deleted = Boolean(result && result.deleted);
          sendJson(res, 200, { ok: deleted && !code, id, code, deleted }, method);
        } catch (error) {
          sendJson(res, 200, { ok: false, error: describeError(error) }, method);
        }
        return;
      }

      if (pathname === '/automations/toggle' && method === 'POST') {
        const scheduler = scheduleService;
        const body = await readJsonBody(req);
        const id = body && body.id ? String(body.id) : '';
        const active = Boolean(body && body.active);
        if (!scheduler || typeof scheduler.edit !== 'function' || !id) {
          sendJson(res, 200, { ok: false, error: 'schedule-unavailable' }, method);
          return;
        }
        try {
          const result = await scheduler.edit({ id, action: 'update', patch: { active } });
          const code = result && result.code ? String(result.code) : '';
          sendJson(res, 200, { ok: !code, id, code, active }, method);
        } catch (error) {
          sendJson(res, 200, { ok: false, error: describeError(error) }, method);
        }
        return;
      }

      if (pathname === '/exec') {
        if (method !== 'POST') {
          sendJson(res, 405, { ok: false, error: 'method not allowed' }, method);
          return;
        }
        const body = await readJsonBody(req);
        const result = await handleExec(root, body);
        sendJson(res, 200, { ok: true, ...result }, method);
        return;
      }

      if (pathname === '/notifications' && (method === 'GET' || method === 'HEAD')) {
        sendJson(res, 200, { ok: true, ...notificationPayload() }, method);
        return;
      }

      if (pathname === '/notifications/read' && method === 'POST') {
        const body = await readJsonBody(req);
        if (body && body.all === true) {
          for (const item of notifications) item.read = true;
        } else if (body && typeof body.id === 'string') {
          const found = notifications.find((item) => item.id === body.id);
          if (found) found.read = true;
        }
        sendJson(res, 200, { ok: true, ...notificationPayload() }, method);
        return;
      }

      if (pathname === '/notifications/clear' && method === 'POST') {
        notifications.length = 0;
        seenNotifications.clear();
        notificationSeq = 0;
        sendJson(res, 200, { ok: true, ...notificationPayload() }, method);
        return;
      }

      sendJson(res, 404, { ok: false, error: 'not found' }, method);
    } catch (error) {
      sendJson(
        res,
        500,
        { ok: false, error: error && error.message ? String(error.message) : String(error) },
        req.method || 'GET',
      );
    }
  };
}

export function apply(ctx, rawConfig) {
  const config = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};

  ctx.inject(['workingDirectory'], (scoped) => {
    const directory = scoped.workingDirectory;
    if (directory && typeof directory.defaultDirectory === 'string' && directory.defaultDirectory) {
      sharedRoot = path.resolve(directory.defaultDirectory);
    }
  });

  ctx.inject(['sessionQuery'], (scoped) => {
    try {
      sessionQueryService = scoped.sessionQuery || null;
    } catch {
      sessionQueryService = null;
    }
  });

  // The one service that may admit a prompt into *another* session; the
  // number registry and the "@12" routing in the composer build on it.
  ctx.inject(['sessionController'], (scoped) => {
    try {
      sessionControllerService = scoped.sessionController || null;
    } catch {
      sessionControllerService = null;
    }
  });

  ctx.inject(['pluginManager'], (scoped) => {
    try {
      pluginManagerService = scoped.pluginManager || null;
    } catch {
      pluginManagerService = null;
    }
  });

  // The layered skills registry backs the SKILLS pane; it is optional because
  // a stripped profile may not mount it at all.
  ctx.inject(['skills'], (scoped) => {
    try {
      skillsService = scoped.skills || null;
    } catch {
      skillsService = null;
    }
  });

  ctx.inject(['schedule'], (scoped) => {
    try {
      scheduleService = scoped.schedule || null;
    } catch {
      scheduleService = null;
    }
  });

  // The durable workspace registry is what the sidebar calls a project; the
  // overview filter and the new-session picker reuse the same identity so a
  // renamed workspace is one project everywhere. Optional: stripped profiles
  // may not mount it, in which case the overview falls back to cwd buckets.
  ctx.inject(['workspaceRegistry'], (scoped) => {
    try {
      workspaceRegistryService = scoped.workspaceRegistry || null;
    } catch {
      workspaceRegistryService = null;
    }
  });

  // The plugin manager emits pnpm output and phase changes while an install
  // runs; the routes cannot await it, so cache both on the matching job.
  ctx.effect(() => {
    const offLog = ctx.on('plugin-manager/install-log', (chunk) => recordPluginInstallLog(chunk));
    const offState = ctx.on('plugin-manager/install-state', (progress) => recordPluginInstallState(progress));
    return () => {
      if (typeof offLog === 'function') offLog();
      if (typeof offState === 'function') offState();
    };
  }, 'dsh-ui-prototype: plugin install progress');

  ctx.effect(() => watchNotifications(ctx), 'dsh-ui-prototype: notifications');

  ctx.effect(() => {
    applyWindowOpacity(readAppearance().winOpacity);
    startWindowOpacityWatch();
    return () => {
      if (windowOpacityTimer) {
        clearInterval(windowOpacityTimer);
        windowOpacityTimer = null;
      }
    };
  }, 'dsh-ui-prototype: window opacity');

  ctx.inject(['webServer'], (scoped) => {
    scoped.effect(() => {
      const webServer = scoped.webServer;
      if (!webServer || typeof webServer.register !== 'function') return () => {};
      const dispose = webServer.register({
        kind: 'prefix',
        path: BASE_PATH,
        handler: createHandler((req) => rootForRequest(req, config)),
      });
      // Warm the overview scan in the background: it is the one route that can
      // take seconds on a big transcript store, and by the time the user opens
      // the overview panel the cache is usually ready.
      void Promise.resolve().then(() => overviewPayloadAsync('')).catch(() => {});
      disposeRoutes = dispose;
      pushNotification('info', '界面增强已启用', '状态栏、文件搜索、终端与通知已经就绪。');
      return () => {
        try {
          if (typeof dispose === 'function') dispose();
        } catch {
          // Route removal after a replaced Web server is best effort.
        }
        disposeRoutes = null;
      };
    }, 'dsh-ui-prototype: local API route');
  });
}

export const __testing = {
  createHandler,
  overviewPayload,
  overviewPayloadAsync,
  overviewReadTranscript,
  overviewListTranscripts,
  // Getters: the caches are declared in the module fragment that follows this
  // one, so they are still in their temporal dead zone while this object is
  // created.
  get OVERVIEW_PAYLOAD_CACHE() { return OVERVIEW_PAYLOAD_CACHE; },
  get OVERVIEW_TURN_CACHE() { return OVERVIEW_TURN_CACHE; },
  resolveRoot,
  rootForRequest,
  sanitizeAppearance,
  readAppearance,
  writeAppearance,
  applyWindowOpacity,
  loadWin32,
  appearanceFilePath,
  relativeToRoot,
  resolveInside,
  searchNames,
  searchContents,
  resolveShell,
  notificationPayload,
  pushNotification,
  runGit,
  resolveGitRoot,
  parsePorcelainZ,
  gitStatusLetter,
  localizedText,
  BASE_PATH,
};
// ── overview statistics ────────────────────────────────────────────────
// The cockpit is only worth showing when its numbers are real. This module
// reads the Host's own session transcripts (zstd-compressed JSONL event logs)
// and derives the per-session turn counts, the 30-day activity series, the
// project distribution and the depth buckets used by the Overview deck.
//
// Session transcripts are multi-frame zstd streams: each event is written as
// its own frame. Node's zstdDecompressSync only decodes the first frame, so we
// split on the frame magic and decompress each frame independently. The cache
// is keyed by mtime + size, which keeps a poll every few seconds cheap while
// still noticing a conversation that is actively growing.

const OVERVIEW_TURN_CACHE = new Map();
// One payload entry per scope ('' = every project), so switching the filter
// reuses the same transcript scan instead of rescanning the session root.
const OVERVIEW_PAYLOAD_CACHE = new Map();
const OVERVIEW_CACHE_MS = 15000;
const OVERVIEW_DAY_COUNT = 30;
const OVERVIEW_BUCKETS = [
  { key: '1-3', label: '1–3 轮', min: 1, max: 3 },
  { key: '4-10', label: '4–10 轮', min: 4, max: 10 },
  { key: '11-30', label: '11–30 轮', min: 11, max: 30 },
  { key: '30+', label: '30+ 轮', min: 31, max: Infinity },
];

function overviewHome() {
  return process.env.DSH_HOME || path.join(os.homedir(), '.dsh');
}

function overviewSessionsRoot() {
  return path.join(overviewHome(), 'sessions');
}

function overviewDayKey(value) {
  const date = new Date(Number(value) || 0);
  if (!Number.isFinite(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function overviewDayLabel(value) {
  const date = new Date(Number(value) || 0);
  if (!Number.isFinite(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${month}.${day}`;
}

function overviewProjectName(cwd) {
  const clean = String(cwd || '').replace(/\\/g, '/').replace(/\/+$/, '');
  if (!clean) return '未分组';
  const base = path.basename(clean);
  return base || clean;
}

// Paths from the workspace registry and from transcript headers may differ in
// separator style and drive-letter case on Windows; the key only needs to be
// stable inside this process.
function overviewPathKey(value) {
  const clean = String(value || '').replace(/\\/g, '/').replace(/\/+$/, '');
  if (!clean) return '';
  return process.platform === 'win32' ? clean.toLowerCase() : clean;
}

// Workspace membership is authoritative when the registry is mounted: the
// registry already filtered sessionIds by canonical cwd. The path index is the
// fallback for sessions created before the workspace was registered.
function overviewWorkspaceIndex() {
  const workspaces = [];
  const bySession = new Map();
  const byPath = new Map();
  const service = workspaceRegistryService;
  if (!service || typeof service.list !== 'function') return { workspaces, bySession, byPath };

  let rows = [];
  try {
    rows = service.list() || [];
  } catch {
    rows = [];
  }
  for (const row of rows) {
    if (!row || !row.id) continue;
    const workspace = {
      id: String(row.id),
      title: String(row.title || overviewProjectName(row.path || '')),
      path: String(row.path || ''),
      sessions: 0,
    };
    workspaces.push(workspace);
    const ids = Array.isArray(row.sessionIds) ? row.sessionIds : [];
    for (const sessionId of ids) bySession.set(String(sessionId), workspace);
    const key = overviewPathKey(row.path);
    if (key && !byPath.has(key)) byPath.set(key, workspace);
  }
  return { workspaces, bySession, byPath };
}

// Zstd frame magic: 28 B5 2F FD. Frames are independent, so a split on the
// magic is enough for the event logs DSH writes (the alternative, a streaming
// decoder, is not exposed by node:zlib).
function overviewZstdFrameSpans(buffer) {
  const starts = [];
  for (let index = 0; index + 3 < buffer.length; index += 1) {
    if (buffer[index] === 0x28 && buffer[index + 1] === 0xb5 && buffer[index + 2] === 0x2f && buffer[index + 3] === 0xfd) {
      starts.push(index);
    }
  }
  if (!starts.length) return [{ start: 0, end: buffer.length }];
  return starts.map((start, index) => ({ start, end: index + 1 < starts.length ? starts[index + 1] : buffer.length }));
}

// Message content blocks: only plain text blocks are part of the replay. A
// turn also carries reasoning and tool-call blocks, which the cockpit never
// shows, so a preview is a short, honest excerpt of what was said.
function overviewTextOf(blocks) {
  if (!Array.isArray(blocks)) return '';
  const parts = [];
  for (const block of blocks) {
    if (!block || block.type !== 'text' || typeof block.text !== 'string') continue;
    parts.push(block.text);
  }
  const text = parts.join('\n').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  return text.length > 280 ? `${text.slice(0, 280)}…` : text;
}

// A transcript only ever grows, so the scan keeps a cumulative state per file
// and parses just the frames appended since the last call. That matters because
// the transcript of the running conversation is the largest file in the store:
// re-reading and re-parsing it from byte zero every poll is what made the
// overview request cost half a second. Only the per-hour histogram is relative
// to the scan day, so it alone resets when the day rolls over.
function overviewEmptyState() {
  return {
    id: '',
    cwd: '',
    createdAt: 0,
    title: '',
    userMessages: 0,
    assistantMessages: 0,
    turns: 0,
    lastTime: 0,
    firstTime: 0,
    hours: new Array(24).fill(0),
    hoursDay: '',
    preview: [],
  };
}

function overviewAbsorb(state, text, scanDay) {
  if (state.hoursDay !== scanDay) {
    state.hours = new Array(24).fill(0);
    state.hoursDay = scanDay;
  }
  for (const line of text.split(/\n/)) {
    if (!line) continue;
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    if (!event || typeof event !== 'object') continue;
    const time = Number(event.time) || 0;
    if (time > state.lastTime) state.lastTime = time;
    if (!state.firstTime && time) state.firstTime = time;
    if (event.type === 'session') {
      const data = event.data || event;
      state.id = data.id ? String(data.id) : state.id;
      state.cwd = data.cwd ? String(data.cwd) : state.cwd;
      state.createdAt = Number(data.createdAt) || state.createdAt;
      continue;
    }
    if (event.type === 'session/title') {
      const data = event.data || {};
      if (data.title) state.title = String(data.title);
      continue;
    }
    if (event.type === 'user/message') {
      // DSH injects time / runtime / skill-catalog context as user-role
      // messages. They are not typed turns, and the conversation page never
      // renders them as a user message, so keep them out of the replay.
      const source = event.data && event.data.source;
      const kind = source && typeof source.kind === 'string' ? source.kind : '';
      if (kind && kind !== 'user') continue;
      state.userMessages += 1;
      const text = overviewTextOf(event.data && event.data.content);
      if (!text) continue;
      if (/^(Time sampled while preparing|Browser time zone for this request|Elapsed since the preceding model-visible)/.test(text)) continue;
      state.preview.push({ t: 'u', text, time });
    } else if (event.type === 'assistant/message') {
      state.assistantMessages += 1;
      if (time && overviewDayKey(time) === scanDay) {
        const hour = new Date(time).getHours();
        if (hour >= 0 && hour < 24) state.hours[hour] += 1;
      }
      const message = event.data && event.data.message;
      const text = overviewTextOf(message && message.content);
      if (text) state.preview.push({ t: 'a', text, time });
    } else if (event.type === 'turn/start') state.turns += 1;
  }
  state.turns = state.assistantMessages; // one model response = one turn in the charts
  if (state.preview.length > 10) state.preview = state.preview.slice(-10);
}

function overviewReadTranscript(file, knownStat) {
  let stat = knownStat;
  if (!stat) {
    try {
      stat = fs.statSync(file);
    } catch {
      return null;
    }
  }
  if (!stat.isFile()) return null;
  const cached = OVERVIEW_TURN_CACHE.get(file);
  // The per-hour histogram is relative to the scan day, so a transcript that
  // has not changed since midnight still needs one rescan to drop yesterday's
  // buckets.
  const scanDay = overviewDayKey(Date.now());
  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size && cached.day === scanDay) return cached.value;

  let state = cached && cached.state ? cached.state : null;
  let offset = cached && Number.isFinite(cached.offset) ? cached.offset : 0;
  // A truncated or rewritten file invalidates the cumulative state.
  if (!state || stat.size < offset) {
    state = overviewEmptyState();
    offset = 0;
  }

  let buffer = null;
  if (stat.size > offset) {
    const length = stat.size - offset;
    try {
      if (offset === 0) {
        buffer = fs.readFileSync(file);
      } else {
        const fd = fs.openSync(file, 'r');
        try {
          buffer = Buffer.allocUnsafe(length);
          const read = fs.readSync(fd, buffer, 0, length, offset);
          if (read < length) buffer = buffer.subarray(0, read);
        } finally {
          fs.closeSync(fd);
        }
      }
    } catch {
      return null;
    }
  }

  let nextOffset = offset;
  if (buffer && buffer.length) {
    const spans = overviewZstdFrameSpans(buffer);
    let consumed = 0;
    for (const span of spans) {
      let text;
      try {
        text = zlib.zstdDecompressSync(buffer.subarray(span.start, span.end)).toString('utf8');
      } catch {
        // A partially written trailing frame is normal while a turn is running;
        // keep the offset at its start so the next scan retries it.
        text = null;
      }
      if (text === null) {
        if (span.end === buffer.length) break;
        consumed = span.end;
        continue;
      }
      overviewAbsorb(state, text, scanDay);
      consumed = span.end;
    }
    nextOffset = offset + consumed;
  }

  const value = state.id || state.cwd ? state : null;
  OVERVIEW_TURN_CACHE.set(file, {
    mtimeMs: stat.mtimeMs,
    size: stat.size,
    value,
    day: scanDay,
    state,
    offset: nextOffset,
  });
  if (OVERVIEW_TURN_CACHE.size > 600) {
    const oldest = OVERVIEW_TURN_CACHE.keys().next().value;
    if (oldest) OVERVIEW_TURN_CACHE.delete(oldest);
  }
  return value;
}

function overviewListTranscripts() {
  const root = overviewSessionsRoot();
  let projects;
  try {
    projects = fs.readdirSync(root, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const project of projects) {
    if (!project.isDirectory()) continue;
    const projectDir = path.join(root, project.name);
    let sessions;
    try {
      sessions = fs.readdirSync(projectDir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const session of sessions) {
      if (!session.isDirectory()) continue;
      const file = path.join(projectDir, session.name, 'session.v4.jsonl.zstd');
      try {
        const stat = fs.statSync(file);
        if (stat.isFile()) files.push({ file, stat });
      } catch {
        // session directory without a transcript yet
      }
    }
  }
  return files;
}

function overviewPayload(projectId) {
  const now = Date.now();
  const scopeId = projectId ? String(projectId) : 'all';
  const cached = OVERVIEW_PAYLOAD_CACHE.get(scopeId);
  if (cached && now - cached.at < OVERVIEW_CACHE_MS) {
    return cached.data;
  }

  const index = overviewWorkspaceIndex();
  const sessions = overviewSessionRows(overviewListTranscripts(), index);
  return overviewAssemble(scopeId, now, index, sessions);
}

// One session row: the transcript state joined with its owning workspace.
function overviewSessionRow(stats, index, file) {
  const id = stats.id || path.basename(path.dirname(file));
  const cwd = stats.cwd || '';
  const owned = index.bySession.get(String(id)) || index.byPath.get(overviewPathKey(cwd)) || null;
  return {
    id,
    title: stats.title || id,
    cwd,
    projectId: owned ? owned.id : 'cwd:' + (overviewPathKey(cwd) || 'unknown'),
    project: owned ? owned.title : overviewProjectName(cwd),
    createdAt: stats.createdAt || stats.firstTime || 0,
    lastTime: stats.lastTime || stats.createdAt || 0,
    turns: stats.turns || 0,
    hours: Array.isArray(stats.hours) ? stats.hours : [],
    userMessages: stats.userMessages || 0,
    assistantMessages: stats.assistantMessages || 0,
    preview: Array.isArray(stats.preview) ? stats.preview : [],
  };
}

function overviewSessionRows(entries, index) {
  const sessions = [];
  for (const entry of entries) {
    const stats = overviewReadTranscript(entry.file, entry.stat);
    if (stats) sessions.push(overviewSessionRow(stats, index, entry.file));
  }
  return sessions;
}

// Everything after the transcripts are read: ordering, project roll-up, the
// 30-day series, the histogram and the 24h sparkline.
function overviewAssemble(scopeId, now, index, sessions) {
  sessions.sort((a, b) => (b.lastTime || 0) - (a.lastTime || 0));

  const projectMap = new Map();
  for (const workspace of index.workspaces) {
    projectMap.set(workspace.id, {
      id: workspace.id,
      name: workspace.title,
      path: workspace.path,
      sessions: 0,
      turns: 0,
    });
  }
  for (const session of sessions) {
    let row = projectMap.get(session.projectId);
    if (!row) {
      row = {
        id: session.projectId,
        name: session.project,
        path: session.cwd,
        sessions: 0,
        turns: 0,
      };
      projectMap.set(session.projectId, row);
    }
    row.sessions += 1;
    row.turns += session.turns;
  }
  const projects = [...projectMap.values()].sort(
    (a, b) => b.sessions - a.sessions || b.turns - a.turns || a.name.localeCompare(b.name),
  );
  const workspaces = index.workspaces.map((workspace) => ({
    ...workspace,
    sessions: projectMap.has(workspace.id) ? projectMap.get(workspace.id).sessions : 0,
  }));

  const scoped = scopeId === 'all' ? sessions : sessions.filter((session) => session.projectId === scopeId);

  const today = overviewDayKey(now);
  const days = [];
  const dayMap = new Map();
  for (let offset = OVERVIEW_DAY_COUNT - 1; offset >= 0; offset -= 1) {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - offset);
    const key = overviewDayKey(date.getTime());
    const row = { key, label: overviewDayLabel(date.getTime()), turns: 0, sessions: 0 };
    days.push(row);
    dayMap.set(key, row);
  }

  let totalTurns = 0;
  let todayUpdated = 0;
  let todayTurns = 0;
  for (const session of scoped) {
    totalTurns += session.turns;
    if (overviewDayKey(session.lastTime) === today) todayUpdated += 1;
    if (overviewDayKey(session.createdAt) === today && session.turns === 0) todayUpdated += 1;
    if (!session.lastTime) continue;
    const row = dayMap.get(overviewDayKey(session.lastTime));
    if (row) {
      row.turns += session.turns;
      row.sessions += 1;
      if (overviewDayKey(session.lastTime) === today) todayTurns += session.turns;
    }
  }

  const buckets = OVERVIEW_BUCKETS.map((bucket) => ({ ...bucket, sessions: 0, turns: 0 }));
  for (const session of scoped) {
    const bucket = buckets.find((item) => session.turns >= item.min && session.turns <= item.max) || buckets[buckets.length - 1];
    bucket.sessions += 1;
    bucket.turns += session.turns;
  }

  const peak = days.reduce((value, row) => Math.max(value, row.turns), 0);

  // 24h sparkline: only sessions touched today contribute, because every other
  // session's buckets belong to an earlier scan day.
  const turnHours = new Array(24).fill(0);
  for (const session of scoped) {
    if (!Array.isArray(session.hours) || !session.hours.length) continue;
    if (overviewDayKey(session.lastTime) !== today) continue;
    for (let hour = 0; hour < 24; hour += 1) turnHours[hour] += Number(session.hours[hour]) || 0;
  }

  const payload = {
    generatedAt: now,
    today,
    scope: { id: scopeId, sessions: scoped.length },
    totalSessions: scoped.length,
    totalTurns,
    todayUpdated,
    todayTurns,
    turnHours,
    peak,
    days,
    projects,
    workspaces,
    buckets,
    sessions: scoped.slice(0, 120),
  };
  OVERVIEW_PAYLOAD_CACHE.set(scopeId, { at: now, data: payload });
  if (OVERVIEW_PAYLOAD_CACHE.size > 24) {
    const oldest = OVERVIEW_PAYLOAD_CACHE.keys().next().value;
    if (oldest !== undefined) OVERVIEW_PAYLOAD_CACHE.delete(oldest);
  }
  return payload;
}

// Async scan for the HTTP route. The first request after a start (or after a
// midnight rollover) has to read every transcript, which is seconds of work on
// a big store; yielding every few files keeps the Host answering other calls
// instead of freezing all of them behind one scan.
const OVERVIEW_FLIGHTS = new Map();
function overviewPayloadAsync(projectId) {
  const scopeId = projectId ? String(projectId) : 'all';
  const now = Date.now();
  const cached = OVERVIEW_PAYLOAD_CACHE.get(scopeId);
  if (cached && now - cached.at < OVERVIEW_CACHE_MS) return Promise.resolve(cached.data);
  const flying = OVERVIEW_FLIGHTS.get(scopeId);
  if (flying) return flying;
  const flight = (async () => {
    const index = overviewWorkspaceIndex();
    const sessions = [];
    const entries = overviewListTranscripts();
    let sliceAt = performance.now();
    for (const entry of entries) {
      const stats = overviewReadTranscript(entry.file, entry.stat);
      if (stats) sessions.push(overviewSessionRow(stats, index, entry.file));
      if (performance.now() - sliceAt > 6) {
        await new Promise((resolve) => setImmediate(resolve));
        sliceAt = performance.now();
      }
    }
    return overviewAssemble(scopeId, Date.now(), index, sessions);
  })();
  OVERVIEW_FLIGHTS.set(scopeId, flight);
  const clear = () => { if (OVERVIEW_FLIGHTS.get(scopeId) === flight) OVERVIEW_FLIGHTS.delete(scopeId); };
  flight.then(clear, clear);
  return flight;
}
