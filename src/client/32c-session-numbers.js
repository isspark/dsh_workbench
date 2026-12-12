    // ── session numbers ("@12" addressing) ────────────────────────────
    // Every conversation gets a short number from the Host registry, shown in
    // the sidebar. Typing "@12 <task>" in the composer hands that task to
    // session 12 instead of the conversation the composer belongs to.
    const SESSION_NUMBER_POLL_MS = 30000;
    const SESSION_INDEX_CACHE = { at: 0, pending: null };

    async function loadSessionNumbers(options) {
      const force = Boolean(options && options.force);
      const now = Date.now();
      if (!force && SESSION_INDEX_CACHE.pending) return SESSION_INDEX_CACHE.pending;
      if (!force && now - SESSION_INDEX_CACHE.at < 4000) return store.state.sessionNumbers || {};
      SESSION_INDEX_CACHE.pending = api('/session-index')
        .then((data) => {
          const numbers = data && data.numbers && typeof data.numbers === 'object' ? data.numbers : {};
          const clean = {};
          for (const [id, value] of Object.entries(numbers)) {
            const num = Number(value);
            if (Number.isInteger(num) && num > 0) clean[id] = num;
          }
          SESSION_INDEX_CACHE.at = Date.now();
          store.patch({ sessionNumbers: clean, sessionNumbersReady: true });
          return clean;
        })
        .catch(() => store.state.sessionNumbers || {})
        .finally(() => {
          SESSION_INDEX_CACHE.pending = null;
        });
      return SESSION_INDEX_CACHE.pending;
    }

    function useSessionNumbers() {
      useStore();
      const live = store.state.live;
      const sessionId = live && live.sessionId ? live.sessionId : '';
      React.useEffect(() => {
        void loadSessionNumbers();
        const timer = setInterval(() => void loadSessionNumbers({ force: true }), SESSION_NUMBER_POLL_MS);
        return () => clearInterval(timer);
      }, []);
      // A fresh conversation is unknown to the registry until the next poll.
      React.useEffect(() => {
        if (sessionId) void loadSessionNumbers({ force: true });
      }, [sessionId]);
      return store.state.sessionNumbers || {};
    }

    function sessionNumberOf(sessionId) {
      if (!sessionId) return 0;
      const numbers = store.state.sessionNumbers || {};
      const num = numbers[sessionId];
      return Number.isInteger(num) ? num : 0;
    }

    function sessionIdOfNumber(num) {
      const target = Number(num);
      if (!Number.isInteger(target) || target <= 0) return '';
      const numbers = store.state.sessionNumbers || {};
      for (const [id, value] of Object.entries(numbers)) {
        if (Number(value) === target) return id;
      }
      return '';
    }

    // Only a leading token addresses another session; "@" anywhere else keeps
    // meaning "mention a file" for the shell.
    const SESSION_ADDRESS = /^\s*[@#](\d{1,4})(?=\s|$)/;

    function parseSessionAddress(text) {
      const raw = typeof text === 'string' ? text : '';
      const match = SESSION_ADDRESS.exec(raw);
      if (!match) return null;
      return {
        number: Number(match[1]),
        rest: raw.slice(match[0].length).trim(),
        token: match[0].trim(),
      };
    }

    async function deliverSessionTask(sessionId, text) {
      return api('/session-task', {
        method: 'POST',
        body: JSON.stringify({ sessionId, text, mode: 'queue' }),
      });
    }

    function SessionNumberTag(props) {
      const numbers = useSessionNumbers();
      const num = props.sessionId ? numbers[props.sessionId] : 0;
      if (!num) return null;
      return h(
        'span',
        { className: 'dshx-num', title: tr('sessionNumberHint').replace('{n}', String(num)) },
        h('span', { className: 'dshx-num-hash' }, '#'),
        String(num),
      );
    }
