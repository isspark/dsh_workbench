    // 鈹€鈹€ tiny store 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€
    let version = 0;
    const listeners = new Set();

    function emit() {
      version += 1;
      for (const listener of Array.from(listeners)) {
        try {
          listener();
        } catch {
          // A broken subscriber must not stop the other surfaces.
        }
      }
    }

    const store = {
      state: {
        meta: null,
        metaError: '',
        live: { sig: '', activeTitle: '', running: 0, pending: 0, list: [] },
        finderOpen: false,
        finderMode: 'name',
        finderQuery: '',
        finderActive: 0,
        finderResults: [],
        finderStatus: 'idle',
        finderError: '',
        finderScanned: 0,
        finderPreview: null,
        terminalOpen: false,
        terminals: [],
        activeTerminal: null,
        termSeq: 0,
        notifications: [],
        notifUnread: 0,
        notifStatus: 'idle',
        notifError: '',
        notifDetail: null,
        pop: null,
        appearance: {
          colorway: 'graphite',
          mode: 'system',
          density: 'cozy',
          motion: true,
          accent: null,
          bg: { name: '', fit: 'cover', opacity: 0.55, blur: 0, dim: 0.35, rev: 0 },
        },
        appearanceReady: false,
        // Overview floats above the active page instead of owning a tab; the
        // dock toggles it and closing lands exactly where the user was.
        paletteOpen: false,
        paletteQuery: '',
        paletteActive: 0,
        studioOpen: false,
        shortcutsOpen: false,
        sbMode: 'time',
        sbPane: 'sessions',
        sessionsQuery: '',
        sbCollapsed: {},
        sbArchivedOpen: false,
        sbFilesView: 'project',
        filesRoot: '',
        filesEpoch: 0,
        gitRoot: '',
        gitStatus: null,
        gitLoading: false,
        gitError: '',
        sbWsMenu: false,
        sbSearchOpen: false,
        sbRowMenu: '',
        sbRename: null,
        sbNotice: '',
        filesQuery: '',
        filesResults: null,
        filesSearchStatus: 'idle',
        filesSearchError: '',
        filesFocus: 0,
        pluginsPage: { status: 'idle', error: '', plugins: [], bundles: [], counts: null, notice: '', selectedId: '' },
        pluginsFilter: '',
        automationsPage: { status: 'idle', error: '', tasks: [], counts: null, notice: '', selectedId: '' },
        automationForm: null,
        pluginInstall: null,
        pluginsSort: 'name',
        tabs: [],
        activeTabId: '',
        // True after the user closes the last tab: the content area shows a
        // blank surface instead of falling back to the live conversation.
        tabsBlank: false,
        hostPanel: undefined,
        tabMenu: null,
        fileMenu: null,
        sessionPicker: null,
        selectionBar: null,
        toast: null,
      },
      subscribe(listener) {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
      getSnapshot() {
        return version;
      },
      patch(next) {
        Object.assign(store.state, next);
        emit();
      },
    };

    try {
      const savedGitRoot = window.localStorage.getItem('dsh.ui.files.gitRoot');
      if (savedGitRoot) {
        store.state.gitRoot = savedGitRoot;
      }
    } catch {
      // storage may be unavailable; the workspace root stays the default
    }

    function useStore() {
      return React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
    }

