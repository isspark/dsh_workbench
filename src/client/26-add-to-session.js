    // ── add files / selected text to a conversation ───────────────────
    let workbenchToastTimer = null;

    function workbenchService(name) {
      try {
        return appCtx && typeof appCtx.get === 'function' ? appCtx.get(name) : null;
      } catch {
        return null;
      }
    }

    function showWorkbenchToast(text, kind) {
      if (!text) return;
      store.patch({ toast: { text: String(text), kind: kind || 'info' } });
      if (workbenchToastTimer) clearTimeout(workbenchToastTimer);
      workbenchToastTimer = setTimeout(() => {
        workbenchToastTimer = null;
        if (store.state.toast) store.patch({ toast: null });
      }, 3600);
    }

    function sessionPickerRows() {
      const sessions = workbenchService('sessions');
      const list = sessions && sessions.list;
      let snapshot = null;
      try {
        snapshot = list && typeof list.getSnapshot === 'function' ? list.getSnapshot() : null;
      } catch {
        snapshot = null;
      }
      const byId = snapshot && snapshot.byId && typeof snapshot.byId === 'object' ? snapshot.byId : {};
      const ids = snapshot && Array.isArray(snapshot.ids) ? snapshot.ids : Object.keys(byId);
      const rows = [];
      for (const id of ids) {
        const row = byId[id];
        if (!row) continue;
        const title = row.title ? String(row.title).trim() : '';
        if (!title) continue;
        rows.push({
          id: String(id),
          title,
          cwd: row.cwd ? basename(String(row.cwd)) : '',
          workspaceId: row.workspaceId ? String(row.workspaceId) : '',
          time: Number(row.updatedAt) || 0,
        });
      }
      rows.sort((left, right) => right.time - left.time);
      return rows;
    }

    function pickerWorkspaceId() {
      const live = store.state.live || {};
      const sessions = workbenchService('sessions');
      try {
        const snapshot = sessions && sessions.list && typeof sessions.list.getSnapshot === 'function'
          ? sessions.list.getSnapshot()
          : null;
        const byId = snapshot && snapshot.byId ? snapshot.byId : {};
        const liveRow = live.sessionId ? byId[live.sessionId] : null;
        if (liveRow && liveRow.workspaceId) return String(liveRow.workspaceId);
        const activeRow = Object.keys(byId)
          .map((id) => byId[id])
          .find((row) => row && row.retainedBy && (row.retainedBy.mainView || 0) > 0);
        if (activeRow && activeRow.workspaceId) return String(activeRow.workspaceId);
      } catch {
        // Fall through to no workspace: startSession accepts undefined.
      }
      return '';
    }

    function fileMention(path, isDir) {
      const value = toSlashes(String(path || '')).replace(/^\.\//, '');
      const mention = isDir ? `${value.replace(/\/+$/, '')}/` : value;
      return /[\s"]/.test(mention) ? `@"${mention}"` : `@${mention}`;
    }

    function filePrompt(path, isDir) {
      return `${fileMention(path, isDir)}\n\n`;
    }

    function selectionRangeLabel(selection) {
      const from = Number(selection.from) || 0;
      const to = Number(selection.to) || 0;
      if (!from) return '';
      if (from === to) return tr('selectionRangeLine').replace('{from}', String(from));
      return tr('selectionRangeLines').replace('{from}', String(from)).replace('{to}', String(to || from));
    }

    function selectionPrompt(selection) {
      const lines = Array.isArray(selection.lines) ? selection.lines.slice(0, 60) : [];
      const head = `> ${tr('selectionQuoteIntro')
        .replace('{path}', selection.path || '')
        .replace('{range}', selectionRangeLabel(selection))}`;
      const none = lines.length ? lines : [''];
      const body = none.map((line) => `> ${line === '' ? ' ' : line}`).join('\n');
      return `${head}\n${body}\n\n`;
    }

    function openFileMenu(entry, event) {
      if (!entry || !entry.path) return;
      if (event && typeof event.preventDefault === 'function') event.preventDefault();
      if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
      const x = event && Number.isFinite(event.clientX) ? event.clientX : 0;
      const y = event && Number.isFinite(event.clientY) ? event.clientY : 0;
      store.patch({
        fileMenu: {
          x,
          y,
          path: entry.path,
          name: entry.name || basename(entry.path),
          dir: Boolean(entry.dir),
        },
      });
    }

    function closeFileMenu() {
      if (store.state.fileMenu) store.patch({ fileMenu: null });
    }

    function openSessionPicker(payload) {
      const prompt = payload.quote ? selectionPrompt(payload.quote) : filePrompt(payload.path, payload.dir);
      store.patch({
        fileMenu: null,
        selectionBar: null,
        sessionPicker: {
          prompt,
          path: payload.path,
          dir: Boolean(payload.dir),
          quote: payload.quote || null,
          rows: sessionPickerRows(),
          query: '',
          busy: '',
          error: '',
        },
      });
    }

    function closeSessionPicker() {
      if (store.state.sessionPicker) store.patch({ sessionPicker: null });
    }

    function setSessionPickerQuery(query) {
      const picker = store.state.sessionPicker;
      if (!picker) return;
      store.patch({ sessionPicker: Object.assign({}, picker, { query: String(query || '') }) });
    }

    function filteredPickerRows(picker) {
      const rows = picker && Array.isArray(picker.rows) ? picker.rows : [];
      const query = String((picker && picker.query) || '').trim().toLowerCase();
      if (!query) return rows;
      return rows.filter(
        (row) => row.title.toLowerCase().indexOf(query) >= 0 || row.cwd.toLowerCase().indexOf(query) >= 0,
      );
    }

    function sessionBindingOf(sessionId) {
      const sessions = workbenchService('sessions');
      if (!sessions || typeof sessions.binding !== 'function') return undefined;
      try {
        return sessions.binding(sessionId);
      } catch {
        return undefined;
      }
    }

    // Appends to the target session composer instead of sending immediately: the
    // user reviews and submits. A session that is not retained yet has to be
    // opened first (openSession retains it), then its binding appears.
    async function appendToSessionDraft(sessionId, prompt) {
      const conversation = workbenchService('conversation');
      const input = conversation && conversation.input;
      if (!input || typeof input.requestDraftInitialization !== 'function') {
        throw new Error(tr('addToSessionUnavailable'));
      }
      let binding = sessionBindingOf(sessionId);
      if (!binding) {
        const workspace = workbenchService('uiWorkspace');
        if (workspace && typeof workspace.openSession === 'function') {
          try {
            workspace.openSession(sessionId);
          } catch {
            // Binding polling below reports the real failure.
          }
        }
        for (let attempt = 0; attempt < 60 && !binding; attempt += 1) {
          await new Promise((resolve) => setTimeout(resolve, 50));
          binding = sessionBindingOf(sessionId);
        }
      }
      if (!binding) throw new Error(tr('addToSessionTimeout'));
      const result = input.requestDraftInitialization(binding, { prompt, whenDraftExists: 'append' });
      if (result === 'blocked') throw new Error(tr('addToSessionBlocked'));
      return result;
    }

    async function startSessionWithPrompt(prompt) {
      const workspace = workbenchService('uiWorkspace');
      if (!workspace || typeof workspace.startSession !== 'function') {
        throw new Error(tr('addToSessionUnavailable'));
      }
      await workspace.startSession(pickerWorkspaceId() || undefined, { prompt, clearPreviousDraft: true });
    }

    function pickerBusy(busy) {
      const picker = store.state.sessionPicker;
      if (!picker) return;
      store.patch({ sessionPicker: Object.assign({}, picker, { busy: busy || '', error: '' }) });
    }

    function pickerFailed(error) {
      const message = error && error.message ? String(error.message) : String(error || '');
      const picker = store.state.sessionPicker;
      if (picker) {
        store.patch({ sessionPicker: Object.assign({}, picker, { busy: '', error: message || tr('addToSessionFailed') }) });
      } else {
        showWorkbenchToast(message || tr('addToSessionFailed'), 'error');
      }
    }

    async function pickSessionForFile(sessionId) {
      const picker = store.state.sessionPicker;
      if (!picker || picker.busy) return;
      pickerBusy(sessionId);
      try {
        await appendToSessionDraft(sessionId, picker.prompt);
        store.patch({ sessionPicker: null });
        showWorkbenchToast(tr('toastDraftAdded'));
      } catch (error) {
        pickerFailed(error);
      }
    }

    async function pickNewSessionForPicker() {
      const picker = store.state.sessionPicker;
      if (!picker || picker.busy) return;
      pickerBusy('new');
      try {
        await startSessionWithPrompt(picker.prompt);
        store.patch({ sessionPicker: null });
        showWorkbenchToast(tr('toastSessionCreated'));
      } catch (error) {
        pickerFailed(error);
      }
    }

    async function newSessionWithFile(entry) {
      closeFileMenu();
      try {
        await startSessionWithPrompt(filePrompt(entry.path, entry.dir));
        showWorkbenchToast(tr('toastSessionCreated'));
      } catch (error) {
        showWorkbenchToast(error && error.message ? error.message : tr('addToSessionFailed'), 'error');
      }
    }

    async function newSessionWithSelection(selection) {
      store.patch({ selectionBar: null });
      try {
        await startSessionWithPrompt(selectionPrompt(selection));
        showWorkbenchToast(tr('toastSessionCreated'));
      } catch (error) {
        showWorkbenchToast(error && error.message ? error.message : tr('addToSessionFailed'), 'error');
      }
    }

    function selectionLineOf(node) {
      let element = node && node.nodeType === 3 ? node.parentElement : node;
      while (element && element !== document.body) {
        if (element.classList && element.classList.contains('dshx-pv-row')) {
          const ln = element.querySelector('.dshx-pv-ln');
          const value = ln && ln.textContent ? parseInt(ln.textContent, 10) : NaN;
          return Number.isFinite(value) ? value : 0;
        }
        element = element.parentElement;
      }
      return 0;
    }

    // Turns a text selection inside a file/diff surface into a small floating
    // action bar. The selection snapshot (text + line range) is stored so the
    // buttons keep working after the selection collapses on click.
    function captureSelectionBar() {
      const selection = window.getSelection();
      const state = store.state;
      const clear = () => {
        if (state.selectionBar) store.patch({ selectionBar: null });
      };
      if (!selection || selection.isCollapsed || !selection.rangeCount) return clear();
      const range = selection.getRangeAt(0);
      const code = document.querySelector('[data-dshx-code]');
      if (!code || !code.contains(range.commonAncestorContainer)) return clear();
      const tab = activeTabEntry();
      if (!tab || (tab.kind !== 'file' && tab.kind !== 'diff')) return clear();
      const text = selection.toString();
      if (!text.trim()) return clear();
      const from = selectionLineOf(range.startContainer);
      const to = selectionLineOf(range.endContainer) || from;
      let box = null;
      try {
        box = range.getBoundingClientRect();
      } catch {
        box = null;
      }
      if (!box || (!box.width && !box.height)) return clear();
      const width = 200;
      const height = 34;
      const viewWidth = window.innerWidth || 1200;
      store.patch({
        selectionBar: {
          x: Math.max(8, Math.min(box.left + box.width / 2 - width / 2, viewWidth - width - 8)),
          y: Math.max(8, box.top - height - 8),
          path: (tab.payload && tab.payload.path) || tab.title || '',
          from,
          to,
          lines: text.replace(/\r\n/g, '\n').split('\n'),
        },
      });
    }

    function FileContextMenu() {
      useStore();
      useLocaleRevision();
      const menu = store.state.fileMenu;
      if (!menu) return null;
      const viewWidth = window.innerWidth || 1200;
      const viewHeight = window.innerHeight || 800;
      const menuHeight = 100;
      const menuWidth = 216;
      // Flip above the cursor when there is not enough room below it so the
      // menu never gets clipped by the window bottom edge.
      const top = menu.y + menuHeight <= viewHeight - 8 ? menu.y : Math.max(8, menu.y - menuHeight);
      const style = {
        left: Math.max(8, Math.min(menu.x, viewWidth - menuWidth)),
        top: Math.max(8, Math.min(top, viewHeight - menuHeight - 8)),
      };
      return h(
        'div',
        { className: 'dshx-file-menu', 'data-dshx-file-menu': 'on', role: 'menu', style },
        h('div', { className: 'dshx-file-menu-head', title: menu.path }, menu.name),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-file-menu-item',
            role: 'menuitem',
            onClick: () => openSessionPicker({ path: menu.path, dir: menu.dir }),
          },
          tr('fileMenuAddToSession'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-file-menu-item',
            role: 'menuitem',
            onClick: () => {
              void newSessionWithFile({ path: menu.path, dir: menu.dir });
            },
          },
          tr('fileMenuNewSession'),
        ),
      );
    }

    function SessionPickerDialog() {
      useStore();
      useLocaleRevision();
      const picker = store.state.sessionPicker;
      if (!picker) return null;
      const rows = filteredPickerRows(picker);
      const footer = [
        h(
          'button',
          {
            key: 'new',
            type: 'button',
            className: 'dshx-btn dshx-btn-primary',
            disabled: Boolean(picker.busy),
            onClick: () => {
              void pickNewSessionForPicker();
            },
          },
          picker.busy === 'new' ? tr('sessionPickerBusy') : tr('sessionPickerNew'),
        ),
        h('button', { key: 'cancel', type: 'button', className: 'dshx-btn', onClick: closeSessionPicker }, tr('close')),
      ];
      const body = [
        h(
          'div',
          { key: 'search', className: 'dshx-files-search' },
          icon('search', 13),
          h('input', {
            className: 'dshx-files-search-input',
            type: 'text',
            value: picker.query,
            placeholder: tr('sessionPickerSearch'),
            onChange: (event) => setSessionPickerQuery(event.target.value),
            autoFocus: true,
          }),
        ),
        picker.error ? h('div', { key: 'error', className: 'dshx-empty dshx-empty-error' }, picker.error) : null,
        h(
          'div',
          { key: 'list', className: 'dshx-session-picker-list' },
          rows.length
            ? rows.slice(0, 100).map((row) =>
                h(
                  'button',
                  {
                    key: row.id,
                    type: 'button',
                    className: 'dshx-session-picker-row' + (picker.busy === row.id ? ' is-busy' : ''),
                    disabled: Boolean(picker.busy),
                    onClick: () => {
                      void pickSessionForFile(row.id);
                    },
                  },
                  h('span', { className: 'dshx-session-picker-title' }, row.title),
                  h('span', { className: 'dshx-session-picker-sub' }, row.cwd || row.id),
                ),
              )
            : h('div', { className: 'dshx-empty' }, tr('sessionPickerEmpty')),
        ),
      ];
      return h(ModalShell, {
        title: tr('sessionPickerTitle'),
        subtitle: picker.quote ? tr('sessionPickerSubQuote') : tr('sessionPickerSubFile'),
        labelledBy: 'dshx-session-picker',
        onClose: closeSessionPicker,
        footer,
        children: body,
      });
    }

    function SelectionBar() {
      useStore();
      useLocaleRevision();
      const bar = store.state.selectionBar;
      if (!bar) return null;
      return h(
        'div',
        {
          className: 'dshx-selection-bar',
          'data-dshx-selection-bar': 'on',
          role: 'toolbar',
          'aria-label': tr('selectionToolbarLabel'),
          style: { left: bar.x, top: bar.y },
          onMouseDown: (event) => event.preventDefault(),
        },
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-selection-btn is-primary',
            onClick: () => {
              void newSessionWithSelection(bar);
            },
          },
          tr('selectionAsk'),
        ),
        h('span', { className: 'dshx-selection-sep', 'aria-hidden': 'true' }),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-selection-btn',
            onClick: () => openSessionPicker({ path: bar.path, dir: false, quote: bar }),
          },
          tr('selectionAdd'),
        ),
      );
    }

    function WorkbenchToast() {
      useStore();
      const toast = store.state.toast;
      if (!toast) return null;
      return h(
        'div',
        { className: 'dshx-toast' + (toast.kind === 'error' ? ' is-error' : ''), role: 'status' },
        toast.text,
      );
    }

    async function sideCreateWorkspace() {
      const ui = sideUiWorkspace();
      const workspaces = sideWorkspaces();
      if (!ui || typeof ui.pickDirectory !== 'function' || !workspaces || typeof workspaces.create !== 'function') {
        return;
      }
      try {
        const dir = await ui.pickDirectory();
        if (!dir) return;
        const view = await workspaces.create({ path: dir });
        if (view && view.workspaceId) sideOpenWorkspace(view.workspaceId);
      } catch (error) {
        sideNotice(error);
      }
    }

    async function sideArchiveSession(sessionId) {
      const service = sideUiWorkspace();
      if (!service || typeof service.archiveSession !== 'function') return;
      try {
        await service.archiveSession(sessionId, { stopActivity: true });
      } catch (error) {
        sideNotice(error);
      }
    }

    async function sideUnarchiveSession(sessionId) {
      const service = sideUiWorkspace();
      if (!service || typeof service.unarchiveSession !== 'function') return;
      try {
        await service.unarchiveSession(sessionId);
      } catch (error) {
        sideNotice(error);
      }
    }

    async function sideRenameSession(sessionId, title) {
      const service = clientService('sessions');
      const binding =
        service && typeof service.binding === 'function' ? service.binding(sessionId) : null;
      const session = binding && binding.session ? binding.session : null;
      if (!session || typeof session.rename !== 'function') {
        sideNotice(new Error(tr('sideActionFailed')));
        return;
      }
      try {
        await session.rename(title);
      } catch (error) {
        sideNotice(error);
      }
    }

