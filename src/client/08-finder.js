    // ── search ─────────────────────────────────────────────────────────
    let searchTimer = null;
    let searchToken = 0;

    function scheduleSearch() {
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        searchTimer = null;
        runSearch();
      }, 160);
    }

    async function runSearch() {
      const query = store.state.finderQuery.trim();
      const token = ++searchToken;
      if (!query) {
        store.patch({ finderResults: [], finderStatus: 'idle', finderActive: 0, finderScanned: 0 });
        return;
      }
      store.patch({ finderStatus: 'loading', finderError: '' });
      try {
        const data = await api(
          `/search?q=${encodeURIComponent(query)}&mode=${store.state.finderMode === 'content' ? 'content' : 'name'}${fileRootQuery()}`,
        );
        if (token !== searchToken) return;
        const items = Array.isArray(data.items) ? data.items : [];
        store.patch({
          finderResults: items,
          finderStatus: 'done',
          finderActive: 0,
          finderScanned: typeof data.scanned === 'number' ? data.scanned : 0,
        });
      } catch (error) {
        if (token !== searchToken) return;
        store.patch({
          finderStatus: 'error',
          finderError: error && error.message ? error.message : String(error),
        });
      }
    }

    function setFinderQuery(value) {
      store.patch({ finderQuery: value, finderPreview: null });
      scheduleSearch();
    }

    function setFinderMode(mode) {
      if (mode === store.state.finderMode) return;
      store.patch({
        finderMode: mode,
        finderResults: [],
        finderStatus: 'idle',
        finderActive: 0,
        finderPreview: null,
        finderScanned: 0,
      });
      scheduleSearch();
    }

    function openFinder(open) {
      const next = typeof open === 'boolean' ? open : !store.state.finderOpen;
      store.patch({ finderOpen: next, finderPreview: next ? store.state.finderPreview : null });
      if (next && store.state.finderQuery.trim() && store.state.finderStatus === 'idle') {
        scheduleSearch();
      }
    }

    function moveFinder(delta) {
      const items = store.state.finderResults;
      if (items.length === 0) return;
      const next = Math.max(0, Math.min(items.length - 1, store.state.finderActive + delta));
      store.patch({ finderActive: next });
    }

    function openFinderResult(index) {
      const item = store.state.finderResults[index];
      if (!item) return;
      openFinderPreview(item);
    }

    async function openFinderPreview(item) {
      const path = item && item.path ? item.path : '';
      const line = item && item.line ? item.line : 0;
      if (!path) return;
      store.patch({
        finderOpen: true,
        finderPreview: { path, line, loading: true, lines: [], error: '', binary: false, truncated: false },
      });
      try {
        const data = await api(`/file?path=${encodeURIComponent(path)}&line=${line}${fileRootQuery()}`);
        store.patch({
          finderPreview: {
            path: data.path || path,
            line,
            loading: false,
            lines: Array.isArray(data.lines) ? data.lines : [],
            total: data.total || 0,
            truncated: !!data.truncated,
            binary: !!data.binary,
            error: '',
          },
        });
      } catch (error) {
        store.patch({
          finderPreview: {
            path,
            line,
            loading: false,
            lines: [],
            error: error && error.message ? error.message : String(error),
            binary: false,
            truncated: false,
          },
        });
      }
    }

    function closeFinderPreview() {
      store.patch({ finderPreview: null, finderOpen: false });
    }

