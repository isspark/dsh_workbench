    // ── status bar ─────────────────────────────────────────────────────
    function statusBarButton(options) {
      const { key, iconName, label, count, pressed, onClick, title } = options;
      return h(
        'button',
        {
          key,
          type: 'button',
          className: 'dshx-sb-btn',
          'data-dshx-statusbar': 'true',
          'aria-pressed': pressed ? 'true' : 'false',
          'aria-label': label,
          title: title || label,
          onClick,
        },
        icon(iconName, 13),
        h('span', { className: 'dshx-sb-label' }, label),
        count > 0
          ? h('span', { className: 'dshx-badge', 'data-kind': options.countKind || 'brand' }, count > 99 ? '99+' : String(count))
          : null,
      );
    }

    function StatusBar(props) {
      useStore();
      const useSessions = typeof props.useSessions === 'function' ? props.useSessions : null;
      const useSessionStatus = typeof props.useSessionStatus === 'function' ? props.useSessionStatus : null;
      const sessionsSnapshot = useSessions ? useSessions((value) => value) : null;
      const statusMap = useSessionStatus ? useSessionStatus((value) => value) : null;

      const derived = React.useMemo(() => {
        const byId =
          sessionsSnapshot && sessionsSnapshot.byId && typeof sessionsSnapshot.byId === 'object'
            ? sessionsSnapshot.byId
            : {};
        let active = null;
        const list = [];
        for (const row of Object.values(byId)) {
          if (!row || !row.id) continue;
          const status = statusMap && typeof statusMap.get === 'function' ? statusMap.get(row.id) : null;
          const running = !!(status && status.running);
          const pending = !!(status && status.pendingInteraction);
          const unread = !!(status && status.completionUnread);
          const isActive = row.retainedBy && row.retainedBy.mainView > 0;
          if (isActive && !active) active = row;
          if (running || pending || isActive) {
            list.push({
              id: row.id,
              title: row.title || tr('statusNoSession'),
              running,
              pending,
              unread,
            });
          }
        }
        list.sort((a, b) => Number(b.running) - Number(a.running) || Number(b.pending) - Number(a.pending));
        const runningCount = list.filter((item) => item.running).length;
        const pendingCount = list.filter((item) => item.pending).length;
        const title = active && active.title ? active.title : '';
        return {
          activeTitle: title,
          sessionId: active && active.id ? active.id : '',
          running: runningCount,
          pending: pendingCount,
          list: list.slice(0, 12),
        };
      }, [sessionsSnapshot, statusMap]);

      const signature = React.useMemo(
        () =>
          JSON.stringify({
            title: derived.activeTitle,
            sessionId: derived.sessionId,
            running: derived.running,
            pending: derived.pending,
            list: derived.list.map((item) => [item.id, item.title, item.running, item.pending, item.unread]),
          }),
        [derived],
      );

      React.useEffect(() => {
        publishLive({ sig: signature, ...derived });
      }, [signature, derived]);

      const state = store.state;
      const running = derived.running;
      const appearance = state.appearance;
      const meta = running > 0 ? tr('statusRunning') : derived.activeTitle ? tr('statusIdle') : tr('statusReady');
      const terminalPressed = state.terminalOpen;

      return h(
        'div',
        {
          className: 'dshx-statusbar',
          'data-dshx-statusbar': 'true',
          'data-density': appearance.density,
          'data-motion': appearance.motion ? 'on' : 'off',
          role: 'status',
          'aria-label': tr('statusBarLabel'),
        },
        h(
          'div',
          { className: 'dshx-sb-left' },
          h('span', { className: 'dshx-sb-mark', 'aria-hidden': 'true' }, brandGlyph(13)),
          h('span', {
            className: 'dshx-sb-dot',
            'data-state': running > 0 ? 'on' : derived.pending > 0 ? 'warn' : 'idle',
            'aria-hidden': 'true',
          }),
          h(
            'span',
            { className: 'dshx-sb-title', title: derived.activeTitle || tr('statusNoSession') },
            derived.activeTitle || tr('statusNoSession'),
          ),
          h('span', { className: 'dshx-sb-capsule' }, meta),
          running > 0
            ? h('span', { className: 'dshx-sb-capsule', 'data-tone': 'ok' }, `${running} ${tr('statusSessions')}`)
            : null,
          derived.pending > 0
            ? h('span', { className: 'dshx-sb-capsule', 'data-tone': 'warn' }, `${derived.pending} ${tr('statusPending')}`)
            : null,
        ),
        h(
          'div',
          { className: 'dshx-sb-right' },
          statusBarButton({
            key: 'terminal',
            iconName: 'terminal',
            label: tr('statusTerminal'),
            pressed: terminalPressed,
            onClick: () => openTerminal(),
          }),
          statusBarButton({
            key: 'tasks',
            iconName: 'tasks',
            label: tr('statusTasks'),
            count: running,
            pressed: state.pop === 'tasks',
            onClick: () => togglePop('tasks'),
          }),
          statusBarButton({
            key: 'activity',
            iconName: 'activity',
            label: tr('statusActivity'),
            pressed: state.pop === 'activity',
            onClick: () => togglePop('activity'),
          }),
          statusBarButton({
            key: 'notif',
            iconName: 'bell',
            label: tr('statusNotif'),
            count: state.notifUnread,
            pressed: state.pop === 'notif',
            onClick: () => togglePop('notif'),
            countKind: 'alert',
          }),
          h('span', { className: 'dshx-sb-divider', 'aria-hidden': 'true' }),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-sb-btn dshx-sb-palette',
              'data-dshx-statusbar': 'true',
              'aria-label': tr('cmdPlaceholder'),
              title: tr('cmdPlaceholder'),
              onClick: () => openPalette(true),
            },
            icon('spark', 12),
            h('span', { className: 'dshx-sb-label' }, tr('cmdPaletteShort')),
            h('kbd', { className: 'dshx-kbd' }, 'Ctrl K'),
          ),
        ),
      );
    }

