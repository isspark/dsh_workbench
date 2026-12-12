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

