    // ── workbench chrome ───────────────────────────────────────────────
    function brandGlyph(size) {
      const edge = Number(size) || 14;
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: edge,
          height: edge,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('rect', { x: 2.8, y: 2.8, width: 18.4, height: 18.4, rx: 5.6 }),
        h('path', { d: 'M8.6 8.6v6.8' }),
        h('path', { d: 'M15.4 8.6v6.8' }),
        h('path', { d: 'M8.6 12h6.8' }),
      );
    }

    function BrandMark() {
      window.__dshxRender = window.__dshxRender || {};
      window.__dshxRender.brandMark = (window.__dshxRender.brandMark || 0) + 1;
      return h('span', { className: 'dshx-brand-mark', 'aria-hidden': 'true' }, brandGlyph(18));
    }

    function BrandName() {
      window.__dshxRender = window.__dshxRender || {};
      window.__dshxRender.brandName = (window.__dshxRender.brandName || 0) + 1;
      useLocaleRevision();
      return h(
        'span',
        { className: 'dshx-brand-name', title: 'DeepSeek Harness Workbench' },
        h(
          'span',
          { className: 'dshx-brand-words' },
          'DeepSeek ',
          h('strong', { className: 'dshx-brand-word-strong' }, 'Harness'),
        ),
        h('span', { className: 'dshx-brand-tag' }, tr('brandTag')),
      );
    }

    function selectPanel(panelId) {
      const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
      if (!layout || typeof layout.selectPanel !== 'function') return;
      try {
        layout.selectPanel(panelId);
      } catch {
        // Panel selection is best effort.
      }
    }

    function toggleSidebar() {
      const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
      if (!layout || typeof layout.toggleSidebar !== 'function') return;
      try {
        layout.toggleSidebar();
      } catch {
        // Sidebar toggling is best effort.
      }
    }

    function closeTopSurface() {
      const state = store.state;
      if (state.paletteOpen) {
        store.patch({ paletteOpen: false });
        return true;
      }
      if (state.studioOpen) {
        store.patch({ studioOpen: false });
        return true;
      }
      if (state.shortcutsOpen) {
        store.patch({ shortcutsOpen: false });
        return true;
      }
      return false;
    }

    function openPalette(open) {
      store.patch({ paletteOpen: !!open, paletteQuery: '', paletteActive: 0, pop: open ? null : store.state.pop });
    }

    function openStudio(open) {
      store.patch({ studioOpen: !!open, pop: open ? null : store.state.pop });
    }

    function openShortcuts(open) {
      store.patch({ shortcutsOpen: !!open, pop: open ? null : store.state.pop });
    }

    // One account button at the rail bottom owns every appearance entry: the
    // shipped account menu gets an "appearance studio" item injected into its
    // popover (the shipped items keep working untouched).
    function installAccountMenuExtras() {
      if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return () => {};
      const decorate = () => {
        const menus = document.querySelectorAll('[role="menu"]');
        for (const menu of menus) {
          if (menu.querySelector('[data-dshx-account-menu]')) continue;
          if (menu.closest && menu.closest('.dshx-side')) continue;
          if (menu.closest && menu.closest('[data-dshx-side-menu]')) continue;
          if (!menu.textContent || !/(设置|Settings|退出登录|Log out)/.test(menu.textContent)) continue;
          const sample = menu.querySelector('button, [role="menuitem"]');
          if (!sample) continue;
          const item = document.createElement('button');
          item.type = 'button';
          item.className = sample.className || '';
          item.setAttribute('role', 'menuitem');
          item.setAttribute('data-dshx-account-menu', 'true');
          const iconSpan = sample.querySelector('[class*="_itemIcon"]');
          if (iconSpan) {
            const clone = iconSpan.cloneNode(true);
            const use = clone.querySelector('use');
            if (use) use.setAttribute('href', '#dsw-icon-sliders-two-outline-medium');
            item.appendChild(clone);
          }
          const labelSpan = sample.querySelector('[class*="_itemLabel"]');
          const label = labelSpan ? labelSpan.cloneNode(false) : document.createElement('span');
          label.textContent = tr('studioTitle');
          item.appendChild(label);
          item.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            const trigger = document.querySelector('[data-slot="settings.launcher"] button[aria-haspopup="menu"]');
            if (trigger && trigger.getAttribute('aria-expanded') === 'true') trigger.click();
            openStudio(true);
          });
          menu.insertBefore(item, menu.firstChild);
          menu.setAttribute('data-dshx-account-list', 'true');
        }
      };
      decorate();
      const observer = new MutationObserver(decorate);
      observer.observe(document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    }

    function pickAccent(accent) {
      applyAppearance({ accent });
    }

    // Reflect the state of the hovered turn onto the rail frame so the preview
    // card can be colour-coded: current turn (brand), running (warn),
    // not-yet-loaded (muted). CSS also tries :has(:hover); this pointer pass
    // keeps it working where that selector is not evaluated.
    function installTurnPreviewTint() {
      if (typeof document === 'undefined') return () => {};
      const onOver = (event) => {
        const target = event.target;
        if (!target || !target.closest) return;
        const mark = target.closest('.SNx2jG_mark');
        if (!mark) return;
        const frame = mark.closest('.SNx2jG_frame');
        if (!frame) return;
        const cls = String(mark.className || '');
        const state = cls.indexOf('SNx2jG_markBusy') >= 0 ? 'busy'
          : cls.indexOf('SNx2jG_markActive') >= 0 ? 'active'
            : cls.indexOf('SNx2jG_markUnloaded') >= 0 ? 'unloaded' : 'loaded';
        if (frame.getAttribute('data-dshx-turn-state') !== state) {
          frame.setAttribute('data-dshx-turn-state', state);
        }
      };
      document.addEventListener('pointerover', onOver, true);
      document.addEventListener('focusin', onOver, true);
      return () => {
        document.removeEventListener('pointerover', onOver, true);
        document.removeEventListener('focusin', onOver, true);
      };
    }

    function paletteCommands() {
      const commands = [];
      const push = (group, label, hint, iconName, run, keywords) =>
        commands.push({ group, label, hint: hint || '', iconName: iconName || 'info', run, keywords: keywords || '' });

      push('命令', tr('cmdSearchFiles'), 'Ctrl+Shift+F', 'search', () => openFilesPane(true), tr('cmdSearchHint'));
      push('命令', tr('cmdTerminal'), 'Ctrl+`', 'terminal', () => openTerminal(), tr('cmdTerminalHint'));
      push('命令', tr('cmdShortcuts'), '?', 'keyboard', () => openShortcuts(true), tr('cmdShortcutsHint'));
      push('命令', tr('cmdSidebar'), 'Ctrl+B', 'sliders', () => toggleSidebar(), tr('cmdSidebarHint'));
      push('命令', tr('cmdToggleScheme'), 'Ctrl+Shift+D', 'spark', () => {
        applyAppearance({ mode: resolveScheme(store.state.appearance) === 'dark' ? 'light' : 'dark' });
      }, tr('cmdToggleSchemeHint'));
      push('命令', tr('cmdTasks'), 'Ctrl+J', 'tasks', () => togglePop('tasks'), tr('cmdTasksHint'));

      push('面板', tr('cmdPlugins'), '', 'spark', () => {
        openPalette(false);
        openPluginsTab();
      }, 'plugin mcp');
      push('面板', tr('cmdSchedules'), '', 'activity', () => {
        openPalette(false);
        openAutomationsTab();
      }, 'schedule automation 自动化');
      push('面板', tr('cmdSearchPage'), '', 'search', () => {
        openPalette(false);
        openSearchTab();
      }, 'search page');
      push('面板', tr('cmdConversation'), '', 'info', () => {
        openPalette(false);
        showConversationTab();
      }, 'chat 会话');

      const sessions = store.state.live && Array.isArray(store.state.live.list) ? store.state.live.list : [];
      for (const row of sessions.slice(0, 8)) {
        push('会话', row.title || row.id, row.running ? tr('tasksRunning') : '', 'info', () => {
          openPalette(false);
          openSessionTab(row.id, row.title);
        }, row.id);
      }

      for (const [id, colorway] of Object.entries(COLORWAYS)) {
        push('外观', `${colorway.label} · ${colorway.en}`, colorway.tag, 'palette', () => applyAppearance({ colorway: id }), `${id} theme 主题`);
      }
      push('外观', tr('cmdLightMode'), '', 'palette', () => applyAppearance({ mode: 'light' }), 'light');
      push('外观', tr('cmdDarkMode'), '', 'palette', () => applyAppearance({ mode: 'dark' }), 'dark');
      push('外观', tr('cmdSystemMode'), '', 'palette', () => applyAppearance({ mode: 'system' }), 'system');
      push('外观', tr('cmdDensity'), '', 'sliders', () => {
        applyAppearance({ density: store.state.appearance.density === 'compact' ? 'cozy' : 'compact' });
      }, 'density compact cozy');
      return commands;
    }

    function matchCommand(command, query) {
      if (!query) return true;
      const haystack = `${command.group} ${command.label} ${command.hint} ${command.keywords}`.toLowerCase();
      const needle = query.toLowerCase();
      if (haystack.includes(needle)) return true;
      let at = 0;
      for (const ch of needle) {
        at = haystack.indexOf(ch, at);
        if (at < 0) return false;
        at += 1;
      }
      return true;
    }

    function ModalShell(options) {
      const { title, subtitle, onClose, children, footer, wide, labelledBy } = options;
      const onBackdrop = (event) => {
        if (event.target === event.currentTarget) onClose();
      };
      return h(
        'div',
        { className: 'dshx-scrim', onMouseDown: onBackdrop, 'data-dshx-surface': 'true' },
        h(
          'div',
          {
            className: wide ? 'dshx-modal dshx-modal-wide' : 'dshx-modal',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': labelledBy,
            onMouseDown: (event) => event.stopPropagation(),
          },
          h(
            'header',
            { className: 'dshx-modal-head' },
            h(
              'div',
              { className: 'dshx-modal-copy' },
              h('h2', { id: labelledBy, className: 'dshx-modal-title' }, title),
              subtitle ? h('p', { className: 'dshx-modal-sub' }, subtitle) : null,
            ),
            h(
              'button',
              { type: 'button', className: 'dshx-icon-btn', onClick: onClose, 'aria-label': tr('close'), title: tr('close') },
              icon('close', 14),
            ),
          ),
          h('div', { className: 'dshx-modal-body dshx-scroll' }, children),
          footer ? h('footer', { className: 'dshx-modal-foot' }, footer) : null,
        ),
      );
    }

    function CommandPalette() {
      useLocaleRevision();
      const state = store.state;
      const inputRef = React.useRef(null);
      const [query, setQuery] = React.useState('');
      const [active, setActive] = React.useState(0);
      const commands = paletteCommands().filter((command) => matchCommand(command, query));
      const clamped = Math.min(active, Math.max(0, commands.length - 1));

      React.useEffect(() => {
        const node = inputRef.current;
        if (node && typeof node.focus === 'function') node.focus();
      }, []);

      const runCommand = (command) => {
        if (!command) return;
        if (!command.group || command.group !== '外观') openPalette(false);
        try {
          command.run();
        } catch {
          // A command that throws must not close the palette twice.
        }
      };

      const onKeyDown = (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          setActive((value) => (commands.length ? (value + 1) % commands.length : 0));
          return;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          setActive((value) => (commands.length ? (value - 1 + commands.length) % commands.length : 0));
          return;
        }
        if (event.key === 'Enter') {
          event.preventDefault();
          runCommand(commands[clamped]);
          return;
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          openPalette(false);
        }
      };

      const groups = [];
      for (const command of commands) {
        const last = groups[groups.length - 1];
        if (!last || last.name !== command.group) groups.push({ name: command.group, items: [] });
        groups[groups.length - 1].items.push(command);
      }

      return h(
        'div',
        { className: 'dshx-scrim dshx-scrim-top', onMouseDown: (event) => { if (event.target === event.currentTarget) openPalette(false); } },
        h(
          'div',
          { className: 'dshx-palette', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('cmdPlaceholder') },
          h(
            'div',
            { className: 'dshx-palette-head' },
            icon('search', 15),
            h('input', {
              ref: inputRef,
              className: 'dshx-palette-input',
              value: query,
              placeholder: tr('cmdPlaceholder'),
              'aria-label': tr('cmdPlaceholder'),
              onChange: (event) => {
                setQuery(event.target.value);
                setActive(0);
              },
              onKeyDown,
            }),
            h('kbd', { className: 'dshx-kbd' }, 'Esc'),
          ),
          h(
            'div',
            { className: 'dshx-palette-list dshx-scroll', role: 'listbox', 'aria-label': tr('cmdPlaceholder') },
            commands.length === 0
              ? h('div', { className: 'dshx-empty' }, tr('cmdEmpty'))
              : groups.map((group) =>
                  h(
                    'div',
                    { key: group.name, className: 'dshx-palette-group' },
                    h('div', { className: 'dshx-palette-group-title' }, group.name),
                    group.items.map((command) => {
                      const index = commands.indexOf(command);
                      const isActive = index === clamped;
                      return h(
                        'button',
                        {
                          key: `${group.name}:${command.label}`,
                          type: 'button',
                          role: 'option',
                          'aria-selected': isActive ? 'true' : 'false',
                          className: isActive ? 'dshx-cmd is-active' : 'dshx-cmd',
                          onMouseMove: () => setActive(index),
                          onClick: () => runCommand(command),
                        },
                        h('span', { className: 'dshx-cmd-icon' }, icon(command.iconName, 14)),
                        h('span', { className: 'dshx-cmd-label' }, command.label),
                        command.hint ? h('kbd', { className: 'dshx-kbd' }, command.hint) : null,
                      );
                    }),
                  ),
                ),
          ),
          h(
            'div',
            { className: 'dshx-palette-foot' },
            h('span', null, tr('cmdFootHint')),
            h('span', { className: 'dshx-kbd-row' }, h('kbd', { className: 'dshx-kbd' }, '↑↓'), h('kbd', { className: 'dshx-kbd' }, 'Enter')),
          ),
        ),
      );
    }

    function AppearanceStudio() {
      useLocaleRevision();
      const state = store.state;
      const appearance = state.appearance;
      const scheme = resolveScheme(appearance);
      const bg = normalizeAppearanceBg(appearance.bg);
      const winOpacity = normalizeWinOpacity(appearance.winOpacity);
      const dock = normalizeDock(appearance.dock);
      const patchDock = (part) => applyAppearance({ dock: { ...dock, ...part } });
      const bgInputRef = React.useRef(null);
      const [bgBusy, setBgBusy] = React.useState(false);
      const [bgError, setBgError] = React.useState('');

      const patchBg = (part) => applyAppearance({ bg: { ...bg, ...part } });

      const handleBgPick = (event) => {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (!file) return;
        setBgBusy(true);
        setBgError('');
        uploadWallpaper(file)
          .then((data) => {
            setBgBusy(false);
            if (!data) return;
            applyAppearance({ bg: { ...bg, name: data.name, rev: data.rev } });
          })
          .catch((error) => {
            setBgBusy(false);
            setBgError(String((error && error.message) || error || 'upload failed'));
          });
      };

      const handleBgRemove = () => {
        setBgBusy(true);
        setBgError('');
        removeWallpaper()
          .then(() => {
            setBgBusy(false);
            applyAppearance({ bg: { ...bg, name: '', rev: 0 } });
          })
          .catch((error) => {
            setBgBusy(false);
            setBgError(String((error && error.message) || error || 'remove failed'));
          });
      };


      /* collapsible sections: folded by default, each header carries a
         one-line summary so the sheet stays scannable while collapsed. */
      const [openSects, setOpenSects] = React.useState({});
      const toggleSect = (id) => setOpenSects((prev) => ({ ...prev, [id]: !prev[id] }));
      const section = (id, title, summary, children) => {
        const open = !!openSects[id];
        const kids = (Array.isArray(children) ? children : [children]).filter(Boolean);
        return h(
          'section',
          { className: open ? 'dshx-set-sect is-open' : 'dshx-set-sect', key: id },
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-set-head',
              'aria-expanded': open ? 'true' : 'false',
              onClick: () => toggleSect(id),
            },
            h('span', { className: 'dshx-set-chevron', 'aria-hidden': 'true' }, icon('chevronDown', 14)),
            h('span', { className: 'dshx-set-title' }, title),
            summary ? h('span', { className: 'dshx-set-sum' }, summary) : null,
          ),
          open
            ? h(
                'div',
                { className: 'dshx-set-body' },
                kids.map((child, index) => h(React.Fragment, { key: id + '-' + index }, child)),
              )
            : null,
        );
      };

      const row = (label, control) =>
        h(
          'div',
          { className: 'dshx-set-row' },
          h('span', { className: 'dshx-set-label' }, label),
          h('div', { className: 'dshx-set-ctl' }, control),
        );

      const seg = (options, value, onPick, ariaLabel, disabled) =>
        h(
          'div',
          {
            className: 'dshx-set-seg',
            role: 'group',
            'aria-label': ariaLabel,
            style: disabled ? { opacity: 0.4, pointerEvents: 'none' } : null,
          },
          options.map(([id, text]) =>
            h(
              'button',
              {
                key: id,
                type: 'button',
                className: value === id ? 'is-on' : '',
                'aria-pressed': value === id ? 'true' : 'false',
                onClick: () => onPick(id),
              },
              text,
            ),
          ),
        );

      const slider = (label, current, min, max, step, onPick, text) =>
        h(
          'div',
          { className: 'dshx-set-row' },
          h('span', { className: 'dshx-set-label' }, label),
          h(
            'div',
            { className: 'dshx-set-ctl' },
            h(
              'div',
              { className: 'dshx-set-slider' },
              h('input', {
                className: 'dshx-set-range',
                type: 'range',
                min,
                max,
                step,
                value: current,
                'aria-label': label,
                onChange: (event) => onPick(Number(event.target.value)),
              }),
              h('span', { className: 'dshx-set-value' }, text),
            ),
          ),
        );

      const toggleRow = (label, sub, checked, onToggle, disabled) =>
        h(
          'div',
          { className: 'dshx-set-row' },
          h(
            'div',
            { className: 'dshx-set-label-col' },
            h('span', { className: 'dshx-set-label is-strong' }, label),
            sub ? h('span', { className: 'dshx-set-hint' }, sub) : null,
          ),
          h(
            'div',
            { className: 'dshx-set-ctl' },
            h(
              'button',
              {
                type: 'button',
                role: 'switch',
                'aria-checked': checked ? 'true' : 'false',
                'aria-label': label,
                className: 'dshx-switch',
                disabled: !!disabled,
                style: disabled ? { opacity: 0.4, cursor: 'default' } : undefined,
                onClick: onToggle,
              },
              h('span', { className: 'dshx-switch-knob' }),
            ),
          ),
        );

      const themeGrid = h(
        'div',
        { className: 'dshx-theme-grid' },
        Object.entries(COLORWAYS).map(([id, colorway]) => {
          const on = appearance.colorway === id;
          const preview = colorway[scheme];
          return h(
            'button',
            {
              key: id,
              type: 'button',
              className: on ? 'dshx-theme-card is-on' : 'dshx-theme-card',
              'aria-pressed': on ? 'true' : 'false',
              onClick: () => applyAppearance({ colorway: id }),
            },
            h(
              'span',
              { className: 'dshx-theme-preview', style: { background: preview.canvas, borderColor: preview.text2 } },
              h('span', { className: 'dshx-theme-preview-panel', style: { background: preview.panel } }),
              h('span', { className: 'dshx-theme-preview-line', style: { background: preview.text } }),
              h('span', { className: 'dshx-theme-preview-line is-short', style: { background: preview.text2 } }),
              h('span', { className: 'dshx-theme-preview-accent', style: { background: colorway.sig } }),
            ),
            h(
              'span',
              { className: 'dshx-theme-meta' },
              h('span', { className: 'dshx-theme-label' }, colorway.label),
              h('span', { className: 'dshx-theme-tag' }, colorway.tag),
            ),
          );
        }),
      );

      const accentRow = h(
        'div',
        { className: 'dshx-accent-row' },
        ACCENTS.map((accent) =>
          h('button', {
            key: accent.id,
            type: 'button',
            className:
              (appearance.accent || COLORWAYS[appearance.colorway].sig).toLowerCase() === accent.value
                ? 'dshx-accent is-on'
                : 'dshx-accent',
            style: { background: accent.value },
            'aria-pressed':
              (appearance.accent || COLORWAYS[appearance.colorway].sig).toLowerCase() === accent.value ? 'true' : 'false',
            title: `${accent.name} · ${accent.en}`,
            'aria-label': accent.name,
            onClick: () => pickAccent(accent.value),
          }),
        ),
        h(
          'label',
          { className: 'dshx-accent-custom', title: tr('studioCustom') },
          h('input', {
            type: 'color',
            value: appearance.accent || COLORWAYS[appearance.colorway].sig,
            'aria-label': tr('studioCustom'),
            onChange: (event) => applyAppearance({ accent: event.target.value }),
          }),
          h('span', null, tr('studioCustom')),
        ),
        appearance.accent
          ? h(
              'button',
              { type: 'button', className: 'dshx-pop-link', onClick: () => applyAppearance({ accent: null }) },
              tr('studioAccentAuto'),
            )
          : null,
      );

      const bgBlock = h(
        'div',
        { className: 'dshx-set-bg' },
        bg.name
          ? h('div', { className: 'dshx-set-thumb', style: { backgroundImage: `url("${bgImageUrl(bg)}")` }, 'aria-hidden': 'true' })
          : h('div', { className: 'dshx-set-thumb is-empty', 'aria-hidden': 'true' }, icon('image', 17)),
        h(
          'div',
          { className: 'dshx-set-bgcopy' },
          h('span', { className: 'dshx-set-bgname' }, bg.name || tr('studioBgEmpty')),
          h('span', { className: 'dshx-set-bgsub' }, bg.name ? tr('studioBgSub') : tr('studioBgHint')),
        ),
        h(
          'div',
          { className: 'dshx-set-bgact' },
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-btn dshx-btn-ghost',
              disabled: bgBusy,
              onClick: () => {
                if (bgInputRef.current) bgInputRef.current.click();
              },
            },
            bgBusy ? tr('studioBgBusy') : bg.name ? tr('studioBgReplace') : tr('studioBgPick'),
          ),
          bg.name
            ? h(
                'button',
                { type: 'button', className: 'dshx-pop-link', disabled: bgBusy, onClick: handleBgRemove },
                tr('studioBgRemove'),
              )
            : null,
        ),
      );

      const bgFileInput = h('input', {
        ref: bgInputRef,
        type: 'file',
        accept: 'image/png,image/jpeg,image/webp,image/gif,image/avif',
        style: { display: 'none' },
        onChange: handleBgPick,
      });

      const bgDetails = bg.name
        ? [
            slider(
              tr('studioBgOpacity'),
              Math.round((Number(bg.opacity) || 0) * 100),
              0,
              100,
              1,
              (value) => patchBg({ opacity: value / 100 }),
              `${Math.round((Number(bg.opacity) || 0) * 100)}%`,
            ),
            slider(
              tr('studioBgBlur'),
              Math.round(Number(bg.blur) || 0),
              0,
              24,
              1,
              (value) => patchBg({ blur: value }),
              `${Math.round(Number(bg.blur) || 0)}px`,
            ),
            slider(
              tr('studioBgDim'),
              Math.round((Number(bg.dim) || 0) * 100),
              0,
              85,
              1,
              (value) => patchBg({ dim: value / 100 }),
              `${Math.round((Number(bg.dim) || 0) * 100)}%`,
            ),
            row(
              tr('studioBgFit'),
              seg(
                [
                  ['cover', tr('studioBgFitCover')],
                  ['contain', tr('studioBgFitContain')],
                  ['tile', tr('studioBgFitTile')],
                ],
                bg.fit,
                (id) => patchBg({ fit: id }),
                tr('studioBgFit'),
              ),
            ),
          ]
        : null;

      const colorwayLabel = COLORWAYS[appearance.colorway] ? COLORWAYS[appearance.colorway].label : 'Graphite';
      const modeLabel =
        appearance.mode === 'light'
          ? tr('cmdLightMode')
          : appearance.mode === 'dark'
            ? tr('cmdDarkMode')
            : tr('cmdSystemMode');
      const densityLabel = appearance.density === 'compact' ? tr('studioCompact') : tr('studioCozy');
      const dockFormLabel = dock.form === 'bar' ? tr('studioDockBar') : tr('studioDockFloat');
      const dockSizeLabel =
        dock.size === 'sm' ? tr('studioDockSm') : dock.size === 'lg' ? tr('studioDockLg') : tr('studioDockMd');

      return h(
        ModalShell,
        {
          title: tr('studioTitle'),
          subtitle: tr('studioSubtitle'),
          onClose: () => openStudio(false),
          labelledBy: 'dshx-studio-title',
          wide: true,
          footer: h(
            'div',
            { className: 'dshx-set-foot' },
            h(
              'span',
              { className: 'dshx-set-foot-note' },
              `${COLORWAYS[appearance.colorway] ? COLORWAYS[appearance.colorway].en : 'Graphite'} · ${scheme}`,
            ),
            h('button', { type: 'button', className: 'dshx-btn dshx-btn-ghost', onClick: resetAppearance }, tr('studioReset')),
            h('button', { type: 'button', className: 'dshx-btn', onClick: () => openStudio(false) }, tr('studioDone')),
          ),
        },
        h(
          'div',
          { className: 'dshx-set' },
          section('colorway', tr('studioColorway'), colorwayLabel, themeGrid),
          section('look', tr('studioLook'), modeLabel + ' · ' + densityLabel, [
            row(
              tr('studioMode'),
              seg(
                [
                  ['system', tr('cmdSystemMode')],
                  ['light', tr('cmdLightMode')],
                  ['dark', tr('cmdDarkMode')],
                ],
                appearance.mode,
                (id) => applyAppearance({ mode: id }),
                tr('studioMode'),
              ),
            ),
            row(tr('studioAccent'), accentRow),
            row(
              tr('studioDensity'),
              seg(
                [
                  ['cozy', tr('studioCozy')],
                  ['compact', tr('studioCompact')],
                ],
                appearance.density,
                (id) => applyAppearance({ density: id }),
                tr('studioDensity'),
              ),
            ),
            toggleRow(tr('studioMotion'), tr('studioMotionSub'), appearance.motion, () =>
              applyAppearance({ motion: !appearance.motion }),
            ),
          ]),
          section('bg', tr('studioBg'), bg.name || tr('studioBgEmpty'), [bgBlock, bgFileInput, bgError ? h('div', { className: 'dshx-bg-note is-error' }, bgError) : null, bgDetails]),
          section('win', tr('studioWin'), Math.round(winOpacity * 100) + '%', [
            slider(
              tr('studioWinOpacity'),
              Math.round(winOpacity * 100),
              30,
              100,
              1,
              (value) => applyAppearance({ winOpacity: value / 100 }),
              `${Math.round(winOpacity * 100)}%`,
            ),
            h('div', { className: 'dshx-set-note' }, tr('studioWinSub')),
          ]),
          section('dock', tr('studioDock'), dockFormLabel + ' · ' + dockSizeLabel, [
            h('div', { className: 'dshx-set-note' }, tr('studioDockSub')),
            row(
              tr('studioDockForm'),
              seg(
                [
                  ['dock', tr('studioDockFloat')],
                  ['bar', tr('studioDockBar')],
                ],
                dock.form,
                (id) => patchDock({ form: id }),
                tr('studioDockForm'),
              ),
            ),
            row(
              tr('studioDockOrient'),
              seg(
                [
                  ['h', tr('studioDockOrientH')],
                  ['v', tr('studioDockOrientV')],
                ],
                dock.orient,
                (id) => patchDock({ orient: id }),
                tr('studioDockOrient'),
                dock.form === 'bar',
              ),
            ),
            row(
              tr('studioDockSize'),
              seg(
                [
                  ['sm', tr('studioDockSm')],
                  ['md', tr('studioDockMd')],
                  ['lg', tr('studioDockLg')],
                ],
                dock.size,
                (id) => patchDock({ size: id }),
                tr('studioDockSize'),
              ),
            ),
            slider(
              tr('studioDockOpacity'),
              dock.opacity,
              40,
              100,
              1,
              (value) => patchDock({ opacity: value }),
              `${dock.opacity}%`,
            ),
            toggleRow(tr('studioDockLabels'), null, dock.labels, () => patchDock({ labels: !dock.labels })),
            toggleRow(tr('studioDockSnap'), null, dock.snap, () => patchDock({ snap: !dock.snap }), dock.form !== 'dock'),
          ]),
        ),
      );
    }

    function ShortcutsSheet() {
      useLocaleRevision();
      const rows = [
        ['Ctrl K', tr('cmdPlaceholder')],
        ['Ctrl Shift F', tr('cmdSearchFiles')],
        ['Ctrl `', tr('cmdTerminal')],
        ['Ctrl Shift L', tr('cmdStudio')],
        ['Ctrl Shift D', tr('cmdToggleScheme')],
        ['Ctrl B', tr('cmdSidebar')],
        ['Ctrl J', tr('cmdTasks')],
        ['Esc', tr('shortcutEsc')],
        ['?', tr('cmdShortcuts')],
      ];
      return h(
        ModalShell,
        {
          title: tr('cmdShortcuts'),
          subtitle: tr('shortcutsSubtitle'),
          onClose: () => openShortcuts(false),
          labelledBy: 'dshx-shortcuts-title',
        },
        h(
          'dl',
          { className: 'dshx-keys' },
          rows.map(([keys, label]) =>
            h(
              'div',
              { key: keys, className: 'dshx-keys-row' },
              h('dt', null, label),
              h('dd', null, keys.split(' ').map((part, index) => h('kbd', { key: index, className: 'dshx-kbd' }, part))),
            ),
          ),
        ),
      );
    }

