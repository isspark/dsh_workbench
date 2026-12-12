    // ── composer status row ────────────────────────────────────────────
    // Rate / cache-hit / context / reasoning effort, rendered into the
    // shipped `conversation.composer.dock` list slot below the composer card.
    function formatTokenCount(value) {
      if (!Number.isFinite(value) || value <= 0) return '0';
      if (value >= 1e6) return (value / 1e6).toFixed(value >= 1e7 ? 0 : 1) + 'M';
      if (value >= 1e3) return (value / 1e3).toFixed(value >= 1e4 ? 0 : 1) + 'K';
      return String(Math.round(value));
    }

    function decodeRateValue(stats) {
      if (!stats || !(stats.decodeMs > 0) || !(stats.decodeTokens > 0)) return null;
      const tps = stats.decodeTokens / (stats.decodeMs / 1e3);
      return (tps >= 100 ? String(Math.round(tps)) : tps.toFixed(1)) + ' tok/s';
    }

    function cacheHitValue(usage) {
      if (!usage) return null;
      const read = usage.cacheReadTokens ?? 0;
      const prompt = (usage.uncachedInputTokens ?? 0) + read + (usage.cacheWriteTokens ?? 0);
      if (!(prompt > 0)) return null;
      return Math.round((read / prompt) * 100) + '%';
    }

    function contextUsageValue(pressure) {
      if (!pressure || !(pressure.contextWindow > 0)) return null;
      const used = pressure.projectedTokens ?? pressure.pressureTokens ?? 0;
      if (!(used > 0)) return null;
      return {
        percent: Math.min(100, Math.round((used / pressure.contextWindow) * 100)),
        used,
        window: pressure.contextWindow,
      };
    }

    function chevronGlyph() {
      return h(
        'svg',
        { className: 'dshx-cs-chev', viewBox: '0 0 10 10', width: 8, height: 8, 'aria-hidden': 'true' },
        h('path', {
          d: 'M2.2 4.1 5 6.9l2.8-2.8',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    function useSessionModelDirectory(sessionId) {
      const [directory, setDirectory] = React.useState(null);
      React.useEffect(() => {
        if (!sessionId) {
          setDirectory(null);
          return undefined;
        }
        let cancelled = false;
        let timer = 0;
        let attempts = 0;
        const resolve = () => {
          if (cancelled) return;
          let next = null;
          try {
            const service = appCtx ? appCtx.get('modelDirectories') : null;
            next = service ? service.directoryFor(sessionId) : null;
          } catch (error) {
            next = null;
          }
          if (next || cancelled) {
            setDirectory(next);
            return;
          }
          if (attempts++ < 12) timer = setTimeout(resolve, 250);
          else setDirectory(null);
        };
        resolve();
        return () => {
          cancelled = true;
          clearTimeout(timer);
        };
      }, [sessionId]);
      return directory;
    }

    function useDirectorySnapshot(directory) {
      const subscribe = React.useCallback(
        (onChange) => (directory ? directory.store.subscribe(onChange) : () => {}),
        [directory],
      );
      const getSnapshot = React.useCallback(
        () => (directory ? directory.store.getSnapshot() : null),
        [directory],
      );
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }

    function effortChoiceModel(snapshot, t) {
      if (!snapshot) return null;
      const current = snapshot.current;
      if (!current) return null;
      const groups = snapshot.groups ?? [];
      const group = groups.find((item) => item.id === current.provider);
      const entry = group ? (group.models ?? []).find((model) => model.id === current.model) : undefined;
      const reasoning = entry ? entry.reasoning : undefined;
      const effective = current.reasoningEffort ?? reasoning?.defaultEffort;
      const busy = snapshot.status === 'selecting';
      if (reasoning === undefined) {
        return {
          current,
          busy,
          disabled: true,
          choices: [],
          label: snapshot.retainedEffort ?? t('csDefault'),
          error: snapshot.error ?? null,
        };
      }
      const label =
        effective === undefined
          ? t('csDefault')
          : reasoning.efforts.find((effort) => effort.id === effective)?.name ?? effective;
      const choices = [
        ...(reasoning.defaultEffort === undefined
          ? [{ key: 'provider-default', effort: undefined, label: t('csDefault'), active: effective === undefined }]
          : []),
        ...reasoning.efforts.map((effort) => ({
          key: 'effort:' + effort.id,
          effort: effort.id,
          label: effort.name,
          active: effective === effort.id,
        })),
      ];
      return { current, busy, disabled: false, choices, label, error: snapshot.error ?? null };
    }

    // The shipped composer dock slot sits *below* the composer card. Find the card
    // from our own slot node so the composer chrome can live inside the card:
    //   top bar    — context / rate / cache detail buttons + minimise
    //   bottom row — reasoning effort, right before the send button
    function composerChildOf(scope, node) {
      let cur = node;
      while (cur && cur.parentElement && cur.parentElement !== scope) cur = cur.parentElement;
      return cur && cur.parentElement === scope ? cur : null;
    }

    function composerCardFromSlot(slotNode) {
      if (!slotNode) return null;
      let scope = slotNode.parentElement;
      for (let depth = 0; depth < 5 && scope; depth += 1) {
        const editable = scope.querySelector ? scope.querySelector('[contenteditable="true"]') : null;
        if (editable) {
          const card = composerChildOf(scope, editable);
          if (card && card !== slotNode) return card;
        }
        scope = scope.parentElement;
      }
      return null;
    }

    function ComposerStatus(props) {
      useLocaleRevision();
      const t = props.t ?? ((key) => translate(key));
      const sessionId = props.sessionId;
      const useProjection = typeof props.useProjection === 'function' ? props.useProjection : () => undefined;
      const stats = useProjection('sessionStats');
      const usage = useProjection('tokenUsage');
      const pressure = useProjection('contextPressure');
      const directory = useSessionModelDirectory(sessionId);
      const snapshot = useDirectorySnapshot(directory);
      const [openPop, setOpenPop] = React.useState(null);
      const [minimized, setMinimized] = React.useState(false);
      const popRef = React.useRef(null);
      const markerRef = React.useRef(null);

      const makeHost = (className) => {
        if (typeof document === 'undefined') return { current: null };
        const node = document.createElement('div');
        node.className = className;
        return { current: node };
      };
      const topRef = React.useRef(null);
      const rowRef = React.useRef(null);
      const pillRef = React.useRef(null);
      if (!topRef.current) topRef.current = makeHost('dshx-cm-host dshx-cm-host-top').current;
      if (!rowRef.current) rowRef.current = makeHost('dshx-cm-host dshx-cm-host-row').current;
      if (!pillRef.current) pillRef.current = makeHost('dshx-cm-host dshx-cm-host-pill').current;

      React.useEffect(() => {
        if (!directory) return undefined;
        const current = directory.store.getSnapshot();
        if (current.status === 'idle') directory.load().catch(() => {});
        return undefined;
      }, [directory]);

      React.useEffect(() => {
        if (!openPop) return undefined;
        const onPointerDown = (event) => {
          if (popRef.current && popRef.current.contains(event.target)) return;
          setOpenPop(null);
        };
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setOpenPop(null);
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
        };
      }, [openPop]);

      React.useEffect(() => {
        const root = document.documentElement;
        if (minimized) root.setAttribute('data-dshx-cmin', 'on');
        else root.removeAttribute('data-dshx-cmin');
        return () => root.removeAttribute('data-dshx-cmin');
      }, [minimized]);

      // ── "@12 <task>" routing ─────────────────────────────────────────
      // A leading "@N" turns the composer into an address bar for session N:
      // the text is delivered into that conversation instead of this one.
      const [route, setRoute] = React.useState(null);
      const routeRef = React.useRef(null);
      routeRef.current = route;

      const submitRoute = React.useCallback(async (card) => {
        const target = routeRef.current;
        if (!target) return;
        if (!target.sessionId) {
          showWorkbenchToast(t('mentionNoSession', { n: target.number }), 'error');
          return;
        }
        if (!target.text) {
          showWorkbenchToast(t('mentionEmpty'), 'error');
          return;
        }
        try {
          await deliverSessionTask(target.sessionId, target.text);
          showWorkbenchToast(t('mentionSent', { n: target.number }));
          const editor = card && card.querySelector('[contenteditable="true"]');
          if (editor) {
            editor.focus();
            const selection = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(editor);
            selection.removeAllRanges();
            selection.addRange(range);
            document.execCommand('delete');
            editor.dispatchEvent(new Event('input', { bubbles: true }));
          }
          setRoute(null);
        } catch (error) {
          showWorkbenchToast(
            t('mentionFailed', { error: error && error.message ? error.message : 'error' }),
            'error',
          );
        }
      }, []);
      const submitRouteRef = React.useRef(null);
      submitRouteRef.current = submitRoute;

      React.useEffect(() => {
        const cardNow = () => document.querySelector('[data-dshx-cm-card="on"]');
        const read = (card) => {
          const editor = card.querySelector('[contenteditable="true"]');
          const text = editor ? editor.innerText || '' : '';
          const address = parseSessionAddress(text);
          if (!address) {
            if (routeRef.current) setRoute(null);
            return;
          }
          const targetId = sessionIdOfNumber(address.number);
          setRoute({ number: address.number, sessionId: targetId, text: address.rest });
        };
        const onInput = (event) => {
          const card = cardNow();
          if (!card || !card.contains(event.target)) return;
          read(card);
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
          if (!routeRef.current) return;
          const card = cardNow();
          if (!card || !card.contains(event.target)) return;
          event.preventDefault();
          event.stopImmediatePropagation();
          void submitRouteRef.current(card);
        };
        const onClick = (event) => {
          if (!routeRef.current) return;
          const card = cardNow();
          if (!card || !card.contains(event.target)) return;
          const row = card.lastElementChild;
          const send = row ? row.lastElementChild : null;
          if (!send || !(send === event.target || send.contains(event.target))) return;
          event.preventDefault();
          event.stopImmediatePropagation();
          void submitRouteRef.current(card);
        };
        document.addEventListener('input', onInput, true);
        document.addEventListener('keydown', onKeyDown, true);
        document.addEventListener('click', onClick, true);
        return () => {
          document.removeEventListener('input', onInput, true);
          document.removeEventListener('keydown', onKeyDown, true);
          document.removeEventListener('click', onClick, true);
        };
      }, []);

      const syncTop = (card) => {
        const host = topRef.current;
        if (!host || !card) return;
        const rect = card.getBoundingClientRect();
        const top = Math.round(rect.top + 2) + 'px';
        const right = Math.round(window.innerWidth - rect.right + 6) + 'px';
        if (host.style.top !== top) host.style.top = top;
        if (host.style.right !== right) host.style.right = right;
        if (host.style.left !== 'auto') host.style.left = 'auto';
        if (host.style.width !== 'auto') host.style.width = 'auto';
      };

      React.useEffect(() => {
        const timer = setInterval(() => {
          const card = composerCardFromSlot(markerRef.current);
          if (card) syncTop(card);
        }, 400);
        return () => clearInterval(timer);
      }, []);

      React.useLayoutEffect(() => {
        const card = composerCardFromSlot(markerRef.current);
        if (!topRef.current || !rowRef.current) return;
        if (!card) {
          // Structure changed under us: keep the bar usable inside the dock slot
          // instead of dropping it entirely.
          const fallback = markerRef.current && markerRef.current.parentElement;
          if (fallback && topRef.current.parentElement !== fallback) {
            fallback.insertBefore(topRef.current, fallback.firstElementChild);
          }
          topRef.current.classList.add('is-inline');
          topRef.current.style.position = 'static';
          topRef.current.style.width = 'auto';
          return;
        }
        topRef.current.classList.remove('is-inline');
        topRef.current.style.position = '';
        if (topRef.current.parentElement !== document.body) document.body.appendChild(topRef.current);
        syncTop(card);
        const editable = card.querySelector('[contenteditable="true"]');
        let inner = editable;
        while (inner && inner.parentElement && inner.parentElement !== card) inner = inner.parentElement;
        if (inner && inner.parentElement === card) {
          inner.setAttribute('data-dshx-cm-inner', 'on');
        }
        if (card.style.paddingTop !== '30px') card.style.paddingTop = '30px';
        // Clear every wrapper that still paints a slab behind the composer, but
        // stop before reaching the conversation column itself.
        const cardHeight = card.getBoundingClientRect().height;
        let shell = card.parentElement;
        for (let depth = 0; depth < 5 && shell && shell !== document.body; depth += 1) {
          const height = shell.getBoundingClientRect ? shell.getBoundingClientRect().height : 0;
          if (height > cardHeight * 3 + 80) break;
          shell.setAttribute('data-dshx-cm-shell', 'on');
          shell.style.background = 'transparent';
          shell.style.backgroundImage = 'none';
          shell.style.borderColor = 'transparent';
          shell.style.boxShadow = 'none';
          shell.style.backdropFilter = 'none';
          shell = shell.parentElement;
        }
        // Clear the paint on the wrappers around the card too: the shipped
        // composer draws its gradient on the seat, not on the card itself.
        const row = card.lastElementChild;
        if (
          row &&
          row.lastElementChild &&
          (rowRef.current.parentElement !== row || rowRef.current.nextElementSibling !== row.lastElementChild)
        ) {
          row.insertBefore(rowRef.current, row.lastElementChild);
        }
        card.setAttribute('data-dshx-cm-card', 'on');
        // The card keeps a light frosted surface (the CSS rule owns it) so the
        // input row reads over the wallpaper, while the seat around it stays
        // fully transparent — no band across the bottom of the column.
        card.style.background = '';
        card.style.backgroundImage = 'none';
        card.style.borderColor = 'transparent';
        card.style.boxShadow = 'none';
        card.style.backdropFilter = '';
        if (pillRef.current && pillRef.current.parentElement !== document.body) {
          document.body.appendChild(pillRef.current);
        }
      });

      const effort = React.useMemo(() => effortChoiceModel(snapshot, t), [snapshot, t]);
      const rate = decodeRateValue(stats);
      const cache = cacheHitValue(usage);
      const context = contextUsageValue(pressure);

      const chooseEffort = (choice) => {
        setOpenPop(null);
        if (!directory || !effort || !effort.current) return;
        const selection = { provider: effort.current.provider, model: effort.current.model };
        if (choice.effort !== undefined) selection.reasoningEffort = choice.effort;
        try {
          const pending = directory.select(selection);
          if (pending && typeof pending.catch === 'function') pending.catch(() => {});
        } catch (error) {
          window.__dshxErrors = window.__dshxErrors || [];
          window.__dshxErrors.push('composer-effort: ' + (error && error.message ? error.message : String(error)));
        }
      };

      const row = (key, label, value, hint) =>
        h(
          'div',
          { key, className: 'dshx-cs-row', title: hint || undefined },
          h('span', { className: 'dshx-cs-row-k' }, label),
          h('span', { className: 'dshx-cs-row-v' }, value),
        );

      const toggle = (key) => setOpenPop((value) => (value === key ? null : key));

      const detailButton = (key, label, iconName, value, body) => {
        const open = openPop === key;
        return h(
          'span',
          { key, className: 'dshx-cm-popwrap' },
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-cm-btn' + (open ? ' is-on' : ''),
              title: label,
              'aria-label': label,
              'aria-haspopup': 'dialog',
              'aria-expanded': open ? 'true' : 'false',
              onClick: () => toggle(key),
            },
            icon(iconName, 14),
          ),
          open
            ? h(
                'div',
                { className: 'dshx-cs-pop dshx-cs-pop-info', role: 'dialog', 'aria-label': label, ref: popRef },
                h('div', { className: 'dshx-cs-pop-head' }, label),
                h('div', { className: 'dshx-cs-rows' }, body),
                value ? h('div', { className: 'dshx-cs-pop-note' }, value) : null,
              )
            : null,
        );
      };

      const topBar = h(
        'div',
        { className: 'dshx-cm-bar' },
        h(
          'div',
          { className: 'dshx-cm-tools' },
          detailButton(
            'context',
            t('csContext'),
            'panel',
            context
              ? formatTokenCount(context.used) + ' / ' + formatTokenCount(context.window)
              : t('csContextHintUnavailable'),
            [
              context
                ? row('used', t('csContextUsed'), formatTokenCount(context.used))
                : row('used', t('csContextUsed'), '—'),
              context
                ? row('window', t('csContextWindow'), formatTokenCount(context.window))
                : row('window', t('csContextWindow'), '—'),
              row('share', t('csContextPercent'), context ? context.percent + '%' : '—'),
            ],
          ),
          detailButton('rate', t('csRate'), 'activity', rate ?? '—', [row('rate', t('csRate'), rate ?? '—', t('csRateHint'))]),
          detailButton('cache', t('csCache'), 'archive', cache ?? '—', [
            row('cache', t('csCache'), cache ?? '—', t('csCacheHint')),
          ]),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-cm-btn dshx-cm-min',
            title: t('composerMinimize'),
            'aria-label': t('composerMinimize'),
            onClick: () => {
              setOpenPop(null);
              setMinimized(true);
            },
          },
          icon('chevronDown', 14),
        ),
      );

      const effortItem = h(
        'span',
        { className: 'dshx-cs-eff', key: 'effort' },
        directory
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshx-cs-item' + (!effort || effort.disabled ? ' is-dim' : ''),
                title: !effort || effort.disabled ? t('csEffortNoMeta') : t('csEffortHint'),
                'aria-haspopup': 'menu',
                'aria-expanded': openPop === 'effort' ? 'true' : 'false',
                disabled: !effort || effort.busy,
                onClick: () => toggle('effort'),
              },
              h('span', { className: 'dshx-cs-k' }, t('csEffort')),
              h('span', { className: 'dshx-cs-v' }, effort ? effort.label : '—'),
              chevronGlyph(),
            )
          : h(
              'span',
              { className: 'dshx-cs-item is-dim', title: t('csEffortUnavailable') },
              h('span', { className: 'dshx-cs-k' }, t('csEffort')),
              h('span', { className: 'dshx-cs-v' }, '—'),
            ),
        openPop === 'effort' && effort
          ? h(
              'div',
              { className: 'dshx-cs-pop', role: 'menu', 'aria-label': t('csEffortMenu'), ref: popRef },
              h('div', { className: 'dshx-cs-pop-head' }, t('csEffortMenu')),
              effort.disabled
                ? h(
                    'div',
                    { className: 'dshx-cs-pop-note' },
                    h('div', { className: 'dshx-cs-pop-strong' }, t('csEffortNoMeta')),
                    h('div', null, t('csEffortNoMetaHint')),
                  )
                : effort.choices.map((choice) =>
                    h(
                      'button',
                      {
                        key: choice.key,
                        type: 'button',
                        role: 'menuitemradio',
                        'aria-checked': choice.active ? 'true' : 'false',
                        className: 'dshx-cs-opt',
                        onClick: () => chooseEffort(choice),
                      },
                      h('span', { className: 'dshx-cs-check' }, choice.active ? icon('check', 11) : null),
                      h('span', { className: 'dshx-cs-opt-label' }, choice.label),
                    ),
                  ),
              effort.error
                ? h('div', { className: 'dshx-cs-pop-note' }, t('csEffortError', { error: effort.error }))
                : null,
              effort.busy ? h('div', { className: 'dshx-cs-pop-note' }, t('csEffortBusy')) : null,
            )
          : null,
      );

      const routeChip = route
        ? h(
            'span',
            {
              className: 'dshx-cs-route' + (route.sessionId ? '' : ' is-missing'),
              title: t('mentionRouteHint'),
            },
            icon('send', 11),
            h('span', { className: 'dshx-cs-route-num' }, `#${route.number}`),
          )
        : null;

      const cluster = h(
        'div',
        { className: 'dshx-cs dshx-cs-inrow', 'data-dshx-composer-status': 'true' },
        routeChip,
        effortItem,
      );

      const pill = minimized
        ? h(
            'button',
            {
              type: 'button',
              className: 'dshx-cm-pill',
              onClick: () => {
                setMinimized(false);
                window.setTimeout(() => {
                  const box = document.querySelector('[contenteditable="true"]');
                  if (box && box.focus) box.focus();
                }, 80);
              },
            },
            icon('chat', 15),
            h('span', null, t('composerRestore')),
          )
        : null;

      return h(
        React.Fragment,
        null,
        h('span', { ref: markerRef, className: 'dshx-cs-marker', 'aria-hidden': 'true' }),
        topRef.current ? ReactDOM.createPortal(topBar, topRef.current) : null,
        rowRef.current ? ReactDOM.createPortal(cluster, rowRef.current) : null,
        pillRef.current ? ReactDOM.createPortal(pill, pillRef.current) : null,
      );
    }
