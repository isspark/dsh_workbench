    // ── terminal surface ───────────────────────────────────────────────
    function TerminalDrawer() {
      useStore();
      const revision = useLocaleRevision();
      const state = store.state;
      const bodyRef = React.useRef(null);
      const inputRef = React.useRef(null);
      const [draft, setDraft] = React.useState('');
      const term = state.terminals.find((item) => item.id === state.activeTerminal) || null;
      const lineCount = term ? term.lines.length : 0;

      React.useEffect(() => {
        if (!state.terminalOpen) return undefined;
        const timer = setTimeout(() => {
          if (inputRef.current) inputRef.current.focus();
        }, 30);
        return () => clearTimeout(timer);
      }, [state.terminalOpen]);

      React.useEffect(() => {
        if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
      }, [lineCount, state.activeTerminal, state.terminalOpen]);

      if (!state.terminalOpen) return null;

      if (!term) {
        return h(
          'section',
          { className: 'dshx-drawer', 'data-dshx-surface': 'terminal', 'aria-label': tr('terminalTitle') },
          h('div', { className: 'dshx-empty' }, tr('terminalEmpty')),
        );
      }

      const prompt = `${displayCwd(term.cwd)} ›`;

      return h(
        'section',
        { className: 'dshx-drawer', 'data-dshx-surface': 'terminal', 'aria-label': tr('terminalTitle') },
        h(
          'div',
          { className: 'dshx-term-head' },
          h(
            'div',
            { className: 'dshx-term-tabs', role: 'tablist', 'aria-label': tr('terminalTitle') },
            state.terminals.map((item) =>
              h(
                'div',
                {
                  key: item.id,
                  className: item.id === state.activeTerminal ? 'dshx-term-tab is-active' : 'dshx-term-tab',
                  role: 'tab',
                  tabIndex: 0,
                  'aria-selected': item.id === state.activeTerminal ? 'true' : 'false',
                  onClick: () => selectTerminal(item.id),
                  onKeyDown: (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      selectTerminal(item.id);
                    }
                  },
                },
                h('span', { className: 'dshx-term-dot', 'data-state': item.busy ? 'on' : 'idle', 'aria-hidden': 'true' }),
                h('span', { className: 'dshx-term-name' }, item.title),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'dshx-term-x',
                    'aria-label': tr('terminalClose'),
                    title: tr('terminalClose'),
                    onClick: (event) => {
                      event.stopPropagation();
                      closeTerminal(item.id);
                    },
                  },
                  icon('close', 11),
                ),
              ),
            ),
          ),
          term.busy ? h('span', { className: 'dshx-term-busy' }, tr('terminalBusy')) : null,
          h(
            'div',
            { className: 'dshx-term-actions' },
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-icon-btn',
                onClick: () => {
                  createTerminal();
                },
                'aria-label': tr('terminalNew'),
                title: tr('terminalNew'),
              },
              icon('plus', 14),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-icon-btn',
                onClick: clearTerminal,
                'aria-label': tr('terminalClear'),
                title: tr('terminalClear'),
              },
              icon('refresh', 14),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-icon-btn',
                onClick: () => closeTerminal(term.id),
                'aria-label': tr('terminalClose'),
                title: tr('terminalClose'),
              },
              icon('close', 14),
            ),
          ),
        ),
        h(
          'div',
          {
            className: 'dshx-term-body dshx-scroll',
            ref: bodyRef,
            role: 'log',
            'aria-live': 'polite',
            onClick: () => {
              if (inputRef.current) inputRef.current.focus();
            },
          },
          term.lines.map((line, index) =>
            h(
              'div',
              { key: index, className: `dshx-term-line dshx-term-${line.type}` },
              line.type === 'cmd' ? h('span', { className: 'dshx-term-caret' }, '▍') : null,
              line.text === '' ? ' ' : line.text,
            ),
          ),
        ),
        h(
          'form',
          {
            className: 'dshx-term-form',
            onSubmit: (event) => {
              event.preventDefault();
              const value = draft;
              setDraft('');
              submitCommand(value);
            },
          },
          h('span', { className: 'dshx-term-prompt' }, prompt),
          h('input', {
            ref: inputRef,
            className: 'dshx-term-input',
            value: draft,
            onChange: (event) => setDraft(event.target.value),
            placeholder: '',
            'aria-label': tr('terminalTitle'),
            autoComplete: 'off',
            spellCheck: false,
          }),
        ),
      );
    }

