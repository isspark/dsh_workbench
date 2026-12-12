    // ── git changes (the prototype keeps them in the left column too) ───
    function currentGitRoot() {
      if (store.state.gitRoot) return store.state.gitRoot;
      try {
        const saved = window.localStorage.getItem('dsh.ui.files.gitRoot');
        if (saved) {
          store.state.gitRoot = saved;
          return saved;
        }
      } catch {
        // storage unavailable: fall back to the workspace root on the Host side
      }
      // The changes pane belongs to the workspace shown in the sidebar, so use
      // its path when the files pane already resolved one.
      return store.state.filesRoot || '';
    }

    function gitQuery() {
      const root = currentGitRoot();
      return root ? `&root=${encodeURIComponent(root)}` : '';
    }

    async function loadGitStatus() {
      store.patch({ gitLoading: true, gitError: '' });
      try {
        const data = await api(`/git/status?probe=1${gitQuery()}`);
        store.patch({ gitLoading: false, gitStatus: data, gitError: '' });
      } catch (error) {
        store.patch({
          gitLoading: false,
          gitStatus: null,
          gitError: error && error.message ? error.message : tr('sideGitFailed'),
        });
      }
    }

    async function chooseGitRoot() {
      const service = sideUiWorkspace();
      if (!service || typeof service.pickDirectory !== 'function') return;
      try {
        const picked = await service.pickDirectory();
        if (!picked) return;
        store.patch({ gitRoot: picked });
        try {
          window.localStorage.setItem('dsh.ui.files.gitRoot', picked);
        } catch {}
        await loadGitStatus();
      } catch (error) {
        store.patch({ gitError: error && error.message ? error.message : tr('sideGitFailed') });
      }
    }

    window.__dshxSetGitRoot = (root) => {
      store.state.gitRoot = root || '';
      try {
        if (root) window.localStorage.setItem('dsh.ui.files.gitRoot', root);
        else window.localStorage.removeItem('dsh.ui.files.gitRoot');
      } catch {}
      void loadGitStatus();
      return store.state.gitRoot;
    };

    function setFilesView(view) {      store.patch({ sbFilesView: view === 'changes' ? 'changes' : 'project' });
      if (view === 'changes') void loadGitStatus();
    }

    function parseDiffLines(text) {
      const raw = String(text || '').split(/\r?\n/);
      if (raw.length && raw[raw.length - 1] === '') raw.pop();
      const metaPrefixes = [
        'diff --git',
        'index ',
        '--- ',
        '+++ ',
        'new file',
        'deleted file',
        'similarity index',
        'rename ',
        'old mode',
        'new mode',
        'Binary files',
        '\\',
      ];
      return raw.map((line, index) => {
        let type = 'ctx';
        if (line.startsWith('@@')) type = 'hunk';
        else if (metaPrefixes.some((prefix) => line.startsWith(prefix))) type = 'meta';
        else if (line.startsWith('+')) type = 'add';
        else if (line.startsWith('-')) type = 'del';
        return { n: index + 1, text: line, type };
      });
    }

    function openGitDiff(entry) {
      if (!entry) return;
      openDiffTab(entry.path, entry.status || 'M');
    }

    function ChangesPane() {
      useLocaleRevision();
      useStore();
      const state = store.state;
      const liveSessionId = state.live && state.live.sessionId ? String(state.live.sessionId) : '';
      const filesRoot = state.filesRoot || '';
      const filesEpoch = state.filesEpoch || 0;
      // The git root also follows the active session (`?session=` on the
      // request) and the workspace path picked in the sidebar, so a workspace
      // switch has to re-read the status.
      React.useEffect(() => {
        void loadGitStatus();
      }, [liveSessionId, filesRoot, filesEpoch]);
      const status = state.gitStatus;
      const entries = status && Array.isArray(status.entries) ? status.entries : [];
      const repoName = status && status.repo ? basename(String(status.repo).replace(/\\/g, '/')) : '';
      let body;
      if (state.gitLoading) {
        body = h('div', { className: 'dshx-side-empty' }, tr('sideGitLoading'));
      } else if (state.gitError) {
        body = h('div', { className: 'dshx-side-empty' }, `${tr('sideGitFailed')} · ${state.gitError}`);
      } else if (!status || !status.repo) {
        body = h(
          'div',
          { className: 'dshx-side-empty' },
          h('div', null, tr('sideGitNoRepo')),
          h('div', { className: 'dshx-side-empty-sub' }, tr('sideGitNoRepoHint')),
          h(
            'button',
            { type: 'button', className: 'dshx-btn dshx-diff-open', onClick: () => void chooseGitRoot() },
            tr('sideGitPick'),
          ),
        );
      } else if (!entries.length) {
        body = h('div', { className: 'dshx-side-empty' }, tr('sideGitClean'));
      } else {
        body = entries.map((entry) =>
          h(
            'button',
            {
              key: entry.path,
              type: 'button',
              className: 'dshx-git-row',
              title: entry.path,
              onClick: () => openGitDiff(entry),
            },
            h(
              'span',
              { className: `dshx-git-status dshx-git-${entry.status === '?' ? 'untracked' : entry.status}` },
              entry.status === '?' ? 'U' : entry.status,
            ),
            h(
              'span',
              { className: 'dshx-git-copy' },
              h('span', { className: 'dshx-git-name' }, entry.name),
              entry.path.includes('/')
                ? h('span', { className: 'dshx-git-dir' }, entry.path.slice(0, entry.path.lastIndexOf('/')))
                : null,
            ),
          ),
        );
      }
      return h(
        'div',
        { className: 'dshx-git' },
        h(
          'div',
          { className: 'dshx-git-bar' },
          h('span', { className: 'dshx-git-repo' }, repoName || tr('sideFilesChanges')),
          status && status.branch ? h('span', { className: 'dshx-git-branch' }, status.branch) : null,
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('sideGitPick'),
              title: tr('sideGitPick'),
              onClick: () => void chooseGitRoot(),
            },
            icon('folder', 12),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('sideFilesRefresh'),
              title: tr('sideFilesRefresh'),
              onClick: () => void loadGitStatus(),
            },
            icon('refresh', 12),
          ),
        ),
        h('div', { className: 'dshx-git-body dshx-scroll' }, body),
      );
    }

    function FilesSearchResults() {
      useLocaleRevision();
      useStore();
      const state = store.state;
      const results = state.filesResults;
      if (state.filesSearchStatus === 'error') {
        return h('div', { className: 'dshx-side-empty' }, state.filesSearchError);
      }
      if (!results) {
        return h('div', { className: 'dshx-side-empty' }, tr('sideFilesLoading'));
      }
      const rows = results.names.map((item) =>
        h(
          'button',
          {
            key: `name:${item.path}`,
            type: 'button',
            className: 'dshx-fs-row',
            title: item.path,
            onClick: () => openFileTab(item.path),
          },
          h('span', { className: 'dshx-fs-icon', 'aria-hidden': 'true' }, icon('file', 13)),
          h(
            'span',
            { className: 'dshx-fs-copy' },
            h('span', { className: 'dshx-fs-name' }, item.name || basename(item.path)),
            h('span', { className: 'dshx-fs-path' }, parentPathOf(item.path) || tr('sideFilesRoot')),
          ),
        ),
      );
      const contentRows = results.content.map((item) =>
        h(
          'button',
          {
            key: `hit:${item.path}:${item.line}`,
            type: 'button',
            className: 'dshx-fs-row dshx-fs-hit',
            title: item.path,
            onClick: () => openFileTab(item.path, item.line),
          },
          h('span', { className: 'dshx-fs-icon', 'aria-hidden': 'true' }, icon('file', 13)),
          h(
            'span',
            { className: 'dshx-fs-copy' },
            h('span', { className: 'dshx-fs-name' }, `${basename(item.path)}:${item.line}`),
            h('span', { className: 'dshx-fs-snippet' }, String(item.text || '').trim()),
          ),
        ),
      );
      const empty = rows.length === 0 && contentRows.length === 0;
      return h(
        'div',
        { className: 'dshx-fs dshx-scroll' },
        rows.length
          ? h(
              'div',
              { className: 'dshx-fs-sec' },
              h('div', { className: 'dshx-fs-sec-title' }, tr('filesSearchNames')),
              rows,
            )
          : null,
        contentRows.length
          ? h(
              'div',
              { className: 'dshx-fs-sec' },
              h('div', { className: 'dshx-fs-sec-title' }, tr('filesSearchContent')),
              contentRows,
            )
          : null,
        empty ? h('div', { className: 'dshx-side-empty' }, tr('filesSearchEmpty')) : null,
      );
    }

    function FilesPane(props) {
      useLocaleRevision();
      useStore();
      const state = store.state;
      const rootPath = props && props.rootPath ? String(props.rootPath) : '';
      React.useEffect(() => {
        if ((store.state.filesRoot || '') === rootPath) return;
        // The git pane belongs to the workspace too: a repo picked by hand for
        // the previous workspace must not leak into this one.
        store.patch({
          filesRoot: rootPath,
          filesEpoch: (store.state.filesEpoch || 0) + 1,
          gitRoot: '',
          gitStatus: null,
          gitError: '',
        });
        try {
          window.localStorage.removeItem('dsh.ui.files.gitRoot');
        } catch {}
        invalidateFileTree();
        void loadGitStatus();
      }, [rootPath]);
      const view = state.sbFilesView === 'changes' ? 'changes' : 'project';
      const searching = Boolean((state.filesQuery || '').trim());
      const inputRef = React.useRef(null);
      React.useEffect(() => {
        if (state.filesFocus > 0 && inputRef.current) inputRef.current.focus();
      }, [state.filesFocus]);
      return h(
        'div',
        { className: 'dshx-files' },
        h(
          'div',
          { className: 'dshx-files-search' },
          icon('search', 12),
          h('input', {
            ref: inputRef,
            className: 'dshx-files-search-input',
            type: 'search',
            value: state.filesQuery,
            placeholder: tr('filesSearchPlaceholder'),
            'aria-label': tr('filesSearchPlaceholder'),
            spellCheck: false,
            onChange: (event) => setFilesQuery(event.target.value),
          }),
          searching
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'dshx-files-search-clear',
                  'aria-label': tr('close'),
                  title: tr('close'),
                  onClick: () => setFilesQuery(''),
                },
                icon('close', 11),
              )
            : null,
        ),
        searching
          ? h(FilesSearchResults, { key: 'results' })
          : [
              h(
                'div',
                {
                  key: 'seg',
                  className: 'dshx-files-seg',
                  role: 'tablist',
                  'aria-label': tr('sideFilesProject'),
                },
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'tab',
                    className: view === 'project' ? 'is-on' : '',
                    'aria-selected': view === 'project' ? 'true' : 'false',
                    onClick: () => setFilesView('project'),
                  },
                  tr('sideFilesProject'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'tab',
                    className: view === 'changes' ? 'is-on' : '',
                    'aria-selected': view === 'changes' ? 'true' : 'false',
                    onClick: () => setFilesView('changes'),
                  },
                  tr('sideFilesChanges'),
                ),
              ),
              view === 'changes' ? h(ChangesPane, { key: 'changes' }) : h(FileTree, { key: 'tree', rootPath }),
            ],
      );
    }

    function FileTreeRow(row) {
      const entry = row.entry;
      const depth = row.depth;
      const open = row.open;
      return h(
        'button',
        {
          key: entry.path,
          type: 'button',
          className: entry.dir ? 'dshx-tree-row is-dir' : 'dshx-tree-row',
          'data-depth': String(Math.min(depth, 8)),
          role: 'treeitem',
          'aria-level': String(Math.min(depth, 8) + 1),
          'aria-expanded': entry.dir ? (open ? 'true' : 'false') : undefined,
          'aria-selected': 'false',
          title: entry.path,
          onClick: () => row.onClick(entry),
          onContextMenu: row.onContextMenu ? (event) => row.onContextMenu(entry, event) : undefined,
        },
        h(
          'span',
          { className: 'dshx-tree-caret', 'aria-hidden': 'true' },
          entry.dir ? svg([open ? 'm6 9 6 6 6-6' : 'm9 6 6 6-6 6'], 11) : null,
        ),
        h(
          'span',
          { className: 'dshx-tree-icon', 'aria-hidden': 'true' },
          icon(entry.dir ? 'folder' : 'file', 13),
        ),
        h('span', { className: 'dshx-tree-name' }, entry.name),
      );
    }

    function FileTree(props) {
      useLocaleRevision();
      useStore();
      const viewState = store.state;
      const liveSessionId = viewState.live && viewState.live.sessionId ? String(viewState.live.sessionId) : '';
      const filesRoot = viewState.filesRoot || '';
      const filesEpoch = viewState.filesEpoch || 0;
      // The pane hands down the workspace path it wants; until FilesPane has
      // published it into the store the tree must not fetch, otherwise the
      // first request would use the Host fallback (the previous workspace).
      const wantedRoot = props && props.rootPath ? String(props.rootPath) : '';
      const rootReady = (filesRoot || '') === wantedRoot;
      const rootToken = filesRoot + '|' + liveSessionId + '|' + String(filesEpoch);
      const rootSessionRef = React.useRef(rootToken);
      const [tree, setTree] = React.useState({ '.': { entries: [], loaded: false } });
      const [expanded, setExpanded] = React.useState({});
      const [error, setError] = React.useState('');
      const [loading, setLoading] = React.useState(true);

      const openDir = React.useCallback(async (path) => {
        const session = rootSessionRef.current;
        setTree((previous) => ({
          ...previous,
          [path]: { entries: previous[path] ? previous[path].entries : [], loaded: false },
        }));
        try {
          const payload = await loadTree(path);
          if (session !== rootSessionRef.current) return;
          setTree((previous) => ({ ...previous, [path]: { entries: payload.entries, loaded: true } }));
          setError('');
        } catch (failure) {
          if (session !== rootSessionRef.current) return;
          setError(failure && failure.message ? failure.message : tr('sideFilesFailed'));
        }
      }, []);

      // The tree root follows the workspace selected in the sidebar header;
      // the root path, the live session and an explicit epoch all reset the
      // listing (expanded folders included) and fetch the new root.
      React.useEffect(() => {
        if (!rootReady) return;
        rootSessionRef.current = rootToken;
        setTree({ '.': { entries: [], loaded: false } });
        setExpanded({});
        setError('');
        setLoading(true);
        openDir('.').then(
          () => {
            if (rootSessionRef.current === rootToken) setLoading(false);
          },
          () => {
            if (rootSessionRef.current === rootToken) setLoading(false);
          },
        );
      }, [openDir, rootToken, rootReady]);

      const toggle = (entry) => {
        if (!entry.dir) {
          openFileTab(entry.path);
          return;
        }
        setExpanded((previous) => {
          const next = { ...previous };
          if (next[entry.path]) delete next[entry.path];
          else {
            next[entry.path] = true;
            if (!tree[entry.path] || !tree[entry.path].loaded) void openDir(entry.path);
          }
          return next;
        });
      };

      const rows = [];
      const walk = (path, depth) => {
        const node = tree[path];
        const entries = node && Array.isArray(node.entries) ? node.entries : [];
        for (const entry of entries) {
          rows.push(
            FileTreeRow({
              entry,
              depth,
              open: !!expanded[entry.path],
              onClick: toggle,
              onContextMenu: openFileMenu,
            }),
          );
          if (entry.dir && expanded[entry.path] && depth < 8) walk(entry.path, depth + 1);
        }
      };
      walk('.', 0);

      const refresh = () => {
        treeCache.clear();
        setExpanded({});
        setTree({ '.': { entries: [], loaded: false } });
        setLoading(true);
        void openDir('.').then(() => setLoading(false), () => setLoading(false));
      };

      return h(
        'div',
        { className: 'dshx-tree' },
        h(
          'div',
          { className: 'dshx-tree-bar' },
          h('span', { className: 'dshx-tree-root' }, tr('sideFilesRoot')),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('sideFilesRefresh'),
              title: tr('sideFilesRefresh'),
              onClick: refresh,
            },
            icon('refresh', 12),
          ),
        ),
        h(
          'div',
          { className: 'dshx-tree-body dshx-scroll', role: 'tree', 'aria-label': tr('sideFilesRoot') },
          loading
            ? h('div', { className: 'dshx-side-empty' }, tr('sideFilesLoading'))
            : error
              ? h('div', { className: 'dshx-side-empty' }, error)
              : rows.length
                ? rows
                : h('div', { className: 'dshx-side-empty' }, tr('sideFilesEmpty')),
        ),
      );
    }

    function SidebarPluginList() {
      useStore();
      useLocaleRevision();
      const page = store.state.pluginsPage;
      const query = (store.state.pluginsFilter || '').trim().toLowerCase();
      const sort = store.state.pluginsSort || 'name';
      const plugins = page.plugins
        .filter((entry) => matchesFilter(`${entry.title} ${entry.moduleName} ${entry.id}`, query))
        .slice()
        .sort((left, right) => comparePluginRows(left, right, sort));
      const bundles = page.bundles
        .filter((bundle) => matchesFilter(`${bundle.title} ${bundle.name} ${bundle.version}`, query))
        .slice()
        .sort((left, right) => compareBundleRows(left, right, sort));
      const selected = page.selectedId || '';
      const pick = (id, title) => {
        openPluginTab(id, title);
      };
      const MAX_PLUGIN_ROWS = 60;
      const MAX_BUNDLE_ROWS = 24;
      const shownPlugins = plugins.slice(0, MAX_PLUGIN_ROWS);
      const shownBundles = bundles.slice(0, MAX_BUNDLE_ROWS);
      const truncated = plugins.length > shownPlugins.length || bundles.length > shownBundles.length;
      const loading = page.status === 'loading' && !page.plugins.length;
      return h(
        'div',
        { className: 'dshx-side-pane' },
        h(
          'div',
          { className: 'dshx-side-pane-head' },
          h('span', { className: 'dshx-side-pane-title' }, tr('pagePluginsTitle')),
          h('span', { className: 'dshx-side-pane-count' }, `${page.counts ? page.counts.active || 0 : 0}/${page.plugins.length}`),
          h(
            'select',
            {
              className: 'dshx-side-sort',
              value: sort,
              'aria-label': tr('pageSortLabel'),
              title: tr('pageSortLabel'),
              onChange: (event) => store.patch({ pluginsSort: event.target.value }),
            },
            h('option', { value: 'name' }, tr('pageSortName')),
            h('option', { value: 'version' }, tr('pageSortVersion')),
            h('option', { value: 'source' }, tr('pageSortSource')),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('pagePluginsInstall'),
              title: tr('pagePluginsInstall'),
              onClick: () => openPluginInstall(),
            },
            icon('plug', 12),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('pageRefresh'),
              title: tr('pageRefresh'),
              onClick: () => void loadPluginsPage(true),
            },
            icon('refresh', 12),
          ),
        ),
        h(
          'div',
          { className: 'dshx-files-search' },
          icon('search', 12),
          h('input', {
            className: 'dshx-files-search-input',
            type: 'search',
            value: store.state.pluginsFilter || '',
            placeholder: tr('pageFilterPlaceholder'),
            'aria-label': tr('pageFilterPlaceholder'),
            onChange: (event) => store.patch({ pluginsFilter: event.target.value }),
          }),
        ),
        h(
          'div',
          { className: 'dshx-fs dshx-scroll' },
          loading
            ? h('div', { className: 'dshx-side-empty' }, tr('pageLoading'))
            : page.status === 'error'
              ? h('div', { className: 'dshx-side-empty' }, page.error || tr('pageFailed'))
              : [
                  plugins.length
                    ? h(
                        'div',
                        { className: 'dshx-fs-sec', key: 'plugins' },
                        h('div', { className: 'dshx-fs-sec-title' }, `${tr('pagePluginsGroupPlugins')} · ${plugins.length}`),
                        shownPlugins.map((entry) =>
                          h(
                            'button',
                            {
                              key: `p:${entry.id}`,
                              type: 'button',
                              className: selected === `p:${entry.id}` ? 'dshx-fs-row is-on' : 'dshx-fs-row',
                              title: entry.id,
                              onClick: () => pick(`p:${entry.id}`, entry.title || entry.moduleName),
                            },
                            h(
                              'span',
                              { className: 'dshx-fs-badge', 'aria-hidden': 'true' },
                              String(entry.title || entry.moduleName || '?').slice(0, 1).toUpperCase(),
                            ),
                            h(
                              'span',
                              { className: 'dshx-fs-copy' },
                              h('span', { className: 'dshx-fs-name' }, highlightMatch(entry.title || entry.moduleName, query)),
                              h('span', { className: 'dshx-fs-path' }, entry.moduleName),
                            ),
                            h('span', { className: 'dshx-fs-state', 'data-tone': phaseTone(entry.fiberPhase) }, ''),
                          ),
                        ),
                      )
                    : null,
                  bundles.length
                    ? h(
                        'div',
                        { className: 'dshx-fs-sec', key: 'bundles' },
                        h('div', { className: 'dshx-fs-sec-title' }, `${tr('pagePluginsGroupBundles')} · ${bundles.length}`),
                        shownBundles.map((bundle) =>
                          h(
                            'button',
                            {
                              key: `b:${bundle.name}`,
                              type: 'button',
                              className: selected === `b:${bundle.name}` ? 'dshx-fs-row is-on' : 'dshx-fs-row',
                              title: bundle.name,
                              onClick: () => pick(`b:${bundle.name}`, bundle.title || bundle.name),
                            },
                            h('span', { className: 'dshx-fs-badge', 'aria-hidden': 'true' }, 'B'),
                            h(
                              'span',
                              { className: 'dshx-fs-copy' },
                              h('span', { className: 'dshx-fs-name' }, highlightMatch(bundle.title || bundle.name, query)),
                              h('span', { className: 'dshx-fs-path' }, bundle.version ? `v${bundle.version}` : bundle.name),
                            ),
                            h('span', { className: 'dshx-fs-state', 'data-tone': bundle.enabled ? 'ok' : 'idle' }, ''),
                          ),
                        ),
                      )
                    : null,
                  !plugins.length && !bundles.length
                    ? h('div', { className: 'dshx-side-empty' }, query ? tr('pageFilterEmpty') : tr('pageEmpty'))
                    : null,
                  truncated
                    ? h(
                        'div',
                        { className: 'dshx-fs-note' },
                        tr('pageListTruncated').replace('{n}', String(MAX_PLUGIN_ROWS)),
                      )
                    : null,
                ],
        ),
      );
    }

    function SidebarAutomationList() {
      useStore();
      useLocaleRevision();
      const page = store.state.automationsPage;
      const selected = page.selectedId || '';
      const pick = (id, title) => {
        openAutomationTab(id, title);
      };
      const groups = [
        { id: 'active', label: tr('pageSchedActive'), rows: page.tasks.filter((task) => task.status === 'active') },
        { id: 'paused', label: tr('pageSchedPaused'), rows: page.tasks.filter((task) => task.status === 'paused') },
        { id: 'ended', label: tr('pageSchedEnded'), rows: page.tasks.filter((task) => task.status === 'ended') },
      ].filter((group) => group.rows.length);
      const loading = page.status === 'loading' && !page.tasks.length;
      return h(
        'div',
        { className: 'dshx-side-pane' },
        h(
          'div',
          { className: 'dshx-side-pane-head' },
          h('span', { className: 'dshx-side-pane-title' }, tr('pageAutomationsTitle')),
          h('span', { className: 'dshx-side-pane-count' }, `${page.tasks.length}`),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('pageAutomationsNew'),
              title: tr('pageAutomationsNew'),
              onClick: () => openAutomationForm(null),
            },
            icon('plus', 12),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('pageRefresh'),
              title: tr('pageRefresh'),
              onClick: () => void loadAutomationsPage(true),
            },
            icon('refresh', 12),
          ),
        ),
        h(
          'div',
          { className: 'dshx-fs dshx-scroll' },
          loading
            ? h('div', { className: 'dshx-side-empty' }, tr('pageLoading'))
            : page.status === 'error'
              ? h('div', { className: 'dshx-side-empty' }, page.error || tr('pageFailed'))
              : groups.length
                ? groups.map((group) =>
                    h(
                      'div',
                      { className: 'dshx-fs-sec', key: group.id },
                      h('div', { className: 'dshx-fs-sec-title' }, `${group.label} · ${group.rows.length}`),
                      group.rows.map((task) =>
                        h(
                          'button',
                          {
                            key: task.id,
                            type: 'button',
                            className: selected === task.id ? 'dshx-fs-row is-on' : 'dshx-fs-row',
                            title: task.prompt || task.title || task.id,
                            onClick: () => pick(task.id, task.title || task.id),
                          },
                          h('span', { className: 'dshx-sdot', 'data-state': task.status, 'aria-hidden': 'true' }),
                          h(
                            'span',
                            { className: 'dshx-fs-copy' },
                            h('span', { className: 'dshx-fs-name' }, task.title || task.id),
                            h('span', { className: 'dshx-fs-path' }, scheduleText(task)),
                          ),
                        ),
                      ),
                    ),
                  )
                : h('div', { className: 'dshx-side-empty' }, tr('pageAutomationsEmpty')),
        ),
      );
    }

    // The footer button is mounted on <body>: the shell paints its status
    // bar after the sidebar column, so anything drawn inside the column at
    // that height is covered. A portal plus a fixed frame keeps the button
    // on the window's bottom edge, panel-wide.
    function portalFooter(node) {
      if (!node || typeof document === 'undefined') return node;
      if (typeof ReactDOM.createPortal !== 'function') return node;
      return ReactDOM.createPortal(node, document.body);
    }

    // One-shot DOM report for the sidebar geometry work. The desktop renderer
    // has no debugging port, so the only way to see what the shipped shell
    // actually hands the panel is to send a measurement to our own host half
    // (POST /audit appends a line to .dsh-probe/live-audit.jsonl).
    let audited = false;
    function reportSidebarGeometry(side) {
      try {
        const chain = [];
        let node = side;
        for (let depth = 0; node && depth < 9; depth += 1) {
          const box = node.getBoundingClientRect();
          const cs = window.getComputedStyle(node);
          chain.push({
            tag: node.tagName,
            cls: String(node.className || '').slice(0, 180),
            display: cs.display,
            flex: cs.flex,
            flexDir: cs.flexDirection,
            height: cs.height,
            top: Math.round(box.top),
            bottom: Math.round(box.bottom),
            h: Math.round(box.height),
          });
          node = node.parentElement;
        }
        const list = side.querySelector('.dshx-side-list');
        const bar = document.querySelector('[data-dshx-statusbar]');
        const shellClasses = Array.from(document.querySelectorAll('[class*="wtg9ga_"]'))
          .slice(0, 14)
          .map((el) => String(el.className || '').slice(0, 120));
        const payload = {
          version: '1.15.0',
          win: { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio },
          chain,
          shellClasses,
          list: list
            ? {
                h: Math.round(list.getBoundingClientRect().height),
                top: Math.round(list.getBoundingClientRect().top),
                bottom: Math.round(list.getBoundingClientRect().bottom),
                scrollHeight: list.scrollHeight,
                rows: list.children.length,
              }
            : null,
          statusbarTop: bar ? Math.round(bar.getBoundingClientRect().top) : null,
        };
        fetch(API + '/audit', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        }).catch(() => {});
      } catch (error) {
        void error;
      }
    }

    function WorkspaceSidebar(props) {
      const state = store.state;
      const wide = !props || props.wide !== false;
      window.__dshxRender = window.__dshxRender || {};
      window.__dshxRender.side = (window.__dshxRender.side || 0) + 1;
      window.__dshxRender.sideWide = wide;
      window.__dshxRender.sideKeys = props ? Object.keys(props).slice(0, 24) : [];
      useStore();
      useLocaleRevision();
      const useSessions = props && typeof props.useSessions === 'function' ? props.useSessions : NO_SELECTOR_HOOK;
      const useWorkspaces =
        props && typeof props.useWorkspaces === 'function' ? props.useWorkspaces : NO_SELECTOR_HOOK;
      const useSessionStatus =
        props && typeof props.useSessionStatus === 'function' ? props.useSessionStatus : NO_SELECTOR_HOOK;
      // The sidebar section follows the explicit pane marker. Activating a
      // plugin / automation / file tab patches sbPane to the matching section,
      // so the layout's panel id is no longer forced through here: the rail
      // "files" entry must be able to switch the sidebar while a detail tab
      // stays open in the content area.
      const pane =
        state.sbPane === 'plugins'
          ? 'plugins'
          : state.sbPane === 'automations'
            ? 'automations'
            : state.sbPane === 'skills'
              ? 'skills'
              : state.sbPane === 'files'
                ? 'files'
                : 'sessions';

      React.useEffect(() => {
        if (pane === 'plugins' && store.state.pluginsPage.status === 'idle') void loadPluginsPage(false);
        else if (pane === 'automations' && store.state.automationsPage.status === 'idle') void loadAutomationsPage(false);
        else if (pane === 'skills') void loadSkills(false);
        const root = document.documentElement;
        if (root) root.setAttribute('data-dshx-pane', pane);
      }, [pane]);
      const sessionsSnapshot = useSessions((value) => value);
      const workspaceSnapshot = useWorkspaces((value) => value);
      const statusMap = useSessionStatus((value) => value);
      const derived = React.useMemo(
        () => buildSidebarGroups(sessionsSnapshot, workspaceSnapshot, statusMap),
        [sessionsSnapshot, workspaceSnapshot, statusMap, state.sessionsQuery],
      );
      const expandSidebar = props && typeof props.expandSidebar === 'function' ? props.expandSidebar : null;
      // The list column should end where the conversation column ends, so the
      // two surfaces read as one block instead of leaving an empty band.
      React.useEffect(() => {
        // The shell column stops at the status bar, and the panel should own
        // that column outright: the stylesheet makes the workspace row fill
        // it (see the wtg9ga_scrollArea grid rule), so nothing here has to
        // move the panel past the box the shell clips it in.
        const apply = () => {
          const side = document.querySelector('.dshx-side');
          if (!side) return;
          const rect = side.getBoundingClientRect();
          // A collapsed panel must still be repairable, so only an invisible
          // column (another pane owns the seat) bails out here.
          if (rect.width < 80) return;
          // The panel fills the shell column again: the fixed footer that used
          // to ride the window edge is gone (the header owns 「＋」 now), and
          // lifting the panel past the column left a tone seam above the status
          // bar, so the escape hatches are dropped here.
          side.style.removeProperty('position');
          side.style.removeProperty('z-index');
          // The shell sizes its own sidebar rows to content, so the panel used
          // to be grown by hand down to the status bar. That made it taller
          // than the box the shell clips it in, which cut the last rows and
          // left the dead band above the status bar this list is supposed to
          // fill. The stylesheet now lets the workspace row fill the column,
          // so the panel stretches on its own: drop any height an earlier
          // build (or an HMR reload without a refresh) left behind.
          // A slot surface wrapper can sit between that row and the panel, and
          // a block-level wrapper leaves the panel content sized — the list then
          // collapses to a sliver under the header. The stylesheet turns that
          // wrapper chain into a filling flex column and makes the panel fill
          // whatever box it lands in; measure anyway, so a wrapper the rules do
          // not know about still gets a panel that owns its column.
          const region = side.closest('[class*="wtg9ga_regionArea"]');
          const clipEl = document.querySelector('[class*="wtg9ga_scrollArea"]');
          const regionTop = region ? region.getBoundingClientRect().top : rect.top;
          const regionBox = region ? region.getBoundingClientRect() : null;
          const clipBox = clipEl ? clipEl.getBoundingClientRect() : null;
          const want = regionBox && regionBox.height > 160
            ? regionBox.height
            : clipBox ? clipBox.bottom - regionTop - 2 : 0;
          if (want > 160 && rect.height < want - 40) {
            side.style.height = Math.round(want) + 'px';
          } else if (side.style.height) {
            side.style.removeProperty('height');
          }
          if (!audited) {
            audited = true;
            reportSidebarGeometry(side);
          }
          // Keep the workspace row on the same line as the conversation tab
          // strip and the rail avatar: the strip is the reference, so the
          // header is nudged by whatever delta layout leaves behind.
          {
            const strip = document.querySelector('.dshx-tabs');
            const head = side.querySelector('.dshx-side-head');
            const avatar = document.querySelector('.dshx-rail-avatar');
            // The strip's own box reads 3px lower than where the pill text
            // actually sits once the shell's tab padding is applied; measuring
            // to the box alone leaves the row visually low.
            const FINE_TUNE = -3;
            if (strip && head) {
              const box = strip.getBoundingClientRect();
              const line = box.top + box.height / 2 + FINE_TUNE;
              const headBox = head.getBoundingClientRect();
              const delta = line - (headBox.top + headBox.height / 2);
              const current = Number.parseFloat(head.style.marginTop) || 0;
              if (Math.abs(delta) > 0.5) {
                const next = Math.max(-26, Math.min(26, Math.round(current + delta)));
                if (next !== current) head.style.marginTop = next + 'px';
              }
              // The rail avatar rides the same line: measure it against the
              // strip as well instead of hard-coding a padding.
              if (avatar) {
                const avatarBox = avatar.getBoundingClientRect();
                const drift = line - (avatarBox.top + avatarBox.height / 2);
                const margin = Number.parseFloat(avatar.style.marginTop) || 0;
                if (Math.abs(drift) > 0.5) {
                  const nextMargin = Math.max(-18, Math.min(18, Math.round(margin + drift)));
                  if (nextMargin !== margin) avatar.style.marginTop = nextMargin + 'px';
                }
              }
            }
          }
          const root = document.documentElement;
          if (!root) return;
          root.style.removeProperty('--dshx-snf-l');
          root.style.removeProperty('--dshx-snf-w');
          root.style.removeProperty('--dshx-sb-left');
          // The shell's own "new session" row would sit right above the status
          // bar and read as a second, empty control strip; the header 「＋」
          // replaces it.
          {
            // The shell still renders its own new-session row inside the
            // column. This bundle draws the footer, so that row is marked and
            // hidden — otherwise its label is squeezed into the status bar.
            const label = '新建会话';
            const nodes = Array.from(document.querySelectorAll('div, button, a, span'))
              .filter((node) => (node.textContent || '').trim() === label)
              .filter((node) => !node.closest('.dshx-snf'));
            const deepest = nodes.filter((node) => !nodes.some((other) => other !== node && node.contains(other)));
            if (deepest.length) {
              let target = deepest[0];
              for (let step = 0; step < 3 && target.parentElement; step += 1) {
                if (target.getAttribute('data-dshx-shellnew') === 'on') break;
                target = target.parentElement;
              }
              if (target.getAttribute('data-dshx-shellnew') !== 'on') target.setAttribute('data-dshx-shellnew', 'on');
            }
          }
        };
        // Whatever the shell grid is doing, the panel must not slide: the wheel
        // over the header scrolled this grid and dragged the whole column up.
        const pin = () => {
          const grid = document.querySelector('[class*="wtg9ga_scrollArea"]');
          if (!grid || grid.__dshxPinned) return;
          grid.__dshxPinned = true;
          grid.addEventListener('scroll', () => {
            if (grid.scrollTop !== 0) grid.scrollTop = 0;
          }, { passive: true });
        };
        const beacon = () => {};
        apply();
        pin();
        const timer = setInterval(() => { apply(); pin(); }, 700);
        window.addEventListener('resize', apply);
        return () => {
          clearInterval(timer);
          window.removeEventListener('resize', apply);
        };
      }, []);
      const expand = () => {
        if (!expandSidebar) return;
        try {
          expandSidebar();
        } catch {}
      };

      React.useEffect(() => {
        if (!state.sbWsMenu && !state.sbRowMenu) return undefined;
        const onDown = (event) => {
          const target = event.target;
          if (target && target.closest && target.closest('[data-dshx-side-menu]')) return;
          store.patch({ sbWsMenu: false, sbRowMenu: '' });
        };
        document.addEventListener('mousedown', onDown, true);
        return () => document.removeEventListener('mousedown', onDown, true);
      }, [state.sbWsMenu, state.sbRowMenu]);

      if (!wide) return null;

      const currentWorkspace =
        derived.views.find((view) => view.id === derived.currentWorkspaceId) || null;
      const workspaceTitle = currentWorkspace ? currentWorkspace.title : tr('sideNoWorkspace');
      const workspacePath = currentWorkspace && currentWorkspace.path ? toSlashes(currentWorkspace.path) : '';

      const renderSessionRow = (row) =>
        h(
          'div',
          { key: row.id, className: 'dshx-side-row-wrap' },
          h(
            'button',
            {
              type: 'button',
              className: row.active ? 'dshx-side-row is-active' : 'dshx-side-row',
              'aria-current': row.active ? 'true' : undefined,
              title: row.title,
              onClick: () => sideOpenSession(row.id, expand, row.title),
            },
            h(
              'span',
              {
                className: 'dshx-side-dot',
                'data-state': row.pending
                  ? 'pending'
                  : row.running
                    ? 'on'
                    : row.unread
                      ? 'unread'
                      : 'idle',
              },
            ),
            h(
              'span',
              { className: 'dshx-side-row-title' },
              highlightMatch(row.title, state.sessionsQuery),
            ),
            h(SessionNumberTag, { key: 'num', sessionId: row.id }),
            row.time
              ? h('span', { className: 'dshx-side-row-time' }, relativeTime(row.time))
              : null,
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-row-more',
              'aria-haspopup': 'menu',
              'aria-label': tr('sideRename'),
              onClick: (event) => {
                event.stopPropagation();
                store.patch({
                  sbRowMenu: state.sbRowMenu === row.id ? '' : row.id,
                  sbWsMenu: false,
                });
              },
            },
            h('span', { 'aria-hidden': 'true' }, '···'),
          ),
          state.sbRowMenu === row.id
            ? h(
                'div',
                { className: 'dshx-side-menu', role: 'menu', 'data-dshx-side-menu': 'true' },
                h('div', { className: 'dshx-side-menu-title' }, row.title),
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'menuitem',
                    className: 'dshx-side-menu-row',
                    onClick: () => {
                      store.patch({
                        sbRowMenu: '',
                        sbRename: { id: row.id, title: row.title },
                      });
                    },
                  },
                  icon('file', 12),
                  h('span', { className: 'dshx-side-menu-text' }, tr('sideRename')),
                ),
                row.archived
                  ? h(
                      'button',
                      {
                        type: 'button',
                        role: 'menuitem',
                        className: 'dshx-side-menu-row',
                        onClick: () => {
                          store.patch({ sbRowMenu: '' });
                          void sideUnarchiveSession(row.id);
                        },
                      },
                      icon('archive', 12),
                      h('span', { className: 'dshx-side-menu-text' }, tr('sideUnarchive')),
                    )
                  : h(
                      'button',
                      {
                        type: 'button',
                        role: 'menuitem',
                        className: 'dshx-side-menu-row',
                        onClick: () => {
                          store.patch({ sbRowMenu: '' });
                          void sideArchiveSession(row.id);
                        },
                      },
                      icon('archive', 12),
                      h('span', { className: 'dshx-side-menu-text' }, tr('sideArchive')),
                    ),
              )
            : null,
        );

      return h(
        'div',
        { className: 'dshx-side', 'data-pane': pane },
        h(
          'div',
          { className: 'dshx-side-top' },
          h(
            'div',
            { className: 'dshx-side-head' },
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-side-ws',
                'aria-haspopup': 'menu',
                'aria-expanded': state.sbWsMenu ? 'true' : 'false',
                title: workspacePath || workspaceTitle,
                onClick: () => store.patch({ sbWsMenu: !state.sbWsMenu, sbRowMenu: '' }),
              },
              h(
                'span',
                { className: 'dshx-side-mark', 'aria-hidden': 'true' },
                String(workspaceTitle || 'W').trim().slice(0, 1).toUpperCase(),
              ),
              h('span', { className: 'dshx-side-ws-name' }, workspaceTitle),
              h('span', { className: 'dshx-side-chevron' }, svg(['m6 9 6 6 6-6'], 12)),
            ),
            pane === 'sessions'
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: state.sbSearchOpen ? 'dshx-side-tool is-on' : 'dshx-side-tool',
                    'aria-label': tr('sideSearchPlaceholder'),
                    title: tr('sideSearchPlaceholder'),
                    'aria-pressed': state.sbSearchOpen ? 'true' : 'false',
                    onClick: () => store.patch({ sbSearchOpen: !state.sbSearchOpen }),
                  },
                  icon('search', 14),
                )
              : null,
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-side-tool',
                'aria-label': tr('sideNewSession'),
                title: tr('sideNewSession'),
                onClick: () => {
                  expand();
                  sideNewSession(derived.currentWorkspaceId);
                },
              },
              icon('plus', 14),
            ),
          ),
          pane === 'sessions' && state.sbSearchOpen
            ? h(
                'div',
                { className: 'dshx-side-search' },
                icon('search', 13),
                h('input', {
                  className: 'dshx-side-search-input',
                  type: 'search',
                  value: state.sessionsQuery,
                  placeholder: tr('sideSearchPlaceholder'),
                  'aria-label': tr('sideSearchPlaceholder'),
                  spellCheck: false,
                  autoFocus: true,
                  onChange: (event) => store.patch({ sessionsQuery: event.target.value }),
                }),
                state.sessionsQuery
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshx-side-search-clear',
                        'aria-label': tr('close'),
                        title: tr('close'),
                        onClick: () => store.patch({ sessionsQuery: '' }),
                      },
                      icon('close', 11),
                    )
                  : null,
              )
            : null,
        ),
        state.sbWsMenu
          ? h(
              'div',
              { className: 'dshx-side-menu', role: 'menu', 'data-dshx-side-menu': 'true' },
              h('div', { className: 'dshx-side-menu-title' }, tr('sideWorkspaces')),
              derived.views.map((view) =>
                h(
                  'button',
                  {
                    key: view.id || view.title,
                    type: 'button',
                    role: 'menuitem',
                    title: view.path || view.title,
                    className:
                      view.id === derived.currentWorkspaceId
                        ? 'dshx-side-menu-row is-on'
                        : 'dshx-side-menu-row',
                    onClick: () => {
                      store.patch({ sbWsMenu: false });
                      expand();
                      sideOpenWorkspace(view.id);
                    },
                  },
                  icon('file', 12),
                  h('span', { className: 'dshx-side-menu-text' }, view.title),
                  view.path && basename(view.path) !== view.title
                    ? h('span', { className: 'dshx-side-menu-sub' }, basename(view.path))
                    : null,
                ),
              ),
              h('div', { className: 'dshx-side-menu-sep' }),
              h(
                'button',
                {
                  type: 'button',
                  role: 'menuitem',
                  className: 'dshx-side-menu-row',
                  onClick: () => {
                    store.patch({ sbWsMenu: false });
                    sideCreateWorkspace();
                  },
                },
                icon('plus', 12),
                h('span', { className: 'dshx-side-menu-text' }, tr('sideNewWorkspace')),
              ),
            )
          : null,
        h(
          'div',
          { className: 'dshx-side-list dshx-scroll', role: 'list', 'aria-label': tr('sideWorkspaces') },
          derived.groups.length || derived.archivedRows.length
            ? [
                ...derived.groups.map((group) => {
                  const collapsed = Boolean((state.sbCollapsed || {})[group.key]);
                  return h(
                    'div',
                    {
                      key: group.key,
                      className: collapsed ? 'dshx-side-group is-collapsed' : 'dshx-side-group',
                    },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshx-side-group-title',
                        'aria-expanded': collapsed ? 'false' : 'true',
                        onClick: () =>
                          store.patch({
                            sbCollapsed: Object.assign({}, state.sbCollapsed || {}, {
                              [group.key]: !collapsed,
                            }),
                          }),
                      },
                      h(
                        'span',
                        { className: 'dshx-side-group-chevron' },
                        svg(['m6 9 6 6 6-6'], 10),
                      ),
                      h('span', null, group.title),
                      h(
                        'span',
                        { className: 'dshx-side-group-count' },
                        String(group.rows.length),
                      ),
                    ),
                    collapsed ? null : group.rows.map(renderSessionRow),
                  );
                }),
                derived.archivedRows.length
                  ? h(
                      'div',
                      {
                        key: 'time:archived',
                        className: state.sbArchivedOpen ? 'dshx-side-group' : 'dshx-side-group is-collapsed',
                      },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'dshx-side-group-title',
                          'aria-expanded': state.sbArchivedOpen ? 'true' : 'false',
                          onClick: () => store.patch({ sbArchivedOpen: !state.sbArchivedOpen }),
                        },
                        h(
                          'span',
                          { className: 'dshx-side-group-chevron' },
                          svg(['m6 9 6 6 6-6'], 10),
                        ),
                        h('span', null, tr('sideArchived')),
                        h(
                          'span',
                          { className: 'dshx-side-group-count' },
                          String(derived.archivedRows.length),
                        ),
                      ),
                      state.sbArchivedOpen ? derived.archivedRows.map(renderSessionRow) : null,
                    )
                  : null,
              ]
            : h(
                'div',
                { className: 'dshx-side-empty' },
                derived.query ? tr('sideSearchEmpty') : tr('sideEmpty'),
              ),
        ),
        pane === 'files' ? h(FilesPane, { rootPath: workspacePath }) : null,
        pane === 'plugins' ? h(SidebarPluginList) : null,
        pane === 'skills' ? h(SidebarSkillList) : null,
        pane === 'automations' ? h(SidebarAutomationList) : null,
        state.sbNotice ? h('div', { className: 'dshx-side-notice', role: 'status' }, state.sbNotice) : null,
      );
    }

    function SidebarRenameDialog() {
      useLocaleRevision();
      const state = store.state;
      const pending = state.sbRename;
      const [value, setValue] = React.useState('');
      const inputRef = React.useRef(null);

      React.useEffect(() => {
        setValue(pending && pending.title ? String(pending.title) : '');
      }, [pending && pending.id]);

      React.useEffect(() => {
        const node = inputRef.current;
        if (!node || !pending) return;
        if (typeof node.focus === 'function') node.focus();
        if (typeof node.select === 'function') node.select();
      }, [pending && pending.id]);

      if (!pending) return null;

      const close = () => store.patch({ sbRename: null });
      const submit = () => {
        const next = value.trim();
        if (!next || next === pending.title) {
          close();
          return;
        }
        sideRenameSession(pending.id, next);
        close();
      };

      return ModalShell({
        title: tr('sideRenameTitle'),
        subtitle: tr('sideRenameSub'),
        labelledBy: 'dshx-side-rename-title',
        onClose: close,
        children: h('input', {
          ref: inputRef,
          className: 'dshx-rename-input',
          value,
          'aria-labelledby': 'dshx-side-rename-title',
          onChange: (event) => setValue(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              submit();
            }
          },
        }),
        footer: h(
          React.Fragment,
          null,
          h('button', { type: 'button', className: 'dshx-btn-ghost', onClick: close }, tr('sideCancel')),
          h('button', { type: 'button', className: 'dshx-btn', onClick: submit }, tr('sideSave')),
        ),
      });
    }

