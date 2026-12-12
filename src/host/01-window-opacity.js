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

