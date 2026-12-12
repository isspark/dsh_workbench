    // ── search surfaces ────────────────────────────────────────────────
    function SearchMeta() {
      const revision = useLocaleRevision();
      const state = store.state;
      if (state.finderStatus === 'loading') {
        return h('div', { className: 'dshx-finder-meta' }, tr('searchLoading'));
      }
      if (state.finderStatus === 'error') {
        return h(
          'div',
          { className: 'dshx-finder-meta', 'data-tone': 'error' },
          `${tr('searchFailed')} · ${state.finderError}`,
        );
      }
      if (state.finderStatus === 'done') {
        const parts = [`${state.finderResults.length} ${tr('searchCount')}`];
        if (state.finderScanned > 0) parts.push(`${state.finderScanned} ${tr('searchScanned')}`);
        return h(
          'div',
          { className: 'dshx-finder-meta' },
          parts.join(' · '),
          state.finderResults.length >= 80 ? ` · ${tr('searchTruncated')}` : '',
        );
      }
      return h('div', { className: 'dshx-finder-meta' }, tr('searchIdle'));
    }

    function SearchResultList(props) {
      const state = store.state;
      const query = state.finderQuery;
      const active = state.finderActive;
      const items = state.finderResults;

      if (state.finderStatus === 'loading' && items.length === 0) {
        return h('div', { className: 'dshx-empty' }, tr('searchLoading'));
      }
      if (items.length === 0) {
        return h(
          'div',
          { className: 'dshx-finder-empty' },
          h('div', { className: 'dshx-empty-title' }, state.finderStatus === 'error' ? tr('searchFailed') : tr('searchIdle')),
          h(
            'p',
            { className: 'dshx-empty-hint' },
            state.finderStatus === 'error' ? state.finderError : tr('searchIdleHint'),
          ),
        );
      }

      return h(
        'div',
        { className: 'dshx-finder-list dshx-scroll' },
        items.map((item, index) => {
          const isActive = index === active;
          const isContent = state.finderMode === 'content';
          const parent = item.path
            .slice(0, Math.max(0, item.path.length - basename(item.path).length))
            .replace(/\/$/, '');
          return h(
            'button',
            {
              key: `${item.path}:${item.line || 0}:${index}`,
              type: 'button',
              className: isActive ? 'dshx-fr is-active' : 'dshx-fr',
              onClick: () => openFinderPreview(item),
              onMouseMove: () => {
                if (!isActive) store.patch({ finderActive: index });
              },
            },
            h('span', { className: 'dshx-fr-icon' }, icon(isContent ? 'file' : 'file', 14)),
            h(
              'span',
              { className: 'dshx-fr-copy' },
              isContent
                ? h(
                    'span',
                    { className: 'dshx-fr-hit' },
                    h('span', { className: 'dshx-fr-name' }, basename(item.path)),
                    h('span', { className: 'dshx-fr-line' }, `:${item.line || 0}`),
                  )
                : h(
                    'span',
                    { className: 'dshx-fr-name-copy' },
                    h('span', { className: 'dshx-fr-name' }, basename(item.path)),
                    parent
                      ? h('span', { className: 'dshx-fr-path' }, item.path)
                      : null,
                  ),
              isContent
                ? h(
                    'span',
                    { className: 'dshx-fr-snippet' },
                    parent ? h('span', { className: 'dshx-fr-dir' }, `${parent} · `) : null,
                    highlight(item.text || '', query),
                  )
                : null,
            ),
          );
        }),
      );
    }

