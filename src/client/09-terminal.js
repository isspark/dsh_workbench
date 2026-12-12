    // ── terminal ───────────────────────────────────────────────────────
    function displayCwd(cwd) {
      const meta = store.state.meta;
      if (!cwd) return meta ? meta.rootLabel : '~';
      return displayPath(meta ? meta.root : '', cwd);
    }

    function pushLine(term, type, text) {
      term.lines.push({ type, text: String(text) });
      if (term.lines.length > 800) term.lines.splice(0, term.lines.length - 800);
    }

    function createTerminal() {
      const seq = store.state.termSeq + 1;
      const meta = store.state.meta;
      const id = `t${Date.now().toString(36)}${seq}`;
      const term = {
        id,
        title: `${tr('terminalTitle')} ${seq}`,
        cwd: meta ? meta.root : null,
        lines: [],
        busy: false,
        history: [],
      };
      pushLine(term, 'muted', tr('terminalWelcome'));
      pushLine(term, 'muted', tr('terminalWelcomeHint'));
      store.patch({
        termSeq: seq,
        terminals: [...store.state.terminals, term],
        activeTerminal: id,
      });
      return term;
    }

    function ensureTerminal() {
      if (store.state.terminals.length === 0) createTerminal();
    }

    function openTerminal(open) {
      const next = typeof open === 'boolean' ? open : !store.state.terminalOpen;
      if (next) ensureTerminal();
      const terminals = store.state.terminals;
      const active =
        store.state.activeTerminal && terminals.some((term) => term.id === store.state.activeTerminal)
          ? store.state.activeTerminal
          : terminals.length > 0
            ? terminals[terminals.length - 1].id
            : null;
      store.patch({ terminalOpen: next, activeTerminal: active });
    }

    function selectTerminal(id) {
      store.patch({ activeTerminal: id });
    }

    function closeTerminal(id) {
      const terminals = store.state.terminals.filter((term) => term.id !== id);
      if (terminals.length === 0) {
        store.patch({ terminals: [], activeTerminal: null, terminalOpen: false });
        return;
      }
      const active =
        store.state.activeTerminal === id ? terminals[terminals.length - 1].id : store.state.activeTerminal;
      store.patch({ terminals, activeTerminal: active });
    }

    function clearTerminal() {
      const term = activeTerminal();
      if (!term) return;
      term.lines = [];
      store.patch({});
    }

    function activeTerminal() {
      const state = store.state;
      return state.terminals.find((term) => term.id === state.activeTerminal) || null;
    }

    async function submitCommand(raw) {
      const term = activeTerminal();
      if (!term) return;
      const command = String(raw || '').trim();
      if (!command) return;
      term.history.push(command);
      if (term.history.length > 60) term.history.shift();
      pushLine(term, 'cmd', command);
      store.patch({});

      if (command === 'clear' || command === 'cls') {
        term.lines = [];
        store.patch({});
        return;
      }
      if (command === 'help') {
        [tr('terminalHelp1'), tr('terminalHelp2'), tr('terminalHelp3'), tr('terminalHelp4')].forEach(
          (line) => pushLine(term, 'muted', line),
        );
        store.patch({});
        return;
      }
      if (command === 'pwd') {
        pushLine(term, 'out', displayCwd(term.cwd));
        store.patch({});
        return;
      }

      term.busy = true;
      store.patch({});
      try {
        const data = await api('/exec', {
          method: 'POST',
          body: JSON.stringify({ command, cwd: term.cwd || undefined }),
        });
        if (typeof data.cwd === 'string' && data.cwd) term.cwd = data.cwd;
        const output = typeof data.output === 'string' ? data.output : '';
        if (output) {
          output.split('\n').forEach((line) => pushLine(term, 'out', line));
        }
        if (data.timedOut) {
          pushLine(term, 'fail', tr('terminalTimedOut'));
        } else if (typeof data.code === 'number' && data.code !== 0) {
          pushLine(term, 'muted', `${tr('terminalExitCode')} ${data.code}`);
        }
      } catch (error) {
        pushLine(term, 'fail', `${tr('terminalFailed')}: ${error && error.message ? error.message : error}`);
      } finally {
        term.busy = false;
        store.patch({});
      }
    }

