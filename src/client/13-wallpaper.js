    // ── wallpaper ──────────────────────────────────────────────────────
    // The image bytes live on the host (`/background`) so the appearance JSON
    // never has to carry a data URL; only this small metadata block is stored.
    const WALLPAPER_CSS = [
      '/* wallpaper: paint the image behind everything and unify the whole shell */',
      'html[data-dshx-bg="on"] { background: transparent; }',
      'html[data-dshx-bg="on"] body{background:transparent;}',
      'html[data-dshx-bg="on"] body::before{content:"";position:fixed;inset:0;z-index:-2;pointer-events:none;background-image:var(--dshx-wallpaper-image,none);background-size:var(--dshx-wallpaper-size,cover);background-position:center;background-repeat:var(--dshx-wallpaper-repeat,no-repeat);filter:blur(var(--dshx-wallpaper-blur,0px));transform:scale(1.06);}',
      'html[data-dshx-bg="on"] body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:var(--dshx-wallpaper-veil,transparent);}',
      'html[data-dshx-bg="on"] [class*="mP3x-q_frame"],html[data-dshx-bg="on"] [class*="mP3x-q_centerCol"],html[data-dshx-bg="on"] [class*="mP3x-q_mainPanel"],html[data-dshx-bg="on"] [class*="mP3x-q_sidebarCol"],html[data-dshx-bg="on"] [class*="an3WzG_root"],html[data-dshx-bg="on"] [class*="V4vHZW_frame"]{background:transparent !important;}',
      'html[data-dshx-bg="on"][data-windows-titlebar] [class*="mP3x-q_frame"]::before{background:transparent !important;}',
      'html[data-dshx-bg="on"] .dshx-rail,html[data-dshx-bg="on"] .dshx-statusbar,html[data-dshx-bg="on"] [class*="mP3x-q_bottomRow"],html[data-dshx-bg="on"] [class*="mP3x-q_rightbarCol"]{background:transparent !important;}',
      'html[data-dshx-bg="on"] .dshx-rail{border-right-color:color-mix(in srgb, var(--dsw-alias-border-l1,#808080) 60%, transparent);}',
      'html[data-dshx-bg="on"] .dshx-statusbar,html[data-dshx-bg="on"] [class*="mP3x-q_bottomRow"]{border-top-color:color-mix(in srgb, var(--dsw-alias-border-l1,#808080) 60%, transparent);}',
      'html[data-dshx-bg="on"] .dshx-rail,html[data-dshx-bg="on"] [class*="mP3x-q_sidebarCol"],html[data-dshx-bg="on"] [class*="mP3x-q_bottomRow"],html[data-dshx-bg="on"] .dshx-statusbar,html[data-dshx-bg="on"][data-windows-titlebar] [class*="mP3x-q_frame"]::before{background:transparent !important;}',
    ].join('\n');

    function clampUnit(value, min, max, fallback) {
      const num = typeof value === 'number' ? value : Number.parseFloat(value);
      if (!Number.isFinite(num)) return fallback;
      return Math.min(max, Math.max(min, num));
    }

    // The host clamps window opacity to the same window; the client keeps the
    // same range so the slider and the native alpha never disagree.
    const WIN_OPACITY_MIN = 0.3;

    function normalizeWinOpacity(value) {
      return Math.round(clampUnit(value, WIN_OPACITY_MIN, 1, 1) * 100) / 100;
    }

    function normalizeAppearanceBg(value) {
      const source = value && typeof value === 'object' ? value : {};
      const name =
        typeof source.name === 'string' && /^[A-Za-z0-9._-]+\.(png|jpe?g|webp|gif|avif)$/i.test(source.name)
          ? source.name
          : '';
      return {
        name,
        fit: BG_FITS.indexOf(source.fit) >= 0 ? source.fit : APPEARANCE_DEFAULT.bg.fit,
        opacity: clampUnit(source.opacity, 0, 1, APPEARANCE_DEFAULT.bg.opacity),
        blur: clampUnit(source.blur, 0, 24, APPEARANCE_DEFAULT.bg.blur),
        dim: clampUnit(source.dim, 0, 0.85, APPEARANCE_DEFAULT.bg.dim),
        rev: Math.max(0, Math.floor(clampUnit(source.rev, 0, 9007199254740991, 0))),
      };
    }

    function bgImageUrl(bg) {
      if (!bg || !bg.name) return '';
      return `${API}/background?rev=${encodeURIComponent(String(bg.rev || 0))}`;
    }

    function ensureWallpaper(appearance) {
      const root = document.documentElement;
      const bg = normalizeAppearanceBg(appearance && appearance.bg);
      try {
        if (!bg.name) {
          root.removeAttribute('data-dshx-bg');
          root.style.removeProperty('--dshx-wallpaper-image');
          root.style.removeProperty('--dshx-wallpaper-size');
          root.style.removeProperty('--dshx-wallpaper-repeat');
          root.style.removeProperty('--dshx-wallpaper-blur');
          root.style.removeProperty('--dshx-wallpaper-veil');
          return;
        }
        let style = document.getElementById(BG_STYLE_ID);
        if (!style) {
          style = document.createElement('style');
          style.id = BG_STYLE_ID;
          document.head.appendChild(style);
        }
        if (style.textContent !== WALLPAPER_CSS) style.textContent = WALLPAPER_CSS;
        const scheme = resolveScheme(appearance);
        const veil =
          bg.dim <= 0.001
            ? 'transparent'
            : scheme === 'dark'
              ? `rgba(8, 10, 14, ${bg.dim})`
              : `rgba(250, 251, 253, ${bg.dim})`;
        root.setAttribute('data-dshx-bg', 'on');
        root.style.setProperty('--dshx-wallpaper-image', `url("${bgImageUrl(bg)}")`);
        root.style.setProperty('--dshx-wallpaper-size', bg.fit === 'contain' ? 'contain' : bg.fit === 'tile' ? 'auto' : 'cover');
        root.style.setProperty('--dshx-wallpaper-repeat', bg.fit === 'tile' ? 'repeat' : 'no-repeat');
        root.style.setProperty('--dshx-wallpaper-blur', `${Math.round(bg.blur * 10) / 10}px`);
        root.style.setProperty('--dshx-wallpaper-veil', veil);
      } catch {
        // Wallpaper is decoration; a failed layer must not take the UI down.
      }
    }

    function uploadWallpaper(file) {
      if (!file) return Promise.resolve(null);
      if (!/^image\//.test(file.type || '')) {
        return Promise.reject(new Error(tr('studioBgBadType')));
      }
      if (file.size > BG_MAX_BYTES) {
        return Promise.reject(new Error(tr('studioBgTooLarge')));
      }
      return fetch(`${API}/background`, {
        method: 'POST',
        headers: { 'content-type': file.type || 'application/octet-stream' },
        body: file,
        credentials: 'same-origin',
      }).then((response) => {
        if (response.status === 404 || response.status === 405) throw new Error(tr('studioBgNeedsRestart'));
        return response.json().then((data) => {
          if (!response.ok || !data || data.ok === false) {
            throw new Error((data && data.error) || 'upload failed');
          }
          return data;
        });
      });
    }

    function removeWallpaper() {
      return fetch(`${API}/background`, { method: 'DELETE', credentials: 'same-origin' })
        .then((response) => (response.ok ? response.json().catch(() => ({ ok: true })) : { ok: true }))
        .catch(() => ({ ok: true }));
    }

    function clientTheme() {
      try {
        return appCtx && typeof appCtx.get === 'function' ? appCtx.get('theme') : null;
      } catch {
        return null;
      }
    }

    let appearanceSaveTimer = null;

    function persistAppearance(appearance) {
      if (appearanceSaveTimer) clearTimeout(appearanceSaveTimer);
      appearanceSaveTimer = setTimeout(() => {
        appearanceSaveTimer = null;
        api('/appearance', { method: 'POST', body: JSON.stringify({ appearance }) }).catch(() => {});
      }, 240);
    }

    function applyAppearance(patch, options) {
      const next = { ...store.state.appearance, ...(patch || {}) };
      if (!COLORWAYS[next.colorway]) next.colorway = APPEARANCE_DEFAULT.colorway;
      next.bg = normalizeAppearanceBg(next.bg);
      next.winOpacity = normalizeWinOpacity(next.winOpacity);
      next.dock = normalizeDock(next.dock);
      store.patch({ appearance: next, appearanceReady: true });
      const theme = clientTheme();
      if (theme && typeof theme.overrideTokens === 'function') {
        try {
          theme.overrideTokens(APPEARANCE_SOURCE, themeTokens(next));
        } catch {
          // A rejected token layer must not take the other surfaces down.
        }
      }
      ensureWallpaper(next);
      if (!options || options.persist !== false) persistAppearance(next);
    }

    function resetAppearance() {
      applyAppearance({ ...APPEARANCE_DEFAULT }, { persist: true });
    }

    function useAppearance() {
      React.useEffect(() => {
        let cancelled = false;
        api('/appearance')
          .then((data) => {
            if (cancelled) return;
            const stored = data && data.appearance && typeof data.appearance === 'object' ? data.appearance : {};
            applyAppearance(stored, { persist: false });
          })
          .catch(() => {
            if (!cancelled) applyAppearance({}, { persist: false });
          });
        return () => {
          cancelled = true;
        };
      }, []);
    }

