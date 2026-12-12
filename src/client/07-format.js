    // ── formatting ─────────────────────────────────────────────────────
    function displayPath(root, value) {
      if (!value) return '~';
      if (!root) return toSlashes(value);
      const normalizedRoot = root.replace(/[\\/]+$/, '');
      if (value.toLowerCase().startsWith(normalizedRoot.toLowerCase())) {
        const rest = value.slice(normalizedRoot.length).replace(/^[\\/]/, '');
        return rest ? `${store.state.meta ? store.state.meta.rootLabel : '~'}/${toSlashes(rest)}` : '~';
      }
      return toSlashes(value);
    }

    function toSlashes(value) {
      return String(value).split('\\').join('/');
    }

    function basename(value) {
      const parts = toSlashes(value).split('/');
      return parts[parts.length - 1] || value;
    }

    function relativeTime(timestamp) {
      const diff = Math.max(0, Date.now() - Number(timestamp || 0));
      const seconds = Math.floor(diff / 1000);
      if (seconds < 45) return tr('timeJustNow');
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return tr('timeMinutes').replace('{n}', String(minutes));
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return tr('timeHours').replace('{n}', String(hours));
      const days = Math.floor(hours / 24);
      return tr('timeDays').replace('{n}', String(days));
    }

    function highlight(text, query) {
      const value = String(text || '');
      const needle = String(query || '').trim();
      if (!needle) return value;
      const lower = value.toLowerCase();
      const target = needle.toLowerCase();
      const parts = [];
      let from = 0;
      let key = 0;
      while (from < value.length) {
        const at = lower.indexOf(target, from);
        if (at < 0) break;
        if (at > from) parts.push(value.slice(from, at));
        parts.push(h('mark', { key: `m${key}` }, value.slice(at, at + needle.length)));
        key += 1;
        from = at + needle.length;
      }
      if (from < value.length) parts.push(value.slice(from));
      return parts.length > 0 ? parts : value;
    }

