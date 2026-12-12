    // ── content tabs ───────────────────────────────────────────────────
    // The main slot renders exactly one keyed panel at a time. A tab is a
    // small index entry over that slot: it remembers which panel key it wants
    // and its payload, and activating a tab re-selects the panel and loads the
    // payload into that panel's data slot.
    let tabSeq = 0;
    let lastLiveSessionId = '';

    function nextTabId() {
      tabSeq += 1;
      return `tab-${tabSeq}`;
    }

    function tabsSnapshot() {
      return store.state.tabs || [];
    }

    function findTab(predicate) {
      const list = tabsSnapshot();
      for (let index = 0; index < list.length; index += 1) {
        if (predicate(list[index], index)) return list[index];
      }
      return null;
    }

    function findTabByKey(key) {
      return findTab((tab) => tab.key === key);
    }

    function patchTab(id, next) {
      store.patch({
        tabs: tabsSnapshot().map((tab) => (tab.id === id ? Object.assign({}, tab, next) : tab)),
      });
    }

    function activeTabEntry() {
      const id = store.state.activeTabId;
      if (!id) return null;
      return findTab((tab) => tab.id === id);
    }

    function tabPanelKey(tab) {
      if (!tab) return null;
      if (tab.kind === 'file') return PANEL_FILE;
      if (tab.kind === 'diff') return PANEL_DIFF;
      if (tab.kind === 'plugin' || tab.kind === 'plugins') return PANEL_PLUGINS;
      if (tab.kind === 'automation' || tab.kind === 'automations') return PANEL_AUTOMATIONS;
      if (tab.kind === 'overview') return PANEL_OVERVIEW;
      if (tab.kind === 'skills' || tab.kind === 'skill') return PANEL_SKILLS;
      return null;
    }

    function sessionTabTitle(sessionId) {
      const live = store.state.live || {};
      const rows = Array.isArray(live.list) ? live.list : [];
      for (let index = 0; index < rows.length; index += 1) {
        if (rows[index] && rows[index].id === sessionId && rows[index].title) return rows[index].title;
      }
      if (live.sessionId === sessionId && live.activeTitle) return live.activeTitle;
      return tr('tabSession');
    }

    function activeSessionTabTitle() {
      const live = store.state.live || {};
      return live.activeTitle || sessionTabTitle(live.sessionId) || tr('tabSession');
    }

    // Create the conversation tab for the session in view without switching to
    // it. Every non-session tab keeps one around so closing tabs always has a
    // way back to the conversation.
    function ensureSessionTabBackground() {
      const live = store.state.live || {};
      const sessionId = live.sessionId || lastLiveSessionId;
      if (!sessionId) return '';
      const key = `session:${sessionId}`;
      const existing = findTabByKey(key);
      if (existing) return existing.id;
      const created = {
        id: nextTabId(),
        kind: 'session',
        key,
        title: sessionTabTitle(sessionId) || activeSessionTabTitle(),
        payload: { sessionId },
        data: null,
      };
      store.patch({ tabs: tabsSnapshot().concat([created]) });
      return created.id;
    }

    function ensureConversationHost() {
      // The conversation panel must stay mounted. Replacing it in the layout
      // throws the chat timeline away and remounting a long session takes
      // roughly 0.6s (user visible as 1-2s). Tab panels now paint over the
      // conversation instead of swapping the main panel, so all our own
      // switches just have to make sure the layout still points at it.
      let activePanelId = null;
      try {
        const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
        const snapshot =
          layout && layout.panelInfo && typeof layout.panelInfo.getSnapshot === 'function'
            ? layout.panelInfo.getSnapshot()
            : null;
        if (snapshot) activePanelId = snapshot.activePanelId;
      } catch {
        activePanelId = null;
      }
      if (activePanelId !== null && activePanelId !== undefined) selectPanel(null);
    }

    function applyTab(tab) {
      if (!tab) return;
      if (tab.kind === 'session') {
        const targetId = tab.payload && tab.payload.sessionId;
        const liveId = store.state.live && store.state.live.sessionId;
        store.patch({ sbPane: 'sessions', tabsBlank: false });
        ensureConversationHost();
        // Re-opening the session that is already in view would ask the workspace
        // for a fresh view (and can disturb panes), so only switch when needed.
        if (targetId && targetId !== liveId) workspaceOpenSession(targetId);
        return;
      }
      if (tab.kind === 'file') {
        store.patch({ sbPane: 'files' });
        ensureConversationHost();
        void loadFileTab(tab.id);
        return;
      }
      if (tab.kind === 'diff') {
        store.patch({ sbPane: 'files' });
        ensureConversationHost();
        void loadDiffTab(tab.id);
        return;
      }
      if (tab.kind === 'plugin' || tab.kind === 'plugins') {
        const rowId = tab.payload && tab.payload.rowId;
        const next = { sbPane: 'plugins' };
        if (rowId) next.pluginsPage = Object.assign({}, store.state.pluginsPage, { selectedId: rowId });
        store.patch(next);
        ensureConversationHost();
        return;
      }
      if (tab.kind === 'automation' || tab.kind === 'automations') {
        const taskId = tab.payload && tab.payload.taskId;
        const next = { sbPane: 'automations' };
        if (taskId) next.automationsPage = Object.assign({}, store.state.automationsPage, { selectedId: taskId });
        store.patch(next);
        ensureConversationHost();
        return;
      }
      if (tab.kind === 'overview') {
        ensureConversationHost();
        return;
      }
      if (tab.kind === 'skills' || tab.kind === 'skill') {
        store.patch({ sbPane: 'skills' });
        ensureConversationHost();
        return;
      }
    }

    function activateTab(id) {
      const tab = findTab((item) => item.id === id);
      if (!tab) return;
      if (store.state.activeTabId !== id || store.state.tabsBlank) {
        store.patch({ activeTabId: id, tabsBlank: false });
      }
      applyTab(tab);
    }

    function upsertTab(kind, key, payload, title) {
      const existing = findTabByKey(key);
      if (existing) {
        const next = {};
        if (payload) next.payload = payload;
        if (title && title !== existing.title) next.title = title;
        if (Object.keys(next).length) patchTab(existing.id, next);
        if (store.state.activeTabId !== existing.id || store.state.tabsBlank) {
          store.patch({ activeTabId: existing.id, tabsBlank: false });
        }
        applyTab(Object.assign({}, existing, next));
        return existing.id;
      }
      const created = {
        id: nextTabId(),
        kind,
        key,
        title: title || '',
        payload: payload || null,
        data: null,
      };
      store.patch({ tabs: tabsSnapshot().concat([created]), activeTabId: created.id, tabsBlank: false });
      applyTab(created);
      return created.id;
    }

    function closeTab(id) {
      const list = tabsSnapshot();
      let index = -1;
      for (let cursor = 0; cursor < list.length; cursor += 1) {
        if (list[cursor].id === id) {
          index = cursor;
          break;
        }
      }
      if (index < 0) return;
      const nextTabs = list.filter((tab) => tab.id !== id);
      const wasActive = store.state.activeTabId === id;
      store.patch({ tabs: nextTabs });
      if (!wasActive) return;
      const neighbour = nextTabs[Math.min(index, nextTabs.length - 1)];
      if (neighbour) {
        activateTab(neighbour.id);
        return;
      }
      // Last tab closed: keep the conversation mounted behind an empty surface.
      // Nothing is selected, so the content area stays blank until the next tab
      // is opened — it must not silently fall back to the live conversation.
      store.patch({ activeTabId: '', tabsBlank: true, sbPane: 'sessions' });
      selectPanel(null);
    }

    // Right-click menu on the tab strip: close / close others / close all.
    // Only the menu is stored; the actions reuse closeTab() so neighbour
    // activation and the "back to conversation" fallback stay identical.
    function openTabMenu(tabId, clientX, clientY) {
      if (!findTab((item) => item.id === tabId)) return;
      store.patch({ tabMenu: { tabId, x: Math.round(clientX), y: Math.round(clientY) } });
    }

    function closeTabMenu() {
      if (store.state.tabMenu) store.patch({ tabMenu: null });
    }

    function closeOtherTabs(tabId) {
      const keep = tabsSnapshot().filter((tab) => tab.id === tabId);
      if (!keep.length) return;
      closeTabMenu();
      store.patch({ tabs: keep, activeTabId: keep[0].id, tabsBlank: false });
      applyTab(keep[0]);
    }

    function closeAllTabs() {
      closeTabMenu();
      store.patch({ tabs: [], activeTabId: '', tabsBlank: true, sbPane: 'sessions' });
      selectPanel(null);
    }

    function openFileTab(path, line) {
      if (!path) return '';
      ensureSessionTabBackground();
      const payload = { path, line: Number(line) || 0 };
      return upsertTab('file', `file:${path}`, payload, basename(path) || path);
    }

    function openDiffTab(path, status) {
      if (!path) return '';
      ensureSessionTabBackground();
      const payload = { path, status: status || 'M' };
      return upsertTab('diff', `diff:${path}`, payload, basename(path) || path);
    }

    function openPluginTab(rowId, title) {
      ensureSessionTabBackground();
      if (!rowId) return openPluginsTab();
      return upsertTab('plugin', `plugin:${rowId}`, { rowId }, title || rowId);
    }

    function openPluginsTab() {
      ensureSessionTabBackground();
      const generic = findTabByKey('plugins');
      if (generic) {
        activateTab(generic.id);
        return generic.id;
      }
      const specific = findTab((tab) => tab.kind === 'plugin');
      if (specific) {
        activateTab(specific.id);
        return specific.id;
      }
      return upsertTab('plugins', 'plugins', null, tr('pagePluginsTitle'));
    }

    function openAutomationTab(taskId, title) {
      ensureSessionTabBackground();
      if (!taskId) return openAutomationsTab();
      return upsertTab('automation', `automation:${taskId}`, { taskId }, title || taskId);
    }

    function openAutomationsTab() {
      ensureSessionTabBackground();
      const generic = findTabByKey('automations');
      if (generic) {
        activateTab(generic.id);
        return generic.id;
      }
      const specific = findTab((tab) => tab.kind === 'automation');
      if (specific) {
        activateTab(specific.id);
        return specific.id;
      }
      return upsertTab('automations', 'automations', null, tr('pageAutomationsTitle'));
    }

    // The cockpit overview: one singleton tab, like search.
    function openOverviewTab() {
      ensureSessionTabBackground();
      const existing = findTabByKey('overview');
      if (existing) {
        activateTab(existing.id);
        return existing.id;
      }
      return upsertTab('overview', 'overview', null, tr('ovTitle'));
    }

    // SKILLS: one landing tab plus one tab per skill, the same shape the
    // plugins pane uses (list on the left, detail tab in the content area).
    function openSkillsTab() {
      ensureSessionTabBackground();
      const generic = findTabByKey('skills');
      if (generic) {
        activateTab(generic.id);
        return generic.id;
      }
      return upsertTab('skills', 'skills', null, tr('pageSkillsTitle'));
    }

    function openSkillTab(name) {
      if (!name) return openSkillsTab();
      ensureSessionTabBackground();
      return upsertTab('skill', `skill:${name}`, { name }, name);
    }

    function openSessionTab(sessionId, title) {
      if (!sessionId) return '';
      const tabTitle = title || sessionTabTitle(sessionId) || tr('tabSession');
      return upsertTab('session', `session:${sessionId}`, { sessionId }, tabTitle);
    }

    // The full-page search lives in a tab too, so opening it no longer swaps
    // the layout main panel (and therefore never unmounts the conversation).
    function openSearchTab() {
      ensureSessionTabBackground();
      return upsertTab('search', 'search', null, tr('panelTitle'));
    }

    // The live session is the source of truth for "which conversation is in
    // view"; every session that comes into view gets its own tab, exactly like
    // a file. Switching to an already-open session reuses its tab, and a single
    // remaining session tab stays open (closing never folds it back into the
    // tab-less conversation view).
    function syncLiveSession() {
      const live = store.state.live || {};
      const sessionId = live.sessionId;
      if (!sessionId) return;
      const changed = sessionId !== lastLiveSessionId;
      lastLiveSessionId = sessionId;
      const key = `session:${sessionId}`;
      const existing = findTabByKey(key);
      if (existing) {
        const title = sessionTabTitle(sessionId) || existing.title;
        if (title && title !== existing.title) patchTab(existing.id, { title });
        // Only follow the live session when it actually changed: background
        // status updates must not steal focus from the tab being read.
        if (changed && (store.state.activeTabId !== existing.id || store.state.tabsBlank)) {
          store.patch({ activeTabId: existing.id, tabsBlank: false });
        }
        return;
      }
      const created = {
        id: nextTabId(),
        kind: 'session',
        key,
        title: sessionTabTitle(sessionId) || tr('tabSession'),
        payload: { sessionId },
        data: null,
      };
      store.patch({ tabs: tabsSnapshot().concat([created]), activeTabId: created.id, tabsBlank: false });
      const hostPanel = store.state.hostPanel;
      if (hostPanel !== undefined && hostPanel !== null && hostPanel !== 'conversation') {
        selectPanel(null);
      }
    }

    function showConversationTab() {
      const live = store.state.live || {};
      // StatusBar can briefly publish an empty sessionId while the conversation
      // host is being revealed. Keep the last known session so the rail can
      // restore its tab after the user closed the last one.
      const sessionId = live.sessionId || lastLiveSessionId;
      if (sessionId) {
        openSessionTab(sessionId);
        store.patch({ tabsBlank: false });
        return;
      }
      selectPanel(null);
    }

    async function loadFileTab(id) {
      const tab = findTab((item) => item.id === id);
      if (!tab || tab.kind !== 'file') return;
      const payload = tab.payload || {};
      const path = payload.path;
      if (!path) return;
      const line = Number(payload.line) || 0;
      const current = tab.data;
      if (current && current.path === path && current.line === line && (current.loading || current.loaded)) return;
      patchTab(id, {
        data: {
          path,
          line,
          loading: true,
          loaded: false,
          lines: [],
          total: 0,
          error: '',
          binary: false,
          truncated: false,
          mime: '',
          kind: '',
        },
      });
      try {
        const result = await api(`/file?path=${encodeURIComponent(path)}&line=${line}${fileRootQuery()}`);
        patchTab(id, {
          data: {
            path,
            line,
            loading: false,
            loaded: true,
            lines: Array.isArray(result.lines) ? result.lines : [],
            total: Number(result.total) || 0,
            error: '',
            binary: !!result.binary,
            truncated: !!result.truncated,
            size: Number(result.size) || 0,
            mime: typeof result.mime === 'string' ? result.mime : '',
            kind: typeof result.kind === 'string' ? result.kind : '',
          },
        });
      } catch (error) {
        patchTab(id, {
          data: {
            path,
            line,
            loading: false,
            loaded: true,
            lines: [],
            total: 0,
            error: (error && error.message) || String(error),
            binary: false,
            truncated: false,
            mime: '',
            kind: '',
          },
        });
      }
    }

    async function loadDiffTab(id) {
      const tab = findTab((item) => item.id === id);
      if (!tab || tab.kind !== 'diff') return;
      const payload = tab.payload || {};
      const path = payload.path;
      if (!path) return;
      const status = payload.status || 'M';
      const current = tab.data;
      if (current && current.path === path && current.status === status && (current.loading || current.loaded)) return;
      patchTab(id, {
        data: { path, status, loading: true, loaded: false, lines: [], additions: 0, deletions: 0, error: '', untracked: false, truncated: false },
      });
      try {
        const result = await api(`/git/diff?path=${encodeURIComponent(path)}${gitQuery()}`);
        const untracked = !!result.untracked;
        patchTab(id, {
          data: {
            path,
            status,
            loading: false,
            loaded: true,
            lines: untracked ? [] : parseDiffLines(result.diff || ''),
            additions: Number(result.additions) || 0,
            deletions: Number(result.deletions) || 0,
            error: '',
            untracked,
            truncated: !!result.truncated,
          },
        });
      } catch (error) {
        patchTab(id, {
          data: {
            path,
            status,
            loading: false,
            loaded: true,
            lines: [],
            additions: 0,
            deletions: 0,
            error: (error && error.message) || String(error),
            untracked: false,
            truncated: false,
          },
        });
      }
    }

    function reloadTab(id) {
      const tab = findTab((item) => item.id === id);
      if (!tab) return;
      patchTab(id, { data: null });
      const reread = findTab((item) => item.id === id);
      if (!reread) return;
      if (reread.kind === 'file') void loadFileTab(id);
      if (reread.kind === 'diff') void loadDiffTab(id);
    }

