    // ── inline file search (the prototype searches inside the file list) ─
    let filesSearchTimer = null;

    function openFilesPane(focusSearch) {
      showFilesWorkspace();
      if (focusSearch !== false) store.patch({ filesFocus: store.state.filesFocus + 1 });
    }
    window.__dshxOpenFiles = openFilesPane;

    async function runFilesSearch() {
      const query = (store.state.filesQuery || '').trim();
      if (!query) {
        store.patch({ filesResults: null, filesSearchStatus: 'idle', filesSearchError: '' });
        return;
      }
      store.patch({ filesSearchStatus: 'loading', filesSearchError: '' });
      try {
        const names = await api(`/search?mode=name&q=${encodeURIComponent(query)}${fileRootQuery()}`);
        const content = await api(`/search?mode=content&q=${encodeURIComponent(query)}${fileRootQuery()}`);
        if ((store.state.filesQuery || '').trim() !== query) return;
        store.patch({
          filesResults: {
            query,
            names: Array.isArray(names.items) ? names.items : [],
            content: Array.isArray(content.items) ? content.items : [],
            scanned: content.scanned || 0,
          },
          filesSearchStatus: 'ready',
        });
      } catch (error) {
        store.patch({
          filesSearchStatus: 'error',
          filesSearchError: error && error.message ? error.message : tr('filesSearchFailed'),
        });
      }
    }

    function setFilesQuery(value) {
      const query = String(value || '');
      store.patch({ filesQuery: query, filesResults: query.trim() ? store.state.filesResults : null });
      if (filesSearchTimer) clearTimeout(filesSearchTimer);
      if (!query.trim()) {
        store.patch({ filesSearchStatus: 'idle', filesSearchError: '' });
        return;
      }
      filesSearchTimer = setTimeout(() => {
        filesSearchTimer = null;
        void runFilesSearch();
      }, 220);
    }

    function parentPathOf(path) {
      const parts = toSlashes(path || '').split('/');
      parts.pop();
      return parts.join('/');
    }

