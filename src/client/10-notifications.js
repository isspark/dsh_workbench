    // ── notifications ──────────────────────────────────────────────────
    async function loadNotifications() {
      try {
        const data = await api('/notifications');
        const items = Array.isArray(data.items) ? data.items : [];
        const detail = store.state.notifDetail;
        store.patch({
          notifications: items,
          notifUnread: typeof data.unread === 'number' ? data.unread : 0,
          notifStatus: 'ready',
          notifError: '',
          notifDetail: detail && items.some((item) => item.id === detail) ? detail : null,
        });
      } catch (error) {
        store.patch({
          notifStatus: 'error',
          notifError: error && error.message ? error.message : String(error),
        });
      }
    }

    async function markNotificationRead(id) {
      try {
        const data = await api('/notifications/read', {
          method: 'POST',
          body: JSON.stringify({ id }),
        });
        store.patch({
          notifications: Array.isArray(data.items) ? data.items : store.state.notifications,
          notifUnread: typeof data.unread === 'number' ? data.unread : store.state.notifUnread,
        });
      } catch {
        // Reading state is a nicety; keep the list usable if it fails.
      }
    }

    async function markAllNotificationsRead() {
      try {
        const data = await api('/notifications/read', {
          method: 'POST',
          body: JSON.stringify({ all: true }),
        });
        store.patch({
          notifications: Array.isArray(data.items) ? data.items : store.state.notifications,
          notifUnread: typeof data.unread === 'number' ? data.unread : 0,
        });
      } catch {
        // keep the list as is
      }
    }

    function openNotification(id) {
      store.patch({ pop: 'notif', notifDetail: id || null });
      loadNotifications();
      if (id) markNotificationRead(id);
    }

    function togglePop(name) {
      const next = store.state.pop === name ? null : name;
      store.patch({ pop: next, notifDetail: next === 'notif' ? store.state.notifDetail : null });
      if (next === 'notif') loadNotifications();
    }

    function closePop() {
      store.patch({ pop: null });
    }

