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

