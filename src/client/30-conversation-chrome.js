    // ── conversation chrome ────────────────────────────────────────────
    // The chat body belongs to the shipped conversation package and cannot be
    // replaced, but its header exposes additive seats. These two fill the
    // global-leading seat and the right-aligned utilities list so the content
    // column carries the same command/search entry points as the prototype.
    // Leading = prototype topbar-left: sidebar toggle + new session.
    function ConversationLeading() {
      useStore();
      useLocaleRevision();
      const toggleSidebar = () => {
        const layout = appCtx.get('layout');
        if (layout && typeof layout.toggleSidebar === 'function') layout.toggleSidebar();
      };
      return h(
        'div',
        { className: 'dshx-cv-lead-row' },
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-cv-lead-btn',
            title: tr('cvToggleSidebar'),
            'aria-label': tr('cvToggleSidebar'),
            onClick: toggleSidebar,
          },
          icon('sidebar', 15),
        ),
      );
    }

