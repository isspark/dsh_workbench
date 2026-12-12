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

