    // ── icon rail ──────────────────────────────────────────────────────
    // 44.7.0 dropped the icon rail from the shipped layout, and the old
    // launcher relied on patching the unpacked asar — an app update replaced
    // that directory and took the rail with it. The plugin renders the 52px
    // rail itself and reserves its gutter, so it survives app updates.
    // The account trigger lives inside the collapsible sidebar, so it vanishes
    // with it. Mirror its face into a rail button and forward clicks to it.
    function readShellAvatar() {
      const node = document.querySelector('[class*="_5Qcc8a_avatar"]');
      if (!node) return null;
      const img = node.querySelector('img');
      if (img && img.getAttribute('src')) return { kind: 'image', value: img.getAttribute('src') };
      const letter = (node.textContent || '').trim().slice(0, 1);
      return letter ? { kind: 'letter', value: letter.toUpperCase() } : null;
    }
    function openAccountMenu() {
      const trigger = document.querySelector('[class*="_5Qcc8a_trigger"]');
      if (trigger && typeof trigger.click === 'function') trigger.click();
    }
    function RailAvatar() {
      const [face, setFace] = React.useState(readShellAvatar);
      React.useEffect(() => {
        const sync = () => setFace(readShellAvatar());
        sync();
        const observer = typeof MutationObserver === 'function' ? new MutationObserver(sync) : null;
        if (observer) observer.observe(document.body, { childList: true, subtree: true, characterData: true });
        return () => {
          if (observer) observer.disconnect();
        };
      }, []);
      return h(
        'button',
        {
          type: 'button',
          className: 'dshx-rail-avatar',
          'data-avatar-kind': face ? face.kind : 'letter',
          'aria-label': tr('railAccount'),
          title: tr('railAccount'),
          onClick: openAccountMenu,
        },
        face && face.kind === 'image'
          ? h('img', { src: face.value, alt: '' })
          : h('span', null, (face && face.value) || '·'),
      );
    }
    function Rail() {
      const pane = store.state.sbPane;
      const entries = [
        {
          id: 'sessions',
          key: 'railSessions',
          glyph: 'chat',
          onClick: () => {
            showSidebarPane('sessions');
            showConversationTab();
          },
        },
        {
          id: 'files',
          key: 'railFiles',
          glyph: 'file',
          onClick: () => {
            showFilesWorkspace();
          },
        },
        {
          id: 'skills',
          key: 'railSkills',
          glyph: 'spark',
          onClick: () => {
            showSidebarPane('skills');
            ensureConversationHost();
            openSkillsTab();
          },
        },
        {
          id: 'plugins',
          key: 'railPlugins',
          glyph: 'plug',
          onClick: () => {
            showSidebarPane('plugins');
            ensureConversationHost();
            openPluginsTab();
          },
        },
        {
          id: 'automations',
          key: 'railAutomations',
          glyph: 'clock',
          onClick: () => {
            showSidebarPane('automations');
            ensureConversationHost();
            openAutomationsTab();
          },
        },
      ];
      return h(
        'nav',
        { className: 'dshx-rail', 'data-dshx-rail': 'true' },
        h(RailAvatar, { key: 'avatar' }),
        entries.map((entry) =>
          h(
            'button',
            {
              key: entry.id,
              type: 'button',
              className: 'dshx-rail-btn',
              'data-active': pane === entry.id ? 'true' : 'false',
              'aria-label': tr(entry.key),
              title: tr(entry.key),
              onClick: entry.onClick,
            },
            icon(entry.glyph, 16),
          ),
        ),
      );
    }

