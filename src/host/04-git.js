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

