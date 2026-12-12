    // ── icons ──────────────────────────────────────────────────────────
    function svg(paths, size) {
      const edge = Number(size) || 14;
      return h(
        'svg',
        {
          className: 'dshx-i',
          viewBox: '0 0 24 24',
          width: edge,
          height: edge,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        paths.map((d, index) => h('path', { key: index, d })),
      );
    }

    const ICONS = {
      search: ['M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z', 'm15.5 15.5 4.5 4.5'],
      terminal: ['M4 6.5h16v11H4z', 'm8 10.5 2.2 2.2L8 14.9', 'M13.4 15h3.4'],
      tasks: ['M9 6h10', 'M9 12h10', 'M9 18h10', 'm3.6 6 1 1L6.4 5', 'm3.6 12 1 1 1.8-2'],
      activity: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7.5V12l3 1.8'],
      bell: ['M6.5 16.5V11a5.5 5.5 0 1 1 11 0v5.5l1.5 2.5h-14l1.5-2.5Z', 'M10 20.5a2 2 0 0 0 4 0'],
      plus: ['M12 5v14', 'M5 12h14'],
      refresh: ['M4.5 12a7.5 7.5 0 1 0 2.2-5.3', 'M4.5 4.5v4h4'],
      close: ['m6 6 12 12', 'm18 6-12 12'],
      back: ['m14.5 5-7 7 7 7'],
      chevronDown: ['m6.5 9.5 5.5 5.5 5.5-5.5'],
      file: ['M6 3.5h7l5 5v12H6z', 'M13 3.5v5h5'],
      image: [
        'M4 5.5h16v13H4z',
        'm4.4 15.6 4.7-4.7 3.4 3.4 2.7-2.7 4.4 4.4',
        'M15.5 9.4a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0Z',
      ],
      folder: ['M3.2 6.4h6l1.9 2.4h9.7v9.8H3.2z'],
      music: [
        'M9 17.6V5.4l9.4-1.9v10.9',
        'M9 17.6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
        'M18.4 15.4a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
      ],
      video: ['M3.6 6.4h10.8v11.2H3.6z', 'M14.4 11 20.4 7.6v8.8L14.4 13z'],
      sidebar: ['M4 5.4h16v13.2H4z', 'M9.2 5.4v13.2'],
      monitor: ['M4 5.6h16v9.4H4z', 'M9.4 18.6h5.2', 'M12 15.1v3.5'],
      sun: [
        'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z',
        'M12 3.2v2',
        'M12 18.8v2',
        'M3.2 12h2',
        'M18.8 12h2',
        'm5.8 5.8 1.4 1.4',
        'M16.8 16.8l1.4 1.4',
        'M16.8 7.2l1.4-1.4',
        'M5.8 18.2l1.4-1.4',
      ],
      moon: ['M15.2 4.2a7.4 7.4 0 1 0 4.6 9.6 6 6 0 0 1-4.6-9.6Z'],
      dot: ['M12 12h.01'],
      check: ['m5 12.5 4.5 4.5L19 7'],
      alert: ['M12 4.5 21 20H3L12 4.5Z', 'M12 10v4.5', 'M12 17.2h.01'],
      info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 11v5.5', 'M12 7.8h.01'],
      chat: ['M4.5 5.5h15v10.5h-8.6L7 19.5v-3.5H4.5z', 'M8.5 9.6h7', 'M8.5 12.6h4.4'],
      plug: ['M9 3.5v4', 'M15 3.5v4', 'M6.8 7.5h10.4v4.1a5.2 5.2 0 0 1-10.4 0z', 'M12 16.8v3.7'],
      clock: ['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z', 'M12 7.6V12l3.1 1.9'],
      stop: ['M6 6h12v12H6z'],
      archive: ['M4 8.5h16V19H4z', 'M4 4.5h16v4H4z', 'M9.5 12.5h5'],
      sliders: ['M4 8h7', 'M15 8h5', 'M4 16h4', 'M12 16h8', 'M13 5.5v5', 'M8 13.5v5'],
      keyboard: ['M3 7.5h18v9H3z', 'M6 11h.01', 'M9 11h.01', 'M12 11h.01', 'M15 11h.01', 'M18 11h.01', 'M7 13.8h10'],
      spark: ['M12 4.5 13.6 9l4.4 1.6L13.6 12 12 16.5 10.4 12 6 10.6 10.4 9z', 'M18.2 15.6l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z'],
      palette: ['M12 3.5c4.7 0 8.5 3.4 8.5 7.6 0 2.4-1.7 3.9-3.8 3.9h-1.9c-1 0-1.8.8-1.8 1.8 0 .4.2.8.4 1.1.6.8.1 1.9-1 1.9-4.6 0-8.9-3.6-8.9-8.2S7.3 3.5 12 3.5Z', 'M8 9.5h.01', 'M11 7.5h.01', 'M15 8h.01'],
      grid: ['M4 4.4h6.2v6.2H4z', 'M13.8 4.4H20v6.2h-6.2z', 'M4 13.4h6.2v6.2H4z', 'M13.8 13.4H20v6.2h-6.2z'],
      ellipsis: ['M5.6 12h.01', 'M12 12h.01', 'M18.4 12h.01'],
      panel: ['M4 5.2h16v13.6H4z', 'M15.2 5.2v13.6'],
    };

    function icon(name, size) {
      return svg(ICONS[name] || ICONS.info, size);
    }

    function kindIcon(kind) {
      if (kind === 'ok') return icon('check', 13);
      if (kind === 'warn') return icon('alert', 13);
      if (kind === 'fail') return icon('alert', 13);
      return icon('info', 13);
    }

    function kindLabel(kind) {
      if (kind === 'ok') return tr('kindOk');
      if (kind === 'warn') return tr('kindWarn');
      if (kind === 'fail') return tr('kindFail');
      return tr('kindInfo');
    }

