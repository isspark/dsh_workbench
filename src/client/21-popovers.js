    // ── popovers ───────────────────────────────────────────────────────
    function PopoverShell(props) {
      const revision = useLocaleRevision();
      return h(
        'div',
        { className: 'dshx-pop', 'data-dshx-pop': props.kind, role: 'dialog', 'aria-label': props.title },
        h(
          'div',
          { className: 'dshx-pop-head' },
          h('span', { className: 'dshx-pop-title' }, icon(props.iconName, 14), props.title),
          props.actions || null,
        ),
        props.children,
      );
    }

    function TasksContent() {
      useStore();
      const revision = useLocaleRevision();
      const live = store.state.live;
      const list = Array.isArray(live.list) ? live.list : [];
      if (list.length === 0) {
        return h('div', { className: 'dshx-pop-body' }, h('div', { className: 'dshx-empty' }, tr('tasksEmpty')));
      }
      return h(
        'div',
        { className: 'dshx-pop-body dshx-scroll' },
        list.map((item) =>
          h(
            'button',
            {
              key: item.id,
              type: 'button',
              className: 'dshx-row dshx-task',
              onClick: () => {
                openSession(item.id);
                closePop();
              },
            },
            h('span', {
              className: 'dshx-dot',
              'data-state': item.pending ? 'warn' : item.running ? 'on' : 'idle',
              'aria-hidden': 'true',
            }),
            h(
              'span',
              { className: 'dshx-row-copy' },
              h('span', { className: 'dshx-row-title' }, item.title),
              h(
                'span',
                { className: 'dshx-row-meta' },
                item.pending ? tr('tasksPending') : item.running ? tr('tasksRunning') : tr('tasksIdle'),
              ),
            ),
            h('span', { className: 'dshx-row-action' }, tr('tasksOpen')),
          ),
        ),
        h('div', { className: 'dshx-pop-note' }, tr('tasksHint')),
      );
    }

    function ActivityContent() {
      useStore();
      const revision = useLocaleRevision();
      const items = store.state.notifications.slice(0, 8);
      if (items.length === 0) {
        return h('div', { className: 'dshx-pop-body' }, h('div', { className: 'dshx-empty' }, tr('activityEmpty')));
      }
      return h(
        'div',
        { className: 'dshx-pop-body dshx-scroll' },
        items.map((item) =>
          h(
            'button',
            {
              key: item.id,
              type: 'button',
              className: 'dshx-row dshx-activity',
              onClick: () => openNotification(item.id),
            },
            h('span', { className: `dshx-kind dshx-kind-${item.kind}` }, kindIcon(item.kind)),
            h(
              'span',
              { className: 'dshx-row-copy' },
              h('span', { className: 'dshx-row-title' }, item.title),
              h('span', { className: 'dshx-row-meta' }, `${kindLabel(item.kind)} · ${relativeTime(item.time)}`),
            ),
            h('span', { className: 'dshx-row-action' }, relativeTime(item.time)),
          ),
        ),
        h(
          'button',
          { type: 'button', className: 'dshx-pop-foot-btn', onClick: () => openNotification(null) },
          tr('activityAll'),
        ),
      );
    }

    function NotificationsContent() {
      useStore();
      const revision = useLocaleRevision();
      const state = store.state;
      const detail = state.notifDetail
        ? state.notifications.find((item) => item.id === state.notifDetail)
        : null;

      if (state.notifStatus === 'error') {
        return h(
          'div',
          { className: 'dshx-pop-body' },
          h('div', { className: 'dshx-empty dshx-empty-error' }, `${tr('notifFailed')} · ${state.notifError}`),
        );
      }

      if (detail) {
        return h(
          'div',
          { className: 'dshx-pop-body dshx-notif-detail' },
          h(
            'button',
            { type: 'button', className: 'dshx-nd-back', onClick: () => store.patch({ notifDetail: null }) },
            icon('back', 13),
            tr('notifBack'),
          ),
          h(
            'div',
            { className: `dshx-kind dshx-kind-${detail.kind}` },
            kindIcon(detail.kind),
            h('span', null, kindLabel(detail.kind)),
          ),
          h('h3', { className: 'dshx-nd-title' }, detail.title),
          h('p', { className: 'dshx-nd-time' }, relativeTime(detail.time)),
          h('p', { className: 'dshx-nd-body' }, detail.detail || tr('notifEmpty')),
          h(
            'div',
            { className: 'dshx-nd-actions' },
            detail.sessionId
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'dshx-btn',
                    onClick: () => {
                      openSession(detail.sessionId);
                      closePop();
                    },
                  },
                  tr('notifOpenSession'),
                )
              : null,
            h(
              'button',
              { type: 'button', className: 'dshx-btn dshx-btn-ghost', onClick: closePop },
              tr('notifClose'),
            ),
          ),
        );
      }

      if (state.notifications.length === 0) {
        return h('div', { className: 'dshx-pop-body' }, h('div', { className: 'dshx-empty' }, tr('notifEmpty')));
      }

      return h(
        'div',
        { className: 'dshx-pop-body dshx-scroll' },
        state.notifications.map((item) =>
          h(
            'button',
            {
              key: item.id,
              type: 'button',
              className: item.read ? 'dshx-row dshx-notif' : 'dshx-row dshx-notif is-unread',
              onClick: () => openNotification(item.id),
            },
            h('span', { className: `dshx-kind dshx-kind-${item.kind}` }, kindIcon(item.kind)),
            h(
              'span',
              { className: 'dshx-row-copy' },
              h('span', { className: 'dshx-row-title' }, item.title),
              h(
                'span',
                { className: 'dshx-row-meta' },
                relativeTime(item.time),
                item.sessionId ? ` · ${shortSession(item.sessionId)}` : '',
              ),
            ),
            item.read ? null : h('span', { className: 'dshx-unread-dot', 'aria-label': tr('notifUnread') }),
          ),
        ),
      );
    }

    function shortSession(sessionId) {
      const value = String(sessionId || '');
      const match = /^session-([0-9a-f]{6})/i.exec(value);
      return match ? `session-${match[1]}` : value.slice(0, 18);
    }

    function PopoverHost() {
      useStore();
      const state = store.state;
      if (!state.pop) return null;
      if (state.pop === 'tasks') {
        return h(
          PopoverShell,
          { kind: 'tasks', title: tr('tasksTitle'), iconName: 'tasks' },
          h(TasksContent),
        );
      }
      if (state.pop === 'activity') {
        return h(
          PopoverShell,
          { kind: 'activity', title: tr('activityTitle'), iconName: 'activity' },
          h(ActivityContent),
        );
      }
      return h(
        PopoverShell,
        {
          kind: 'notif',
          title: tr('notifTitle'),
          iconName: 'bell',
          actions: h(
            'div',
            { className: 'dshx-pop-actions' },
            state.notifUnread > 0
              ? h(
                  'button',
                  { type: 'button', className: 'dshx-pop-link', onClick: markAllNotificationsRead },
                  tr('notifMarkAll'),
                )
              : null,
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-icon-btn',
                onClick: closePop,
                'aria-label': tr('close'),
                title: tr('close'),
              },
              icon('close', 13),
            ),
          ),
        },
        h(NotificationsContent),
      );
    }

