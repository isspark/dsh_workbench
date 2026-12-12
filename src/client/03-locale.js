    // ── locale plumbing ────────────────────────────────────────────────
    let localeFace = null;
    let appCtx = null;
    let translate = (key) => key;

    function tr(key) {
      try {
        const value = translate(key);
        return typeof value === 'string' ? value : key;
      } catch {
        return key;
      }
    }

    function useLocaleRevision() {
      const subscribe = React.useCallback(
        (listener) => (localeFace ? localeFace.subscribe(listener) : () => {}),
        [],
      );
      const getSnapshot = React.useCallback(
        () => (localeFace ? localeFace.getSnapshot().revision : 0),
        [],
      );
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }

    function useT() {
      const revision = useLocaleRevision();
      return React.useMemo(() => translate, [revision]);
    }

