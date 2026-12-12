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
