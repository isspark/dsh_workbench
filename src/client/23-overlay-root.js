    // ── overlay root ───────────────────────────────────────────────────
        function OverlayRoot() {      useStore();
      useMeta();
      useAppearance();

      React.useEffect(() => {
        // After a plugin reload the layout store may still point at one of our
        // old main panels (the tab state is gone); make sure the conversation
        // is the visible panel again.
        ensureConversationHost();
        loadNotifications();
        // Drop debug nodes left behind by earlier builds: they were appended to
        // <body> directly, so a hot reload never removes them.
        document.querySelectorAll('[data-dshx-probe], [data-dshx-diag]').forEach((node) => node.remove());
        const timer = setInterval(loadNotifications, NOTIF_POLL_MS);
        return () => clearInterval(timer);
      }, []);

      React.useEffect(() => {
        // The account button is a fixed overlay (its settings.launcher slot sits
        // outside the patched rail), so park it in the rail's top seat — the spot
        // the workbench glyph used to own — and keep it there when the rail
        // re-renders or the window resizes. Both axes are measured from the live
        // rail; the shipped account markup centres the avatar on its own row, so
        // after the seat lands the launcher is nudged onto the nav icons' exact
        // centreline (which is also where the account menu hangs from).
        const root = document.documentElement;
        if (!root) return undefined;
        const seatHalf = 26; // half of the 52px seat box
        const sync = () => {
          const rail = document.querySelector('.dshx-rail');
          const railRect = rail ? rail.getBoundingClientRect() : null;
          const navBtn = document.querySelector('.dshx-rail > .dshx-rail-btn');
          const navRect = navBtn ? navBtn.getBoundingClientRect() : null;
          // rail padding-top is 8px and the seat is 34px tall, so the button sits
          // 7px below the rail top edge, centred on the old 32px glyph.
          const top = railRect ? Math.round(railRect.top + 7) : 48;
          const left = navRect ? Math.round(navRect.left + navRect.width / 2 - seatHalf) : railRect ? Math.round(railRect.left) : 0;
          root.style.setProperty('--dshx-account-top', `${top}px`);
          root.style.setProperty('--dshx-account-left', `${left}px`);
          const button = document.querySelector('[data-slot="settings.launcher"] button[aria-haspopup="menu"]');
          if (!button || !navRect) return;
          const target = navRect.left + navRect.width / 2;
          let box = button.getBoundingClientRect();
          const delta = target - (box.left + box.width / 2);
          if (Number.isFinite(delta) && Math.abs(delta) >= 1 && Math.abs(delta) <= 40) {
            button.style.transform = `translateX(${Math.round(delta)}px)`;
            box = button.getBoundingClientRect();
          }
          root.style.setProperty('--dshx-menu-top', `${Math.round(box.top + box.height + 5)}px`);
          root.style.setProperty('--dshx-menu-left', `${Math.round(box.left)}px`);
        };
        sync();
        let frame = 0;
        let tries = 0;
        const tick = () => {
          frame = 0;
          sync();
          const ready = document.querySelector('.dshx-rail') && document.querySelector('[data-slot="settings.launcher"] button[aria-haspopup="menu"]');
          if (ready || tries > 180) return;
          tries += 1;
          frame = window.requestAnimationFrame(tick);
        };
        frame = window.requestAnimationFrame(tick);
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(sync) : null;
        const rail = document.querySelector('.dshx-rail');
        if (observer && rail) observer.observe(rail);
        let settle = 0;
        const settleTimer = window.setInterval(() => {
          settle += 1;
          sync();
          if (settle > 24) window.clearInterval(settleTimer);
        }, 500);
        window.addEventListener('resize', sync);
        return () => {
          if (frame) window.cancelAnimationFrame(frame);
          if (observer) observer.disconnect();
          window.clearInterval(settleTimer);
          window.removeEventListener('resize', sync);
        };
      }, []);

      React.useEffect(() => {
        const onKeyDown = (event) => {
          const mod = event.ctrlKey || event.metaKey;
          if (mod && !event.shiftKey && !event.altKey && (event.key === 'k' || event.key === 'K')) {
            event.preventDefault();
            openPalette(!store.state.paletteOpen);
            return;
          }
          if (mod && event.shiftKey && (event.key === 'F' || event.key === 'f')) {
            event.preventDefault();
            openFilesPane(true);
            return;
          }
          if (mod && event.shiftKey && (event.key === 'L' || event.key === 'l')) {
            event.preventDefault();
            openStudio(!store.state.studioOpen);
            return;
          }
          if (mod && event.shiftKey && (event.key === 'D' || event.key === 'd')) {
            event.preventDefault();
            applyAppearance({ mode: resolveScheme(store.state.appearance) === 'dark' ? 'light' : 'dark' });
            return;
          }
          if (mod && !event.shiftKey && (event.key === 'b' || event.key === 'B')) {
            event.preventDefault();
            toggleSidebar();
            return;
          }
          if (mod && !event.shiftKey && (event.key === 'j' || event.key === 'J')) {
            event.preventDefault();
            togglePop('tasks');
            return;
          }
          if (mod && event.code === 'Backquote') {
            event.preventDefault();
            openTerminal();
            return;
          }
          const active = document.activeElement;
          const editing =
            active && active.closest
              ? active.closest('input, textarea, [contenteditable="true"]')
              : null;
          if (!editing && !mod && (event.key === '?' || (event.shiftKey && event.key === '/'))) {
            event.preventDefault();
            openShortcuts(true);
            return;
          }
          if (event.key !== 'Escape') return;
          const state = store.state;
          if (state.pop) {
            event.preventDefault();
            if (state.pop === 'notif' && state.notifDetail) store.patch({ notifDetail: null });
            else closePop();
            return;
          }
          if (state.automationForm) {
            event.preventDefault();
            closeAutomationForm();
            return;
          }
          if (state.paletteOpen || state.studioOpen || state.shortcutsOpen) {
            if (closeTopSurface()) {
              event.preventDefault();
              return;
            }
          }
          if (state.finderPreview) {
            event.preventDefault();
            closeFinderPreview();
            return;
          }
          const surface = active && active.closest ? active.closest('[data-dshx-surface]') : null;
          if ((surface || !editing) && state.finderOpen) {
            event.preventDefault();
            openFinder(false);
            return;
          }
          if ((surface || !editing) && state.terminalOpen) {
            event.preventDefault();
            openTerminal(false);
          }
        };
        document.addEventListener('keydown', onKeyDown);
        const onRail = (event) => {
          const detail = (event && event.detail) || {};
          const command = detail.command;
          if (command === 'finder-files') {
            showFilesWorkspace();
            return;
          }
          if (command === 'conversation') {
            showSidebarPane('sessions');
            showConversationTab();
            return;
          }
          if (command === 'ui-plugins') {
            // The built-in rail already called layout.selectPanel('ui-plugins');
            // restore the conversation before React commits so the chat
            // timeline is never unmounted (see ensureConversationHost).
            ensureConversationHost();
            openPluginsTab();
            return;
          }
          if (command === 'ui-automations') {
            ensureConversationHost();
            openAutomationsTab();
            return;
          }
          if (command === 'finder-content') {
            openFilesPane(true);
            return;
          }
          if (command === 'studio') {
            openStudio(true);
          }
        };
        window.addEventListener('dshx:rail', onRail);
        // The shipped rail calls layout.selectPanel('ui-plugins'/'ui-automations')
        // before emitting its event, which would unmount the conversation (and
        // make coming back cost ~0.6s). Intercept those two buttons in the
        // capture phase and open our tab instead, leaving the layout alone.
        const onRailCapture = (event) => {
          const target = event.target;
          const button = target && target.closest ? target.closest('.dshx-rail-btn') : null;
          if (!button || button.closest('[data-dshx-rail]')) return;
          const label = button.getAttribute('aria-label') || '';
          const isPlugins = label === '插件' || label === 'Plugins';
          const isAutomations = label === '自动化' || label === 'Automation';
          if (!isPlugins && !isAutomations) return;
          event.preventDefault();
          event.stopPropagation();
          if (isPlugins) openPluginsTab();
          else openAutomationsTab();
        };
        document.addEventListener('click', onRailCapture, true);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          document.removeEventListener('click', onRailCapture, true);
          window.removeEventListener('dshx:rail', onRail);
        };
      }, []);

      React.useEffect(() => {
        const onPointerDown = (event) => {
          const state = store.state;
          if (!state.pop) return;
          const target = event.target;
          if (!target || !target.closest) return;
          if (target.closest('[data-dshx-pop]') || target.closest('[data-dshx-statusbar]')) return;
          store.patch({ pop: null });
        };
        document.addEventListener('mousedown', onPointerDown);
        return () => document.removeEventListener('mousedown', onPointerDown);
      }, []);

      React.useEffect(() => {
        // Selecting code inside a file/diff surface raises the floating actions
        // bar. The snapshot keeps the line range available after the click that
        // collapses the browser selection.
        const onSelect = () => {
          try {
            captureSelectionBar();
          } catch {
            // Selection capture must never break the overlay.
          }
        };
        document.addEventListener('mouseup', onSelect);
        document.addEventListener('keyup', onSelect);
        return () => {
          document.removeEventListener('mouseup', onSelect);
          document.removeEventListener('keyup', onSelect);
        };
      }, []);

      React.useEffect(() => {
        const onPointerDown = (event) => {
          const target = event.target;
          if (!target || !target.closest) return;
          const state = store.state;
          if (state.fileMenu && !target.closest('[data-dshx-file-menu]')) store.patch({ fileMenu: null });
          if (state.selectionBar && !target.closest('[data-dshx-selection-bar]')) {
            store.patch({ selectionBar: null });
          }
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          const state = store.state;
          if (state.sessionPicker) {
            event.preventDefault();
            event.stopPropagation();
            store.patch({ sessionPicker: null });
            return;
          }
          if (state.fileMenu) {
            event.preventDefault();
            event.stopPropagation();
            store.patch({ fileMenu: null });
            return;
          }
          if (state.selectionBar) {
            event.preventDefault();
            event.stopPropagation();
            store.patch({ selectionBar: null });
          }
        };
        document.addEventListener('mousedown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          document.removeEventListener('mousedown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
        };
      }, []);

      // The layout controller owns the active main panel but exposes no
      // subscription for it; poll the snapshot so the tab strip can follow
      // panel switches made by the built-in rail or by other panels.
      React.useEffect(() => {
        let last;
        const read = () => {
          let panelId = null;
          try {
            const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
            if (layout && layout.panelInfo && typeof layout.panelInfo.getSnapshot === 'function') {
              const snapshot = layout.panelInfo.getSnapshot();
              panelId = snapshot && snapshot.activePanelId !== undefined ? snapshot.activePanelId : null;
            }
          } catch {
            panelId = null;
          }
          if (panelId !== last) {
            last = panelId;
            if (store.state.hostPanel !== panelId) store.patch({ hostPanel: panelId });
          }
        };
        read();
        const timer = setInterval(read, 350);
        return () => clearInterval(timer);
      }, []);

      const state = store.state;
      // Popovers and drawers sit above the bottom bar, so the flush taskbar's
      // height is published as a root attribute for the CSS to react to.
      React.useEffect(() => {
        const form = store.state.appearance && store.state.appearance.dock ? store.state.appearance.dock.form : 'dock';
        document.documentElement.setAttribute('data-dshx-bar', form === 'bar' ? 'on' : 'off');
      }, [state.appearance.dock && state.appearance.dock.form]);
      // The strip draws the merged header row itself, so nothing has to be
      // stamped onto the shell's (clipped) conversation header.
      return h(
        'div',
        {
          className: 'dshx-overlay-root',
          'data-motion': state.appearance.motion ? 'on' : 'off',
          'data-density': state.appearance.density,
        },
        h(React.Fragment, null, h('style', null, CSS)),
        h(MissionControl),
        h(Rail),
        h(TabStrip),
        h(TabSurface),
        h(FileContextMenu),
        h(SelectionBar),
        h(FinderDrawer),
        h(TerminalDrawer),
        h(FloatingDock),
        h(PopoverHost),
        state.paletteOpen ? h(CommandPalette) : null,
        state.studioOpen ? h(AppearanceStudio) : null,
        state.shortcutsOpen ? h(ShortcutsSheet) : null,
        state.sessionPicker ? h(SessionPickerDialog) : null,
        h(SidebarRenameDialog),
        state.automationForm ? h(AutomationFormDialog) : null,
        state.pluginInstall ? h(PluginInstallDialog) : null,
        h(WorkbenchToast),
      );
    }

    function SearchIcon({ size: iconSize }) {
      const edge = Number(iconSize) || 16;
      return h(
        'svg',
        {
          'data-dsh-panel-entry': PANEL_ID,
          viewBox: '0 0 24 24',
          width: edge,
          height: edge,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('circle', { cx: 11, cy: 11, r: 6.2 }),
        h('path', { d: 'm15.6 15.6 4.4 4.4' }),
      );
    }

