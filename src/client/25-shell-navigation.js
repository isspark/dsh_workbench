    // ── left column region ─────────────────────────────────────────────
    // The shipped sidebar keeps its icon rail, settings and footer seats; this
    // module only claims the browsing region (sidebar.workspaces) so the
    // workspace switcher, session list and search entry match the prototype.
    const NO_SELECTOR_HOOK = () => null;

    function normalizeWorkspaceViews(snapshot) {
      if (!snapshot) return [];
      if (Array.isArray(snapshot)) return snapshot.filter(Boolean);
      if (Array.isArray(snapshot.views)) return snapshot.views.filter(Boolean);
      if (Array.isArray(snapshot.items)) return snapshot.items.filter(Boolean);
      if (Array.isArray(snapshot.workspaces)) return snapshot.workspaces.filter(Boolean);
      if (snapshot.byId && typeof snapshot.byId === 'object') {
        const order = Array.isArray(snapshot.ids) ? snapshot.ids : Object.keys(snapshot.byId);
        const views = [];
        for (const id of order) {
          const view = snapshot.byId[id];
          if (view) views.push(view);
        }
        return views;
      }
      return [];
    }

    function workspaceViewLabel(view) {
      const title = view && view.title ? String(view.title).trim() : '';
      if (title) return title;
      const path = view && view.path ? String(view.path).replace(/[\\/]+$/, '') : '';
      return path ? basename(path) : tr('sideNoWorkspace');
    }

    function sessionRowTime(row) {
      if (!row) return null;
      const raw = row.updatedAt || row.time || row.lastActivityAt || row.createdAt;
      if (typeof raw === 'number' && Number.isFinite(raw)) return raw < 1e12 ? raw * 1000 : raw;
      if (typeof raw === 'string' && raw) {
        const parsed = Date.parse(raw);
        return Number.isFinite(parsed) ? parsed : null;
      }
      return null;
    }

    function sidebarDefaultWorkspaceId(views) {
      const preferred = views.find((view) =>
        /(^|[\\/])default-workspace[\\/]?$/i.test(toSlashes(view.path || '')),
      );
      if (preferred) return preferred.id;
      return views.length ? views[0].id : '';
    }

    function buildSidebarGroups(sessionsSnapshot, workspaceSnapshot, statusMap) {
      const byId =
        sessionsSnapshot && sessionsSnapshot.byId && typeof sessionsSnapshot.byId === 'object'
          ? sessionsSnapshot.byId
          : {};
      const ids =
        sessionsSnapshot && Array.isArray(sessionsSnapshot.ids) ? sessionsSnapshot.ids : Object.keys(byId);
      const archivedSet = new Set(
        workspaceSnapshot && Array.isArray(workspaceSnapshot.archivedSessionIds)
          ? workspaceSnapshot.archivedSessionIds.map((value) => String(value))
          : [],
      );
      const rows = [];
      for (const id of ids) {
        const row = byId[id];
        if (!row) continue;
        const status = statusMap && typeof statusMap.get === 'function' ? statusMap.get(id) : null;
        rows.push({
          id,
          title: row.title && String(row.title).trim() ? String(row.title) : tr('statusNoSession'),
          running: Boolean(status && status.running),
          pending: Boolean(status && status.pendingInteraction),
          unread: Boolean(status && status.completionUnread),
          active: Boolean(row.retainedBy && (row.retainedBy.mainView || 0) > 0),
          time: sessionRowTime(row),
          workspaceId: row.workspaceId ? String(row.workspaceId) : '',
          cwd: row.cwd ? String(row.cwd) : '',
          archived: archivedSet.has(String(id)) || Boolean(row.archived),
        });
      }
      const views = normalizeWorkspaceViews(workspaceSnapshot).map((view) => ({
        id: view.workspaceId || view.id || '',
        title: workspaceViewLabel(view),
        path: view.path ? String(view.path) : '',
        sessionIds: Array.isArray(view.sessionIds)
          ? view.sessionIds.map((value) => String(value))
          : [],
      }));
      const pathKey = (value) => toSlashes(String(value || '')).replace(/\/+$/, '').toLowerCase();
      const defaultWorkspaceId = sidebarDefaultWorkspaceId(views);
      const assignWorkspace = (row) => {
        if (row.workspaceId && views.some((view) => view.id === row.workspaceId)) return row.workspaceId;
        const member = views.find((view) => view.sessionIds.indexOf(row.id) >= 0);
        if (member) return member.id;
        if (row.cwd) {
          const matched = views.find((view) => view.path && pathKey(view.path) === pathKey(row.cwd));
          if (matched) return matched.id;
        }
        return defaultWorkspaceId;
      };
      for (const row of rows) row.workspaceId = assignWorkspace(row);
      const activeRow = rows.find((row) => row.active) || null;
      const currentWorkspaceId = (activeRow && activeRow.workspaceId) || defaultWorkspaceId;
      const query = String(store.state.sessionsQuery || '').trim();
      const needle = query.toLowerCase();
      const matched = needle
        ? rows.filter((row) => row.title.toLowerCase().indexOf(needle) >= 0)
        : rows.slice();
      const scoped = views.length
        ? matched.filter((row) => row.workspaceId === currentWorkspaceId)
        : matched;
      const activeRows = scoped.filter((row) => !row.archived);
      const archivedRows = scoped.filter((row) => row.archived);
      const groups = [];
      const now = Date.now();
      const buckets = [
        { key: 'time:today', title: tr('sideToday'), match: (row) => Boolean(row.time) && now - row.time < 86400000 },
        {
          key: 'time:yesterday',
          title: tr('sideYesterday'),
          match: (row) => Boolean(row.time) && now - row.time < 172800000,
        },
        { key: 'time:earlier', title: tr('sideEarlier'), match: () => true },
      ];
      const claimed = new Set();
      for (const bucket of buckets) {
        const members = activeRows.filter((row) => !claimed.has(row.id) && bucket.match(row));
        if (!members.length) continue;
        for (const member of members) claimed.add(member.id);
        groups.push({ key: bucket.key, title: bucket.title, rows: members });
      }
      return { groups, archivedRows, views, activeId: activeRow ? activeRow.id : '', currentWorkspaceId, query };
    }

    function clientService(name) {
      return appCtx && typeof appCtx.get === 'function' ? appCtx.get(name) : null;
    }

    function sideUiWorkspace() {
      const service = clientService('uiWorkspace');
      return service && typeof service === 'object' ? service : null;
    }

    function sideWorkspaces() {
      const service = clientService('workspaces');
      return service && typeof service === 'object' ? service : null;
    }

    let sideNoticeTimer = null;
    function sideNotice(error) {
      const message = error && error.message ? String(error.message) : String(error || '');
      store.patch({ sbNotice: message || tr('sideActionFailed') });
      if (sideNoticeTimer) clearTimeout(sideNoticeTimer);
      sideNoticeTimer = setTimeout(() => {
        sideNoticeTimer = null;
        store.patch({ sbNotice: '' });
      }, 3600);
    }

    function sideNewSession(workspaceId) {
      const service = sideUiWorkspace();
      if (!service || typeof service.startSession !== 'function') return;
      try {
        service.startSession(workspaceId || undefined);
      } catch (error) {
        sideNotice(error);
      }
    }

    function sideOpenSession(sessionId, expandSidebar, title) {
      if (!sessionId) return;
      if (typeof expandSidebar === 'function') {
        try {
          expandSidebar();
        } catch {}
      }
      openSession(sessionId, title);
    }

    function sideOpenWorkspace(workspaceId) {
      const service = sideUiWorkspace();
      if (!service || typeof service.openWorkspace !== 'function' || !workspaceId) return;
      try {
        Promise.resolve(service.openWorkspace(workspaceId)).catch(sideNotice);
      } catch (error) {
        sideNotice(error);
      }
    }

