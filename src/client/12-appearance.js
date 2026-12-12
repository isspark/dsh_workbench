    // ── appearance ─────────────────────────────────────────────────────
    // The prototype's three colourways, mapped onto the theme tokens the host
    // publishes. Every token gets a light and a dark value, so the palette
    // follows the reader's light/dark preference with no extra switching.
    const APPEARANCE_SOURCE = 'dsh-ui-prototype-appearance';
    const APPEARANCE_DEFAULT = {
      colorway: 'graphite',
      mode: 'system',
      density: 'cozy',
      motion: true,
      accent: null,
      winOpacity: 1,
      bg: { name: '', fit: 'cover', opacity: 0.55, blur: 0, dim: 0.35, rev: 0 },
      dock: { form: 'dock', size: 'md', labels: true, snap: true, opacity: 94 },
    };
    // The bottom control bar: 'dock' floats above the status bar (draggable,
    // snaps away at a window edge), 'bar' is the flush taskbar that replaces
    // the status bar row outright.
    const DOCK_DEFAULT = { form: 'dock', size: 'md', orient: 'h', labels: true, snap: true, opacity: 94 };
    const DOCK_FORMS = ['dock', 'bar'];
    const DOCK_SIZES = ['sm', 'md', 'lg'];
    // Orientation of the pill itself: a horizontal strip of icons, or a
    // vertical stack (which is what the side window edges suit).
    const DOCK_ORIENTS = ['h', 'v'];
    const BG_FITS = ['cover', 'contain', 'tile'];
    const BG_MAX_BYTES = 12 * 1024 * 1024;
    const BG_STYLE_ID = 'dshx-wallpaper-style';


    const COLORWAYS = {
      graphite: {
        label: '石墨',
        en: 'Graphite',
        tag: 'CALM',
        sig: '#6d8bff',
        dark: { canvas: '#0f1115', panel: '#0b0d11', elev: '#15181e', text: '#e8ebf1', text2: '#a3aab7', text3: '#7a8290' },
        light: { canvas: '#fdfdfe', panel: '#f6f7f9', elev: '#ffffff', text: '#171a20', text2: '#5a6270', text3: '#8a919e' },
      },
      nocturne: {
        label: '夜航',
        en: 'Nocturne',
        tag: 'DEEP',
        sig: '#56c8f5',
        dark: { canvas: '#0a1019', panel: '#070c14', elev: '#0f1724', text: '#e6edf8', text2: '#9fb0c7', text3: '#6f8199' },
        light: { canvas: '#f8fafd', panel: '#eff4fa', elev: '#ffffff', text: '#0f1826', text2: '#4f6279', text3: '#7f91a8' },
      },
      moss: {
        label: '苔原',
        en: 'Moss',
        tag: 'ORGANIC',
        sig: '#5fcf9f',
        dark: { canvas: '#0d1210', panel: '#090e0b', elev: '#131a16', text: '#e7efe9', text2: '#a0b3a7', text3: '#71857a' },
        light: { canvas: '#f9faf6', panel: '#f1f4ed', elev: '#ffffff', text: '#121711', text2: '#55604f', text3: '#83907d' },
      },
    };

    const ACCENTS = [
      { id: 'electric', name: '电光蓝', en: 'Electric', value: '#6d8bff' },
      { id: 'ice', name: '冰青', en: 'Ice', value: '#56c8f5' },
      { id: 'violet', name: '星紫', en: 'Violet', value: '#9d87f5' },
      { id: 'coral', name: '珊瑚', en: 'Coral', value: '#f47b6f' },
      { id: 'amber', name: '琥珀', en: 'Amber', value: '#efb64a' },
      { id: 'frost', name: '霜白', en: 'Frost', value: '#c3ccda' },
    ];

    function parseHex(hex) {
      const value = String(hex || '').replace('#', '').trim();
      const full = value.length === 3 ? value.split('').map((ch) => ch + ch).join('') : value;
      const num = Number.parseInt(full, 16);
      if (Number.isNaN(num)) return [109, 139, 255];
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    }

    function toHex(rgb) {
      return `#${rgb.map((n) => Math.min(255, Math.max(0, Math.round(n))).toString(16).padStart(2, '0')).join('')}`;
    }

    function mixHex(a, b, t) {
      const A = parseHex(a);
      const B = parseHex(b);
      return toHex(A.map((n, i) => n + (B[i] - n) * t));
    }

    function rgba(hex, alpha) {
      const [r, g, b] = parseHex(hex);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function luminance(hex) {
      const [r, g, b] = parseHex(hex).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    function contrast(a, b) {
      const l1 = luminance(a);
      const l2 = luminance(b);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    function ensureContrast(fg, bg, min) {
      let color = fg;
      const target = luminance(bg) > 0.4 ? '#000000' : '#ffffff';
      for (let i = 0; i < 14 && contrast(color, bg) < min; i += 1) color = mixHex(color, target, 0.08);
      return color;
    }

    function resolveScheme(appearance) {
      const mode = appearance.mode;
      if (mode === 'light' || mode === 'dark') return mode;
      try {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      } catch {
        return 'dark';
      }
    }

    function themeTokens(appearance) {
      const colorway = COLORWAYS[appearance.colorway] ? COLORWAYS[appearance.colorway] : COLORWAYS.graphite;
      const accent = appearance.accent || colorway.sig;
      const bg = normalizeAppearanceBg(appearance.bg);
      // A wallpaper needs translucent surfaces, otherwise the image would only
      // ever show through the tiny gaps between panels.
      const wallpaper = !!bg.name;
      const alpha = wallpaper ? Math.min(1, Math.max(0.35, 1 - 0.58 * bg.opacity)) : 1;
      const layerAlpha = wallpaper ? Math.min(1, alpha + 0.12) : 1;
      const overlayAlpha = wallpaper ? Math.min(1, alpha + 0.3) : 1;
      // The sidebar (and the Windows title strip) is painted by an inner layout
      // root that uses this token as a full-surface fill. Keep just a light tint
      // so the wallpaper reads through the whole shell, not only the main column.
      const sidebarAlpha = wallpaper ? Math.min(1, Math.max(0.16, alpha * 0.42)) : 1;
      const build = (scheme) => {
        const palette = colorway[scheme];
        const dark = scheme === 'dark';
        return {
          '--dsw-alias-bg-base': wallpaper ? rgba(palette.canvas, alpha) : palette.canvas,
          '--dsw-alias-bg-layer-1': wallpaper ? rgba(palette.elev, Math.min(1, alpha + 0.08)) : palette.elev,
          '--dsw-alias-bg-layer-2': wallpaper
            ? rgba(mixHex(palette.elev, palette.text, dark ? 0.06 : 0.05), layerAlpha)
            : mixHex(palette.elev, palette.text, dark ? 0.06 : 0.05),
          '--dsw-alias-bg-overlay': wallpaper ? rgba(palette.elev, overlayAlpha) : palette.elev,
          '--dsw-alias-border-l1': rgba(palette.text, dark ? 0.08 : 0.1),
          '--dsw-alias-border-l2': rgba(palette.text, dark ? 0.16 : 0.18),
          '--dsw-alias-brand-primary': dark ? ensureContrast(accent, palette.canvas, 3) : ensureContrast(accent, palette.canvas, 4),
          '--dsw-alias-label-primary': palette.text,
          '--dsw-alias-label-secondary': palette.text2,
          '--dsw-alias-state-error-primary': dark ? '#ff6b6b' : ensureContrast('#d24d4d', palette.canvas, 4),
          '--dsw-alias-state-idle-primary': palette.text3,
          '--dsw-alias-state-success-primary': dark ? '#3fcf8e' : ensureContrast('#1f9e6a', palette.canvas, 4),
          '--dsw-alias-state-warn-primary': dark ? '#e9b13f' : ensureContrast('#b3771a', palette.canvas, 4),
          '--dsw-specific-sidebar-fill': wallpaper ? rgba(palette.panel, sidebarAlpha) : palette.panel,
        };
      };
      const light = build('light');
      const dark = build('dark');
      const tokens = {};
      for (const key of Object.keys(light)) tokens[key] = { light: light[key], dark: dark[key] };
      return tokens;
    }

    function normalizeDock(value) {
      const source = value && typeof value === 'object' ? value : {};
      return {
        form: DOCK_FORMS.indexOf(source.form) >= 0 ? source.form : DOCK_DEFAULT.form,
        size: DOCK_SIZES.indexOf(source.size) >= 0 ? source.size : DOCK_DEFAULT.size,
        orient: DOCK_ORIENTS.indexOf(source.orient) >= 0 ? source.orient : DOCK_DEFAULT.orient,
        labels: typeof source.labels === 'boolean' ? source.labels : DOCK_DEFAULT.labels,
        snap: typeof source.snap === 'boolean' ? source.snap : DOCK_DEFAULT.snap,
        opacity: Math.round(clampUnit(source.opacity, 40, 100, DOCK_DEFAULT.opacity)),
      };
    }

