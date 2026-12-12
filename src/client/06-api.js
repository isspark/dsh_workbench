    // ── local API ──────────────────────────────────────────────────────
    async function api(pathname, init) {
      const options = init ? { ...init } : {};
      if (options.body && typeof options.body === 'string' && !options.headers) {
        options.headers = { 'content-type': 'application/json' };
      }
      options.credentials = 'same-origin';
      // The Host route is shared by every session; name the session so the
      // search / terminal root follows this window's workspace.
      const sessionId = store.state.live && store.state.live.sessionId;
      let target = pathname;
      if (sessionId && !/[?&]session=/.test(target)) {
        target += `${target.includes('?') ? '&' : '?'}session=${encodeURIComponent(sessionId)}`;
      }
      const response = await fetch(API + target, options);
      const text = await response.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { ok: false, error: text ? text.slice(0, 240) : `HTTP ${response.status}` };
      }
      if (!response.ok || (data && data.ok === false)) {
        throw new Error((data && data.error) || `HTTP ${response.status}`);
      }
      return data || {};
    }

    function useMeta() {
      useStore();
      const live = store.state.live;
      const liveSessionId = live && live.sessionId ? live.sessionId : '';
      React.useEffect(() => {
        let cancelled = false;
        api('/meta')
          .then((data) => {
            if (cancelled) return;
            const meta = {
              root: typeof data.root === 'string' ? data.root : '',
              rootLabel: typeof data.rootLabel === 'string' ? data.rootLabel : '~',
              platform: data.platform || '',
              home: data.home || '',
              shell: data.shell || '',
              version: typeof data.pluginVersion === 'string' ? data.pluginVersion : '',
            };
            const previousRoot = store.state.meta ? store.state.meta.root : '';
            const terminals = store.state.terminals.map((term) =>
              !term.cwd || term.cwd === previousRoot || term.cwd === data.root ? { ...term, cwd: meta.root } : term,
            );
            store.patch({ meta, metaError: '', terminals });
          })
          .catch((error) => {
            if (cancelled) return;
            store.patch({ metaError: error && error.message ? error.message : String(error) });
          });
        return () => {
          cancelled = true;
        };
      }, [liveSessionId]);
    }

