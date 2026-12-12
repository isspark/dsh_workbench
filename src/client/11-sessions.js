    // ── sessions ───────────────────────────────────────────────────────
    // Low-level workspace navigation: every tab that targets a session goes
    // through this, while the public openSession() also opens/reuses the tab.
    function workspaceOpenSession(sessionId) {
      const workspace = appCtx && typeof appCtx.get === 'function' ? appCtx.get('uiWorkspace') : null;
      if (!workspace || typeof workspace.openSession !== 'function' || !sessionId) return;
      try {
        workspace.openSession(sessionId);
      } catch {
        // Opening is best effort; the caller keeps its own surface.
      }
    }

    // Sessions behave like files in the strip: opening one brings up (or
    // reuses) its tab, and other sessions stay in their own tabs.
    function openSession(sessionId, title) {
      if (!sessionId) return '';
      const id = openSessionTab(sessionId, title);
      const liveId = store.state.live && store.state.live.sessionId;
      if (sessionId !== liveId) workspaceOpenSession(sessionId);
      return id;
    }

    function publishLive(next) {
      const previous = store.state.live;
      if (previous.sig === next.sig) return;
      store.patch({ live: next });
    }

