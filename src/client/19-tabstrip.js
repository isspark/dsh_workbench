    // ── tab strip + tab panels ─────────────────────────────────────────
    function tabTypeMarker(kind) {
      const names = {
        session: 'chat',
        file: 'file',
        plugin: 'plug',
        plugins: 'plug',
        automation: 'clock',
        automations: 'clock',
        search: 'search',
        overview: 'grid',
      };
      return h(
        'span',
        { className: 'dshx-tab-type', 'aria-hidden': 'true' },
        kind === 'diff' ? '±' : icon(names[kind] || 'file', 12),
      );
    }

    // The shell's conversation header sits above the scroll container and gets
    // clipped by it, so its edge toggles can never reach the strip line. The
    // strip therefore draws the row itself and forwards the two document
    // controls to the shell's own (invisible but live) header buttons.
    function clickHeaderControl(cluster) {
      const header = document.querySelector('[class*="an3WzG_header"]');
      if (!header) return;
      const selector =
        cluster === 'panel'
          ? '[class*="an3WzG_headerCorner"] button, [class*="an3WzG_headerCorner"] [role="button"]'
          : '[class*="an3WzG_headerUtilities"] button, [class*="an3WzG_headerUtilities"] [role="button"]';
      const target = header.querySelector(selector);
      if (target) target.click();
    }

    function toggleShellSidebar() {
      const layout = typeof appCtx !== 'undefined' && appCtx ? appCtx.get('layout') : null;
      if (layout && typeof layout.toggleSidebar === 'function') layout.toggleSidebar();
    }

    // The "⋯" belongs to the strip. The shell's own menu button is clipped
    // together with its header, so forwarding its click would anchor the
    // popover to a rect that is not on screen. The menu below reads the
    // shell's view tabs and clicks them directly (a view switch opens no
    // popover, so the click-through is exact), then lists the open tabs.
    function TabStrip() {
      useStore();
      useLocaleRevision();
      const state = store.state;
      // A single session tab is a real tab too: the strip stays visible so it
      // can be closed, reordered or inspected exactly like a file tab.
      const visible = state.tabs.length > 0;
      const [rect, setRect] = React.useState(null);
      const [overflow, setOverflow] = React.useState(false);
      const [listMenu, setListMenu] = React.useState(null);
      const trackRef = React.useRef(null);
      const moreRef = React.useRef(null);
      const menuRef = React.useRef(null);

      // Anchor the dropdown to the rail button itself: its right edge lines up
      // with the button, and it opens just below the 34px strip. When there is
      // no room below, it flips above the strip instead.
      function tabListPosition(anchor, count) {
        const width = 250;
        const height = Math.min(320, 34 + count * 31);
        const viewWidth = window.innerWidth || 1200;
        const viewHeight = window.innerHeight || 800;
        const box = anchor.getBoundingClientRect();
        const x = Math.max(8, Math.min(box.right - width, viewWidth - width - 8));
        const below = box.bottom + 6;
        const y =
          below + height <= viewHeight - 8
            ? below
            : Math.max(8, Math.min(box.top - height - 6, viewHeight - height - 8));
        return { x, y };
      }

      React.useEffect(() => {
        syncLiveSession();
      }, [state.live && state.live.sessionId]);

      React.useEffect(() => {
        if (!visible) return undefined;
        const column = document.querySelector('[class*="centerCol"]');
        if (!column) return undefined;
        const measure = () => {
          const box = column.getBoundingClientRect();
          setRect((previous) => {
            if (
              previous &&
              Math.abs(previous.left - box.left) < 0.5 &&
              Math.abs(previous.top - box.top) < 0.5 &&
              Math.abs(previous.width - box.width) < 0.5
            ) {
              return previous;
            }
            return { left: box.left, top: box.top, width: box.width };
          });
        };
        measure();
        const previousPadding = column.style.paddingTop;
        column.style.paddingTop = `${TAB_STRIP_HEIGHT}px`;
        document.documentElement.setAttribute('data-dshx-strip', 'on');
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
        if (observer) {
          observer.observe(column);
          observer.observe(document.documentElement);
        }
        window.addEventListener('resize', measure);
        return () => {
          window.removeEventListener('resize', measure);
          if (observer) observer.disconnect();
          document.documentElement.removeAttribute('data-dshx-strip');
          if (previousPadding) column.style.paddingTop = previousPadding;
          else column.style.removeProperty('padding-top');
        };
      }, [visible]);

      // Tabs shrink down to their minimum width first; only when even that
      // cannot fit does the strip fall back to a "more tabs" dropdown instead
      // of a horizontal scrollbar.
      React.useLayoutEffect(() => {
        if (!visible) return undefined;
        const track = trackRef.current;
        if (!track) return undefined;
        const measure = () => {
          const next = track.scrollWidth > track.clientWidth + 1;
          setOverflow((previous) => (previous === next ? previous : next));
        };
        measure();
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
        if (observer) {
          observer.observe(track);
          observer.observe(document.documentElement);
        }
        window.addEventListener('resize', measure);
        return () => {
          if (observer) observer.disconnect();
          window.removeEventListener('resize', measure);
        };
      }, [visible, state.tabs.length, state.activeTabId, rect && rect.width]);

      // Keep the active tab visible inside the clipped track.
      React.useLayoutEffect(() => {
        if (!visible) return;
        const track = trackRef.current;
        if (!track) return;
        if (!overflow) {
          if (track.scrollLeft) track.scrollLeft = 0;
          return;
        }
        const active = track.querySelector('[data-tab-id="' + state.activeTabId + '"]');
        if (!active) return;
        const outer = track.getBoundingClientRect();
        const inner = active.getBoundingClientRect();
        if (inner.left < outer.left) track.scrollLeft -= outer.left - inner.left + 2;
        else if (inner.right > outer.right) track.scrollLeft += inner.right - outer.right + 2;
      }, [visible, overflow, state.activeTabId, state.tabs.length, rect && rect.width]);

      React.useEffect(() => {
        if (!overflow && listMenu) setListMenu(null);
      }, [overflow, listMenu ? listMenu.y : '']);

      React.useEffect(() => {
        if (!listMenu) return undefined;
        const onPointerDown = (event) => {
          const target = event.target;
          if (target && target.closest && (target.closest('[data-dshx-tab-list]') || target.closest('[data-dshx-tab-more]'))) return;
          setListMenu(null);
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          setListMenu(null);
        };
        let frame = 0;
        const reposition = () => {
          if (frame) return;
          frame = window.requestAnimationFrame(() => {
            frame = 0;
            const anchor = moreRef.current;
            if (!anchor) return;
            const next = tabListPosition(anchor, store.state.tabs.length);
            setListMenu((previous) => {
              if (!previous) return previous;
              if (Math.abs(previous.x - next.x) < 0.5 && Math.abs(previous.y - next.y) < 0.5) return previous;
              return { x: next.x, y: next.y };
            });
          });
        };
        document.addEventListener('mousedown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        document.addEventListener('scroll', reposition, true);
        window.addEventListener('resize', reposition);
        return () => {
          if (frame) window.cancelAnimationFrame(frame);
          document.removeEventListener('mousedown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
          document.removeEventListener('scroll', reposition, true);
          window.removeEventListener('resize', reposition);
        };
      }, [listMenu ? listMenu.y : '']);


      // Measure only once the list exists in the DOM (and re-measure if the
      // tab count changes), so the dropdown can never open at a stale spot.
      React.useLayoutEffect(() => {
        if (!listMenu) return;
        const anchor = moreRef.current;
        if (!anchor) return;
        const next = tabListPosition(anchor, state.tabs.length);
        if (Math.abs(listMenu.x - next.x) < 0.5 && Math.abs(listMenu.y - next.y) < 0.5) return;
        setListMenu(next);
      }, [listMenu ? listMenu.x : null, listMenu ? listMenu.y : null, state.tabs.length]);

      if (!visible) return null;
      const openTabList = () => {
        if (!moreRef.current) return;
        if (listMenu) {
          setListMenu(null);
          return;
        }
        // Render the list first, then measure the rail button in a layout
        // effect, so the anchor is always the button's live box.
        setListMenu({ x: -1, y: -1 });
      };
      const stripStyle = rect
        ? { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px` }
        : { visibility: 'hidden', left: '0px', top: '0px', width: '0px' };

      return h(
        React.Fragment,
        null,
        h(
          'div',
          { className: 'dshx-tabs', role: 'tablist', 'aria-label': tr('tabStripLabel'), style: stripStyle },
          h(
            'div',
            { className: 'dshx-tabs-lead' },
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-tabs-tool',
                title: tr('cvToggleSidebar'),
                'aria-label': tr('cvToggleSidebar'),
                onClick: toggleShellSidebar,
              },
              icon('sidebar', 15),
            ),
          ),
          h(
            'div',
            { className: 'dshx-tabs-track', ref: trackRef },
            state.tabs.map((tab) => {
          const isActive = tab.id === state.activeTabId;
          return h(
            'div',
            {
              key: tab.id,
              'data-tab-id': tab.id,
              className: isActive ? 'dshx-tab is-active' : 'dshx-tab',
              'data-kind': tab.kind,
              role: 'tab',
              tabIndex: 0,
              'aria-selected': isActive ? 'true' : 'false',
              title: tab.title || '',
              onClick: () => activateTab(tab.id),
              onContextMenu: (event) => {
                event.preventDefault();
                event.stopPropagation();
                openTabMenu(tab.id, event.clientX, event.clientY);
              },
              onKeyDown: (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  activateTab(tab.id);
                }
              },
            },
            tabTypeMarker(tab.kind),
            h('span', { className: 'dshx-tab-label' }, tab.title || tr('tabUntitled')),
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-tab-close',
                title: tr('tabClose'),
                'aria-label': tr('tabClose'),
                onClick: (event) => {
                  event.stopPropagation();
                  closeTab(tab.id);
                },
              },
              icon('close', 11),
            ),
          );
          }),
          ),
          overflow
            ? h(
                'button',
                {
                  type: 'button',
                  ref: moreRef,
                  'data-dshx-tab-more': 'on',
                  className: listMenu ? 'dshx-tabs-more is-open' : 'dshx-tabs-more',
                  title: tr('tabMore'),
                  'aria-label': tr('tabMore'),
                  'aria-haspopup': 'menu',
                  'aria-expanded': listMenu ? 'true' : 'false',
                  onClick: openTabList,
                },
                icon('chevronDown', 14),
              )
            : null,
          h(
            'div',
            { className: 'dshx-tabs-trail' },
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-tabs-tool',
                title: tr('cvMoreActions'),
                'aria-label': tr('cvMoreActions'),
                'aria-haspopup': 'menu',
                onClick: () => clickHeaderControl('menu'),
              },
              icon('ellipsis', 16),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-tabs-tool',
                title: tr('cvTogglePanel'),
                'aria-label': tr('cvTogglePanel'),
                onClick: () => clickHeaderControl('panel'),
              },
              icon('panel', 15),
            ),
          ),
        ),
        h(TabContextMenu),
        listMenu
          ? ReactDOM.createPortal(
              h(
              'div',
              {
                className: 'dshx-tab-list',
                'data-dshx-tab-list': 'on',
                role: 'menu',
                'aria-label': tr('tabStripLabel'),
                style: {
                  left: `${Math.max(0, listMenu.x)}px`,
                  top: `${Math.max(0, listMenu.y)}px`,
                  visibility: listMenu.x < 0 ? 'hidden' : 'visible',
                },
              },
              state.tabs.map((tab) => {
                const isActive = tab.id === state.activeTabId;
                return h(
                  'div',
                  {
                    key: tab.id,
                    role: 'menuitem',
                    tabIndex: 0,
                    className: isActive ? 'dshx-tab-list-item is-active' : 'dshx-tab-list-item',
                    'data-kind': tab.kind,
                    onClick: () => {
                      setListMenu(null);
                      activateTab(tab.id);
                    },
                    onKeyDown: (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setListMenu(null);
                        activateTab(tab.id);
                      }
                    },
                  },
                  tabTypeMarker(tab.kind),
                  h('span', { className: 'dshx-tab-list-label' }, tab.title || tr('tabUntitled')),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'dshx-tab-list-close',
                      title: tr('tabClose'),
                      'aria-label': tr('tabClose'),
                      onClick: (event) => {
                        event.stopPropagation();
                        closeTab(tab.id);
                      },
                    },
                    icon('close', 11),
                  ),
                );
              }),
              ),
              document.body,
            )
          : null,
      );
    }

    function TabContextMenu() {
      useStore();
      useLocaleRevision();
      const menu = store.state.tabMenu;
      React.useEffect(() => {
        if (!menu) return undefined;
        const onPointerDown = (event) => {
          const target = event.target;
          if (target && target.closest && target.closest('[data-dshx-tab-menu]')) return;
          closeTabMenu();
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          closeTabMenu();
        };
        const dismiss = () => closeTabMenu();
        document.addEventListener('mousedown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('resize', dismiss);
        window.addEventListener('wheel', dismiss, true);
        return () => {
          document.removeEventListener('mousedown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
          window.removeEventListener('resize', dismiss);
          window.removeEventListener('wheel', dismiss, true);
        };
      }, [menu ? menu.tabId : '']);
      if (!menu) return null;
      const list = tabsSnapshot();
      if (!list.length) return null;
      const width = 168;
      const height = 3 * 30 + 12;
      const left = Math.max(8, Math.min(menu.x, (window.innerWidth || 1200) - width - 8));
      const top = Math.max(8, Math.min(menu.y, (window.innerHeight || 800) - height - 8));
      const items = [
        { key: 'close', label: tr('tabMenuClose'), run: () => closeTab(menu.tabId) },
        {
          key: 'others',
          label: tr('tabMenuCloseOthers'),
          disabled: list.length < 2,
          run: () => closeOtherTabs(menu.tabId),
        },
        { key: 'all', label: tr('tabMenuCloseAll'), run: () => closeAllTabs() },
      ];
      return h(
        'div',
        {
          className: 'dshx-tab-menu',
          'data-dshx-tab-menu': 'on',
          role: 'menu',
          'aria-label': tr('tabStripLabel'),
          style: { left: `${left}px`, top: `${top}px` },
        },
        items.map((item) =>
          h(
            'button',
            {
              key: item.key,
              type: 'button',
              role: 'menuitem',
              className: item.disabled ? 'dshx-tab-menu-item is-disabled' : 'dshx-tab-menu-item',
              disabled: !!item.disabled,
              onClick: () => {
                if (item.disabled) return;
                closeTabMenu();
                item.run();
              },
            },
            item.label,
          ),
        ),
      );
    }

    function tabPanelHead(tab, data) {
      const isDiff = tab.kind === 'diff';
      const path = data && data.path ? data.path : '';
      return h(
        'div',
        { className: 'dshx-tab-panel-head' },
        h('span', { className: 'dshx-tab-panel-path', title: path }, path),
        isDiff && data && !data.untracked && !data.loading && !data.error
          ? h(
              'span',
              { className: 'dshx-tab-panel-stat' },
              h('span', { className: 'is-add' }, `+${data.additions || 0}`),
              h('span', { className: 'is-del' }, `−${data.deletions || 0}`),
            )
          : null,
        data && data.loaded
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshx-icon-btn',
                title: tr('pageRefresh'),
                'aria-label': tr('pageRefresh'),
                onClick: () => reloadTab(tab.id),
              },
              icon('refresh', 14),
            )
          : null,
        h(
          'button',
          { type: 'button', className: 'dshx-icon-btn', title: tr('tabClose'), 'aria-label': tr('tabClose'), onClick: () => closeTab(tab.id) },
          icon('close', 14),
        ),
      );
    }

    function FileTabPanel() {
      useStore();
      useLocaleRevision();
      const tab = activeTabEntry();
      if (!tab || tab.kind !== 'file') {
        return h('div', { className: 'dshx-tab-panel' }, h('div', { className: 'dshx-empty' }, tr('tabNoFile')));
      }
      const data = tab.data || { path: (tab.payload && tab.payload.path) || '', loading: true, lines: [] };
      return h(
        'div',
        { className: 'dshx-tab-panel' },
        tabPanelHead(tab, data),
        h('div', { className: 'dshx-tab-panel-body' }, renderPreviewBody(data)),
      );
    }

    function DiffTabPanel() {
      useStore();
      useLocaleRevision();
      const tab = activeTabEntry();
      if (!tab || tab.kind !== 'diff') {
        return h('div', { className: 'dshx-tab-panel' }, h('div', { className: 'dshx-empty' }, tr('tabNoDiff')));
      }
      const data = Object.assign(
        { kind: 'diff' },
        tab.data || { path: (tab.payload && tab.payload.path) || '', loading: true, lines: [] },
      );
      return h(
        'div',
        { className: 'dshx-tab-panel' },
        tabPanelHead(tab, data),
        h('div', { className: 'dshx-tab-panel-body' }, renderPreviewBody(data, { onOpenFile: (path) => openFileTab(path) })),
      );
    }

    // Paints the active tab panel over the conversation column instead of
    // swapping the layout main panel. The conversation stays mounted, so
    // switching back to the session tab is instant.
    function TabSurface() {
      useStore();
      useLocaleRevision();
      const state = store.state;
      const tab = activeTabEntry();
      // Closing every tab leaves the content area empty on purpose: a blank
      // surface covers the conversation instead of falling back to it.
      const blank = !tab && state.tabs.length === 0 && Boolean(state.tabsBlank);
      const visible = (!!tab && tab.kind !== 'session') || blank;
      const [rect, setRect] = React.useState(null);

      React.useEffect(() => {
        if (!visible) return undefined;
        const column = document.querySelector('[class*="centerCol"]');
        if (!column) return undefined;
        const measure = () => {
          const box = column.getBoundingClientRect();
          setRect((previous) => {
            if (
              previous &&
              Math.abs(previous.left - box.left) < 0.5 &&
              Math.abs(previous.top - box.top) < 0.5 &&
              Math.abs(previous.width - box.width) < 0.5 &&
              Math.abs(previous.height - box.height) < 0.5
            ) {
              return previous;
            }
            return { left: box.left, top: box.top, width: box.width, height: box.height };
          });
        };
        measure();
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
        if (observer) {
          observer.observe(column);
          observer.observe(document.documentElement);
        }
        window.addEventListener('resize', measure);
        return () => {
          window.removeEventListener('resize', measure);
          if (observer) observer.disconnect();
        };
      }, [visible]);

      // The conversation stays mounted behind the surface; hide it while a
      // surface is open so the see-through surface shows the wallpaper
      // instead of the conversation underneath.
      React.useEffect(() => {
        const root = document.documentElement;
        if (!visible) {
          // Session tabs render the mounted conversation directly; clear any
          // surface flag left by a previously closed file/page tab.
          root.removeAttribute('data-dshx-surface');
          return undefined;
        }
        root.setAttribute('data-dshx-surface', 'on');
        return () => root.removeAttribute('data-dshx-surface');
      }, [visible]);

      if (!visible) return null;
      let body = null;
      if (blank) body = h(TabBlankSurface);
      else if (tab.kind === 'file') body = h(FileTabPanel);
      else if (tab.kind === 'diff') body = h(DiffTabPanel);
      else if (tab.kind === 'plugin' || tab.kind === 'plugins') body = h(PluginsPage);
      else if (tab.kind === 'automation' || tab.kind === 'automations') body = h(AutomationsPage);
      else if (tab.kind === 'search') body = h(FinderBoundary);
      else if (tab.kind === 'skills' || tab.kind === 'skill') body = h(SkillsPanel);
      // The overview paints itself as a full-window deck in the overlay root;
      // the tab surface only owns the shell's surface flag so the conversation
      // behind it stays hidden.
      else if (tab.kind === 'overview') body = null;
      if (!body) return null;
      // No strip is painted when every tab was closed, so the surface may start
      // at the very top of the column.
      const stripHeight = state.tabs.length > 0 ? TAB_STRIP_HEIGHT : 0;
      const style = rect
        ? {
            left: `${rect.left}px`,
            top: `${rect.top + stripHeight}px`,
            width: `${rect.width}px`,
            height: `${Math.max(0, rect.height - stripHeight)}px`,
          }
        : { visibility: 'hidden', left: '0px', top: '0px', width: '0px', height: '0px' };
      return h('div', { className: 'dshx-surface', 'data-dshx-surface': 'on', style }, body);
    }

    // Shown after the last tab is closed. It is deliberately quiet: an empty
    // canvas with one hint line, never a conversation the user just closed.
    function TabBlankSurface() {
      useLocaleRevision();
      return h(
        'div',
        { className: 'dshx-blank-surface', 'data-dshx-blank': 'on' },
        icon('file', 24),
        h('div', { className: 'dshx-blank-title' }, tr('tabBlankTitle')),
        h('div', { className: 'dshx-blank-hint' }, tr('tabBlankHint')),
      );
    }

    function SearchModeSwitch() {
      const revision = useLocaleRevision();
      const mode = store.state.finderMode;
      const options = [
        { value: 'name', label: tr('modeName') },
        { value: 'content', label: tr('modeContent') },
      ];
      return h(
        'div',
        { className: 'dshx-seg', role: 'tablist', 'aria-label': tr('searchTitle') },
        options.map((option) =>
          h(
            'button',
            {
              key: option.value,
              type: 'button',
              role: 'tab',
              className: mode === option.value ? 'is-on' : '',
              'aria-selected': mode === option.value ? 'true' : 'false',
              onClick: () => setFinderMode(option.value),
            },
            option.label,
          ),
        ),
      );
    }

    function SearchInput(props) {
      const inputRef = React.useRef(null);
      const state = store.state;
      const onKeyDown = (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          moveFinder(1);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          moveFinder(-1);
        } else if (event.key === 'Enter') {
          event.preventDefault();
          openFinderResult(state.finderActive);
        }
      };
      React.useEffect(() => {
        if (props.focusOnOpen && state.finderOpen) {
          const timer = setTimeout(() => {
            if (inputRef.current) inputRef.current.focus();
          }, 30);
          return () => clearTimeout(timer);
        }
        return undefined;
      }, [props.focusOnOpen, state.finderOpen]);
      return h(
        'div',
        { className: 'dshx-search' },
        icon('search', 14),
        h('input', {
          ref: inputRef,
          type: 'search',
          value: state.finderQuery,
          placeholder: tr('searchPlaceholder'),
          'aria-label': tr('searchPlaceholder'),
          spellCheck: false,
          onChange: (event) => setFinderQuery(event.target.value),
          onKeyDown,
        }),
        state.finderQuery
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshx-search-clear',
                onClick: () => setFinderQuery(''),
                'aria-label': tr('close'),
              },
              icon('close', 12),
            )
          : null,
      );
    }

    function SearchFoot() {
      useLocaleRevision();
      return h(
        'div',
        { className: 'dshx-finder-foot' },
        h('span', null, h('kbd', { className: 'dshx-kbd' }, '↑↓'), ` ${tr('searchTipUpDown')}`),
        h('span', null, h('kbd', { className: 'dshx-kbd' }, 'Enter'), ` ${tr('searchTipEnter')}`),
        h('span', null, h('kbd', { className: 'dshx-kbd' }, 'Esc'), ` ${tr('searchTipEsc')}`),
      );
    }

    function FinderDrawer() {
      useStore();
      const revision = useLocaleRevision();
      const state = store.state;
      const rootRef = React.useRef(null);

      React.useEffect(() => {
        if (!state.finderOpen) return undefined;
        const timer = setTimeout(() => {
          const input = rootRef.current && rootRef.current.querySelector('input[type="search"]');
          if (input) input.focus();
        }, 30);
        return () => clearTimeout(timer);
      }, [state.finderOpen]);

      if (!state.finderOpen) return null;

      return h(
        'aside',
        { className: 'dshx-finder', ref: rootRef, 'data-dshx-surface': 'finder', 'aria-label': tr('searchTitle') },
        h(
          'div',
          { className: 'dshx-finder-head' },
          h('span', { className: 'dshx-finder-title' }, icon('search', 14), tr('searchTitle')),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-icon-btn',
              onClick: () => openFinder(false),
              'aria-label': tr('close'),
              title: tr('close'),
            },
            icon('close', 14),
          ),
        ),
        state.finderPreview
          ? h(SearchPreview)
          : h(
              React.Fragment,
              null,
              h(SearchInput, { focusOnOpen: true }),
              h('div', { className: 'dshx-finder-tools' }, h(SearchModeSwitch), h(SearchMeta)),
              h(SearchResultList),
              h(SearchFoot),
            ),
      );
    }

    function FinderPage() {
      useStore();
      const revision = useLocaleRevision();
      const state = store.state;

      return h(
        'div',
        { className: 'dshx-fp', 'data-dshx-surface': 'search-page' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'dshx-fp-head' },
          h('div', { className: 'dshx-fp-title' }, h('span', { className: 'dshx-fp-badge' }, icon('search', 16)), h('h2', null, tr('searchTitle'))),
          h('p', { className: 'dshx-fp-sub' }, tr('searchHint')),
        ),
        h(
          'div',
          { className: 'dshx-fp-search' },
          h(SearchInput, { focusOnOpen: false }),
          h(SearchModeSwitch),
          h(
            'div',
            { className: 'dshx-fp-meta' },
            state.finderStatus === 'done'
              ? `${state.finderResults.length} ${tr('searchCount')}`
              : state.finderStatus === 'loading'
                ? tr('searchLoading')
                : tr('searchIdle'),
          ),
        ),
        h(
          'div',
          { className: 'dshx-fp-body' },
          state.finderPreview
            ? h('div', { className: 'dshx-fp-preview' }, h(SearchPreview))
            : h(
                'div',
                { className: 'dshx-fp-results' },
                h(SearchResultList),
                h(SearchFoot),
              ),
        ),
      );
    }

    class FinderBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null };
      }

      static getDerivedStateFromError(error) {
        return { error };
      }

      componentDidCatch(error) {
        try {
          console.error(`[${NS}] search page render failed`, error);
        } catch {
          // Logging a crash must not crash the boundary.
        }
      }

      render() {
        if (!this.state.error) return h(FinderPage, this.props);
        return h(
          'div',
          { className: 'dshx-fp' },
          h('style', null, CSS),
          h(
            'div',
            { className: 'dshx-error' },
            h('strong', null, tr('crashTitle')),
            h('p', null, String((this.state.error && this.state.error.message) || this.state.error)),
            h(
              'button',
              { type: 'button', className: 'dshx-btn', onClick: () => this.setState({ error: null }) },
              tr('retry'),
            ),
          ),
        );
      }
    }

