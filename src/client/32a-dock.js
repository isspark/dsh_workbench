    // ── bottom control bar: floating dock + flush taskbar ──────────────
    // The prototype's Dock, ported. One item description drives both shapes:
    //   dock  floats above the status bar, draggable, and snapping it to a
    //         window edge hides it behind a thin edge handle
    //   bar   replaces the status row outright (flush taskbar)
    // The status bar stays mounted in both shapes: its effect publishes the
    // live session snapshot (store.live) that everything else reads.
    const DOCK_ITEM_PX = { sm: 36, md: 42, lg: 48 };
    // Snapping is a deliberate gesture, not proximity: the pill only snaps when
    // the pointer keeps travelling past the point where the clamp already
    // stopped it (see DOCK_SNAP_PUSH) *and* the pill ends up within this many
    // pixels of the window frame. The resting seat sits DOCK_SEAT_BOTTOM above
    // the status row, so a pill that was merely dragged near the bottom can
    // never arm the snap by itself.
    const DOCK_SNAP_PX = 10;
    // Overshoot past the clamp point, in CSS pixels, that arms an edge.
    const DOCK_SNAP_PUSH = 8;
    // The pill rests on the status bar row (26px) and hovers over the panel
    // above: no seat is reserved for it, so the conversation keeps its height.
    const DOCK_SEAT_BOTTOM = 26;
    const DOCK_EDGE_PX = 6;
    // How far a revealed dock sits from the window edge it is parked against.
    const DOCK_EDGE_GAP = 10;

    // The dock travels the whole application window: its snap edges are the
    // window's own edges, not the conversation panel's. The caption strip above
    // is still a drag region, so the dock hides *behind* the window edge there
    // and only its 6px reveal handle stays live.
    function windowEdges() {
      return {
        left: 0,
        top: 0,
        right: window.innerWidth,
        bottom: window.innerHeight,
      };
    }

    // Where a dock parked against one window edge sits once revealed. Returns
    // the pill's centre in viewport coordinates (the CSS keeps translateX(-50%)).
    function parkedPos(side, box) {
      const cx = window.innerWidth / 2 - box.width / 2;
      const cy = window.innerHeight / 2 - box.height / 2;
      if (side === 'left') return { x: box.width / 2 + DOCK_EDGE_GAP, y: cy };
      if (side === 'right') return { x: window.innerWidth - box.width / 2 - DOCK_EDGE_GAP, y: cy };
      if (side === 'top') return { x: cx, y: DOCK_EDGE_GAP };
      return { x: cx, y: window.innerHeight - box.height - DOCK_SEAT_BOTTOM };
    }

    function dockCfg() {
      const appearance = store.state.appearance;
      return normalizeDock(appearance && appearance.dock);
    }

    function activeKind() {
      const tab = activeTabEntry();
      return tab ? tab.kind : '';
    }

    function dockEntries() {
      const state = store.state;
      const live = state.live || {};
      const running = Number(live.running) || 0;
      const unread = Number(state.notifUnread) || 0;
      const kind = activeKind();
      return [
        {
          key: 'overview',
          iconName: 'grid',
          label: tr('dockOverview'),
          hint: tr('dockOverviewHint'),
          active: kind === 'overview',
          run: openOverviewTab,
        },
        {
          key: 'session',
          iconName: 'chat',
          label: tr('dockSession'),
          hint: tr('dockSessionHint'),
          active: kind === 'session',
          run: showConversationTab,
        },
        {
          key: 'files',
          iconName: 'folder',
          label: tr('dockFiles'),
          hint: tr('dockFilesHint'),
          active: kind === 'file' || kind === 'diff',
          run: () => openFilesPane(true),
        },
        { key: 'sep-a', sep: true },
        {
          key: 'terminal',
          iconName: 'terminal',
          label: tr('dockTerminal'),
          hint: tr('dockTerminalHint'),
          active: !!state.terminalOpen,
          run: () => openTerminal(!state.terminalOpen),
        },
        {
          key: 'tasks',
          iconName: 'tasks',
          label: tr('dockTasks'),
          hint: tr('dockTasksHint'),
          active: state.pop === 'tasks',
          count: running,
          run: () => togglePop('tasks'),
        },
        {
          key: 'activity',
          iconName: 'activity',
          label: tr('dockActivity'),
          hint: tr('dockActivityHint'),
          active: state.pop === 'activity',
          run: () => togglePop('activity'),
        },
        { key: 'sep-b', sep: true },
        {
          key: 'notif',
          iconName: 'bell',
          label: tr('dockNotif'),
          hint: tr('dockNotifHint'),
          active: state.pop === 'notif',
          count: unread,
          countKind: 'alert',
          run: () => togglePop('notif'),
        },
        {
          key: 'settings',
          iconName: 'sliders',
          label: tr('dockSettings'),
          hint: tr('dockSettingsHint'),
          active: !!state.studioOpen,
          run: () => openStudio(true),
        },
      ];
    }

    function dockEntryButton(entry, options) {
      if (entry.sep) return h('span', { key: entry.key, className: 'dshx-dock-sep', 'aria-hidden': 'true' });
      const showLabel = !options || options.labels !== false;
      return h(
        'button',
        {
          key: entry.key,
          type: 'button',
          className: 'dshx-dock-btn',
          'data-active': entry.active ? 'true' : 'false',
          'aria-pressed': entry.active ? 'true' : 'false',
          'aria-label': entry.label,
          title: entry.hint || entry.label,
          onClick: entry.run,
        },
        h('span', { className: 'dshx-dock-glyph' }, icon(entry.iconName, 17)),
        showLabel ? h('span', { className: 'dshx-dock-label' }, entry.label) : null,
        entry.count > 0
          ? h(
              'span',
              { className: entry.countKind === 'alert' ? 'dshx-dock-count is-alert' : 'dshx-dock-count' },
              String(entry.count),
            )
          : null,
      );
    }

    // The floating dock. Position is local component state (a drop is a
    // transient arrangement, not a preference): null means the centred seat
    // above the status bar.
    function FloatingDock() {
      useStore();
      useLocaleRevision();
      const cfg = dockCfg();
      const [pos, setPos] = React.useState(null);
      // Which window edge the dock is parked against (null = the centred seat).
      // Parking is sticky: revealing a hidden dock brings it back on the same
      // edge it was snapped to, not to the default bottom seat.
      const [edge, setEdge] = React.useState(null);
      const [hidden, setHidden] = React.useState(false);
      const [dragging, setDragging] = React.useState(false);
      // Window edge the pointer is currently pressing the pill into during a
      // drag. Drawn as a thin glow so the snap gesture is discoverable.
      const [aim, setAim] = React.useState(null);
      const dockRef = React.useRef(null);
      const movedRef = React.useRef(false);

      React.useEffect(() => {
        // Leaving the dock shape must not leave the dock hidden behind an edge
        // handle that the taskbar does not have.
        if (cfg.form !== 'dock') {
          setEdge(null);
          setHidden(false);
          setPos(null);
        }
      }, [cfg.form]);

      React.useEffect(() => {
        if (!edge || hidden) return;
        const node = dockRef.current;
        if (!node) return;
        setPos(parkedPos(edge, node.getBoundingClientRect()));
      }, [edge, hidden, cfg.size, cfg.labels]);

      function startDrag(event) {
        if (event.button !== 0) return;
        const node = dockRef.current;
        if (!node) return;
        // Dragging takes the dock off its edge: it becomes a free horizontal
        // pill again until it is dropped somewhere.
        setEdge(null);
        setHidden(false);
        const box = node.getBoundingClientRect();
        const halfW = box.width / 2;
        const grabX = event.clientX - (box.left + halfW);
        const grabY = event.clientY - box.top;
        const origin = { x: event.clientX, y: event.clientY };
        movedRef.current = false;
        let moved = false;

        const frame = windowEdges();
        const minX = halfW + DOCK_EDGE_PX;
        const maxX = Math.max(minX, frame.right - halfW - DOCK_EDGE_PX);
        const minY = frame.top + DOCK_EDGE_PX;
        const maxY = Math.max(minY, frame.bottom - box.height - DOCK_EDGE_PX);
        // The edge the pill is being *pushed* into, if any: the pointer has
        // travelled DOCK_SNAP_PUSH past the point where the clamp froze the
        // pill. Free dragging inside the frame therefore never arms a snap.
        let aimSide = null;
        let aimAt = 0;
        let aimShown = null;

        const move = (ev) => {
          if (!moved && Math.abs(ev.clientX - origin.x) + Math.abs(ev.clientY - origin.y) < 5) return;
          moved = true;
          movedRef.current = true;
          const wantX = ev.clientX - grabX;
          const wantY = ev.clientY - grabY;
          const push = DOCK_SNAP_PUSH;
          const side = wantX < minX - push ? 'left'
            : wantX > maxX + push ? 'right'
              : wantY < minY - push ? 'top'
                : wantY > maxY + push ? 'bottom' : null;
          // While armed, remember how far past the clamp the pointer went; the
          // last value wins so a flick towards the edge arms reliably.
          if (side) {
            aimSide = side;
            aimAt = side === 'left' ? minX - wantX
              : side === 'right' ? wantX - maxX
                : side === 'top' ? minY - wantY : wantY - maxY;
          }
          if (side !== aimShown) {
            aimShown = side;
            setAim(side);
          }
          const x = Math.min(Math.max(wantX, minX), maxX);
          const y = Math.min(Math.max(wantY, minY), maxY);
          setPos({ x, y });
        };

        const finish = () => {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', finish);
          window.removeEventListener('pointercancel', finish);
          setDragging(false);
          setAim(null);
          if (!moved) return;
          if (!aimSide || aimAt < DOCK_SNAP_PUSH) return;
          // Snapping is what hides the dock; with the preference off the dock
          // simply stays where it was dropped.
          if (!cfg.snap) return;
          const live = dockRef.current;
          if (!live) return;
          const after = live.getBoundingClientRect();
          const frameAfter = windowEdges();
          const dist = {
            left: after.left - frameAfter.left,
            right: frameAfter.right - after.right,
            top: after.top - frameAfter.top,
            bottom: frameAfter.bottom - after.bottom,
          };
          // The pill must actually be sitting against the edge it was aimed
          // at, not just close to it.
          if (dist[aimSide] > DOCK_SNAP_PX) return;
          setEdge(aimSide);
          setHidden(true);
        };

        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', finish);
        setDragging(true);
      }

      function reveal() {
        // Un-hide only: the parked edge stays, so the dock reappears along the
        // same window side it was snapped to.
        setHidden(false);
      }

      const items = dockEntries();
      const size = DOCK_ITEM_PX[cfg.size] || DOCK_ITEM_PX.md;
      const seat = {
        '--dshx-dock-item': size + 'px',
        '--dshx-dock-alpha': String(Math.round(clampUnit(cfg.opacity, 40, 100, 94) ) / 100),
      };

      if (cfg.form !== 'dock') return null;

      const style = Object.assign({}, seat, pos
        ? { left: pos.x + 'px', top: pos.y + 'px', bottom: 'auto' }
        : { left: '50%', top: 'auto', bottom: DOCK_SEAT_BOTTOM + 'px' });

      // The stacking direction is a preference, not a consequence of the
      // snapped edge: the user picks horizontal or vertical in the studio.
      const vertical = cfg.orient === 'v';

      // The dock floats against the application window, so it is mounted on the
      // document body: inside the shell's overlay it would inherit whatever
      // containing block and clipping that column sets up, which is what made
      // the snaps land on the conversation panel instead of the window edge.
      const layer = h(
        React.Fragment,
        null,
        // Thin glow on the window edge the pill is currently pressed into: the
        // visual half of the "push it all the way" gesture.
        aim ? h('div', { className: 'dshx-dock-aim is-' + aim, 'aria-hidden': 'true' }) : null,
        h(
          'div',
          {
            ref: dockRef,
            className:
              'dshx-dock' +
              (dragging ? ' is-dragging' : '') +
              (hidden ? ' is-hidden' : '') +
              (vertical ? ' is-vertical' : ''),
            style,
            role: 'toolbar',
            'aria-label': tr('dockLabel'),
            onPointerDown: startDrag,
            onClickCapture: (event) => {
              if (!movedRef.current) return;
              movedRef.current = false;
              event.preventDefault();
              event.stopPropagation();
            },
          },
          items.map((entry) => dockEntryButton(entry, { labels: cfg.labels && !vertical })),
        ),
        hidden && edge
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshx-dock-edge is-' + edge,
                onClick: reveal,
                'aria-label': tr('dockReveal'),
                title: tr('dockReveal'),
              },
              h('span', { className: 'dshx-dock-edge-grip', 'aria-hidden': 'true' }),
            )
          : null,
      );

      return typeof document === 'undefined' ? layer : ReactDOM.createPortal(layer, document.body);
    }

    // The flush taskbar: takes the status row's place when the appearance
    // setting asks for it.
    function TaskBar() {
      useStore();
      useLocaleRevision();
      const cfg = dockCfg();
      const state = store.state;
      const live = state.live || {};
      const meta = state.meta || {};
      const items = dockEntries();
      const groups = [
        items.filter((entry) => ['overview', 'session', 'files'].indexOf(entry.key) >= 0),
        items.filter((entry) => ['terminal', 'tasks', 'activity'].indexOf(entry.key) >= 0),
      ];
      const right = items.filter((entry) => ['notif', 'settings'].indexOf(entry.key) >= 0);
      const busy = Number(live.running) || 0;
      return h(
        'div',
        {
          className: 'dshx-taskbar',
          'data-dshx-statusbar': 'true',
          role: 'toolbar',
          'aria-label': tr('dockLabel'),
          style: { '--dshx-dock-alpha': String(Math.round(clampUnit(cfg.opacity, 40, 100, 94)) / 100) },
        },
        groups.map((group, index) =>
          h('div', { className: 'dshx-tb-group', key: 'g' + index }, group.map((entry) => dockEntryButton(entry))),
        ),
        h('div', { className: 'dshx-tb-spacer', key: 'spacer' }),
        h(
          'div',
          { className: 'dshx-tb-tray', key: 'tray' },
          h('span', { className: 'dshx-dot', 'data-state': busy ? 'on' : 'idle', 'aria-hidden': 'true' }),
          h('span', { className: 'dshx-tb-tray-text' }, busy ? tr('dockBusy') : tr('dockReady')),
          meta.rootLabel ? h('span', { className: 'dshx-tb-tray-sep', 'aria-hidden': 'true' }, '·') : null,
          meta.rootLabel ? h('span', { className: 'dshx-tb-tray-text' }, meta.rootLabel) : null,
        ),
        h('div', { className: 'dshx-tb-group is-right', key: 'right' }, right.map((entry) => dockEntryButton(entry))),
      );
    }

    // Rendered into shell.bottom: the taskbar replaces the status bar, but the
    // status bar stays mounted (display:none) because it publishes store.live.
    // In dock mode the row only carries the status bar: the floating pill
    // lives in the overlay root and hovers over the panel instead of taking a
    // seat of its own, so the conversation area keeps its full height.
    function DockBar(props) {
      useStore();
      const cfg = dockCfg();
      const bar = cfg.form === 'bar';
      return h(
        React.Fragment,
        null,
        bar ? h(TaskBar) : null,
        h('div', { style: bar ? { display: 'none' } : { display: 'contents' } }, h(StatusBar, props)),
      );
    }

    // ── cockpit overview page ──────────────────────────────────────────
    function OverviewPage() {
      useStore();
      useLocaleRevision();
      React.useEffect(() => {
        loadNotifications();
      }, []);
      const state = store.state;
      const live = state.live || {};
      const list = Array.isArray(live.list) ? live.list : [];
      const running = Number(live.running) || 0;
      const pending = Number(live.pending) || 0;
      const unread = Number(state.notifUnread) || 0;
      const items = (state.notifications || []).slice(0, 8);
      const busyRow = list.filter((row) => row && row.running)[0];
      const cards = [
        {
          key: 'workbench',
          title: tr('ovCardWorkbench'),
          value: running > 0 ? tr('ovBusy') : tr('ovReady'),
          tone: running > 0 ? 'on' : 'ok',
          note: live.activeTitle || tr('ovNoSession'),
          foot: tr('ovSessions') + ' ' + list.length,
        },
        {
          key: 'tasks',
          title: tr('ovCardTasks'),
          value: String(running),
          tone: running > 0 ? 'on' : 'idle',
          note: busyRow && busyRow.title ? busyRow.title : tr('ovNoTasks'),
          foot: tr('ovPending') + ' ' + pending,
        },
        {
          key: 'pending',
          title: tr('ovCardPending'),
          value: String(unread),
          tone: unread > 0 ? 'warn' : 'idle',
          note: unread > 0 ? tr('ovUnreadNote') : tr('ovNoPending'),
          foot: tr('ovOpenActivity'),
        },
      ];
      const rows = items.length
        ? items.map((item) =>
            h(
              'button',
              {
                key: item.id,
                type: 'button',
                className: 'dshx-prow dshx-ov-row',
                onClick: () => openNotification(item.id),
              },
              h('span', { className: 'dshx-prow-icon' }, kindIcon(item.kind)),
              h(
                'span',
                { className: 'dshx-prow-copy' },
                h('span', { className: 'dshx-prow-title' }, item.title),
                h('span', { className: 'dshx-prow-meta' }, kindLabel(item.kind) + ' · ' + relativeTime(item.time)),
              ),
              h('span', { className: 'dshx-prow-time' }, relativeTime(item.time)),
            ),
          )
        : [h('div', { className: 'dshx-page-empty', key: 'empty' }, tr('ovEmptyActivity'))];

      return h(
        'div',
        { className: 'dshx-page dshx-scroll' },
        h(
          'div',
          { className: 'dshx-page-inner dshx-ov' },
          React.cloneElement(
            PageHead({
              title: tr('ovTitle'),
              meta: tr('ovSubtitle') + (state.meta && state.meta.rootLabel ? ' · ' + state.meta.rootLabel : ''),
              actions: [
                pageButton(tr('pageRefresh'), () => loadNotifications()),
                pageButton(tr('ovOpenActivity'), () => togglePop('activity')),
              ],
            }),
            { key: 'head' },
          ),
          h(
            'div',
            { className: 'dshx-ov-cards', key: 'cards' },
            cards.map((card) =>
              h(
                'div',
                { className: 'dshx-ov-card', 'data-tone': card.tone, key: card.key },
                h('span', { className: 'dshx-ov-card-title' }, card.title),
                h('span', { className: 'dshx-ov-card-value' }, card.value),
                h('span', { className: 'dshx-ov-card-note' }, card.note),
                h('span', { className: 'dshx-ov-card-foot' }, card.foot),
              ),
            ),
          ),
          React.cloneElement(
            PageSection({ title: tr('ovCardActivity'), count: items.length, children: rows }),
            { key: 'activity' },
          ),
          h('div', { className: 'dshx-ov-hint', key: 'hint' }, tr('ovHint')),
        ),
      );
    }
