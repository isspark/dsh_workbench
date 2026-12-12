    const OVERVIEW_DECK_CSS = String.raw`
.dshx-ovdeck {
        --dshx-ov-bg: #080a0e;
        --dshx-ov-panel: rgba(16, 20, 27, 0.72);
        --dshx-ov-panel-2: rgba(10, 13, 18, 0.9);
        --dshx-ov-line: rgba(236, 240, 247, 0.075);
        --dshx-ov-line-2: rgba(236, 240, 247, 0.13);
        --dshx-ov-text: #eef1f6;
        --dshx-ov-muted: #98a1af;
        --dshx-ov-dim: #636c7a;
        --dshx-ov-amber: #f0b453;
        --dshx-ov-amber-2: #ffd794;
        --dshx-ov-mint: #59d6a6;
        --dshx-ov-ice: #86b3dc;
        --dshx-ov-red: #ff8074;
        --dshx-ov-r: 14px;
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        z-index: 500;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        overscroll-behavior: contain;
        background: var(--dshx-ov-bg);
        color: var(--dshx-ov-text);
        font-family: "Segoe UI Variable Text", "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
        font-size: 13px;
        line-height: 1.45;
        isolation: isolate;
        -webkit-font-smoothing: antialiased;
      }
      .dshx-ovdeck *,
      .dshx-ovdeck *::before,
      .dshx-ovdeck *::after { box-sizing: border-box; }
      .dshx-ovdeck button { font: inherit; color: inherit; }
      .dshx-ovdeck h2,
      .dshx-ovdeck p,
      .dshx-ovdeck dl,
      .dshx-ovdeck dd,
      .dshx-ovdeck dt { margin: 0; }

      /* ── atmosphere ───────────────────────────────────────────── */
      .dshx-ov-atmos {
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background:
          radial-gradient(980px 620px at 84% -14%, rgba(240, 180, 83, 0.09), transparent 62%),
          radial-gradient(820px 560px at 2% 8%, rgba(89, 214, 166, 0.05), transparent 66%),
          radial-gradient(1100px 720px at 46% 120%, rgba(134, 179, 220, 0.06), transparent 64%),
          linear-gradient(180deg, #090c10 0%, #080a0e 48%, #07090c 100%);
      }
      .dshx-ov-atmos::after {
        content: "";
        position: absolute;
        inset: 0;
        opacity: 0.5;
        background-image: radial-gradient(rgba(255, 255, 255, 0.05) 0.7px, transparent 0.7px);
        background-size: 24px 24px;
        mask-image: linear-gradient(180deg, rgba(0,0,0,.55), transparent 62%);
      }
      .dshx-ov-spotlight {
        position: fixed;
        left: 0;
        top: 0;
        width: 900px;
        height: 900px;
        z-index: 0;
        pointer-events: none;
        opacity: 0;
        transform: translate3d(calc(var(--dshx-ov-mx, 50vw) - 450px), calc(var(--dshx-ov-my, 50vh) - 450px), 0);
        background: radial-gradient(circle, rgba(240, 180, 83, 0.08) 0%, rgba(89, 214, 166, 0.035) 36%, transparent 66%);
        mix-blend-mode: screen;
        transition: opacity 420ms ease;
      }
      .dshx-ovdeck[data-pointer="on"] .dshx-ov-spotlight { opacity: 1; }

      /* ── shell ────────────────────────────────────────────────── */
      .dshx-ov-shell {
        position: relative;
        z-index: 1;
        display: grid;
        grid-template-rows: auto auto minmax(0, 1fr);
        gap: 16px;
        width: 100%;
        max-width: 1480px;
        height: 100vh;
        height: 100dvh;
        margin: 0 auto;
        padding: 56px 36px 88px 68px;
        overflow: hidden;
      }
      html[data-dshx-overview="on"],
      html[data-dshx-overview="on"] body { overflow: hidden !important; }
      html[data-dshx-overview="on"] .dshx-cm-pill,
      html[data-dshx-overview="on"] .dshx-cm-host { display: none !important; }
      html[data-dshx-overview="on"] [class*="centerCol"] { visibility: hidden !important; }
      html[data-dshx-overview="on"] [class*="sidebarCol"],
      html[data-dshx-overview="on"] [class*="rightbarCol"],
      html[data-dshx-overview="on"] [class*="bottomRow"],
      html[data-dshx-overview="on"] .dshx-tabstrip { display: none !important; }
      html[data-dshx-overview="on"] .dshx-dock { z-index: 620 !important; }
      html[data-dshx-overview="on"] [class*="an3WzG_header"] { display: none !important; }
      html[data-dshx-overview="on"] [role="menubar"] { display: none !important; }

      /* ── title bar ────────────────────────────────────────────── */
      .dshx-ov-titlebar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 7;
        display: flex;
        align-items: center;
        gap: 14px;
        height: 52px;
        padding: 0 22px 0 68px;
        background: linear-gradient(180deg, rgba(8, 10, 14, 0.97), rgba(8, 10, 14, 0.78) 72%, rgba(8, 10, 14, 0));
        -webkit-app-region: drag;
        user-select: none;
      }
      .dshx-ov-titlebar::after {
        content: "";
        position: absolute;
        left: 68px;
        right: 22px;
        bottom: 0;
        height: 1px;
        background: linear-gradient(90deg, rgba(240,180,83,.28), rgba(240,180,83,.06) 46%, transparent 82%);
        pointer-events: none;
      }
      html[data-windows-titlebar] .dshx-ov-titlebar { padding-left: 68px; padding-right: 148px; }
      /* The desktop preload injects its own 应用/编辑 strip in this document;
         while the deck owns the window it must not sit above our titlebar. */
      html[data-dshx-overview="on"] div[data-windows-menu] { display: none !important; }
      /* The deck covers the window frame's drag strip, so the titlebar itself
         has to keep the window draggable; controls opt out. */
      html[data-windows-titlebar] .dshx-ov-titlebar { -webkit-app-region: drag; }
      html[data-windows-titlebar] .dshx-ov-titlebar button,
      html[data-windows-titlebar] .dshx-ov-titlebar a,
      html[data-windows-titlebar] .dshx-ov-titlebar input,
      html[data-windows-titlebar] .dshx-ov-titlebar .dshx-ov-ghost,
      html[data-windows-titlebar] .dshx-ov-titlebar .dshx-ov-seg { -webkit-app-region: no-drag; }
      .dshx-ov-titlebar-left { display: flex; align-items: center; gap: 11px; min-width: 0; }
      .dshx-ov-brand-mark {
        display: grid;
        place-items: center;
        width: 26px;
        height: 26px;
        flex: 0 0 auto;
        border-radius: 8px;
        color: #120d04;
        background: linear-gradient(160deg, var(--dshx-ov-amber-2), var(--dshx-ov-amber));
        box-shadow: 0 6px 16px -8px rgba(240, 180, 83, 0.7), inset 0 1px 0 rgba(255,255,255,.5);
      }
      .dshx-ov-brand-copy { display: flex; flex-direction: column; line-height: 1.2; min-width: 0; }
      .dshx-ov-brand-copy strong {
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: var(--dshx-ov-text);
        white-space: nowrap;
      }
      .dshx-ov-titlebar-divider { width: 1px; height: 15px; flex: 0 0 auto; background: var(--dshx-ov-line-2); }
      .dshx-ov-titlebar-tag {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--dshx-ov-dim);
        font-family: "Consolas", "Cascadia Mono", monospace;
        font-size: 9px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }
      .dshx-ov-titlebar-center {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        margin-left: auto;
        color: var(--dshx-ov-muted);
        font-size: 10.5px;
        letter-spacing: 0.04em;
      }
      .dshx-ov-live-dot {
        width: 6px;
        height: 6px;
        flex: 0 0 auto;
        border-radius: 50%;
        background: var(--dshx-ov-mint);
        box-shadow: 0 0 0 3px rgba(89, 214, 166, 0.12);
      }
      .dshx-ov-live-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }
      .dshx-ov-titlebar-actions { display: flex; align-items: center; gap: 4px; flex: 0 0 auto; -webkit-app-region: no-drag; }
      .dshx-ov-titlebar button { -webkit-app-region: no-drag; }
      .dshx-ov-clock {
        margin-right: 6px;
        color: var(--dshx-ov-dim);
        font-family: "Consolas", "Cascadia Mono", monospace;
        font-size: 10px;
        letter-spacing: 0.06em;
        font-variant-numeric: tabular-nums;
      }
      .dshx-ov-ghost {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 27px;
        padding: 0 10px;
        border: 1px solid transparent;
        border-radius: 8px;
        background: transparent;
        color: var(--dshx-ov-muted);
        font-size: 10.5px;
        letter-spacing: 0.02em;
        cursor: pointer;
        transition: color 140ms ease, border-color 140ms ease, background 140ms ease;
      }
      .dshx-ov-ghost:hover { color: var(--dshx-ov-text); border-color: var(--dshx-ov-line); background: rgba(255,255,255,.04); }

      /* ── hero ─────────────────────────────────────────────────── */
      .dshx-ov-hero {
        display: grid;
        grid-template-columns: minmax(240px, 300px) minmax(0, 1fr);
        align-items: stretch;
        gap: 30px;
        min-width: 0;
      }
      .dshx-ov-date { display: flex; flex-direction: column; justify-content: center; min-width: 0; }
      .dshx-ov-date-kicker {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 9.5px;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: var(--dshx-ov-dim);
      }
      .dshx-ov-date-kicker::before {
        content: "";
        width: 16px;
        height: 1px;
        background: var(--dshx-ov-amber);
        box-shadow: 0 0 8px rgba(240,180,83,.6);
      }
      .dshx-ov-date-main {
        display: flex;
        align-items: baseline;
        margin-top: 8px;
        font-size: 70px;
        font-weight: 500;
        line-height: 0.9;
        letter-spacing: -0.045em;
        color: #f6f8fb;
        font-variant-numeric: tabular-nums;
      }
      .dshx-ov-date-dot { margin: 0 1px; font-size: 46px; color: var(--dshx-ov-amber); transform: translateY(-4px); }
      .dshx-ov-date-meta {
        margin-top: 10px;
        font-size: 10.5px;
        letter-spacing: 0.12em;
        color: var(--dshx-ov-muted);
        text-transform: uppercase;
      }
      .dshx-ov-summary { max-width: 280px; margin-top: 8px; font-size: 11.5px; line-height: 1.6; color: #a4adba; }

      .dshx-ov-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; min-width: 0; }
      .dshx-ov-kpi {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
        padding: 14px 16px 13px;
        text-align: left;
        border: 1px solid var(--dshx-ov-line);
        border-radius: var(--dshx-ov-r);
        background: linear-gradient(180deg, rgba(23, 28, 36, 0.72), rgba(12, 16, 21, 0.62));
        cursor: pointer;
        transition: border-color 160ms ease, background 160ms ease, transform 160ms ease;
      }
      .dshx-ov-kpi:hover {
        border-color: rgba(240, 180, 83, 0.28);
        background: linear-gradient(180deg, rgba(28, 34, 43, 0.82), rgba(13, 17, 23, 0.7));
        transform: translateY(-1px);
      }
      .dshx-ov-kpi-head { display: flex; align-items: center; gap: 9px; min-width: 0; }
      .dshx-ov-kpi-icon {
        display: grid;
        place-items: center;
        width: 26px;
        height: 26px;
        flex: 0 0 auto;
        border-radius: 8px;
        color: var(--dshx-ov-ice);
        background: rgba(134, 179, 220, 0.08);
        border: 1px solid rgba(134, 179, 220, 0.16);
      }
      .dshx-ov-kpi-icon.is-amber { color: var(--dshx-ov-amber); background: rgba(240,180,83,.09); border-color: rgba(240,180,83,.18); }
      .dshx-ov-kpi-icon.is-mint { color: var(--dshx-ov-mint); background: rgba(89,214,166,.08); border-color: rgba(89,214,166,.18); }
      .dshx-ov-kpi-icon.is-red { color: var(--dshx-ov-red); background: rgba(255,128,116,.08); border-color: rgba(255,128,116,.18); }
      .dshx-ov-kpi-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 10px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--dshx-ov-muted);
      }
      .dshx-ov-kpi-value {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 31px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.035em;
        color: #f6f8fb;
        font-variant-numeric: tabular-nums;
      }
      .dshx-ov-kpi-foot { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: var(--dshx-ov-dim); }
      .dshx-ov-kpi.is-running { border-color: rgba(89, 214, 166, 0.22); }
      .dshx-ov-kpi-live {
        position: absolute;
        top: 15px;
        right: 14px;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--dshx-ov-mint);
        box-shadow: 0 0 0 3px rgba(89, 214, 166, 0.1);
      }

      /* ── deck ─────────────────────────────────────────────────── */
      .dshx-ov-deck {
        display: grid;
        grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
        gap: 16px;
        height: 344px;
        min-height: 0;
        min-width: 0;
      }
      .dshx-ov-stack { display: grid; grid-template-rows: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; min-height: 0; min-width: 0; }
      .dshx-ov-panel {
        position: relative;
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        border: 1px solid var(--dshx-ov-line);
        border-radius: var(--dshx-ov-r);
        background: linear-gradient(180deg, var(--dshx-ov-panel), var(--dshx-ov-panel-2));
        box-shadow: 0 22px 48px -34px rgba(0, 0, 0, 0.9);
        overflow: hidden;
      }
      .dshx-ov-panel-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 14px;
        padding: 15px 18px 8px;
      }
      .dshx-ov-panel-head.is-compact { padding: 13px 16px 6px; align-items: center; }
      .dshx-ov-panel-copy { min-width: 0; }
      .dshx-ov-kicker {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-family: "Consolas", "Cascadia Mono", monospace;
        font-size: 8.5px;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--dshx-ov-dim);
      }
      .dshx-ov-kicker::before {
        content: "";
        width: 5px;
        height: 5px;
        border-radius: 1px;
        background: var(--dshx-ov-amber);
        opacity: 0.9;
      }
      .dshx-ov-panel-copy h2 { margin-top: 4px; font-size: 15.5px; font-weight: 600; letter-spacing: -0.01em; color: #f1f4f9; }
      .dshx-ov-panel-copy p { margin-top: 3px; font-size: 10.5px; color: var(--dshx-ov-dim); }
      .dshx-ov-count { color: var(--dshx-ov-dim); font-family: "Consolas", monospace; font-size: 10px; letter-spacing: 0.04em; font-variant-numeric: tabular-nums; }

      /* chart tools */
      .dshx-ov-chart-tools { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: flex-end; }
      .dshx-ov-seg {
        display: inline-flex;
        padding: 2px;
        gap: 1px;
        border: 1px solid var(--dshx-ov-line);
        border-radius: 8px;
        background: rgba(0, 0, 0, 0.22);
      }
      .dshx-ov-seg button {
        height: 21px;
        padding: 0 8px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--dshx-ov-dim);
        font-family: "Consolas", monospace;
        font-size: 9px;
        letter-spacing: 0.04em;
        cursor: pointer;
        transition: color 130ms ease, background 130ms ease;
      }
      .dshx-ov-seg button:hover { color: var(--dshx-ov-text); }
      .dshx-ov-seg button.is-on { color: #191203; background: var(--dshx-ov-amber); }
      .dshx-ov-legend { display: inline-flex; align-items: center; gap: 2px; }
      .dshx-ov-legend button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 21px;
        padding: 0 6px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--dshx-ov-dim);
        font-size: 10px;
        cursor: pointer;
        transition: color 130ms ease, background 130ms ease;
      }
      .dshx-ov-legend button.is-on { color: var(--dshx-ov-muted); background: rgba(255,255,255,.035); }
      .dshx-ov-legend-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dshx-ov-dim); opacity: 0.6; }
      .dshx-ov-legend button.is-on .dshx-ov-legend-dot { opacity: 1; }
      .dshx-ov-legend-dot.is-turns { background: var(--dshx-ov-amber); }
      .dshx-ov-legend-dot.is-sessions { background: var(--dshx-ov-ice); border-radius: 2px; }

      /* chart */
      .dshx-ov-turns { display: flex; flex-direction: column; }
      .dshx-ov-chart { position: relative; flex: 1 1 auto; min-height: 0; margin: 2px 10px 0; }
      .dshx-ov-chart svg { display: block; width: 100%; height: 100%; overflow: visible; }
      .dshx-ov-grid { stroke: rgba(236, 240, 247, 0.055); stroke-width: 1; }
      .dshx-ov-axis {
        fill: rgba(236, 240, 247, 0.34);
        font-family: "Consolas", "Cascadia Mono", monospace;
        font-size: 10px;
        letter-spacing: 0.02em;
        font-variant-numeric: tabular-nums;
      }
      .dshx-ov-bar { fill: rgba(134, 179, 220, 0.2); }
      .dshx-ov-area { fill: url(#dshxOvArea); }
      .dshx-ov-line { fill: none; stroke: var(--dshx-ov-amber); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
      .dshx-ov-point { fill: #0a0d11; stroke: var(--dshx-ov-amber); stroke-width: 1.6; }
      .dshx-ov-cross { stroke: rgba(240, 180, 83, 0.4); stroke-width: 1; stroke-dasharray: 3 4; }
      .dshx-ov-cross-dot { fill: var(--dshx-ov-amber); stroke: rgba(10, 13, 17, 0.9); stroke-width: 1.5; }
      .dshx-ov-chart-empty {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        color: var(--dshx-ov-dim);
        font-size: 11px;
        letter-spacing: 0.02em;
        pointer-events: none;
      }
      .dshx-ov-tip {
        position: absolute;
        z-index: 3;
        transform: translate(-50%, calc(-100% - 14px));
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 8px 10px;
        border: 1px solid var(--dshx-ov-line-2);
        border-radius: 9px;
        background: rgba(12, 16, 21, 0.96);
        box-shadow: 0 16px 34px -18px rgba(0,0,0,.9);
        white-space: nowrap;
        pointer-events: none;
      }
      .dshx-ov-tip span { color: var(--dshx-ov-dim); font-size: 9.5px; }
      .dshx-ov-tip strong { color: var(--dshx-ov-text); font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
      .dshx-ov-panel-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 8px 18px 12px;
        border-top: 1px solid rgba(236,240,247,.05);
        color: var(--dshx-ov-dim);
        font-size: 10px;
        font-variant-numeric: tabular-nums;
      }

      /* projects */
      .dshx-ov-proj-list { display: flex; flex-direction: column; gap: 2px; padding: 2px 8px 0; min-height: 0; overflow: hidden; }
      .dshx-ov-proj {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 76px 34px;
        align-items: center;
        gap: 12px;
        height: 30px;
        padding: 0 10px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        text-align: left;
        cursor: pointer;
        transition: background 140ms ease;
      }
      .dshx-ov-proj:hover { background: rgba(255, 255, 255, 0.04); }
      .dshx-ov-proj.is-on { background: rgba(240, 180, 83, 0.1); }
      .dshx-ov-proj-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; color: #dbe1ea; }
      .dshx-ov-proj-bar { height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.07); overflow: hidden; }
      .dshx-ov-proj-bar i { display: block; height: 100%; border-radius: 2px; background: linear-gradient(90deg, rgba(240, 180, 83, 0.5), var(--dshx-ov-amber)); }
      .dshx-ov-proj-count { text-align: right; font-size: 11px; color: var(--dshx-ov-muted); font-variant-numeric: tabular-nums; }
      .dshx-ov-proj-note { margin-top: auto; padding: 7px 16px 11px; color: var(--dshx-ov-dim); font-size: 9.5px; }

      /* depth */
      .dshx-ov-depth-body { position: relative; display: flex; align-items: center; gap: 16px; flex: 1 1 auto; min-height: 0; padding: 2px 16px 14px; }
      .dshx-ov-donut-wrap { position: relative; flex: 0 0 auto; width: 92px; height: 92px; }
      .dshx-ov-donut { display: block; width: 100%; height: 100%; transform: rotate(-90deg); }
      .dshx-ov-donut-track { fill: none; stroke: rgba(236, 240, 247, 0.06); stroke-width: 10; }
      .dshx-ov-dseg { fill: none; stroke-width: 10; cursor: pointer; transition: opacity 160ms ease; }
      .dshx-ov-dseg:nth-of-type(2) { stroke: var(--dshx-ov-amber); }
      .dshx-ov-dseg:nth-of-type(3) { stroke: var(--dshx-ov-ice); }
      .dshx-ov-dseg:nth-of-type(4) { stroke: var(--dshx-ov-mint); }
      .dshx-ov-dseg:nth-of-type(5) { stroke: rgba(255, 128, 116, 0.85); }
      .dshx-ov-dseg.is-dim { opacity: 0.28; }
      .dshx-ov-dseg.is-hot { filter: drop-shadow(0 0 6px rgba(240, 180, 83, 0.45)); }
      .dshx-ov-donut-center {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1px;
        pointer-events: none;
      }
      .dshx-ov-donut-center strong { font-size: 21px; font-weight: 600; line-height: 1; color: #f4f7fb; font-variant-numeric: tabular-nums; }
      .dshx-ov-donut-center span { font-size: 8px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--dshx-ov-dim); }
      .dshx-ov-depth-legend { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 10px; flex: 1 1 auto; min-width: 0; }
      .dshx-ov-depth-item {
        display: grid;
        grid-template-columns: 6px minmax(0, 1fr) auto;
        align-items: center;
        gap: 7px;
        height: 22px;
        padding: 0 6px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--dshx-ov-muted);
        font-size: 10px;
        cursor: pointer;
        text-align: left;
      }
      .dshx-ov-depth-item:hover { background: rgba(255, 255, 255, 0.04); }
      .dshx-ov-depth-item.is-on { background: rgba(240, 180, 83, 0.1); color: var(--dshx-ov-text); }
      .dshx-ov-depth-item strong { color: var(--dshx-ov-text); font-size: 10.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
      .dshx-ov-depth-dot { width: 6px; height: 6px; border-radius: 1px; background: var(--dshx-ov-amber); opacity: 0.85; }

      /* sessions */
      .dshx-ov-sessions { min-height: 0; }
      .dshx-ov-sessions-tools { display: flex; align-items: center; gap: 10px; }
      .dshx-ov-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 22px;
        padding: 0 8px;
        border: 1px solid rgba(240, 180, 83, 0.28);
        border-radius: 7px;
        background: rgba(240, 180, 83, 0.1);
        color: var(--dshx-ov-amber-2);
        font-size: 10px;
        cursor: pointer;
      }
      .dshx-ov-chip-x { color: var(--dshx-ov-dim); font-size: 11px; }
      .dshx-ov-link {
        border: 0;
        background: transparent;
        color: var(--dshx-ov-muted);
        font-size: 10.5px;
        cursor: pointer;
        padding: 2px 4px;
        border-radius: 6px;
      }
      .dshx-ov-link:hover { color: var(--dshx-ov-text); background: rgba(255,255,255,.04); }
      .dshx-ov-table-head,
      .dshx-ov-row {
        display: grid;
        grid-template-columns: 54px minmax(0, 1fr) 112px 96px 84px;
        align-items: center;
        gap: 8px;
        padding: 0 18px;
      }
      .dshx-ov-table-head {
        height: 30px;
        flex: 0 0 auto;
        border-bottom: 1px solid rgba(236, 240, 247, 0.06);
        color: var(--dshx-ov-dim);
        font-size: 9px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }
      .dshx-ov-table-head .is-status { text-align: left; padding-left: 2px; }
      .dshx-ov-table-head .is-time { text-align: right; }
      .dshx-ov-table-head .is-turns { text-align: right; padding-right: 6px; }
      .dshx-ov-table { flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; scrollbar-width: thin; }
      .dshx-ov-table::-webkit-scrollbar { width: 8px; }
      .dshx-ov-table::-webkit-scrollbar-thumb { background: rgba(255,255,255,.08); border-radius: 4px; }
      .dshx-ov-row {
        width: 100%;
        height: 40px;
        border: 0;
        border-bottom: 1px solid rgba(236, 240, 247, 0.04);
        background: transparent;
        color: inherit;
        text-align: left;
        cursor: pointer;
        transition: background 130ms ease;
      }
      .dshx-ov-row:hover { background: rgba(255, 255, 255, 0.032); }
      .dshx-ov-row.is-muted { opacity: 0.34; }
      .dshx-ov-num { color: var(--dshx-ov-dim); font-family: "Consolas", monospace; font-size: 10.5px; font-variant-numeric: tabular-nums; }
      .dshx-ov-row.is-live .dshx-ov-num { color: var(--dshx-ov-amber-2); }
      .dshx-ov-session { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      .dshx-ov-session-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; color: #e4e9f0; }
      .dshx-ov-session-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: var(--dshx-ov-dim); }
      .dshx-ov-turns-cell { display: flex; align-items: center; justify-content: flex-end; gap: 10px; min-width: 0; }
      .dshx-ov-turns-bar { position: relative; width: 42px; height: 4px; flex: 0 0 auto; border-radius: 2px; background: rgba(255, 255, 255, 0.07); overflow: hidden; }
      .dshx-ov-turns-bar i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 2px; background: linear-gradient(90deg, rgba(240, 180, 83, 0.42), rgba(240, 180, 83, 0.9)); }
      .dshx-ov-turns-num { min-width: 30px; text-align: right; font-size: 11.5px; color: var(--dshx-ov-muted); font-variant-numeric: tabular-nums; }
      .dshx-ov-state { display: inline-flex; align-items: center; gap: 7px; font-size: 10.5px; color: var(--dshx-ov-muted); white-space: nowrap; }
      .dshx-ov-state-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--dshx-ov-dim); }
      .dshx-ov-state.is-live { color: var(--dshx-ov-mint); }
      .dshx-ov-state.is-live .dshx-ov-state-dot { background: var(--dshx-ov-mint); box-shadow: 0 0 0 3px rgba(89, 214, 166, 0.1); }
      .dshx-ov-time { text-align: right; font-size: 10.5px; color: var(--dshx-ov-dim); font-variant-numeric: tabular-nums; }
      .dshx-ov-empty { display: grid; place-items: center; height: 100%; min-height: 120px; color: var(--dshx-ov-dim); font-size: 11.5px; }
      .dshx-ov-foot { display: none; }

      /* ── command palette ──────────────────────────────────────── */
      .dshx-ov-cmd { position: fixed; inset: 0; z-index: 160; display: flex; align-items: flex-start; justify-content: center; padding-top: 14vh; }
      .dshx-ov-cmd-backdrop { position: absolute; inset: 0; background: rgba(4, 6, 9, 0.62); backdrop-filter: blur(3px); }
      .dshx-ov-cmd-panel {
        position: relative;
        width: min(620px, calc(100vw - 48px));
        max-height: 60vh;
        display: flex;
        flex-direction: column;
        border: 1px solid var(--dshx-ov-line-2);
        border-radius: 16px;
        background: rgba(13, 17, 23, 0.98);
        box-shadow: 0 40px 90px -30px rgba(0, 0, 0, 0.85);
        overflow: hidden;
      }
      .dshx-ov-cmd-input { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-bottom: 1px solid var(--dshx-ov-line); color: var(--dshx-ov-dim); }
      .dshx-ov-cmd-input input {
        flex: 1 1 auto;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: var(--dshx-ov-text);
        font-size: 13px;
      }
      .dshx-ov-cmd-input input::placeholder { color: var(--dshx-ov-dim); }
      .dshx-ov-cmd-input kbd,
      .dshx-ov-foot-keys kbd {
        padding: 2px 5px;
        border: 1px solid var(--dshx-ov-line-2);
        border-radius: 5px;
        color: var(--dshx-ov-dim);
        font-family: "Consolas", monospace;
        font-size: 9px;
      }
      .dshx-ov-cmd-list { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 6px; }
      .dshx-ov-cmd-item {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 9px 10px;
        border: 0;
        border-radius: 9px;
        background: transparent;
        text-align: left;
        cursor: pointer;
      }
      .dshx-ov-cmd-item.is-on { background: rgba(240, 180, 83, 0.1); }
      .dshx-ov-cmd-icon { display: grid; place-items: center; width: 24px; height: 24px; flex: 0 0 auto; border-radius: 7px; background: rgba(255, 255, 255, 0.05); color: var(--dshx-ov-muted); }
      .dshx-ov-cmd-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
      .dshx-ov-cmd-copy span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; color: var(--dshx-ov-text); }
      .dshx-ov-cmd-copy span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: var(--dshx-ov-dim); }
      .dshx-ov-cmd-enter { margin-left: auto; color: var(--dshx-ov-dim); font-size: 11px; }
      .dshx-ov-cmd-empty { padding: 22px; text-align: center; color: var(--dshx-ov-dim); font-size: 11.5px; }
      .dshx-ov-cmd-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 14px; border-top: 1px solid var(--dshx-ov-line); color: var(--dshx-ov-dim); font-size: 10px; }

      /* ── drawer ───────────────────────────────────────────────── */
      .dshx-ov-drawer-layer { position: fixed; inset: 0; z-index: 150; }
      .dshx-ov-drawer-backdrop { position: absolute; inset: 0; background: rgba(4, 6, 9, 0.55); backdrop-filter: blur(2px); }
      .dshx-ov-drawer {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: min(440px, 92vw);
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 22px 22px 20px;
        border-left: 1px solid var(--dshx-ov-line-2);
        background: rgba(11, 15, 20, 0.99);
        box-shadow: -40px 0 90px -40px rgba(0, 0, 0, 0.9);
        overflow-y: auto;
      }
      .dshx-ov-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
      .dshx-ov-drawer-head h2 { margin-top: 5px; font-size: 16px; font-weight: 600; color: #f1f4f9; }
      .dshx-ov-icon-btn {
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        flex: 0 0 auto;
        border: 1px solid var(--dshx-ov-line);
        border-radius: 9px;
        background: transparent;
        color: var(--dshx-ov-muted);
        cursor: pointer;
      }
      .dshx-ov-icon-btn:hover { color: var(--dshx-ov-text); background: rgba(255,255,255,.05); }
      .dshx-ov-drawer-status { display: flex; align-items: center; gap: 8px; color: var(--dshx-ov-muted); font-size: 11px; }
      .dshx-ov-drawer-status[data-status="live"] { color: var(--dshx-ov-mint); }
      .dshx-ov-drawer-sep { color: var(--dshx-ov-dim); }
      .dshx-ov-drawer-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
      .dshx-ov-drawer-stats div { display: flex; flex-direction: column; gap: 2px; padding: 12px 13px; border: 1px solid var(--dshx-ov-line); border-radius: 11px; background: rgba(255,255,255,.02); }
      .dshx-ov-drawer-stats strong { font-size: 19px; font-weight: 600; color: #f4f7fb; font-variant-numeric: tabular-nums; }
      .dshx-ov-drawer-stats span { font-size: 9.5px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dshx-ov-dim); }
      .dshx-ov-drawer-spark { display: flex; align-items: flex-end; gap: 3px; height: 44px; padding: 4px 2px; opacity: 0.6; }
      .dshx-ov-drawer-spark i { display: block; width: 5px; min-height: 2px; border-radius: 1.5px; background: linear-gradient(180deg, var(--dshx-ov-amber), rgba(240,180,83,.35)); }
      .dshx-ov-drawer-meta { display: flex; flex-direction: column; gap: 12px; }
      .dshx-ov-drawer-meta div { display: flex; flex-direction: column; gap: 3px; }
      .dshx-ov-drawer-meta dt { font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--dshx-ov-dim); }
      .dshx-ov-drawer-meta dd { font-size: 11.5px; color: #c9d1dc; word-break: break-word; }
      .dshx-ov-drawer-meta dd.is-mono { font-family: "Consolas", monospace; font-size: 10.5px; color: var(--dshx-ov-muted); }
      .dshx-ov-drawer-actions { margin-top: auto; display: flex; gap: 10px; }
      .dshx-ov-primary {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        flex: 1 1 auto;
        height: 36px;
        border: 0;
        border-radius: 10px;
        background: linear-gradient(180deg, var(--dshx-ov-amber-2), var(--dshx-ov-amber));
        color: #16100a;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .dshx-ov-primary:hover { filter: brightness(1.05); }

      /* ── toast ────────────────────────────────────────────────── */
      .dshx-ov-toast {
        position: fixed;
        left: 50%;
        bottom: 96px;
        transform: translateX(-50%);
        z-index: 170;
        padding: 9px 16px;
        border: 1px solid var(--dshx-ov-line-2);
        border-radius: 999px;
        background: rgba(13, 17, 23, 0.96);
        color: var(--dshx-ov-text);
        font-size: 11.5px;
        box-shadow: 0 18px 40px -18px rgba(0,0,0,.8);
      }

      /* ── responsive ───────────────────────────────────────────── */
      @media (max-width: 1180px) {
        .dshx-ov-shell { padding: 52px 24px 84px 64px; gap: 14px; }
        .dshx-ov-hero { grid-template-columns: minmax(220px, 270px) minmax(0, 1fr); gap: 20px; }
        .dshx-ov-date-main { font-size: 60px; }
        .dshx-ov-deck { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); height: 320px; }
        .dshx-ov-table-head, .dshx-ov-row { grid-template-columns: 48px minmax(0, 1fr) 100px 84px 72px; padding: 0 14px; }
      }
      @media (max-width: 1020px) {
        .dshx-ov-hero { grid-template-columns: minmax(0, 1fr); gap: 14px; }
        .dshx-ov-date { flex-direction: row; align-items: flex-end; gap: 18px; }
        .dshx-ov-date-main { margin-top: 0; }
        .dshx-ov-summary { margin-top: 0; max-width: none; }
        .dshx-ov-deck { grid-template-columns: minmax(0, 1fr); grid-template-rows: 300px 300px; height: auto; }
        .dshx-ov-stack { grid-template-rows: minmax(0, 1fr); grid-template-columns: 1fr 1fr; }
        .dshx-ov-shell { grid-template-rows: auto auto minmax(0, 1fr); }
      }
      @media (max-width: 760px) {
        .dshx-ov-shell { padding: 46px 14px 76px; }
        .dshx-ov-titlebar { padding-left: 14px; gap: 8px; }
        .dshx-ov-titlebar::after { left: 14px; }
        .dshx-ov-titlebar-center { display: none; }
        .dshx-ov-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .dshx-ov-stack { grid-template-columns: minmax(0, 1fr); grid-template-rows: 1fr 1fr; }
        .dshx-ov-table-head .is-status, .dshx-ov-state { display: none; }
        .dshx-ov-table-head, .dshx-ov-row { grid-template-columns: 40px minmax(0, 1fr) 96px 64px; }
      }
      @media (max-height: 940px) {
        .dshx-ov-shell { padding-top: 50px; padding-bottom: 84px; }
        .dshx-ov-date-main { font-size: 58px; }
        .dshx-ov-deck { height: 300px; }
        .dshx-ov-panel-head { padding: 12px 16px 6px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .dshx-ov-spotlight { display: none; }
        .dshx-ov-kpi, .dshx-ov-proj, .dshx-ov-row, .dshx-ov-ghost, .dshx-ov-seg button, .dshx-ov-legend button { transition: none; }
      }
      html[data-windows-titlebar][data-dshx-overview="on"] .dshx-ov-titlebar { padding-left: 68px; padding-right: 148px; }

/* ─── elevation pass ───────────────────────────────────────────────────── */
/* The readout is one instrument: four cells inside a single bezel, divided
   by hairlines instead of four floating cards. */
.dshx-ov-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  border: 1px solid var(--dshx-ov-line);
  border-radius: var(--dshx-ov-r);
  background:
    linear-gradient(180deg, rgba(29, 35, 45, 0.6), rgba(11, 14, 19, 0.66));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 24px 48px -44px rgba(0, 0, 0, 0.95);
  overflow: hidden;
}
.dshx-ov-kpi {
  position: relative;
  border: 0;
  border-left: 1px solid var(--dshx-ov-line);
  border-radius: 0;
  background: transparent;
  padding: 15px 18px 14px;
  justify-content: space-between;
  box-shadow: none;
  transition: background 160ms ease;
}
.dshx-ov-kpi:first-child { border-left: 0; }
.dshx-ov-kpi:hover { background: rgba(255, 255, 255, 0.03); transform: none; box-shadow: none; }
.dshx-ov-kpi::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(240, 180, 83, 0.55), transparent);
  opacity: 0;
  transition: opacity 180ms ease;
}
.dshx-ov-kpi:hover::before { opacity: 1; }
.dshx-ov-kpi.is-running { border-color: var(--dshx-ov-line); }
.dshx-ov-kpi.is-running::before {
  opacity: 1;
  background: linear-gradient(90deg, transparent, rgba(89, 214, 166, 0.55), transparent);
}
.dshx-ov-kpi-icon {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid var(--dshx-ov-line);
  color: var(--dshx-ov-muted);
}
.dshx-ov-kpi-value { font-size: 30px; letter-spacing: -0.02em; }
.dshx-ov-kpi-foot { font-size: 10px; color: var(--dshx-ov-dim); }

/* ── chart: measure line with a live tip ── */
.dshx-ov-chart {
  border-radius: 10px;
  background:
    linear-gradient(180deg, rgba(240, 180, 83, 0.035), rgba(240, 180, 83, 0) 46%),
    radial-gradient(120% 90% at 50% 0%, rgba(255, 255, 255, 0.02), transparent 70%);
}
.dshx-ov-area { opacity: 0.95; }
.dshx-ov-line { filter: drop-shadow(0 6px 14px rgba(240, 180, 83, 0.22)); }
.dshx-ov-point { opacity: 0.9; }
.dshx-ov-last-dot { fill: var(--dshx-ov-amber-2); stroke: rgba(8, 10, 14, 0.9); stroke-width: 2; }
.dshx-ov-last-halo {
  fill: rgba(240, 180, 83, 0.16);
  transform-box: fill-box;
  transform-origin: center;
  animation: dshxOvPulse 2.8s ease-in-out infinite;
}
.dshx-ov-last-label {
  fill: var(--dshx-ov-amber-2);
  font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
  font-size: 9px;
  letter-spacing: 0.04em;
}
@keyframes dshxOvPulse {
  0%, 100% { opacity: 0.4; transform: scale(0.7); }
  50% { opacity: 0.06; transform: scale(1.3); }
}

/* ── projects: ranked editorial rows ── */
.dshx-ov-proj {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) 62px auto;
  grid-template-rows: auto;
  align-items: center;
  column-gap: 10px;
  height: 26px;
  padding: 0 8px;
  border-radius: 8px;
}
.dshx-ov-proj-list { gap: 1px; }
.dshx-ov-proj-rank {
  font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
  font-size: 9px;
  letter-spacing: 0.08em;
  color: var(--dshx-ov-dim);
}
.dshx-ov-proj-name { font-size: 11.5px; line-height: 1.3; color: var(--dshx-ov-text); }
.dshx-ov-proj-count {
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: var(--dshx-ov-muted);
  text-align: right;
}
.dshx-ov-proj-bar {
  display: block;
  height: 3px;
  border-radius: 99px;
  background: rgba(236, 240, 247, 0.06);
  overflow: hidden;
}
.dshx-ov-proj-bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  background: linear-gradient(90deg, rgba(240, 180, 83, 0.5), var(--dshx-ov-amber));
}
.dshx-ov-proj.is-on { background: rgba(240, 180, 83, 0.07); }
.dshx-ov-proj.is-on .dshx-ov-proj-rank { color: var(--dshx-ov-amber); }
.dshx-ov-stack { grid-template-rows: minmax(0, 1.08fr) minmax(0, 1fr); }
.dshx-ov-projects .dshx-ov-panel-head { padding: 12px 16px 8px; }

/* ── depth: heavier ring, calmer legend ── */
.dshx-ov-donut-track { stroke-width: 11; }
.dshx-ov-dseg { stroke-width: 11; }
.dshx-ov-donut-center strong { font-size: 23px; letter-spacing: -0.02em; }
.dshx-ov-donut-center span { font-size: 7.5px; letter-spacing: 0.18em; }
.dshx-ov-depth-item { height: 23px; }
.dshx-ov-depth-item strong { font-variant-numeric: tabular-nums; color: var(--dshx-ov-text); font-weight: 500; }
.dshx-ov-depth-item.is-on { background: rgba(255, 255, 255, 0.045); }

/* ── sessions: hover accent + calmer numerals ── */
.dshx-ov-row { position: relative; }
.dshx-ov-row::before {
  content: "";
  position: absolute;
  left: 0;
  top: 9px;
  bottom: 9px;
  width: 2px;
  border-radius: 2px;
  background: var(--dshx-ov-amber);
  opacity: 0;
  transition: opacity 140ms ease;
}
.dshx-ov-row:hover::before { opacity: 0.85; }
.dshx-ov-num { font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 9.5px; color: var(--dshx-ov-dim); }
.dshx-ov-row:hover .dshx-ov-num { color: var(--dshx-ov-amber); }

/* ── grain + entrance rhythm ── */
.dshx-ov-atmos::before {
  content: "";
  position: absolute;
  inset: 0;
  opacity: 0.05;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 160px 160px;
}
.dshx-ov-hero,
.dshx-ov-deck,
.dshx-ov-sessions { animation: dshxOvRise 540ms cubic-bezier(0.22, 0.9, 0.28, 1) both; }
.dshx-ov-deck { animation-delay: 70ms; }
.dshx-ov-sessions { animation-delay: 140ms; }
@keyframes dshxOvRise {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}

@media (max-width: 760px) {
  .dshx-ov-kpis { grid-template-columns: 1fr 1fr; border-radius: 12px; }
  .dshx-ov-kpi:nth-child(3) { border-left: 0; }
  .dshx-ov-kpi:nth-child(n + 3) { border-top: 1px solid var(--dshx-ov-line); }
}

@media (prefers-reduced-motion: reduce) {
  .dshx-ov-hero,
  .dshx-ov-deck,
  .dshx-ov-sessions { animation: none; }
  .dshx-ov-last-halo { animation: none; opacity: 0.3; }
}
.dshx-ov-table { display: flex; flex-direction: column; }
.dshx-ov-row { flex: 1 1 0; height: auto; min-height: 30px; max-height: 46px; }
.dshx-ov-axis.is-today { fill: var(--dshx-ov-amber); }
.dshx-ov-table { scrollbar-width: none; }
.dshx-ov-table::-webkit-scrollbar { width: 0; height: 0; }
.dshx-ov-table.is-overflowing {
  mask-image: linear-gradient(180deg, #000 calc(100% - 30px), transparent);
  -webkit-mask-image: linear-gradient(180deg, #000 calc(100% - 30px), transparent);
}
.dshx-ov-row { box-sizing: border-box; }

/* ─── living layer: scan, draw-in, heat, density ─────────────── */
.dshx-ovdeck[data-motion="on"] .dshx-ov-titlebar::after {
  background-image: linear-gradient(90deg, transparent, rgba(255, 214, 148, 0.7), transparent);
  background-repeat: no-repeat;
  background-size: 38% 100%;
  background-position: -60% 0;
  animation: dshxOvScan 8s linear infinite;
}
@keyframes dshxOvScan { from { background-position: -60% 0; } to { background-position: 160% 0; } }

.dshx-ovdeck[data-motion="on"] .dshx-ov-live-dot { animation: dshxOvBreathe 2.4s ease-in-out infinite; }
@keyframes dshxOvBreathe {
  0%, 100% { box-shadow: 0 0 0 2px rgba(89, 214, 166, 0.12); opacity: 0.75; }
  50% { box-shadow: 0 0 0 5px rgba(89, 214, 166, 0.04); opacity: 1; }
}

/* turns line draws itself in, bars rise, points settle */
.dshx-ovdeck[data-motion="on"] .dshx-ov-line {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: dshxOvDraw 1150ms cubic-bezier(0.4, 0.12, 0.2, 1) 120ms forwards;
}
@keyframes dshxOvDraw { to { stroke-dashoffset: 0; } }
.dshx-ovdeck[data-motion="on"] .dshx-ov-area { opacity: 0; animation: dshxOvFadeIn 900ms ease 460ms forwards; }
@keyframes dshxOvFadeIn { to { opacity: 0.95; } }

.dshx-ov-bar { transform-box: fill-box; transform-origin: bottom center; }
.dshx-ovdeck[data-motion="on"] .dshx-ov-bar {
  opacity: 0;
  transform: scaleY(0);
  animation: dshxOvBar 640ms cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
  animation-delay: calc(140ms + var(--i, 0) * 24ms);
}
@keyframes dshxOvBar { to { opacity: 1; transform: scaleY(1); } }

.dshx-ovdeck[data-motion="on"] .dshx-ov-point {
  opacity: 0;
  animation: dshxOvDot 420ms ease forwards;
  animation-delay: calc(560ms + var(--i, 0) * 22ms);
}
@keyframes dshxOvDot { to { opacity: 0.9; } }

/* 30-day heat ribbon inside the turns panel */
.dshx-ov-heat { display: flex; flex-direction: column; gap: 6px; padding: 4px 18px 0; }
.dshx-ov-heat-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--dshx-ov-dim);
  font-family: "Consolas", "Cascadia Mono", monospace;
  font-size: 9px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.dshx-ov-heat-head strong { color: var(--dshx-ov-muted); font-weight: 500; font-variant-numeric: tabular-nums; letter-spacing: 0.04em; }
.dshx-ov-heat-grid { display: grid; grid-template-columns: repeat(30, minmax(0, 1fr)); gap: 3px; }
.dshx-ov-heat-cell {
  position: relative;
  height: 20px;
  border-radius: 3px;
  background: rgba(236, 240, 247, 0.045);
  border: 1px solid rgba(236, 240, 247, 0.03);
  transition: transform 160ms ease, box-shadow 160ms ease;
}
.dshx-ov-heat-cell[data-empty="1"] { background: repeating-linear-gradient(135deg, rgba(236, 240, 247, 0.035) 0 2px, transparent 2px 5px); border-color: transparent; }
.dshx-ov-heat-cell[data-l="1"] { background: rgba(240, 180, 83, 0.13); border-color: rgba(240, 180, 83, 0.1); }
.dshx-ov-heat-cell[data-l="2"] { background: rgba(240, 180, 83, 0.24); border-color: rgba(240, 180, 83, 0.16); }
.dshx-ov-heat-cell[data-l="3"] { background: rgba(240, 180, 83, 0.4); border-color: rgba(240, 180, 83, 0.24); }
.dshx-ov-heat-cell[data-l="4"] {
  background: linear-gradient(180deg, #ffd794, #f0b453);
  border-color: rgba(255, 215, 148, 0.55);
  box-shadow: 0 0 12px -3px rgba(240, 180, 83, 0.55);
}
.dshx-ov-heat-cell[data-today="1"] { outline: 1px solid rgba(255, 255, 255, 0.35); outline-offset: 1px; }
.dshx-ov-heat-cell:hover { transform: translateY(-3px) scale(1.06); box-shadow: 0 6px 16px -8px rgba(240, 180, 83, 0.8); }
.dshx-ovdeck[data-motion="on"] .dshx-ov-heat-cell {
  opacity: 0;
  transform: translateY(6px) scaleX(0.6);
  animation: dshxOvCell 420ms cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
  animation-delay: calc(240ms + var(--i, 0) * 14ms);
}
@keyframes dshxOvCell { to { opacity: 1; transform: none; } }

/* KPI micro sparkline */
.dshx-ov-kpi-spark { display: flex; align-items: flex-end; gap: 2px; height: 14px; margin-top: 7px; }
.dshx-ov-kpi-spark i {
  flex: 1 1 0;
  min-height: 2px;
  border-radius: 1px;
  background: linear-gradient(180deg, rgba(240, 180, 83, 0.8), rgba(240, 180, 83, 0.1));
  opacity: 0.55;
}
.dshx-ov-kpi-spark.is-mint i { background: linear-gradient(180deg, rgba(89, 214, 166, 0.8), rgba(89, 214, 166, 0.1)); }
.dshx-ov-kpi:hover .dshx-ov-kpi-spark i { opacity: 0.95; }
.dshx-ovdeck[data-motion="on"] .dshx-ov-kpi-spark i {
  transform-origin: bottom;
  transform: scaleY(0);
  animation: dshxOvBar 520ms ease forwards;
  animation-delay: calc(var(--i, 0) * 26ms);
}

/* table rows slide in */
.dshx-ovdeck[data-motion="on"] .dshx-ov-row {
  animation: dshxOvRowIn 420ms ease backwards;
  animation-delay: calc(260ms + var(--i, 0) * 22ms);
}
@keyframes dshxOvRowIn { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: none; } }

.dshx-ovdeck[data-motion="off"] .dshx-ov-line,
.dshx-ovdeck[data-motion="off"] .dshx-ov-area,
.dshx-ovdeck[data-motion="off"] .dshx-ov-bar,
.dshx-ovdeck[data-motion="off"] .dshx-ov-point,
.dshx-ovdeck[data-motion="off"] .dshx-ov-heat-cell,
.dshx-ovdeck[data-motion="off"] .dshx-ov-row,
.dshx-ovdeck[data-motion="off"] .dshx-ov-kpi-spark i,
.dshx-ovdeck[data-motion="off"] .dshx-ov-titlebar::after,
.dshx-ovdeck[data-motion="off"] .dshx-ov-live-dot {
  animation: none !important;
  opacity: 1 !important;
  transform: none !important;
  stroke-dashoffset: 0 !important;
}

/* density tiers: keep the session ledger on screen at 1080p and below */
@media (max-height: 900px) {
  .dshx-ov-shell { padding-top: 48px; padding-bottom: 78px; gap: 13px; }
  .dshx-ov-date-main { font-size: 52px; }
  .dshx-ov-deck { height: 272px; }
  .dshx-ov-heat-cell { height: 18px; }
  .dshx-ov-table-head, .dshx-ov-row { padding: 0 16px; }
}
@media (max-height: 820px) {
  .dshx-ov-shell { padding-top: 44px; padding-bottom: 72px; gap: 11px; }
  .dshx-ov-titlebar { height: 46px; }
  .dshx-ov-date-main { font-size: 44px; }
  .dshx-ov-kpi { padding: 12px 15px 11px; }
  .dshx-ov-kpi-value { font-size: 25px; }
  .dshx-ov-kpi-spark { display: none; }
  .dshx-ov-deck { height: 238px; gap: 12px; }
  .dshx-ov-heat-cell { height: 16px; }
  .dshx-ov-heat-grid { gap: 2px; }
  .dshx-ov-sessions { min-height: 176px; }
}
@media (max-height: 730px) {
  .dshx-ov-shell { padding-top: 40px; padding-bottom: 64px; gap: 9px; }
  .dshx-ov-date-main { font-size: 36px; }
  .dshx-ov-summary { display: none; }
  .dshx-ov-summary + * { margin-top: 0; }
  .dshx-ov-deck { height: 206px; }
  .dshx-ov-panel-head { padding: 10px 14px 4px; }
  .dshx-ov-panel-copy h2 { font-size: 13.5px; }
  .dshx-ov-chart { min-height: 64px; }
  .dshx-ov-heat { padding: 2px 14px 0; }
  .dshx-ov-heat-cell { height: 14px; }
  .dshx-ov-proj-list { flex: 0 0 auto; padding: 2px 6px 0; }
  .dshx-ov-proj { height: 18px; padding: 0 6px; column-gap: 8px; }
  .dshx-ov-proj-bar { display: none; }
  .dshx-ov-proj-name { font-size: 11px; }
  .dshx-ov-proj-note { display: none; }
  .dshx-ov-depth .dshx-ov-kicker { display: none; }
  .dshx-ov-depth-body { padding: 0 14px 8px; gap: 12px; }
  .dshx-ov-donut-wrap { width: 56px; height: 56px; }
  .dshx-ov-donut-center strong { font-size: 16px; }
  .dshx-ov-donut-center span { display: none; }
  .dshx-ov-depth-legend { gap: 2px 8px; }
  .dshx-ov-sessions { min-height: 158px; }
  .dshx-ov-session-path { display: none; }
  .dshx-ov-row { min-height: 26px; }
}
    `;

    // ──── overview deck ────────────────────────────────────────────────────────────────────────────────────────────────────
    // The approved v4 cockpit, implemented as one full-window surface. It is
    // deliberately not a page inside the tab surface: the whole window becomes
    // the deck, with no rail, session list or tab strip showing through.
    //
    // Every number is real. The Host route /overview parses the session
    // transcripts (multi-frame zstd event logs) and returns the session ledger,
    // the 30-day turn series, the project distribution and the depth buckets.
    const OVERVIEW_RANGES = [7, 14, 30];
    const OVERVIEW_CACHE_MS = 30000;

    function ovNum(value) {
      const number = Number(value) || 0;
      return number.toLocaleString('en-US');
    }

    function ovCompact(value) {
      const number = Number(value) || 0;
      if (number < 10000) return ovNum(number);
      return `${(number / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    }

    // Monotone cubic interpolation: turns the day buckets into a calm curve
    // that never overshoots below zero, so the pulse line reads as a measured
    // signal instead of a sawtooth.
    function ovSmoothPath(points) {
      if (!Array.isArray(points) || points.length < 2) {
        return (points || []).map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ');
      }
      const count = points.length;
      const dx = [];
      const slope = [];
      for (let index = 0; index < count - 1; index += 1) {
        dx[index] = Math.max(1e-6, points[index + 1].x - points[index].x);
        slope[index] = (points[index + 1].y - points[index].y) / dx[index];
      }
      const tangent = new Array(count);
      tangent[0] = slope[0];
      tangent[count - 1] = slope[count - 2];
      for (let index = 1; index < count - 1; index += 1) {
        tangent[index] = slope[index - 1] * slope[index] <= 0 ? 0 : (slope[index - 1] + slope[index]) / 2;
      }
      for (let index = 0; index < count - 1; index += 1) {
        if (slope[index] === 0) {
          tangent[index] = 0;
          tangent[index + 1] = 0;
          continue;
        }
        const a = tangent[index] / slope[index];
        const b = tangent[index + 1] / slope[index];
        const sum = a * a + b * b;
        if (sum > 9) {
          const scale = 3 / Math.sqrt(sum);
          tangent[index] = scale * a * slope[index];
          tangent[index + 1] = scale * b * slope[index];
        }
      }
      let path = `M${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
      for (let index = 0; index < count - 1; index += 1) {
        const from = points[index];
        const to = points[index + 1];
        const handle = dx[index] / 3;
        path += ` C${(from.x + handle).toFixed(2)} ${(from.y + tangent[index] * handle).toFixed(2)} ${(to.x - handle).toFixed(2)} ${(to.y - tangent[index + 1] * handle).toFixed(2)} ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
      }
      return path;
    }

    function ovRelative(value) {
      const time = Number(value) || 0;
      if (!time) return tr('ovDeckUnknown');
      const delta = Math.max(0, Date.now() - time);
      const minute = 60000;
      const hour = 3600000;
      const day = 86400000;
      if (delta < minute) return tr('ovDeckJustNow');
      if (delta < hour) return `${Math.floor(delta / minute)} ${tr('ovDeckMinutes')}`;
      if (delta < day) return `${Math.floor(delta / hour)} ${tr('ovDeckHours')}`;
      if (delta < day * 7) return `${Math.floor(delta / day)} ${tr('ovDeckDays')}`;
      return new Date(time).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
    }

    function ovClock(now) {
      const date = now || new Date();
      const two = (value) => String(value).padStart(2, '0');
      return `${two(date.getHours())}:${two(date.getMinutes())}`;
    }

    function ovDateParts(now) {
      const date = now || new Date();
      const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
      const two = (value) => String(value).padStart(2, '0');
      return {
        month: two(date.getMonth() + 1),
        day: two(date.getDate()),
        year: String(date.getFullYear()),
        weekday: weekdays[date.getDay()],
        short: `${two(date.getMonth() + 1)}.${two(date.getDate())}`,
      };
    }

    function ovBucketOf(turns) {
      const value = Number(turns) || 0;
      if (value <= 3) return '1-3';
      if (value <= 10) return '4-10';
      if (value <= 30) return '11-30';
      return '30+';
    }

    function ovProjectPath(cwd) {
      const clean = String(cwd || '').replace(/\\/g, '/').replace(/\/+$/, '');
      if (!clean) return tr('ovDeckUnknownProject');
      const parts = clean.split('/');
      return parts[parts.length - 1] || clean;
    }

    function ovSparkBars(value, seed) {
      const count = Math.max(1, Math.min(7, Number(value) || 1));
      const base = String(seed || '');
      return Array.from({ length: 7 }, (_, index) => {
        const code = base.charCodeAt(index % Math.max(1, base.length)) || 7;
        return 2 + ((code * (index + 3) + count * 5) % 9);
      });
    }

    // Readout numbers count up once on arrival so the panel feels instrumented
    // rather than painted. Motion preferences turn it into a plain readout.
    function OvCount({ value, format, motion }) {
      const target = Number(value) || 0;
      const [shown, setShown] = React.useState(motion ? 0 : target);
      React.useEffect(() => {
        if (!motion) {
          setShown(target);
          return undefined;
        }
        let frame = 0;
        const start = performance.now();
        const step = (now) => {
          const ratio = Math.min(1, (now - start) / 720);
          const eased = 1 - Math.pow(1 - ratio, 3);
          setShown(Math.round(target * eased));
          if (ratio < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
      }, [target, motion]);
      return format ? format(shown) : ovNum(shown);
    }

    function OverviewDeck() {
      useStore();
      useSessionNumbers();
      const active = activeKind() === 'overview';
      const [payload, setPayload] = React.useState(null);
      const [status, setStatus] = React.useState('idle');
      const [error, setError] = React.useState('');
      const [range, setRange] = React.useState(14);
      const [legend, setLegend] = React.useState({ turns: true, sessions: true });
      const [focus, setFocus] = React.useState(null);
      const [hover, setHover] = React.useState(-1);
      const [cmdOpen, setCmdOpen] = React.useState(false);
      const [cmdQuery, setCmdQuery] = React.useState('');
      const [cmdActive, setCmdActive] = React.useState(0);
      const [drawer, setDrawer] = React.useState(null);
      const [toast, setToast] = React.useState('');
      const [clock, setClock] = React.useState(new Date());
      const [feedIndex, setFeedIndex] = React.useState(0);
      const deckRef = React.useRef(null);
      const cmdRef = React.useRef(null);
      const toastTimer = React.useRef(0);
      const statusRef = React.useRef('idle');

      const flash = React.useCallback((message) => {
        setToast(message);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(''), 2500);
      }, []);

      const load = React.useCallback(
        async (force) => {
          if (statusRef.current === 'loading') return;
          statusRef.current = 'loading';
          setStatus('loading');
          setError('');
          try {
            const data = await api('/overview');
            setPayload(data);
            setStatus('ready');
          } catch (loadError) {
            setError(loadError && loadError.message ? loadError.message : String(loadError));
            setStatus('error');
          } finally {
            statusRef.current = 'idle';
            if (force) setStatus((previous) => (previous === 'error' ? 'error' : 'ready'));
          }
        },
        [],
      );

      React.useEffect(() => {
        if (!active) return undefined;
        void load();
        const timer = setInterval(() => void load(), OVERVIEW_CACHE_MS);
        return () => clearInterval(timer);
      }, [active, load]);

      React.useEffect(() => {
        if (!active) return undefined;
        document.documentElement.dataset.dshxOverview = 'on';
        let cancelled = false;
        api('/menu', { method: 'POST', body: JSON.stringify({ visible: false }) })
          .then((result) => {
            if (!cancelled && result && result.applied !== false) {
              document.documentElement.dataset.dshxMenu = 'off';
            }
          })
          .catch(() => {});
        return () => {
          cancelled = true;
          delete document.documentElement.dataset.dshxMenu;
          delete document.documentElement.dataset.dshxOverview;
          void api('/menu', { method: 'POST', body: JSON.stringify({ visible: true }) }).catch(() => {});
        };
      }, [active]);



      React.useEffect(() => {
        const timer = setInterval(() => setClock(new Date()), 1000);
        return () => clearInterval(timer);
      }, []);

      React.useEffect(() => {
        if (!active) return undefined;
        const table = document.querySelector('.dshx-ov-table');
        if (!table || typeof ResizeObserver === 'undefined') return undefined;
        const sync = () => {
          table.classList.toggle('is-overflowing', table.scrollHeight - table.clientHeight > 6);
        };
        sync();
        const observer = new ResizeObserver(sync);
        observer.observe(table);
        return () => observer.disconnect();
      }, [active, payload]);

      React.useEffect(() => {
        if (!active) return undefined;
        const timer = setInterval(() => setFeedIndex((value) => (value + 1) % 3), 6800);
        return () => clearInterval(timer);
      }, [active]);

      React.useEffect(() => {
        if (!active) return undefined;
        const onKeyDown = (event) => {
          const mod = event.ctrlKey || event.metaKey;
          if (mod && !event.shiftKey && !event.altKey && (event.key === 'k' || event.key === 'K' || event.key === 'l' || event.key === 'L')) {
            event.preventDefault();
            event.stopPropagation();
            setCmdOpen((value) => !value);
            setCmdQuery('');
            setCmdActive(0);
            return;
          }
          if (event.key !== 'Escape') return;
          if (cmdOpen) {
            event.preventDefault();
            event.stopPropagation();
            setCmdOpen(false);
            return;
          }
          if (drawer) {
            event.preventDefault();
            event.stopPropagation();
            setDrawer(null);
            return;
          }
          event.preventDefault();
          event.stopPropagation();
          showConversationTab();
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => document.removeEventListener('keydown', onKeyDown, true);
      }, [active, cmdOpen, drawer]);

      React.useEffect(() => {
        if (!active) return undefined;
        const onPointerMove = (event) => {
          const node = deckRef.current;
          if (!node) return;
          node.style.setProperty('--dshx-ov-mx', `${event.clientX}px`);
          node.style.setProperty('--dshx-ov-my', `${event.clientY}px`);
          node.setAttribute('data-pointer', 'on');
        };
        const onPointerLeave = () => {
          if (deckRef.current) deckRef.current.removeAttribute('data-pointer');
        };
        document.addEventListener('pointermove', onPointerMove);
        document.addEventListener('pointerleave', onPointerLeave);
        return () => {
          document.removeEventListener('pointermove', onPointerMove);
          document.removeEventListener('pointerleave', onPointerLeave);
        };
      }, [active]);

      React.useEffect(() => {
        if (cmdOpen && cmdRef.current) {
          cmdRef.current.focus();
        }
      }, [cmdOpen]);

      React.useEffect(
        () => () => {
          if (toastTimer.current) clearTimeout(toastTimer.current);
        },
        [],
      );

      const state = store.state;
      const live = state.live || {};
      const running = Number(live.running) || 0;
      const pending = Number(live.pending) || 0;
      const unread = Number(state.notifUnread) || 0;
      const liveRows = Array.isArray(live.list) ? live.list : [];
      const runningIds = new Set(liveRows.filter((row) => row && row.running).map((row) => String(row.id)));
      const sessions = payload && Array.isArray(payload.sessions) ? payload.sessions : [];
      const days = payload && Array.isArray(payload.days) ? payload.days : [];
      const projects = payload && Array.isArray(payload.projects) ? payload.projects : [];
      const buckets = payload && Array.isArray(payload.buckets) ? payload.buckets : [];
      const totalSessions = Number(payload && payload.totalSessions) || sessions.length;
      const totalTurns = Number(payload && payload.totalTurns) || 0;
      const peak = Number(payload && payload.peak) || 0;
      const todayUpdated = Number(payload && payload.todayUpdated) || 0;
      const rangeDays = React.useMemo(() => {
        const slice = days.slice(-range);
        return slice.length ? slice : [];
      }, [days, range]);
      const chart = React.useMemo(() => {
        const width = 900;
        const height = 286;
        const pad = { left: 46, right: 18, top: 16, bottom: 26 };
        const maxTurns = Math.max(1, ...rangeDays.map((row) => Number(row.turns) || 0));
        const maxSessions = Math.max(1, ...rangeDays.map((row) => Number(row.sessions) || 0));
        const step = rangeDays.length > 1 ? (width - pad.left - pad.right) / (rangeDays.length - 1) : 0;
        const points = rangeDays.map((row, index) => {
          const x = pad.left + index * step;
          const y = pad.top + (1 - (Number(row.turns) || 0) / maxTurns) * (height - pad.top - pad.bottom);
          const bar = (Number(row.sessions) || 0) / maxSessions;
          return { ...row, x, y, bar, index };
        });
        const line = ovSmoothPath(points);
        const last = points[points.length - 1];
        const first = points[0];
        const area = `${line} L${(last ? last.x : pad.left).toFixed(2)} ${height - pad.bottom} L${(first ? first.x : pad.left).toFixed(2)} ${height - pad.bottom} Z`;
        const hasData = rangeDays.some((row) => (Number(row.turns) || 0) > 0);
        return { width, height, pad, points, line, area, maxTurns, maxSessions, hasData, step };
      }, [rangeDays]);

      const motion = !(state.appearance && state.appearance.motion === false);
      const sparkDays = React.useMemo(() => {
        const slice = days.slice(-14);
        const max = Math.max(1, ...slice.map((row) => Number(row.turns) || 0));
        return slice.map((row) => Math.max(0.1, (Number(row.turns) || 0) / max));
      }, [days]);
      const heat = React.useMemo(() => {
        const slice = days.slice(-30);
        const max = Math.max(1, ...slice.map((row) => Number(row.turns) || 0));
        return slice.map((row, index) => {
          const turns = Number(row.turns) || 0;
          return {
            key: String(row.label || index),
            label: String(row.label || ''),
            turns,
            level: turns <= 0 ? 0 : Math.max(1, Math.ceil((turns / max) * 4)),
            empty: turns <= 0,
            today: index === slice.length - 1,
          };
        });
      }, [days]);
      const heatPeak = Math.max(0, ...heat.map((row) => row.turns));
      const heatTotal = heat.reduce((sum, row) => sum + row.turns, 0);

      const rows = React.useMemo(() => sessions.slice(0, 12), [sessions]);
      const rowsMaxTurns = Math.max(1, ...rows.map((row) => Number(row.turns) || 0));
      const matchRow = React.useCallback(
        (row) => {
          if (!focus) return true;
          if (focus.type === 'project') return row.project === focus.value;
          if (focus.type === 'bucket') return ovBucketOf(row.turns) === focus.value;
          if (focus.type === 'running') return runningIds.has(String(row.id));
          return true;
        },
        [focus, runningIds],
      );
      const matches = rows.filter(matchRow).length;
      const xTicks = (() => {
        const count = chart.points.length;
        if (!count) return [];
        const wanted = Math.min(6, count);
        const indexes = new Set();
        for (let index = 0; index < wanted; index += 1) {
          indexes.add(Math.round((index * (count - 1)) / Math.max(1, wanted - 1)));
        }
        return Array.from(indexes).sort((a, b) => a - b);
      })();
      const lastPointIndex = chart.points.length - 1;
      const projectRows = projects.slice(0, 3);
      const projectMax = Math.max(1, ...projectRows.map((row) => Number(row.sessions) || 0));
      const bucketTotal = buckets.reduce((value, row) => value + (Number(row.sessions) || 0), 0) || 1;
      let bucketOffset = 0;
      const donut = buckets.map((row) => {
        const fraction = (Number(row.sessions) || 0) / bucketTotal;
        const segment = { ...row, fraction, offset: bucketOffset, dash: fraction * 301.59 };
        bucketOffset += fraction * 301.59;
        return segment;
      });

      const cmdItems = React.useMemo(() => {
        const items = rows.map((row) => ({
          kind: 'session',
          label: `#${sessionNumberOf(row.id) || '?'} ${row.title || tr('ovDeckSession')}`,
          meta: `${row.project || ovProjectPath(row.cwd)} · ${row.turns} ${tr('ovDeckTurnsShort')}`,
          row,
        }));
        items.push(
          { kind: 'action', action: 'range7', label: tr('ovDeckRange7'), meta: tr('ovDeckChart') },
          { kind: 'action', action: 'range14', label: tr('ovDeckRange14'), meta: tr('ovDeckChart') },
          { kind: 'action', action: 'range30', label: tr('ovDeckRange30'), meta: tr('ovDeckChart') },
          { kind: 'action', action: 'running', label: tr('ovDeckFocusRunning'), meta: tr('ovDeckStatus') },
          { kind: 'action', action: 'clear', label: tr('ovDeckClear'), meta: tr('ovDeckFilter') },
          { kind: 'action', action: 'refresh', label: tr('ovDeckRefresh'), meta: tr('ovDeckOverview') },
          { kind: 'action', action: 'return', label: tr('ovDeckReturn'), meta: tr('ovDeckOverview') },
        );
        return items;
      }, [rows]);
      const filteredCmd = React.useMemo(() => {
        const needle = cmdQuery.trim().toLowerCase();
        return needle ? cmdItems.filter((item) => `${item.label} ${item.meta}`.toLowerCase().indexOf(needle) >= 0) : cmdItems;
      }, [cmdItems, cmdQuery]);
      const activeCmd = Math.min(cmdActive, Math.max(0, filteredCmd.length - 1));

      function runCmd(item) {
        if (!item) return;
        setCmdOpen(false);
        if (item.kind === 'session') {
          openDrawer(item.row);
          return;
        }
        if (item.action === 'range7') setRange(7);
        else if (item.action === 'range14') setRange(14);
        else if (item.action === 'range30') setRange(30);
        else if (item.action === 'running') setFocus({ type: 'running', value: 'running' });
        else if (item.action === 'clear') setFocus(null);
        else if (item.action === 'refresh') void load(true);
        else if (item.action === 'return') showConversationTab();
      }

      function openDrawer(row) {
        setDrawer(row);
        setCmdOpen(false);
        setCmdQuery('');
        setCmdActive(0);
        setToast('');
      }

      function copyDrawer() {
        if (!drawer) return;
        const text = `#${sessionNumberOf(drawer.id) || '?'} ${drawer.title || ''}`;
        const done = () => flash(tr('ovDeckCopied'));
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          done();
        }
      }

      function toggleLegend(key) {
        setLegend((previous) => {
          const next = { ...previous, [key]: !previous[key] };
          if (!next.turns && !next.sessions) next[key] = true;
          return next;
        });
      }

      function chartPointer(event) {
        if (!chart.points.length) return;
        const box = event.currentTarget.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (event.clientX - box.left) / Math.max(1, box.width)));
        const index = Math.round(ratio * (chart.points.length - 1));
        setHover(index);
      }

      const date = ovDateParts(clock);
      const activeRow = rows.find((row) => String(row.id) === String((live.activeTitle && sessions.find((item) => item.id === live.sessionId) || {}).id || live.sessionId));
      const feedText = feedIndex === 0
        ? `${tr('ovDeckOnline')} · ${running} ${tr('ovDeckRunningSuffix')}`
        : feedIndex === 1
          ? `${tr('ovDeckTelemetry')} · ${unread} ${tr('ovDeckUnreadSuffix')}`
          : `${tr('ovDeckToday')} · ${todayUpdated} ${tr('ovDeckUpdatedSuffix')}`;
      const summary = todayUpdated
        ? `${tr('ovDeckSummaryA')} ${todayUpdated} ${tr('ovDeckSummaryB')}${running ? `，${running} ${tr('ovDeckSummaryC')}` : ''}。`
        : tr('ovDeckSummaryEmpty');

      if (!active) return null;

      const hoverPoint = chart.points[hover] || null;
      const filterLabel = focus
        ? focus.type === 'project'
          ? focus.value
          : focus.type === 'bucket'
            ? (buckets.find((row) => row.key === focus.value) || {}).label || focus.value
            : tr('ovDeckRunning')
        : '';

      return h(
        'div',
        {
          className: 'dshx-ovdeck',
          ref: deckRef,
          'data-motion': state.appearance && state.appearance.motion !== false ? 'on' : 'off',
        },
        h('style', null, OVERVIEW_DECK_CSS),
        h('div', { className: 'dshx-ov-atmos', 'aria-hidden': 'true' }),
        h('div', { className: 'dshx-ov-spotlight', 'aria-hidden': 'true' }),
        h(
          'div',
          { className: 'dshx-ov-shell' },
          h(
            'header',
            { className: 'dshx-ov-titlebar' },
            h(
              'div',
              { className: 'dshx-ov-titlebar-left' },
              h('span', { className: 'dshx-ov-brand-mark', 'aria-hidden': 'true' }, brandGlyph(17)),
              h('span', { className: 'dshx-ov-brand-copy' }, h('strong', null, 'DeepSeek Harness')),
              h('span', { className: 'dshx-ov-titlebar-divider', 'aria-hidden': 'true' }),
              h('span', { className: 'dshx-ov-titlebar-tag' }, `${tr('ovDeckOverview')} / ${tr('ovDeckTelemetry')}`),
            ),
            h('div', { className: 'dshx-ov-titlebar-center' },
              h('span', { className: 'dshx-ov-live-dot', 'aria-hidden': 'true' }),
              h('span', { className: 'dshx-ov-live-text' }, feedText),
            ),
            h(
              'div',
              { className: 'dshx-ov-titlebar-actions' },
              h('span', { className: 'dshx-ov-clock' }, ovClock(clock)),
              h(
                'button',
                { type: 'button', className: 'dshx-ov-ghost', onClick: () => { setCmdOpen(true); setCmdQuery(''); setCmdActive(0); }, title: tr('ovDeckSearch') },
                icon('search', 14),
                h('span', null, tr('ovDeckSearch')),
              ),
              h(
                'button',
                { type: 'button', className: 'dshx-ov-ghost', onClick: () => void load(true), title: tr('ovDeckRefresh') },
                icon('refresh', 14),
                h('span', null, tr('ovDeckRefresh')),
              ),
            ),
          ),

          h(
            'section',
            { className: 'dshx-ov-hero' },
            h(
              'div',
              { className: 'dshx-ov-date' },
              h('span', { className: 'dshx-ov-date-kicker' }, tr('ovDeckTodayKicker')),
              h('span', { className: 'dshx-ov-date-main' }, h('span', null, date.month), h('span', { className: 'dshx-ov-date-dot' }, '.'), h('span', null, date.day)),
              h('span', { className: 'dshx-ov-date-meta' }, `${date.weekday} · ${date.year}`),
              h('p', { className: 'dshx-ov-summary' }, summary),
            ),
            h(
              'div',
              { className: 'dshx-ov-kpis' },
              h(
                'button',
                { type: 'button', className: 'dshx-ov-kpi', onClick: () => setFocus(null), title: tr('ovDeckAllSessions') },
                h('span', { className: 'dshx-ov-kpi-head' },
                  h('span', { className: 'dshx-ov-kpi-icon' }, icon('chat', 15)),
                  h('span', { className: 'dshx-ov-kpi-label' }, tr('ovDeckSessions')),
                ),
                h('span', { className: 'dshx-ov-kpi-value' }, h(OvCount, { value: totalSessions, motion })),
                h('span', { className: 'dshx-ov-kpi-foot' }, `+${todayUpdated} ${tr('ovDeckTodayShort')}`),
                h('span', { className: 'dshx-ov-kpi-spark', 'aria-hidden': 'true' }, sparkDays.map((height, index) =>
                  h('i', { key: index, style: { height: `${Math.max(2, height * 14).toFixed(1)}px`, '--i': index } }),
                )),
              ),
              h(
                'button',
                { type: 'button', className: 'dshx-ov-kpi', onClick: () => setFocus(null), title: tr('ovDeckTurns') },
                h('span', { className: 'dshx-ov-kpi-head' },
                  h('span', { className: 'dshx-ov-kpi-icon is-amber' }, icon('activity', 15)),
                  h('span', { className: 'dshx-ov-kpi-label' }, tr('ovDeckTurns')),
                ),
                h('span', { className: 'dshx-ov-kpi-value', title: ovNum(totalTurns) }, h(OvCount, { value: totalTurns, format: ovCompact, motion })),
                h('span', { className: 'dshx-ov-kpi-foot' }, `${tr('ovDeckDailyAvg')} ${Math.round(totalTurns / Math.max(1, range))} · ${tr('ovDeckPeak')} ${peak}`),
                h('span', { className: 'dshx-ov-kpi-spark', 'aria-hidden': 'true' }, sparkDays.map((height, index) =>
                  h('i', { key: index, style: { height: `${Math.max(2, height * 14).toFixed(1)}px`, '--i': index } }),
                )),
              ),
              h(
                'button',
                { type: 'button', className: 'dshx-ov-kpi is-running', onClick: () => setFocus({ type: 'running', value: 'running' }), title: tr('ovDeckRunning') },
                h('span', { className: 'dshx-ov-kpi-head' },
                  h('span', { className: 'dshx-ov-kpi-icon is-mint' }, icon('dot', 15)),
                  h('span', { className: 'dshx-ov-kpi-label' }, tr('ovDeckRunning')),
                ),
                h('span', { className: 'dshx-ov-kpi-value' }, h(OvCount, { value: running, motion })),
                h('span', { className: 'dshx-ov-kpi-foot' }, `${pending} ${tr('ovDeckPendingSuffix')}`),
                h('span', { className: 'dshx-ov-kpi-live', 'aria-hidden': 'true' }),
              ),
              h(
                'button',
                { type: 'button', className: 'dshx-ov-kpi', onClick: () => togglePop('notif'), title: tr('ovDeckUnread') },
                h('span', { className: 'dshx-ov-kpi-head' },
                  h('span', { className: 'dshx-ov-kpi-icon is-red' }, icon('bell', 15)),
                  h('span', { className: 'dshx-ov-kpi-label' }, tr('ovDeckUnread')),
                ),
                h('span', { className: 'dshx-ov-kpi-value' }, h(OvCount, { value: unread, motion })),
                h('span', { className: 'dshx-ov-kpi-foot' }, unread ? tr('ovDeckUnreadFoot') : tr('ovDeckClearFoot')),
              ),
            ),
          ),

          h(
            'section',
            { className: 'dshx-ov-deck' },
            h(
              'article',
              { className: 'dshx-ov-panel dshx-ov-turns' },
              h(
                'header',
                { className: 'dshx-ov-panel-head' },
                h('div', { className: 'dshx-ov-panel-copy' },
                  h('span', { className: 'dshx-ov-kicker' }, tr('ovDeckTurnsKicker')),
                  h('h2', null, tr('ovDeckTurnsTitle')),
                  h('p', null, tr('ovDeckTurnsSub')),
                ),
                h('div', { className: 'dshx-ov-chart-tools' },
                  h('div', { className: 'dshx-ov-seg', role: 'tablist', 'aria-label': tr('ovDeckRangeLabel') }, OVERVIEW_RANGES.map((value) =>
                    h('button', { key: value, type: 'button', className: range === value ? 'is-on' : '', 'aria-selected': range === value ? 'true' : 'false', onClick: () => setRange(value) }, `${value}D`),
                  )),
                  h('div', { className: 'dshx-ov-legend' },
                    h('button', { type: 'button', className: legend.turns ? 'is-on' : '', 'aria-pressed': legend.turns ? 'true' : 'false', onClick: () => toggleLegend('turns') }, h('span', { className: 'dshx-ov-legend-dot is-turns' }), tr('ovDeckLegendTurns')),
                    h('button', { type: 'button', className: legend.sessions ? 'is-on' : '', 'aria-pressed': legend.sessions ? 'true' : 'false', onClick: () => toggleLegend('sessions') }, h('span', { className: 'dshx-ov-legend-dot is-sessions' }), tr('ovDeckLegendSessions')),
                  ),
                ),
              ),
              h(
                'div',
                { className: 'dshx-ov-chart' },
                h(
                  'svg',
                  { key: 'chart-' + range, viewBox: `0 0 ${chart.width} ${chart.height}`, role: 'img', 'aria-label': tr('ovDeckChartLabel'), onPointerMove: chartPointer, onPointerLeave: () => setHover(-1) },
                  h('defs', null,
                    h('linearGradient', { id: 'dshxOvArea', x1: '0', y1: '0', x2: '0', y2: '1' },
                      h('stop', { offset: '0%', stopColor: 'rgba(239,182,74,.24)' }),
                      h('stop', { offset: '100%', stopColor: 'rgba(239,182,74,0)' }),
                    ),
                  ),
                  [0, 0.25, 0.5, 0.75, 1].map((value) => h('line', {
                    key: value,
                    x1: chart.pad.left,
                    x2: chart.width - chart.pad.right,
                    y1: chart.pad.top + value * (chart.height - chart.pad.top - chart.pad.bottom),
                    y2: chart.pad.top + value * (chart.height - chart.pad.top - chart.pad.bottom),
                    className: 'dshx-ov-grid',
                  })),
                  h('text', { x: chart.pad.left - 10, y: chart.pad.top + 4, textAnchor: 'end', className: 'dshx-ov-axis' }, ovNum(chart.maxTurns)),
                  chart.maxTurns >= 2
                    ? h('text', { x: chart.pad.left - 10, y: chart.pad.top + (chart.height - chart.pad.top - chart.pad.bottom) / 2 + 4, textAnchor: 'end', className: 'dshx-ov-axis' }, ovNum(Math.round(chart.maxTurns / 2)))
                    : null,
                  h('text', { x: chart.pad.left - 10, y: chart.height - chart.pad.bottom, textAnchor: 'end', className: 'dshx-ov-axis' }, '0'),
                  legend.sessions
                    ? chart.points.map((point) => h('rect', {
                        key: 'b' + point.index,
                        x: point.x - 5,
                        y: chart.height - chart.pad.bottom - Math.max(2, point.bar * (chart.height - chart.pad.top - chart.pad.bottom) * 0.28),
                        width: 10,
                        height: Math.max(2, point.bar * (chart.height - chart.pad.top - chart.pad.bottom) * 0.28),
                        rx: 2,
                        className: 'dshx-ov-bar',
                        style: { '--i': point.index },
                      }))
                    : null,
                  legend.turns && chart.hasData ? h('path', { d: chart.area, className: 'dshx-ov-area' }) : null,
                  legend.turns && chart.hasData ? h('path', { d: chart.line, className: 'dshx-ov-line', pathLength: 1 }) : null,
                  legend.turns && chart.hasData
                    ? chart.points.map((point) => h('circle', { key: 'p' + point.index, cx: point.x, cy: point.y, r: hover === point.index ? 4.2 : 2.2, className: 'dshx-ov-point', style: { '--i': point.index } }))
                    : null,
                  legend.turns && chart.hasData && chart.points.length
                    ? (() => {
                        const last = chart.points[chart.points.length - 1];
                        return h(React.Fragment, null,
                          h('circle', { cx: last.x, cy: last.y, r: 9, className: 'dshx-ov-last-halo' }),
                          h('circle', { cx: last.x, cy: last.y, r: 3.6, className: 'dshx-ov-last-dot' }),
                          h('text', { x: Math.min(last.x, chart.width - chart.pad.right - 4), y: Math.max(14, last.y - 16), textAnchor: 'end', className: 'dshx-ov-last-label' }, ovNum(last.turns)),
                        );
                      })()
                    : null,
                  hoverPoint
                    ? h(React.Fragment, null,
                        h('line', { x1: hoverPoint.x, x2: hoverPoint.x, y1: chart.pad.top, y2: chart.height - chart.pad.bottom, className: 'dshx-ov-cross' }),
                        h('circle', { cx: hoverPoint.x, cy: hoverPoint.y, r: 5, className: 'dshx-ov-cross-dot' }),
                      )
                    : null,
                  xTicks.map((index) => {
                    const point = chart.points[index];
                    const isLast = index === lastPointIndex;
                    return h('text', {
                      key: 't' + index,
                      x: point.x,
                      y: chart.height - 8,
                      textAnchor: index === 0 ? 'start' : isLast ? 'end' : 'middle',
                      className: isLast ? 'dshx-ov-axis is-today' : 'dshx-ov-axis',
                    }, point.label);
                  }),
                ),
                !chart.points.length || !chart.hasData
                  ? h('div', { className: 'dshx-ov-chart-empty' }, tr('ovDeckChartEmpty'))
                  : null,
                hoverPoint
                  ? h('div', { className: 'dshx-ov-tip', style: { left: `${(hoverPoint.x / chart.width) * 100}%`, top: `${(hoverPoint.y / chart.height) * 100}%` } },
                      h('span', null, `${hoverPoint.label}`),
                      h('strong', null, `${hoverPoint.turns} ${tr('ovDeckTurnsShort')}`),
                      h('span', null, `${hoverPoint.sessions} ${tr('ovDeckSessionsShort')}`),
                    )
                  : null,
              ),
              heat.length
                ? h('div', { className: 'dshx-ov-heat' },
                    h('div', { className: 'dshx-ov-heat-head' },
                      h('span', null, tr('ovDeckHeatLabel')),
                      h('strong', null, `${heatTotal} ${tr('ovDeckTurnsShort')} · ${tr('ovDeckPeak')} ${heatPeak}`),
                    ),
                    h('div', { className: 'dshx-ov-heat-grid' }, heat.map((cell, index) =>
                      h('span', {
                        key: cell.key,
                        className: 'dshx-ov-heat-cell',
                        'data-l': cell.level,
                        'data-empty': cell.empty ? '1' : '0',
                        'data-today': cell.today ? '1' : '0',
                        title: `${cell.label} · ${cell.turns} ${tr('ovDeckTurnsShort')}`,
                        style: { '--i': index },
                      }),
                    )),
                  )
                : null,
              h('footer', { className: 'dshx-ov-panel-foot' },
                h('span', null, `${tr('ovDeckPeak')} ${peak} · ${tr('ovDeckTodayShort')}`),
                h('span', null, `${tr('ovDeckTotal')} ${ovNum(totalTurns)} ${tr('ovDeckTurnsShort')}`),
              ),
            ),
            h(
              'div',
              { className: 'dshx-ov-stack' },
              h(
                'article',
                { className: 'dshx-ov-panel dshx-ov-projects' },
                h(
                  'header',
                  { className: 'dshx-ov-panel-head is-compact' },
                  h('div', { className: 'dshx-ov-panel-copy' }, h('span', { className: 'dshx-ov-kicker' }, tr('ovDeckProjectsKicker')), h('h2', null, tr('ovDeckProjectsTitle'))),
                  h('span', { className: 'dshx-ov-count' }, String(projects.length)),
                ),
                h('div', { className: 'dshx-ov-proj-list' }, projectRows.map((project, projectIndex) =>
                  h('button', {
                    key: project.name,
                    type: 'button',
                    className: 'dshx-ov-proj' + (focus && focus.type === 'project' && focus.value === project.name ? ' is-on' : ''),
                    onClick: () => setFocus(focus && focus.type === 'project' && focus.value === project.name ? null : { type: 'project', value: project.name }),
                    title: project.cwd || project.name,
                  },
                    h('span', { className: 'dshx-ov-proj-rank' }, String(projectIndex + 1).padStart(2, '0')),
                    h('span', { className: 'dshx-ov-proj-name' }, project.name),
                    h('span', { className: 'dshx-ov-proj-count' }, String(project.sessions)),
                    h('span', { className: 'dshx-ov-proj-bar' }, h('i', { style: { width: `${Math.max(4, (project.sessions / projectMax) * 100)}%` } })),
                  ),
                )),
                h('div', { className: 'dshx-ov-proj-note' }, projects.length > 3 ? `${tr('ovDeckMore')} ${projects.length - 3} ${tr('ovDeckProjectsShort')} · ${projects.slice(3).reduce((value, row) => value + row.sessions, 0)} ${tr('ovDeckSessionsShort')}` : tr('ovDeckProjectHint')),
              ),
              h(
                'article',
                { className: 'dshx-ov-panel dshx-ov-depth' },
                h(
                  'header',
                  { className: 'dshx-ov-panel-head is-compact' },
                  h('div', { className: 'dshx-ov-panel-copy' }, h('span', { className: 'dshx-ov-kicker' }, tr('ovDeckDepthKicker')), h('h2', null, tr('ovDeckDepthTitle'))),
                  h('span', { className: 'dshx-ov-count' }, String(totalSessions)),
                ),
                h(
                  'div',
                  { className: 'dshx-ov-depth-body' },
                  h(
                    'div',
                    { className: 'dshx-ov-donut-wrap' },
                    h('svg', { className: 'dshx-ov-donut', viewBox: '0 0 120 120', role: 'img', 'aria-label': tr('ovDeckDepthLabel') },
                      h('circle', { cx: 60, cy: 60, r: 48, className: 'dshx-ov-donut-track' }),
                      donut.map((segment) => h('circle', {
                        key: segment.key,
                        cx: 60,
                        cy: 60,
                        r: 48,
                        className: 'dshx-ov-dseg' + (focus && focus.type === 'bucket' && focus.value === segment.key ? ' is-hot' : '') + (focus && focus.type === 'bucket' && focus.value !== segment.key ? ' is-dim' : ''),
                        style: { strokeDasharray: `${segment.dash} 301.59`, strokeDashoffset: -segment.offset },
                        onClick: () => setFocus(focus && focus.type === 'bucket' && focus.value === segment.key ? null : { type: 'bucket', value: segment.key }),
                      })),
                    ),
                    h('div', { className: 'dshx-ov-donut-center' },
                      h('strong', null, focus && focus.type === 'bucket' ? String((buckets.find((row) => row.key === focus.value) || {}).sessions || 0) : String(totalSessions)),
                      h('span', null, tr('ovDeckSessionsShort')),
                    ),
                  ),
                  h('div', { className: 'dshx-ov-depth-legend' }, buckets.map((bucket) =>
                    h('button', {
                      key: bucket.key,
                      type: 'button',
                      className: 'dshx-ov-depth-item' + (focus && focus.type === 'bucket' && focus.value === bucket.key ? ' is-on' : ''),
                      onClick: () => setFocus(focus && focus.type === 'bucket' && focus.value === bucket.key ? null : { type: 'bucket', value: bucket.key }),
                    },
                      h('span', { className: 'dshx-ov-depth-dot' }),
                      h('span', null, bucket.label),
                      h('strong', null, String(bucket.sessions)),
                    ),
                  )),
                ),
              ),
            ),
          ),

          h(
            'section',
            { className: 'dshx-ov-panel dshx-ov-sessions' },
            h(
              'header',
              { className: 'dshx-ov-panel-head is-sessions' },
              h('div', { className: 'dshx-ov-panel-copy' },
                h('span', { className: 'dshx-ov-kicker' }, tr('ovDeckRecentKicker')),
                h('h2', null, tr('ovDeckRecentTitle')),
                h('p', null, tr('ovDeckRecentSub')),
              ),
              h('div', { className: 'dshx-ov-sessions-tools' },
                focus
                  ? h('button', { type: 'button', className: 'dshx-ov-chip', onClick: () => setFocus(null) }, h('span', null, filterLabel), h('span', { className: 'dshx-ov-chip-x' }, '×'))
                  : null,
                h('span', { className: 'dshx-ov-count' }, focus ? `${tr('ovDeckMatch')} ${matches} / ${totalSessions}` : `12 / ${totalSessions}`),
                h('button', { type: 'button', className: 'dshx-ov-link', onClick: () => setFocus(null) }, tr('ovDeckAll')),
              ),
            ),
            h(
              'div',
              { className: 'dshx-ov-table-head' },
              h('span', null, tr('ovDeckColNumber')),
              h('span', null, tr('ovDeckColSession')),
              h('span', { className: 'is-turns' }, tr('ovDeckColTurns')),
              h('span', { className: 'is-status' }, tr('ovDeckColStatus')),
              h('span', { className: 'is-time' }, tr('ovDeckColUpdated')),
            ),
            h(
              'div',
              { className: 'dshx-ov-table' },
              rows.length
                ? rows.map((row, rowIndex) =>
                    h('button', {
                      key: row.id,
                      type: 'button',
                      className: 'dshx-ov-row' + (focus && !matchRow(row) ? ' is-muted' : '') + (runningIds.has(String(row.id)) ? ' is-live' : ''),
                      style: { '--i': rowIndex },
                      onClick: () => openDrawer(row),
                      onKeyDown: (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openDrawer(row);
                        }
                      },
                    },
                      h('span', { className: 'dshx-ov-num' }, `#${sessionNumberOf(row.id) || '?'}`),
                      h('span', { className: 'dshx-ov-session' },
                        h('span', { className: 'dshx-ov-session-title' }, row.title || tr('ovDeckSession')),
                        h('span', { className: 'dshx-ov-session-path' }, row.project || ovProjectPath(row.cwd)),
                      ),
                      h('span', { className: 'dshx-ov-turns-cell' },
                        h('span', { className: 'dshx-ov-turns-bar', 'aria-hidden': 'true' }, h('i', { style: { width: `${Math.max(4, ((Number(row.turns) || 0) / rowsMaxTurns) * 100)}%` } })),
                        h('span', { className: 'dshx-ov-turns-num' }, String(row.turns || 0)),
                      ),
                      h('span', { className: 'dshx-ov-state' + (runningIds.has(String(row.id)) ? ' is-live' : '') }, h('span', { className: 'dshx-ov-state-dot' }), runningIds.has(String(row.id)) ? tr('ovDeckRunning') : tr('ovDeckIdle')),
                      h('span', { className: 'dshx-ov-time' }, ovRelative(row.lastTime)),
                    ),
                  )
                : h('div', { className: 'dshx-ov-empty' }, status === 'loading' ? tr('ovDeckLoading') : tr('ovDeckNoSessions')),
            ),
            h(
              'footer',
              { className: 'dshx-ov-foot' },
              h('span', null, tr('ovDeckFootHint')),
              h('span', { className: 'dshx-ov-foot-keys' }, h('kbd', null, 'Ctrl K'), h('span', null, tr('ovDeckSearch')), h('kbd', null, 'Esc'), h('span', null, tr('ovDeckReturn'))),
            ),
          ),
        ),

        cmdOpen
          ? h(
              'div',
              { className: 'dshx-ov-cmd', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('ovDeckSearch') },
              h('div', { className: 'dshx-ov-cmd-backdrop', onClick: () => setCmdOpen(false) }),
              h(
                'div',
                { className: 'dshx-ov-cmd-panel' },
                h('div', { className: 'dshx-ov-cmd-input' }, icon('search', 15), h('input', {
                  ref: cmdRef,
                  value: cmdQuery,
                  placeholder: tr('ovDeckSearchPlaceholder'),
                  onChange: (event) => { setCmdQuery(event.target.value); setCmdActive(0); },
                  onKeyDown: (event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      setCmdActive((value) => Math.min(filteredCmd.length - 1, value + 1));
                    } else if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      setCmdActive((value) => Math.max(0, value - 1));
                    } else if (event.key === 'Enter') {
                      event.preventDefault();
                      runCmd(filteredCmd[activeCmd]);
                    } else if (event.key === 'Escape') {
                      event.preventDefault();
                      setCmdOpen(false);
                    }
                  },
                }), h('kbd', null, 'ESC')),
                h('div', { className: 'dshx-ov-cmd-list', role: 'listbox' },
                  filteredCmd.map((item, index) =>
                    h('button', {
                      key: item.kind + index,
                      type: 'button',
                      className: 'dshx-ov-cmd-item' + (index === activeCmd ? ' is-on' : ''),
                      role: 'option',
                      'aria-selected': index === activeCmd ? 'true' : 'false',
                      onMouseEnter: () => setCmdActive(index),
                      onClick: () => runCmd(item),
                    },
                      h('span', { className: 'dshx-ov-cmd-icon' }, icon(item.kind === 'session' ? 'chat' : 'spark', 14)),
                      h('span', { className: 'dshx-ov-cmd-copy' }, h('span', null, item.label), h('span', null, item.meta)),
                      h('span', { className: 'dshx-ov-cmd-enter' }, '↵'),
                    ),
                  ),
                  filteredCmd.length ? null : h('div', { className: 'dshx-ov-cmd-empty' }, tr('ovDeckNoResults')),
                ),
                h('div', { className: 'dshx-ov-cmd-foot' },
                  h('span', null, `${tr('ovDeckResults')} ${filteredCmd.length}`),
                  h('span', null, h('kbd', null, '↑↓'), ' ', tr('ovDeckMove'), h('kbd', null, '↵'), ' ', tr('ovDeckOpen')),
                ),
              ),
            )
          : null,

        drawer
          ? h(
              'div',
              { className: 'dshx-ov-drawer-layer' },
              h('div', { className: 'dshx-ov-drawer-backdrop', onClick: () => setDrawer(null) }),
              h('aside', { className: 'dshx-ov-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': drawer.title || tr('ovDeckSession') },
                h('header', { className: 'dshx-ov-drawer-head' },
                  h('div', null, h('span', { className: 'dshx-ov-kicker' }, tr('ovDeckSessionKicker')), h('h2', null, drawer.title || tr('ovDeckSession'))),
                  h('button', { type: 'button', className: 'dshx-ov-icon-btn', onClick: () => setDrawer(null), title: tr('ovDeckClose') }, icon('close', 15)),
                ),
                h('div', { className: 'dshx-ov-drawer-status', 'data-status': runningIds.has(String(drawer.id)) ? 'live' : 'idle' },
                  h('span', { className: 'dshx-ov-state-dot' }),
                  h('span', null, runningIds.has(String(drawer.id)) ? tr('ovDeckRunning') : tr('ovDeckIdle')),
                  h('span', { className: 'dshx-ov-drawer-sep' }, '·'),
                  h('span', null, ovRelative(drawer.lastTime)),
                ),
                h('div', { className: 'dshx-ov-drawer-stats' },
                  h('div', null, h('strong', null, String(drawer.turns || 0)), h('span', null, tr('ovDeckTurnsShort'))),
                  h('div', null, h('strong', null, String(drawer.assistantMessages || drawer.turns || 0)), h('span', null, tr('ovDeckAssistant'))),
                  h('div', null, h('strong', null, String(drawer.userMessages || 0)), h('span', null, tr('ovDeckUser'))),
                ),
                h('div', { className: 'dshx-ov-drawer-spark', 'aria-hidden': 'true' }, ovSparkBars(drawer.turns || 1, drawer.id).map((height, index) => h('i', { key: index, style: { height: height * 4 + 'px' } }))),
                h('dl', { className: 'dshx-ov-drawer-meta' },
                  h('div', null, h('dt', null, tr('ovDeckProject')), h('dd', null, drawer.project || ovProjectPath(drawer.cwd))),
                  h('div', null, h('dt', null, tr('ovDeckPath')), h('dd', { className: 'is-mono' }, drawer.cwd || '—')),
                  h('div', null, h('dt', null, tr('ovDeckSessionId')), h('dd', { className: 'is-mono' }, drawer.id || '—')),
                  h('div', null, h('dt', null, tr('ovDeckUpdated')), h('dd', null, ovRelative(drawer.lastTime))),
                ),
                h('div', { className: 'dshx-ov-drawer-actions' },
                  h('button', { type: 'button', className: 'dshx-ov-primary', onClick: () => { openSession(drawer.id, drawer.title); setDrawer(null); } }, icon('chat', 14), h('span', null, tr('ovDeckOpenSession'))),
                  h('button', { type: 'button', className: 'dshx-ov-ghost', onClick: copyDrawer }, icon('file', 14), h('span', null, tr('ovDeckCopy'))),
                ),
              ),
            )
          : null,

        toast ? h('div', { className: 'dshx-ov-toast', role: 'status' }, toast) : null,
      );
    }

