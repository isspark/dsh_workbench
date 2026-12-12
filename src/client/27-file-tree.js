    // ── sidebar file tree (prototype shows files in the left column) ────
    const treeCache = new Map();

    // The tree root follows the workspace shown in the sidebar header. The
    // client passes it as `root=`, so a workspace switch cannot leave the tree
    // pointing at the previous workspace even before the active session moves.
    function filesRootSessionId() {
      const live = store.state.live;
      return live && live.sessionId ? String(live.sessionId) : '';
    }

    function filesRootPath() {
      return store.state.filesRoot || '';
    }

    function fileRootQuery() {
      const root = filesRootPath();
      return root ? `&root=${encodeURIComponent(root)}` : '';
    }

    // Media elements cannot set headers, so the explicit root and session ride
    // along as query parameters instead of going through api().
    function fileRawUrl(target) {
      const rootPath = filesRootPath();
      const live = store.state.live;
      const session = live && live.sessionId ? `&session=${encodeURIComponent(live.sessionId)}` : '';
      return `${API}/raw?path=${encodeURIComponent(target)}${rootPath ? `&root=${encodeURIComponent(rootPath)}` : ''}${session}`;
    }

    // PDF and unrecognised binary previews cannot always be rendered in-page
    // (the embedded viewer depends on the desktop shell), so they get an escape
    // hatch that hands the file to the OS default application.
    async function openFileInSystem(target) {
      const rootPath = filesRootPath();
      try {
        await api(`/open?path=${encodeURIComponent(target)}${rootPath ? `&root=${encodeURIComponent(rootPath)}` : ''}`, {
          method: 'POST',
        });
        showWorkbenchToast(tr('openInSystemOk'));
      } catch (error) {
        showWorkbenchToast(`${tr('openInSystemFail')} ${error && error.message ? error.message : error}`, 'error');
      }
    }

    function invalidateFileTree() {
      treeCache.clear();
    }
    window.__dshxInvalidateTree = invalidateFileTree;

    async function loadTree(path) {
      const root = filesRootPath();
      const key = `${root || filesRootSessionId()}|${path || '.'}`;
      if (treeCache.has(key)) return treeCache.get(key);
      const data = await api(`/tree?path=${encodeURIComponent(path || '.')}${fileRootQuery()}`);
      const payload = {
        entries: Array.isArray(data.entries) ? data.entries : [],
        truncated: !!data.truncated,
      };
      treeCache.set(key, payload);
      return payload;
    }

    function showSidebarPane(pane) {
      store.patch({ sbPane: pane, sbWsMenu: false, sbRowMenu: '' });
      try {
        const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
        const column = document.querySelector('[class*="_sidebarCol"]');
        const width = column ? column.getBoundingClientRect().width : 0;
        if (layout && typeof layout.toggleSidebar === 'function' && width < 2) layout.toggleSidebar();
      } catch {}
    }
    window.__dshxSidePane = showSidebarPane;

    // Drop the temporary latency probe badge a previous build may have left in
    // the page (HMR re-imports the plugin without reloading the document).
    try {
      const staleProbe = document.getElementById('dshx-perf-badge');
      if (staleProbe) staleProbe.remove();
      // HMR keeps the document, so a diagnostic window title can outlive the
      // build that set it; put the app title back.
      if (/^(WPPROBE|WPCLEANED)/.test(document.title)) document.title = 'DeepSeek Harness';
    } catch {}


    // The rail "files" entry only emits an event and never selects a main
    // panel, so the workbench switches the sidebar section here. It must not
    // pull the content area back to the conversation: leaving a plugin or
    // automation detail panel unmounts the chat timeline, and remounting it
    // costs ~0.6 s on long sessions (measured 660 ms, user reported 1-2 s),
    // which made this rail entry look frozen. If a file / diff tab is already
    // open we switch to the most recent one (cheap, our own panel); otherwise
    // the active detail tab keeps its content and clicking a file opens a tab.
    function showFilesWorkspace() {
      showSidebarPane('files');
      const active = activeTabEntry();
      if (active && (active.kind === 'file' || active.kind === 'diff')) return;
      let host = store.state.hostPanel;
      try {
        const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
        const snapshot = layout && layout.panelInfo && typeof layout.panelInfo.getSnapshot === 'function'
          ? layout.panelInfo.getSnapshot()
          : null;
        if (snapshot && snapshot.activePanelId !== undefined) host = snapshot.activePanelId;
      } catch {}
      if (host !== PANEL_PLUGINS && host !== PANEL_AUTOMATIONS) return;
      const recent = store.state.tabs.filter((tab) => tab.kind === 'file' || tab.kind === 'diff').pop();
      if (recent) activateTab(recent.id);
    }
    window.__dshxShowFiles = showFilesWorkspace;

