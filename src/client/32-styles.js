    // ── styles ─────────────────────────────────────────────────────────
    const CSS = `
.dshx-i { display: block; flex: none; }
/* slim overlay scrollbars: no native arrows, quiet rounded thumb */
.dshx-scroll::-webkit-scrollbar { width: 10px; height: 10px; }
.dshx-scroll::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--dsw-alias-label-secondary, #6b7280) 22%, transparent);
  border-radius: 999px; border: 3px solid transparent; background-clip: padding-box; min-height: 30px; }
.dshx-scroll:hover::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--dsw-alias-label-secondary, #6b7280) 38%, transparent);
  border: 3px solid transparent; background-clip: padding-box; }
.dshx-scroll::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--dsw-alias-label-secondary, #6b7280) 55%, transparent); }
.dshx-scroll::-webkit-scrollbar-track,
.dshx-scroll::-webkit-scrollbar-corner { background: transparent; }
.dshx-scroll::-webkit-scrollbar-button { display: none; width: 0; height: 0; }

/* status bar */
.dshx-statusbar { height: 26px; box-sizing: border-box; display: flex; align-items: center;
  justify-content: space-between; gap: 12px; padding: 0 8px 0 10px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24));
  background: var(--dsw-alias-bg-base, #fff); color: var(--dsw-alias-label-secondary, #666);
  font-size: 11.5px; line-height: 1; user-select: none; }
.dshx-sb-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dshx-sb-title { max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  color: var(--dsw-alias-label-primary, #222); font-weight: 500; }
.dshx-sb-meta { white-space: nowrap; opacity: .82; }
.dshx-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: var(--dsw-alias-state-idle-primary, #9aa0a6); }
.dshx-dot[data-state="on"] { background: var(--dsw-alias-state-success-primary, #2ea36a);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary, #2ea36a) 18%, transparent); }
.dshx-dot[data-state="warn"] { background: var(--dsw-alias-state-warn-primary, #d6922a); }
.dshx-sb-right { display: flex; align-items: center; gap: 2px; }
.dshx-sb-btn { display: inline-flex; align-items: center; gap: 5px; height: 20px; padding: 0 7px;
  border: 0; border-radius: 5px; background: transparent; color: inherit; font: inherit; font-size: 11.5px;
  cursor: pointer; white-space: nowrap; }
.dshx-sb-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); color: var(--dsw-alias-label-primary, #222); }
.dshx-sb-btn[aria-pressed="true"] { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-sb-btn:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 1px; }
.dshx-badge { min-width: 15px; height: 15px; padding: 0 4px; box-sizing: border-box; border-radius: 8px;
  display: inline-flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 600;
  background: var(--dsw-alias-brand-primary, #4c8dff); color: #fff; line-height: 1; }
.dshx-badge[data-kind="alert"] { background: var(--dsw-alias-state-error-primary, #d05555); }

/* terminal drawer */
.dshx-drawer { position: fixed; left: 0; right: 0; bottom: 26px; height: 272px; z-index: 55;
  display: flex; flex-direction: column; background: var(--dsw-alias-bg-layer-1, #fafafa);
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28));
  box-shadow: 0 -12px 32px rgba(0,0,0,.10); }
.dshx-term-head { display: flex; align-items: center; gap: 8px; height: 34px; flex: none;
  padding: 0 8px 0 6px; border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.22)); }
.dshx-term-tabs { display: flex; align-items: center; gap: 3px; min-width: 0; overflow-x: auto; }
.dshx-term-tab { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 6px 0 8px;
  border-radius: 6px; color: var(--dsw-alias-label-secondary, #666); font-size: 12px; cursor: pointer; }
.dshx-term-tab:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.1)); }
.dshx-term-tab.is-active { background: var(--dsw-alias-bg-base, #fff);
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l2, rgba(128,128,128,.35));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-term-tab:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-term-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary, #9aa0a6); }
.dshx-term-dot[data-state="on"] { background: var(--dsw-alias-state-success-primary, #2ea36a); }
.dshx-term-name { max-width: 130px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-term-x { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px;
  padding: 0; border: 0; border-radius: 4px; background: transparent; color: inherit; opacity: .55; cursor: pointer; }
.dshx-term-x:hover { opacity: 1; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
.dshx-term-busy { font-size: 11px; color: var(--dsw-alias-brand-primary, #4c8dff); white-space: nowrap; }
.dshx-term-actions { display: flex; align-items: center; gap: 1px; margin-left: auto; }
.dshx-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px;
  padding: 0; border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary, #666);
  cursor: pointer; }
.dshx-icon-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-icon-btn:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 1px; }
.dshx-term-body { flex: 1; min-height: 0; overflow: auto; padding: 8px 12px 4px;
  font-family: var(--dsw-specific-font-mono, ui-monospace, "Cascadia Mono", "SFMono-Regular", Consolas, monospace);
  font-size: 12px; line-height: 1.62; color: var(--dsw-alias-label-primary, #222); cursor: text; }
.dshx-term-line { white-space: pre-wrap; word-break: break-word; }
.dshx-term-cmd { color: var(--dsw-alias-label-primary, #222); }
.dshx-term-caret { color: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-term-out { color: var(--dsw-alias-label-primary, #222); }
.dshx-term-muted { color: var(--dsw-alias-label-secondary, #777); }
.dshx-term-ok { color: var(--dsw-alias-state-success-primary, #2ea36a); }
.dshx-term-fail { color: var(--dsw-alias-state-error-primary, #d05555); }
.dshx-term-form { display: flex; align-items: center; gap: 8px; flex: none; height: 34px;
  padding: 0 12px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2));
  background: var(--dsw-alias-bg-base, #fff);
  font-family: var(--dsw-specific-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace); font-size: 12px; }
.dshx-term-prompt { color: var(--dsw-alias-brand-primary, #4c8dff); white-space: nowrap; max-width: 46%;
  overflow: hidden; text-overflow: ellipsis; }
.dshx-term-input { flex: 1; min-width: 0; height: 24px; border: 0; outline: 0; background: transparent;
  color: var(--dsw-alias-label-primary, #222); font: inherit; }

/* quick search drawer */
.dshx-finder { position: fixed; top: 0; right: 0; bottom: 26px; width: 372px; z-index: 56;
  display: flex; flex-direction: column; background: var(--dsw-alias-bg-layer-1, #fafafa);
  border-left: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28));
  box-shadow: -18px 0 38px rgba(0,0,0,.10); }
.dshx-finder-head { display: flex; align-items: center; justify-content: space-between; gap: 8px;
  height: 42px; flex: none; padding: 0 10px 0 12px; }
.dshx-finder-title { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 600;
  color: var(--dsw-alias-label-primary, #222); }
.dshx-search { display: flex; align-items: center; gap: 7px; height: 32px; margin: 0 10px 10px;
  padding: 0 9px; border-radius: 7px; background: var(--dsw-alias-bg-base, #fff);
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.4)); color: var(--dsw-alias-label-secondary, #777); }
.dshx-search:focus-within { border-color: var(--dsw-alias-brand-primary, #4c8dff);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 16%, transparent); }
.dshx-search input { flex: 1; min-width: 0; height: 30px; border: 0; outline: 0; background: transparent;
  color: var(--dsw-alias-label-primary, #222); font: inherit; font-size: 12.5px; }
.dshx-search input::-webkit-search-cancel-button { display: none; }
.dshx-search-clear { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px;
  padding: 0; border: 0; border-radius: 4px; background: transparent; color: inherit; cursor: pointer; }
.dshx-search-clear:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
.dshx-finder-tools { display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 0 12px 8px; }
.dshx-seg { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.1)); }
.dshx-seg button { height: 20px; padding: 0 9px; border: 0; border-radius: 4px; background: transparent;
  color: var(--dsw-alias-label-secondary, #666); font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-seg button.is-on { background: var(--dsw-alias-bg-base, #fff); color: var(--dsw-alias-label-primary, #222);
  box-shadow: 0 .5px 1px rgba(0,0,0,.12); }
.dshx-seg button:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 1px; }
.dshx-finder-meta { font-size: 11px; color: var(--dsw-alias-label-secondary, #777); white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis; }
.dshx-finder-meta[data-tone="error"] { color: var(--dsw-alias-state-error-primary, #d05555); }
.dshx-finder-list { flex: 1; min-height: 0; overflow: auto; padding: 0 6px 6px; }
.dshx-fr { display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 8px; border: 0;
  border-radius: 6px; background: transparent; text-align: left; color: inherit; font: inherit; cursor: pointer; }
.dshx-fr:hover, .dshx-fr.is-active { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.13)); }
.dshx-fr.is-active { box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-fr:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: -1px; }
.dshx-fr-icon { display: inline-flex; color: var(--dsw-alias-label-secondary, #888); flex: none; }
.dshx-fr-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
.dshx-fr-name-copy { display: flex; flex-direction: column; gap: 0; min-width: 0; }
.dshx-fr-hit { display: flex; align-items: baseline; gap: 0; min-width: 0; }
.dshx-fr-name { font-size: 12px; color: var(--dsw-alias-label-primary, #222); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; }
.dshx-fr-line { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #888); flex: none; }
.dshx-fr-snippet { font-size: 11px; color: var(--dsw-alias-label-secondary, #777); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; font-family: var(--dsw-specific-font-mono, ui-monospace, Consolas, monospace); }
.dshx-fr-dir { color: var(--dsw-alias-label-secondary, #999); opacity: .85; }
.dshx-fr-path { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #999); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; }
.dshx-fr-path-right { flex: none; max-width: 40%; }
.dshx-fr mark { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 24%, transparent);
  color: inherit; border-radius: 2px; padding: 0 1px; }
.dshx-finder-empty { display: flex; flex-direction: column; gap: 6px; padding: 28px 18px; }
.dshx-empty-title { font-size: 12.5px; color: var(--dsw-alias-label-primary, #333); font-weight: 500; }
.dshx-empty-hint { margin: 0; font-size: 11.5px; line-height: 1.55; color: var(--dsw-alias-label-secondary, #888); }
.dshx-finder-foot { display: flex; align-items: center; gap: 12px; flex: none; height: 30px; padding: 0 12px;
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2)); font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #999); }
.dshx-kbd { display: inline-block; padding: 1px 4px; border-radius: 3px; font-size: 10px; font-family: inherit;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.3)); }

/* preview */
.dshx-preview { display: flex; flex-direction: column; min-height: 0; flex: 1; }
.dshx-pv-head { display: flex; align-items: center; gap: 6px; flex: none; height: 34px; padding: 0 8px;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2)); }
.dshx-pv-path { flex: 1; min-width: 0; font-size: 11.5px; color: var(--dsw-alias-label-primary, #333);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: rtl; text-align: left; }
.dshx-pv-line { color: var(--dsw-alias-label-secondary, #888); }
.dshx-pv-code { flex: 1; min-height: 0; overflow: auto; padding: 6px 0 12px;
  font-family: var(--dsw-specific-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace);
  font-size: 11.5px; line-height: 1.6; }
.dshx-pv-row { display: flex; gap: 10px; padding: 0 12px 0 0; }
.dshx-pv-row.is-focus { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 14%, transparent);
  box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-pv-ln { flex: none; width: 46px; padding-right: 6px; text-align: right; color: var(--dsw-alias-label-secondary, #999);
  user-select: none; font-variant-numeric: tabular-nums; }
.dshx-pv-text { white-space: pre-wrap; word-break: break-word; color: var(--dsw-alias-label-primary, #222); }
/* syntax highlighting tokens (see hlTokenize* in the workbench) */
.dshx-hl-comment { color: #8a919c; font-style: italic; }
.dshx-hl-keyword { color: #a626a4; }
.dshx-hl-literal { color: #986801; }
.dshx-hl-number { color: #b76b01; }
.dshx-hl-string { color: #2f7a3c; }
.dshx-hl-func { color: #4078f2; }
.dshx-hl-type { color: #c18401; }
.dshx-hl-prop { color: #0b6fa4; }
.dshx-hl-tag { color: #e45649; }
.dshx-hl-attr { color: #986801; }
.dshx-hl-var { color: #e45649; }
.dshx-hl-link { color: #4078f2; text-decoration: underline; }
.dshx-hl-head { color: #a626a4; font-weight: 600; }
.dshx-hl-meta { color: #8a919c; }
[data-ds-dark-theme] .dshx-hl-comment { color: #7f848e; }
[data-ds-dark-theme] .dshx-hl-keyword { color: #c678dd; }
[data-ds-dark-theme] .dshx-hl-literal { color: #d19a66; }
[data-ds-dark-theme] .dshx-hl-number { color: #d19a66; }
[data-ds-dark-theme] .dshx-hl-string { color: #98c379; }
[data-ds-dark-theme] .dshx-hl-func { color: #61afef; }
[data-ds-dark-theme] .dshx-hl-type { color: #e5c07b; }
[data-ds-dark-theme] .dshx-hl-prop { color: #56b6c2; }
[data-ds-dark-theme] .dshx-hl-tag { color: #e06c75; }
[data-ds-dark-theme] .dshx-hl-attr { color: #e5c07b; }
[data-ds-dark-theme] .dshx-hl-var { color: #e06c75; }
[data-ds-dark-theme] .dshx-hl-link { color: #61afef; }
[data-ds-dark-theme] .dshx-hl-head { color: #c678dd; }
[data-ds-dark-theme] .dshx-hl-meta { color: #7f848e; }
.dshx-pv-note { padding: 8px 14px; font-size: 11px; color: var(--dsw-alias-label-secondary, #888); }
.dshx-pv-media {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
  padding: 26px 22px;
  box-sizing: border-box;
  overflow: auto;
}
.dshx-pv-image {
  max-width: 100%;
  max-height: calc(100% - 40px);
  object-fit: contain;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.28);
}
.dshx-pv-media-caption,
.dshx-pv-media-meta {
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #888);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}
.dshx-pv-media-card {
  display: flex;
  align-items: center;
  gap: 14px;
  width: min(520px, 100%);
  padding: 16px 18px;
  border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.18));
  background: var(--dsw-alias-bg-l2, rgba(127, 127, 127, 0.06));
  box-sizing: border-box;
}
.dshx-pv-media-card.is-error {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05555) 45%, transparent);
}
.dshx-pv-media-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  border-radius: 11px;
  background: var(--dsw-alias-bg-l3, rgba(127, 127, 127, 0.12));
  color: var(--dsw-alias-label-secondary, #888);
}
.dshx-pv-media-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1 1 auto;
  min-width: 0;
}
.dshx-pv-media-name {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary, #333);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dshx-pv-media-hint {
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--dsw-alias-label-secondary, #888);
}
.dshx-pv-media-hint.is-error {
  color: var(--dsw-alias-state-error-primary, #d05555);
}
.dshx-pv-media-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
}
.dshx-pv-media-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.22));
  background: transparent;
  color: var(--dsw-alias-label-primary, #333);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}
.dshx-pv-media-btn:hover {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4d6bfe) 10%, transparent);
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4d6bfe) 35%, transparent);
}
.dshx-pv-media-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
.dshx-pv-audio {
  width: 100%;
  height: 34px;
}
.dshx-pv-video {
  max-width: 100%;
  max-height: calc(100% - 40px);
  border-radius: 10px;
  background: #000;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.32);
}
.dshx-pv-media-pdf {
  padding: 0;
  gap: 0;
}
.dshx-pv-pdf {
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  border: 0;
  background: #fff;
}

/* full search page */
.dshx-fp { display: flex; flex-direction: column; height: 100%; min-height: 0; overflow: hidden;
  background: var(--dsw-alias-bg-base, #fff); color: var(--dsw-alias-label-primary, #222); }
.dshx-fp-head { flex: none; padding: 22px 26px 0; }
.dshx-fp-title { display: flex; align-items: center; gap: 10px; }
.dshx-fp-title h2 { margin: 0; font-size: 18px; font-weight: 600; letter-spacing: -.01em; }
.dshx-fp-badge { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px;
  border-radius: 7px; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-fp-sub { margin: 6px 0 0; font-size: 12.5px; color: var(--dsw-alias-label-secondary, #777); }
.dshx-fp-search { flex: none; display: flex; align-items: center; gap: 10px; padding: 16px 26px 10px;
  max-width: 1080px; width: 100%; box-sizing: border-box; }
.dshx-fp-search .dshx-search { flex: 1; margin: 0; height: 38px; border-radius: 8px; }
.dshx-fp-search .dshx-search input { font-size: 13px; height: 36px; }
.dshx-fp-meta { font-size: 11.5px; color: var(--dsw-alias-label-secondary, #888); white-space: nowrap; }
.dshx-fp-body { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 0 26px 14px;
  max-width: 1080px; width: 100%; box-sizing: border-box; }
.dshx-fp-results { flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); padding-top: 6px; }
.dshx-fp-results .dshx-finder-list { padding: 0 0 6px; }
.dshx-fp-results .dshx-fr { padding: 8px 10px; }
.dshx-fp-results .dshx-fr-name { font-size: 12.5px; }
.dshx-fp-preview { flex: 1; min-height: 0; display: flex; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); padding-top: 6px; }
.dshx-fp-preview .dshx-preview { width: 100%; }

/* popovers */
.dshx-pop { position: fixed; right: 10px; bottom: 32px; width: 384px; max-height: min(62vh, 540px);
  z-index: 60; display: flex; flex-direction: column; background: var(--dsw-alias-bg-layer-1, #fbfbfb);
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.34)); border-radius: 10px;
  box-shadow: 0 18px 42px rgba(0,0,0,.22); overflow: hidden; }
.dshx-pop-head { display: flex; align-items: center; justify-content: space-between; gap: 10px;
  flex: none; height: 38px; padding: 0 8px 0 12px;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2)); }
.dshx-pop-title { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 600;
  color: var(--dsw-alias-label-primary, #222); }
.dshx-pop-actions { display: flex; align-items: center; gap: 2px; }
.dshx-pop-link { padding: 0 6px; height: 22px; border: 0; border-radius: 4px; background: transparent;
  color: var(--dsw-alias-brand-primary, #4c8dff); font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-pop-link:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); }
.dshx-pop-body { overflow: auto; padding: 5px; }
.dshx-row { display: flex; align-items: center; gap: 9px; width: 100%; padding: 8px 9px; border: 0;
  border-radius: 7px; background: transparent; text-align: left; color: inherit; font: inherit; cursor: pointer; }
.dshx-row:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.1)); }
.dshx-row:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: -1px; }
.dshx-row-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.dshx-row-title { font-size: 12px; color: var(--dsw-alias-label-primary, #222); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; }
.dshx-row-meta { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #888); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; }
.dshx-row-action { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #999); flex: none; white-space: nowrap; }
.dshx-pop-note { padding: 6px 10px 8px; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #999); }
.dshx-pop-foot-btn { display: block; width: calc(100% - 10px); margin: 2px 5px 5px; height: 28px;
  border: 0; border-radius: 6px; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.1));
  color: var(--dsw-alias-label-primary, #333); font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-pop-foot-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.18)); }
.dshx-kind { display: inline-flex; align-items: center; justify-content: center; gap: 4px; flex: none;
  width: 20px; height: 20px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-secondary, #777); }
.dshx-kind-ok { color: var(--dsw-alias-state-success-primary, #2ea36a); }
.dshx-kind-warn { color: var(--dsw-alias-state-warn-primary, #b8811e); }
.dshx-kind-fail { color: var(--dsw-alias-state-error-primary, #d05555); }
.dshx-kind-info { color: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-notif.is-unread .dshx-row-title { font-weight: 600; }
.dshx-unread-dot { width: 7px; height: 7px; border-radius: 50%; flex: none;
  background: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-notif-detail { display: flex; flex-direction: column; gap: 8px; padding: 10px 14px 14px; }
.dshx-nd-back { display: inline-flex; align-items: center; gap: 4px; align-self: flex-start;
  height: 22px; padding: 0 6px 0 2px; border: 0; border-radius: 5px; background: transparent;
  color: var(--dsw-alias-label-secondary, #777); font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-nd-back:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-notif-detail .dshx-kind { width: auto; height: 20px; padding: 0 7px; font-size: 10.5px; }
.dshx-nd-title { margin: 0; font-size: 14px; font-weight: 600; color: var(--dsw-alias-label-primary, #222); }
.dshx-nd-time { margin: 0; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #999); }
.dshx-nd-body { margin: 0; font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-secondary, #555);
  white-space: pre-wrap; }
.dshx-nd-actions { display: flex; align-items: center; gap: 8px; margin-top: 4px; flex-wrap: wrap; }
.dshx-btn { height: 26px; padding: 0 12px; border: 0; border-radius: 6px; background: var(--dsw-alias-brand-primary, #4c8dff);
  color: #fff; font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-btn:hover { filter: brightness(1.06); }
.dshx-btn-ghost { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #333); }
.dshx-btn:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 2px; }

.dshx-empty { padding: 26px 16px; text-align: center; font-size: 12px;
  color: var(--dsw-alias-label-secondary, #888); }
.dshx-empty-error { color: var(--dsw-alias-state-error-primary, #d05555); }
.dshx-error { display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
  margin: 28px 26px; padding: 16px; border-radius: 10px;
  border: 1px solid var(--dsw-alias-state-error-primary, #d05555);
  background: var(--dsw-alias-bg-layer-1, #fafafa); }
.dshx-error strong { font-size: 13px; color: var(--dsw-alias-state-error-primary, #d05555); }
.dshx-error p { margin: 0; font-size: 12px; color: var(--dsw-alias-label-secondary, #666); word-break: break-word; }

/* workbench brand */
@font-face { font-family: "DSHX Montserrat"; font-style: normal; font-weight: 300;
  src: url("${API}/assets/montserrat-light.woff2") format("woff2"); font-display: swap; }
@font-face { font-family: "DSHX Montserrat"; font-style: normal; font-weight: 400;
  src: url("${API}/assets/montserrat-regular.woff2") format("woff2"); font-display: swap; }
@font-face { font-family: "DSHX Montserrat"; font-style: normal; font-weight: 500;
  src: url("${API}/assets/montserrat-medium.woff2") format("woff2"); font-display: swap; }
.dshx-brand-mark { display: inline-flex; align-items: center; justify-content: center;
  width: 26px; height: 26px; border-radius: 8px; flex: none;
  color: var(--dsw-alias-brand-primary, #4c8dff);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 14%, transparent);
  box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 34%, transparent); }
.dshx-brand-name { display: inline-flex; align-items: baseline; gap: 6px; min-width: 0; white-space: nowrap; }
.dshx-brand-words { font-family: "DSHX Montserrat", var(--dsw-specific-font-ui, "Segoe UI", sans-serif);
  font-size: 12.5px; letter-spacing: .01em; color: var(--dsw-alias-label-primary, #222); white-space: nowrap; }
.dshx-brand-word-strong { font-weight: 600; }
.dshx-brand-tag { font-size: 8px; letter-spacing: .16em; color: var(--dsw-alias-label-secondary, #888);
  opacity: .78; white-space: nowrap; }

/* status bar capsule */
.dshx-sb-mark { display: inline-flex; align-items: center; color: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-sb-capsule { display: inline-flex; align-items: center; gap: 5px; height: 18px; padding: 0 7px;
  border-radius: 999px; font-size: 10.5px; white-space: nowrap;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-secondary, #666); }
.dshx-sb-capsule[data-tone="on"] { color: var(--dsw-alias-state-success-primary, #2ea36a);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #2ea36a) 14%, transparent); }
.dshx-sb-capsule[data-tone="warn"] { color: var(--dsw-alias-state-warn-primary, #b8811e);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b8811e) 15%, transparent); }
.dshx-sb-divider { width: .5px; height: 13px; margin: 0 4px; flex: none;
  background: var(--dsw-alias-border-l2, rgba(128,128,128,.4)); }
.dshx-sb-palette { display: inline-flex; align-items: center; gap: 6px; height: 20px; padding: 0 6px 0 7px;
  border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary, #777);
  font: inherit; font-size: 11px; cursor: pointer; }
.dshx-sb-palette:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-sb-palette:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 1px; }
.dshx-sb-palette-label { max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-sb-icon { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 20px;
  padding: 0; border: 0; border-radius: 5px; background: transparent;
  color: var(--dsw-alias-label-secondary, #777); cursor: pointer; }
.dshx-sb-icon:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-sb-icon:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 1px; }

/* modal shell + command palette */
.dshx-scrim { position: fixed; inset: 0; z-index: 70; display: flex; align-items: flex-start;
  justify-content: center; padding: 11vh 20px 40px; background: rgba(8, 10, 14, .40);
  -webkit-backdrop-filter: blur(7px); backdrop-filter: blur(7px); animation: dshx-fade .14s var(--ease-out, ease-out); }
.dshx-modal { width: min(560px, 100%); max-height: min(80vh, 760px); display: flex; flex-direction: column;
  overflow: hidden; border-radius: 14px; background: var(--dsw-alias-bg-overlay, #fff);
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.4));
  box-shadow: 0 30px 80px rgba(0,0,0,.36); animation: dshx-rise .16s var(--ease-out, ease-out); }
.dshx-modal-wide { width: min(720px, 100%); }
.dshx-modal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  flex: none; padding: 14px 14px 12px 16px;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); }
.dshx-modal-copy { min-width: 0; }
.dshx-modal-title { margin: 0; font-family: "DSHX Montserrat", var(--dsw-specific-font-ui, "Segoe UI", sans-serif);
  font-size: 14px; font-weight: 600; letter-spacing: .01em; color: var(--dsw-alias-label-primary, #222); }
.dshx-modal-sub { margin: 4px 0 0; font-size: 11.5px; line-height: 1.5;
  color: var(--dsw-alias-label-secondary, #777); }
.dshx-modal-body { flex: 1; min-height: 0; overflow: auto; }
.dshx-modal-foot { flex: none; display: flex; align-items: center; gap: 8px; padding: 10px 14px;
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); }
.dshx-palette { width: min(590px, 100%); max-height: min(72vh, 640px); display: flex; flex-direction: column;
  overflow: hidden; border-radius: 13px; background: var(--dsw-alias-bg-overlay, #fff);
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.4));
  box-shadow: 0 30px 80px rgba(0,0,0,.38); animation: dshx-rise .16s var(--ease-out, ease-out); }
.dshx-palette-head { display: flex; align-items: center; gap: 9px; flex: none; height: 48px;
  padding: 0 10px 0 14px; color: var(--dsw-alias-label-secondary, #888);
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); }
.dshx-palette-input { flex: 1; min-width: 0; height: 46px; border: 0; outline: 0; background: transparent;
  color: var(--dsw-alias-label-primary, #222); font: inherit; font-size: 13.5px; }
.dshx-palette-input::placeholder { color: var(--dsw-alias-label-secondary, #999); }
.dshx-palette-list { flex: 1; min-height: 0; overflow: auto; padding: 6px; }
.dshx-palette-group-title { padding: 8px 9px 4px; font-size: 9.5px; letter-spacing: .1em;
  text-transform: uppercase; color: var(--dsw-alias-label-secondary, #999); }
.dshx-cmd { display: flex; align-items: center; gap: 10px; width: 100%; height: 32px; padding: 0 9px;
  border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-primary, #222);
  font: inherit; font-size: 12.5px; text-align: left; cursor: pointer; }
.dshx-cmd.is-active { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 14%, transparent);
  box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 40%, transparent); }
.dshx-cmd-icon { display: inline-flex; align-items: center; color: var(--dsw-alias-label-secondary, #888); }
.dshx-cmd-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-palette-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px;
  flex: none; height: 32px; padding: 0 12px; font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #999);
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); }
.dshx-kbd-row { display: inline-flex; align-items: center; gap: 4px; }
.dshx-kbd { display: inline-block; padding: 1px 5px; border-radius: 4px; font-size: 10px; font-family: inherit;
  color: var(--dsw-alias-label-secondary, #777); background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l1, rgba(128,128,128,.3)); white-space: nowrap; }

/* appearance studio */
.dshx-studio-section { padding: 13px 16px 15px;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2)); }
.dshx-studio-section:last-child { border-bottom: 0; }
.dshx-studio-h { margin: 0 0 10px; font: inherit; font-size: 10px; letter-spacing: .1em;
  text-transform: uppercase; color: var(--dsw-alias-label-secondary, #888); }
.dshx-theme-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.dshx-theme-card { display: flex; flex-direction: column; gap: 8px; padding: 7px; border: .5px solid
  var(--dsw-alias-border-l2, rgba(128,128,128,.4)); border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1, #fafafa); color: inherit; font: inherit;
  cursor: pointer; text-align: left; }
.dshx-theme-card:hover { border-color: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-theme-card.is-on { border-color: var(--dsw-alias-brand-primary, #4c8dff);
  box-shadow: inset 0 0 0 1px var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-theme-card:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 2px; }
.dshx-theme-preview { position: relative; display: block; height: 68px; border-radius: 7px;
  overflow: hidden; border: .5px solid; }
.dshx-theme-preview-panel { position: absolute; left: 0; top: 0; bottom: 0; width: 34%; opacity: .96; }
.dshx-theme-preview-line { position: absolute; left: 41%; top: 17px; width: 44%; height: 5px; border-radius: 2px; }
.dshx-theme-preview-line.is-short { top: 29px; width: 28%; opacity: .5; }
.dshx-theme-preview-accent { position: absolute; right: 8px; bottom: 8px; width: 15px; height: 15px; border-radius: 50%; }
.dshx-theme-meta { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }
.dshx-theme-label { font-size: 11.5px; color: var(--dsw-alias-label-primary, #222); }
.dshx-theme-tag { font-size: 8px; letter-spacing: .1em; color: var(--dsw-alias-label-secondary, #999); }
.dshx-seg.dshx-seg-wide { display: flex; width: 100%; }
.dshx-seg-wide button { flex: 1; height: 26px; }
.dshx-accent-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.dshx-accent { width: 24px; height: 24px; padding: 0; border: 0; border-radius: 50%; cursor: pointer;
  box-shadow: inset 0 0 0 .5px rgba(0,0,0,.22); }
.dshx-accent.is-on { box-shadow: 0 0 0 2px var(--dsw-alias-bg-overlay, #fff), 0 0 0 3.5px
  var(--dsw-alias-label-primary, #222); }
.dshx-accent:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 2px; }
.dshx-accent-custom { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 8px 0 4px;
  border-radius: 999px; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #777); cursor: pointer;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); }
.dshx-accent-custom input { width: 18px; height: 18px; padding: 0; border: 0; border-radius: 50%;
  background: transparent; cursor: pointer; }
.dshx-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.dshx-switch-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.dshx-switch-title { font-size: 12px; color: var(--dsw-alias-label-primary, #222); }
.dshx-switch-sub { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #888); }
.dshx-switch { position: relative; flex: none; width: 34px; height: 19px; padding: 0; border: 0;
  border-radius: 999px; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.28)); cursor: pointer;
  transition: background .16s var(--ease, ease); }
.dshx-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-switch-knob { position: absolute; top: 2.5px; left: 2.5px; width: 14px; height: 14px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.28); transition: transform .16s var(--ease, ease); }
.dshx-switch[aria-checked="true"] .dshx-switch-knob { transform: translateX(15px); }
.dshx-switch:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 2px; }
/* background image section */
.dshx-bg-row { display: flex; align-items: center; gap: 12px; }
.dshx-bg-thumb { flex: none; width: 54px; height: 40px; border-radius: 7px; overflow: hidden;
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.4));
  background-size: cover; background-position: center; background-repeat: no-repeat;
  display: flex; align-items: center; justify-content: center;
  color: var(--dsw-alias-label-secondary, #999); background-color: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); }
.dshx-bg-thumb.is-empty { background-image: none; }
.dshx-bg-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1 1 auto; }
.dshx-bg-title { font-size: 12px; color: var(--dsw-alias-label-primary, #222);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-bg-sub { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #888); }
.dshx-bg-actions { display: inline-flex; align-items: center; gap: 8px; flex: none; }
.dshx-bg-note { margin-top: 8px; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #888); }
.dshx-bg-note.is-error { color: var(--dsw-alias-state-error-primary, #d24d4d); }
.dshx-bg-controls { display: flex; flex-direction: column; gap: 9px; margin-top: 11px; }
.dshx-bg-slider { display: grid; grid-template-columns: 74px minmax(0, 1fr) 42px; align-items: center; gap: 10px; }
.dshx-bg-slider-label { font-size: 11px; color: var(--dsw-alias-label-secondary, #888); }
.dshx-bg-slider-value { font-size: 10.5px; text-align: right; font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary, #999); }
.dshx-bg-slider input[type=range] { width: 100%; height: 16px; margin: 0; padding: 0; accent-color:
  var(--dsw-alias-brand-primary, #4c8dff); cursor: pointer; }
.dshx-studio-foot { display: flex; align-items: center; gap: 8px; width: 100%; }
.dshx-studio-foot-note { margin-right: auto; font-size: 10.5px; letter-spacing: .04em;
  color: var(--dsw-alias-label-secondary, #999); }
.dshx-keys { margin: 0; padding: 8px 16px 14px; }
.dshx-keys-row { display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 7px 0; border-bottom: .5px dashed var(--dsw-alias-border-l1, rgba(128,128,128,.26)); }
.dshx-keys-row:last-child { border-bottom: 0; }
.dshx-keys dt { font-size: 12px; color: var(--dsw-alias-label-primary, #222); }
.dshx-keys dd { display: inline-flex; gap: 4px; margin: 0; flex: none; }
@keyframes dshx-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes dshx-rise { from { opacity: 0; transform: translateY(-8px) scale(.985); }
  to { opacity: 1; transform: none; } }
.dshx-overlay-root { display: contents; }
.dshx-overlay-root[data-motion="off"] *, .dshx-statusbar[data-motion="off"] *,
.dshx-overlay-root[data-motion="off"] { animation: none !important; transition: none !important; }
.dshx-statusbar[data-density="compact"] { gap: 6px; }
.dshx-statusbar[data-density="compact"] .dshx-sb-btn,
.dshx-statusbar[data-density="compact"] .dshx-sb-palette { height: 18px; padding: 0 5px; font-size: 10.5px; }
.dshx-statusbar[data-density="compact"] .dshx-sb-capsule { height: 16px; font-size: 10px; }
.dshx-overlay-root[data-density="compact"] .dshx-studio-section { padding: 9px 14px 11px; }
.dshx-overlay-root[data-density="compact"] .dshx-theme-preview { height: 58px; }

@media (max-width: 1080px) {
  .dshx-finder { width: 328px; }
  .dshx-sb-title { max-width: 190px; }
}
@media (max-width: 900px) {
  .dshx-finder { width: 100%; }
  .dshx-sb-label { display: none; }
  .dshx-sb-palette-label { display: none; }
  .dshx-pop { width: calc(100vw - 20px); }
  .dshx-drawer { height: 224px; }
  .dshx-fp-head, .dshx-fp-search, .dshx-fp-body { padding-left: 16px; padding-right: 16px; }
  .dshx-scrim { padding: 6vh 10px 20px; }
  .dshx-theme-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
  .dshx-theme-preview { height: 52px; }
}
@media (prefers-reduced-motion: reduce) {
  .dshx-dot[data-state="on"] { box-shadow: none; }
}

/* ── left column region ────────────────────────────────────────────── */
.dshx-side { position: relative; display: flex; flex-direction: column; gap: 9px;
  height: 100%; min-width: 0; padding: 9px 8px 6px; box-sizing: border-box;
  color: var(--dsw-alias-label-primary, #1f2329); font-family: inherit; }
.dshx-side-head { display: flex; align-items: center; gap: 4px; flex: none; height: 32px;
  padding: 0 2px; border: 0; border-bottom: .5px solid color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 6%, transparent);
  border-radius: 0; background: transparent; }
.dshx-side-head.is-searching { gap: 4px; }
.dshx-side-ws { display: flex; align-items: center; gap: 7px; flex: 1 1 auto; min-width: 0;
  height: 26px; padding: 0 6px; border: 0; border-radius: 7px; background: transparent;
  color: inherit; font: inherit; font-size: 12.5px; cursor: pointer; text-align: left;
  transition: background .14s ease; }
.dshx-side-mark { flex: none; display: inline-flex; align-items: center; justify-content: center;
  width: 18px; height: 18px; border-radius: 5px; font-size: 9.5px; font-weight: 700;
  letter-spacing: .02em; color: var(--dsw-alias-brand-primary, #6d8bff);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 16%, transparent); }
.dshx-side-ws-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 auto; }
.dshx-side-ws-sub { font-size: 10px; font-weight: 400; letter-spacing: .02em;
  color: var(--dsw-alias-label-tertiary, #6f7a89); }
.dshx-side-ws:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 6%, transparent); }
.dshx-side-ws-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; line-height: 1.1; }
.dshx-side-chevron { margin-left: 1px; flex: none; opacity: .4; display: inline-flex; }
.dshx-side-tool { flex: none; width: 26px; height: 26px; display: inline-flex; align-items: center;
  justify-content: center; border: 0; border-radius: 7px; background: transparent;
  color: var(--dsw-alias-label-secondary, #8f97a5); cursor: pointer; transition: background .12s ease, color .12s ease; }
.dshx-side-tool:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 8%, transparent);
  color: var(--dsw-alias-label-primary, #e6ebf2); }
.dshx-side-tool.is-on { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 16%, transparent);
  color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-side-icon-btn { flex: none; width: 26px; height: 26px; display: inline-flex; align-items: center;
  justify-content: center; border: 0; border-radius: 6px; background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; }
.dshx-side-icon-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-side-search { display: flex; align-items: center; gap: 7px; flex: none; height: 30px;
  padding: 0 6px; border: 0; border-radius: 0; background: transparent;
  color: var(--dsw-alias-label-tertiary, #6f7a89); font: inherit; font-size: 11.5px;
  cursor: text; text-align: left; transition: color .14s ease; }
.dshx-side-search:focus-within { color: var(--dsw-alias-label-primary, #1f2329);
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 4%, transparent); }
.dshx-side-search:focus-within .dshx-side-underline { transform: scaleX(1); }
.dshx-side-underline { position: absolute; left: 8px; right: 8px; bottom: 0; height: 1px;
  background: var(--dsw-alias-brand-primary, #6d8bff); transform: scaleX(0);
  transform-origin: left; transition: transform .18s ease; }
.dshx-side-search-input { flex: 1 1 auto; min-width: 0; border: 0; outline: none; padding: 0;
  background: transparent; color: inherit; font: inherit; font-size: 11.5px; letter-spacing: .01em; cursor: text; }
.dshx-side-search-inline { flex: 1 1 auto; height: 26px; padding: 0 8px; box-sizing: border-box;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28)); border-radius: 7px;
  background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.08)); font-size: 12.5px; }
.dshx-side-search-inline:focus { border-color: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-side-search-input::placeholder { color: var(--dsw-alias-label-tertiary, #6f7a89); font-weight: 400; }
.dshx-side-search-input::-webkit-search-cancel-button { display: none; }
.dshx-side-search-clear { display: inline-flex; align-items: center; justify-content: center;
  width: 16px; height: 16px; flex: none; border: 0; border-radius: 4px; padding: 0;
  background: transparent; color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; }
.dshx-side-search-clear:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-side-seg { display: flex; flex: none; gap: 2px; padding: 2px; border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.10)); }
.dshx-side-seg-btn { flex: 1 1 0; height: 21px; border: 0; border-radius: 5px; background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280); font: inherit; font-size: 11px; cursor: pointer; }
.dshx-side-seg-btn[aria-selected="true"] { background: var(--dsw-alias-bg-base, #fff);
  color: var(--dsw-alias-label-primary, #1f2329); box-shadow: 0 1px 2px rgba(10,12,16,.10); }
.dshx-side-list { flex: 1 1 auto; min-height: 0; overflow: auto; display: flex;
  flex-direction: column; gap: 1px; padding: 0 1px 2px; }
.dshx-side-group { display: flex; flex-direction: column; gap: 1px; }
.dshx-side-group + .dshx-side-group { margin-top: 6px; padding-top: 6px;
  border-top: .5px solid color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 6%, transparent); }
.dshx-side-group-title { display: flex; align-items: center; gap: 6px; width: 100%; height: 22px;
  padding: 0 8px; border: 0; border-radius: 6px; background: transparent; cursor: pointer;
  text-align: left; font-family: inherit; font-size: 9.5px; font-weight: 600; letter-spacing: .12em;
  text-transform: uppercase; color: var(--dsw-alias-label-tertiary, #6f7a89);
  transition: color .14s ease; }
.dshx-side-group-chevron, .dshx-side-group-count { display: none !important; }
.dshx-side-group-title:hover { background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.08));
  color: var(--dsw-alias-label-primary, #e6e8ee); }
.dshx-side-group-count { margin-left: auto; height: 15px; min-width: 15px; padding: 0 5px;
  display: inline-flex; align-items: center; justify-content: center; border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 7%, transparent); font-size: 9px;
  letter-spacing: 0; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary, #8f97a5); }
.dshx-side-group-chevron { display: inline-flex; flex: none; opacity: .7; transition: transform .14s ease; }
.dshx-side-group.is-collapsed .dshx-side-group-chevron { transform: rotate(-90deg); }
.dshx-side-row-wrap { position: relative; }
.dshx-side-row { position: relative; display: flex; align-items: center; gap: 8px; width: 100%;
  height: 30px; padding: 0 8px; border: 0; border-radius: 7px; background: transparent;
  color: var(--dsw-alias-label-primary, #e6e8ee); font: inherit; font-size: 12.5px; text-align: left;
  cursor: pointer; transition: background .12s ease; }
.dshx-side-row:hover { background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.10)); }
.dshx-side-row.is-active { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 13%, transparent);
  font-weight: 500; }
.dshx-side-row.is-active::before { content: ""; position: absolute; left: 0; top: 7px; bottom: 7px;
  width: 2px; border-radius: 0 2px 2px 0; background: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-side-row-title { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-side-row-time { flex: none; font-size: 10.5px; font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary, #6f7a89); transition: opacity .12s ease; }
.dshx-side-row-wrap:hover .dshx-side-row-time { opacity: 0; }
/* Session number: the "@n" handle for addressing another conversation. */
.dshx-num { flex: none; display: inline-flex; align-items: baseline; gap: 0;
  font-size: 10px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: .02em;
  color: var(--dsw-alias-label-tertiary, #6f7a89); transition: opacity .12s ease; }
.dshx-num-hash { font-size: 9px; opacity: .55; margin-right: .5px; }
.dshx-side-row.is-active .dshx-num { color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-side-row-wrap:hover .dshx-num { opacity: 0; }
.dshx-side-row-more { position: absolute; right: 4px; top: 4px; width: 22px; height: 22px;
  display: none; align-items: center; justify-content: center; padding: 0;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); border-radius: 6px;
  background: var(--dsw-alias-bg-overlay, #fff); color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 11px; line-height: 1; cursor: pointer; }
.dshx-side-row-wrap:hover .dshx-side-row-more, .dshx-side-row-more:focus-visible { display: inline-flex; }
.dshx-side-dot { flex: none; width: 6px; height: 6px; border-radius: 50%;
  background: var(--dsw-alias-border-l2, rgba(128,128,128,.5)); }
.dshx-side-dot[data-state="on"] { background: var(--dsw-alias-state-success-primary, #2f9e6e);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary, #2f9e6e) 22%, transparent);
  animation: dshx-pulse 1.8s ease-in-out infinite; }
.dshx-side-dot[data-state="unread"] { background: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-side-dot[data-state="pending"] { background: var(--dsw-alias-state-warn-primary, #d99a2b); }
@keyframes dshx-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .42; } }
.dshx-side-menu { position: absolute; z-index: 30; right: 6px; top: 30px; min-width: 184px;
  padding: 4px; border-radius: 8px; display: flex; flex-direction: column; gap: 1px;
  background: var(--dsw-alias-bg-overlay, #fff);
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.26));
  box-shadow: 0 12px 30px rgba(8,10,14,.20); animation: dshx-rise .12s var(--ease-out, ease-out); }
.dshx-side-menu-title { padding: 5px 8px 4px; font-size: 10.5px; letter-spacing: .06em;
  text-transform: uppercase; color: var(--dsw-alias-label-secondary, #8a919e);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-side-menu-row { display: flex; align-items: center; gap: 7px; width: 100%; height: 28px;
  padding: 0 8px; border: 0; border-radius: 5px; background: transparent; color: inherit;
  font: inherit; font-size: 12px; text-align: left; cursor: pointer; }
.dshx-side-menu-row:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); }
.dshx-side-menu-row.is-on { color: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-side-menu-text { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-side-menu-sub { flex: none; max-width: 96px; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #8a919e); }
.dshx-side-menu-sep { height: 1px; margin: 4px 4px; background: var(--dsw-alias-border-l1, rgba(128,128,128,.2)); }
.dshx-side-empty { padding: 14px 8px; font-size: 12px; color: var(--dsw-alias-label-secondary, #8a919e); }
.dshx-side-new { flex: none; display: flex; align-items: center; justify-content: center; gap: 6px;
  width: 100%; height: 31px; margin-top: 3px; border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28));
  border-radius: 8px; background: var(--dsw-alias-bg-layer-1, #f7f7f8);
  color: var(--dsw-alias-label-secondary, #6b7280); font: inherit; font-size: 12px; cursor: pointer;
  transition: background .12s ease, color .12s ease, border-color .12s ease; }
.dshx-side-new:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  border-color: var(--dsw-alias-border-l2, rgba(128,128,128,.42));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-side-new:active { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.18)); }
.dshx-side-new:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 1px; }
.dshx-side-foot { flex: none; display: flex; align-items: center; gap: 6px; padding: 6px 4px 1px;
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2));
  font-size: 11px; color: var(--dsw-alias-label-secondary, #8a919e); }
.dshx-side-foot-mark { display: inline-flex; color: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-side-foot-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-side-foot-tag { margin-left: auto; font-size: 9px; letter-spacing: .12em; opacity: .65; }
.dshx-side-notice { flex: none; margin: 0 1px; padding: 6px 8px; border-radius: 6px; font-size: 11px;
  color: var(--dsw-alias-state-error-primary, #d05555);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05555) 12%, transparent); }
.dshx-rename-input { width: 100%; height: 32px; padding: 0 10px; box-sizing: border-box;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.3)); border-radius: 7px;
  background: var(--dsw-alias-bg-layer-1, #f7f7f8); color: inherit; font: inherit; font-size: 13px; }
.dshx-rename-input:focus { outline: none; border-color: var(--dsw-alias-brand-primary, #4d6bfe);
  box-shadow: 0 0 0 3px var(--dsw-alias-bg-layer-2, rgba(77,107,254,.16)); }
.dshx-overlay-root[data-motion="off"] .dshx-side-menu,
.dshx-overlay-root[data-motion="off"] .dshx-side-dot { animation: none !important; }
.dshx-cv-lead { display: inline-flex; align-items: center; gap: 6px; height: 25px; max-width: 260px;
  padding: 0 8px; border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28));
  border-radius: 6px; background: var(--dsw-alias-bg-layer-1, #f7f7f8); color: inherit;
  font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-cv-lead:hover { border-color: var(--dsw-alias-border-l2, rgba(128,128,128,.42));
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.10)); }
.dshx-cv-lead-mark { display: inline-flex; flex: none; color: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-cv-lead-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  color: var(--dsw-alias-label-secondary, #6b7280); }
.dshx-cv-utils { display: inline-flex; align-items: center; gap: 2px; }
.dshx-cv-btn { width: 25px; height: 25px; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 6px; background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; }
.dshx-cv-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-cv-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 1px; }
.dshx-cv-lead-row { display: inline-flex; align-items: center; gap: 2px; }
.dshx-cv-lead-btn { width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; }
.dshx-cv-lead-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-cv-lead-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 1px; }
.dshx-cv-seg { display: inline-flex; align-items: center; gap: 1px; height: 23px; padding: 0 2px; margin-right: 2px;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28)); border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1, #f7f7f8); }
.dshx-cv-seg-btn { width: 20px; height: 19px; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; }
.dshx-cv-seg-btn:hover { color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-cv-seg-btn[data-on="true"] { color: var(--dsw-alias-brand-primary, #4d6bfe);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4d6bfe) 14%, transparent); }
.dshx-cv-seg-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 1px; }
/* ── prototype icon rail (lives in the patched layout frame) ───────── */
.mP3x-q_railCol { grid-area: 1 / 1; min-width: 0; overflow: hidden; display: flex; }
.dshx-rail { display: flex; flex-direction: column; align-items: center; gap: 3px;
  width: 52px; padding: 10px 0 12px; box-sizing: border-box;
  background: var(--dsw-specific-sidebar-fill, #f4f5f7);
  border-right: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.22)); }
.dshx-rail-btn { width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280);
  cursor: pointer; padding: 0; }
.dshx-rail-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-rail-btn[data-active="true"] { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-rail-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 1px; }
.dshx-rail-gap { flex: 1 1 auto; }
.dshx-rail-brand { width: 34px; height: 34px; margin-bottom: 7px; display: inline-flex;
  align-items: center; justify-content: center; color: var(--dsw-alias-brand-primary, #4d6bfe); }
/* Geometry pass: prototype 44 topbar + 52 docbar, 36px sidebar rows, compact chrome. */
.an3WzG_header {
  min-height: 96px !important;
  padding: 0 24px 0 20px !important;
  grid-template-rows: 44px 52px !important;
  align-items: center !important;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.22)) !important;
  font-family: "Segoe UI Variable Text", "Segoe UI", sans-serif !important;
}
.an3WzG_titleRow { min-height: 44px !important; }
.an3WzG_tabs {
  height: 52px !important; min-height: 52px !important; margin-top: 0 !important;
  padding-left: 0 !important; align-items: stretch !important; gap: 14px !important;
}
.an3WzG_titleCluster { font-family: "DSHX Montserrat", "Segoe UI Variable Text", "Segoe UI", sans-serif !important; }

/* sidebar: prototype keeps the identity in the rail, rows are 36px, section gap 8px */
.wtg9ga_logoRow { display: none !important; }
/* The shell reserves a footer pile under the column for its own settings row
   and account trigger. This bundle paints both in the rail and the status bar,
   so in every pane the shell leaves that pile empty — and the reserved 44px
   only stole height from the session list. Drop the reservation: an empty
   footer collapses to nothing, a footer the shell does fill still grows. */
.wtg9ga_footArea { min-height: 0 !important; }

/* the rail takes over the shell navigation, so the in-sidebar copies step aside */
.wtg9ga_panelList { display: none !important; }
.wtg9ga_brand { display: none !important; }
.wtg9ga_newSession { display: none !important; }
.wtg9ga_logoRow { min-height: 40px; }
.wtg9ga_regionArea { padding: 0 !important; flex: 1 1 auto; min-height: 0; display: flex; }
.wtg9ga_regionArea > * { flex: 1 1 auto; min-width: 0; }
.dshx-side { width: 100%; }
/* ── fidelity pass v2: prototype workbench proportions ───────────────── */
/* rail: brand at top, nav, then bottom cluster (studio + avatar) */
.dshx-rail { width: 44px !important; padding: 6px 0 8px !important; gap: 2px !important; }
.dshx-rail-brand { margin-bottom: 10px !important; width: 28px !important; height: 28px !important; }
.dshx-rail-btn { width: 30px !important; height: 30px !important; border-radius: 8px !important; }
/* The shell paints its account trigger position:fixed inside the collapsible
   sidebar, so it drifts into the caption strip and disappears entirely when
   the sidebar collapses. The rail owns the avatar now: the shell trigger is
   pulled out of the way and its face is mirrored into the rail's top seat. */
[class*="_5Qcc8a_root"] {
  display: none !important;
}
.dshx-rail-avatar {
  flex: none; width: 28px; height: 28px; margin: 0 0 4px; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 8px; overflow: hidden;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22));
  background: linear-gradient(160deg, rgba(109, 139, 255, .22), rgba(109, 139, 255, .06));
  color: var(--dsw-alias-label-secondary, #a3aab7);
  font: 600 11px/1 "Montserrat", "Segoe UI", sans-serif;
  cursor: pointer;
  -webkit-app-region: no-drag;
}
.dshx-rail-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dshx-rail-avatar:hover {
  color: var(--dsw-alias-label-primary, #e8ebf1);
  border-color: var(--dsw-alias-border-l2, rgba(128, 128, 128, .42));
}

/* sidebar: header/search/segments/rows feel like the prototype panel */

/* conversation header: 44 title bar + 52 docbar */
.an3WzG_header { padding: 0 22px 0 18px !important; }
.an3WzG_titleRow { padding: 0 !important; }
.an3WzG_crumbs { font-size: 12px !important; font-weight: 500 !important; letter-spacing: .005em; }
.an3WzG_crumbCurrent { color: var(--dsw-alias-label-primary, #e8ebf1) !important; }
.an3WzG_titleCluster { font-size: 14.5px !important; font-weight: 600 !important; letter-spacing: -.005em; }
.an3WzG_tabs { gap: 18px !important; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .16)); }
.an3WzG_tab { height: 51px !important; padding: 0 2px !important; font-size: 12.5px !important; letter-spacing: .01em; }
.an3WzG_tabActive { color: var(--dsw-alias-label-primary, #e8ebf1) !important; }
.an3WzG_tabActive::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px;
  background: var(--dsw-alias-brand-primary, #6d8bff); border-radius: 2px 2px 0 0;
}
.an3WzG_tab { position: relative; }

/* conversation prose: prototype column, type scale and turn rhythm */
.V4vHZW_column { width: 720px !important; max-width: min(720px, calc(100% - 96px)) !important; }
.V4vHZW_scroll { padding-top: 18px !important; }
.V4vHZW_column p, .V4vHZW_column li { font-size: 14.5px !important; line-height: 1.75 !important; }
.V4vHZW_column h1 { font-size: 21px !important; line-height: 1.35 !important; font-weight: 600 !important; letter-spacing: -.012em; }
.V4vHZW_column h2 { font-size: 17px !important; line-height: 1.4 !important; font-weight: 600 !important; }
.V4vHZW_column h3 { font-size: 15px !important; font-weight: 600 !important; }
.V4vHZW_column code { font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace !important; font-size: 12.6px !important; }
.V4vHZW_column pre { border-radius: 10px !important; }
.V4vHZW_runningContent { font-size: 12.5px !important; }

/* composer: one rounded card, prototype 296-ish dock metrics scaled to the column */
.GRgSLq_card {
  width: 720px !important; border-radius: 16px !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .26)) !important;
  background: var(--dsw-alias-bg-layer-1, #15181e) !important;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .28), inset 0 1px 0 rgba(255, 255, 255, .03) !important;
  padding: 8px 8px 4px !important;
}
.GRgSLq_scroll, .GRgSLq_grow, .GRgSLq_input { min-height: 40px !important; }
.GRgSLq_input { font-size: 14.5px !important; line-height: 1.6 !important; }
.GRgSLq_placeholder { font-size: 14px !important; }
.GRgSLq_row { height: 44px !important; }
.GRgSLq_primary {
  width: 34px !important; height: 34px !important; border-radius: 10px !important;
  background: var(--dsw-alias-brand-primary, #6d8bff) !important;
}
.GRgSLq_primary svg { color: var(--dsw-alias-bg-base, #0f1115) !important; }
.GRgSLq_modes, .GRgSLq_trigger { border-radius: 8px !important; }

/* statusbar: prototype capsule rhythm */
.dshx-sb-capsule { height: 19px !important; border-radius: 6px !important; font-size: 10.5px !important; }
.dshx-statusbar { font-size: 11px !important; }

/* left column: workspace file tree, rendered in place of the session list */
.dshx-side[data-pane="files"] .dshx-side-search,
.dshx-side[data-pane="files"] .dshx-side-seg,
.dshx-side[data-pane="files"] .dshx-side-list { display: none !important; }
.dshx-side[data-pane="skills"] .dshx-side-search,
.dshx-side[data-pane="skills"] .dshx-side-seg,
.dshx-side[data-pane="skills"] .dshx-side-list { display: none !important; }
.dshx-tree { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.dshx-tree-bar { flex: none; display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px; }
.dshx-tree-root {
  flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-size: 10px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
  color: var(--dsw-alias-label-secondary, #8f97a5);
}
.dshx-tree-body { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 1px 0 6px; display: flex;
  flex-direction: column; gap: 1px; }
.dshx-tree-row {
  position: relative; display: flex; align-items: center; gap: 6px; width: 100%; height: 30px;
  padding: 0 8px; border: 0; border-radius: 7px; background: transparent; text-align: left;
  cursor: pointer; color: var(--dsw-alias-label-primary, #e6e8ee); font: inherit; font-size: 12.5px;
  transition: background .12s ease;
}
.dshx-tree-row[data-depth="1"] { padding-left: 18px; }
.dshx-tree-row[data-depth="2"] { padding-left: 30px; }
.dshx-tree-row[data-depth="3"] { padding-left: 42px; }
.dshx-tree-row[data-depth="4"] { padding-left: 54px; }
.dshx-tree-row[data-depth="5"] { padding-left: 66px; }
.dshx-tree-row[data-depth="6"] { padding-left: 78px; }
.dshx-tree-row[data-depth="7"] { padding-left: 90px; }
.dshx-tree-row[data-depth="8"] { padding-left: 102px; }
.dshx-tree-row:hover { background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.10)); }
.dshx-tree-row.is-dir { font-weight: 500; }
.dshx-tree-row.is-on { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 13%, transparent); }
.dshx-tree-row.is-on::before { content: ""; position: absolute; left: 0; top: 6px; bottom: 6px;
  width: 2px; border-radius: 0 2px 2px 0; background: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-tree-caret {
  flex: none; width: 12px; display: inline-flex; align-items: center; justify-content: center;
  color: var(--dsw-alias-label-secondary, #8f97a5); transition: transform .14s ease;
}
.dshx-tree-icon { flex: none; display: inline-flex; color: var(--dsw-alias-label-secondary, #8f97a5); opacity: .9; }
.dshx-tree-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* docbar status chip: prototype status-chip next to the session title */
.dshx-status-chip {
  display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 9px; border-radius: 7px;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22));
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, .08));
  color: var(--dsw-alias-label-secondary, #a3aab7); font-size: 11px; white-space: nowrap;
}
.dshx-status-chip-dot {
  width: 6px; height: 6px; border-radius: 50%; flex: none;
  background: var(--dsw-alias-state-idle-primary, #7a8290);
}
.dshx-status-chip[data-tone="on"] { color: var(--dsw-alias-label-primary, #e8ebf1); border-color: var(--dsw-alias-border-l2, rgba(128, 128, 128, .4)); }
.dshx-status-chip[data-tone="on"] .dshx-status-chip-dot {
  background: var(--dsw-alias-state-success-primary, #3fcf8e);
  box-shadow: 0 0 0 2px rgba(63, 207, 142, .16);
  animation: dshx-pulse 1.9s ease-in-out infinite;
}
.dshx-status-chip[data-tone="warn"] .dshx-status-chip-dot { background: var(--dsw-alias-state-warn-primary, #e9b13f); }
.dshx-status-chip-label { line-height: 1; }

/* conversation cards: prototype user bubble, thinking block, tool card, completion chip */
._bubble_1sgyj_1 {
  padding: 11px 14px !important; border-radius: 14px !important; border-top-left-radius: 5px !important;
  background: var(--dsw-alias-bg-layer-1, #15181e) !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22)) !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, .18) !important;
  font-size: 14.5px !important; line-height: 1.65 !important;
}
.LOmM4q_userRow { margin-bottom: 22px !important; }
.hKdVjq_root {
  border-radius: 9px !important;
  background: var(--dsw-alias-bg-layer-1, #15181e) !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22)) !important;
}
.hKdVjq_root:hover { border-color: var(--dsw-alias-border-l2, rgba(128, 128, 128, .4)) !important; }
.hKdVjq_summary {
  font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace !important;
  font-size: 11.5px !important; color: var(--dsw-alias-label-primary, #e8ebf1) !important;
}
.hKdVjq_fileLink { color: var(--dsw-alias-brand-primary, #6d8bff) !important; font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace !important; font-size: 11.5px !important; }
.hKdVjq_diffAdded { color: var(--dsw-alias-state-success-primary, #3fcf8e) !important; }
.hKdVjq_diffRemoved { color: var(--dsw-alias-state-error-primary, #ff6b6b) !important; }

/* header: prototype rhythm — 44px tab strip on top, 52px document bar below */
.an3WzG_header > div:has(> .an3WzG_tabs) { display: contents !important; }
.an3WzG_header {
  grid-template-rows: 44px 52px !important;
  grid-template-columns: auto minmax(0, 1fr) !important;
  align-items: stretch !important;
  padding: 0 22px 0 18px !important;
}
.an3WzG_headerLeading { grid-row: 1; grid-column: 1; align-self: center; }
.an3WzG_tabs {
  grid-row: 1; grid-column: 2; margin: 0 !important; height: 44px !important;
  min-height: 0 !important; max-height: 44px !important;
  padding: 0 0 0 6px !important; align-items: center !important;
  border-top: 0 !important; border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .16)) !important;
}
.an3WzG_viewTabs { gap: 3px !important; height: 44px !important; align-items: center !important; }
.an3WzG_tab {
  height: 28px !important; min-height: 0 !important; max-height: 28px !important;
  padding: 0 10px !important; border-radius: 7px !important;
  border: .5px solid transparent !important; font-size: 12px !important; color: var(--dsw-alias-label-secondary, #a3aab7) !important;
}
.an3WzG_tab[data-active="true"], .an3WzG_tabActive {
  background: var(--dsw-alias-bg-layer-1, #15181e) !important;
  border-color: var(--dsw-alias-border-l1, rgba(128, 128, 128, .24)) !important;
  color: var(--dsw-alias-label-primary, #e8ebf1) !important;
}
.an3WzG_tabActive::after { display: none !important; }
.an3WzG_titleRow {
  grid-row: 2; grid-column: 1 / -1; min-height: 52px !important;
  align-items: center !important; padding: 0 !important;
}
.an3WzG_crumb { font-family: "DSHX Montserrat", "Segoe UI Variable Text", "Segoe UI", sans-serif !important; }
.an3WzG_headerUtilities { gap: 6px !important; }

/* status chip: prototype pill, tinted by accent while running */
.dshx-status-chip {
  height: 26px !important; padding: 0 10px !important; border-radius: 999px !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22)) !important;
  background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .08)) !important;
  color: var(--dsw-alias-label-secondary, #a3aab7) !important;
  gap: 7px !important;
}
.dshx-status-chip[data-tone="on"] {
  color: var(--dsw-alias-brand-primary, #6d8bff) !important;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 14%, transparent) !important;
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 38%, transparent) !important;
}
.dshx-status-chip[data-tone="on"] .dshx-status-chip-dot {
  background: var(--dsw-alias-brand-primary, #6d8bff) !important;
  box-shadow: none !important;
}
.dshx-status-chip[data-tone="idle"] .dshx-status-chip-dot { background: var(--dsw-alias-state-success-primary, #3fcf8e) !important; }
.dshx-status-chip[data-tone="warn"] {
  color: var(--dsw-alias-state-warn-primary, #e9b13f) !important;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #e9b13f) 14%, transparent) !important;
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #e9b13f) 36%, transparent) !important;
}

/* trace view: prototype workbench card rhythm */
.eciBTa_root { padding: 10px 22px 18px !important; }
.Wd4N7W_root {
  height: 32px !important; padding: 0 2px !important;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .16));
  margin-bottom: 8px !important;
}
.Wd4N7W_inner { gap: 6px !important; font-size: 11px !important; color: var(--dsw-alias-label-secondary, #a3aab7) !important; }
.Wd4N7W_action {
  height: 20px !important; padding: 0 7px !important; border-radius: 5px !important;
  border: .5px solid transparent !important; background: transparent !important;
  color: var(--dsw-alias-label-secondary, #a3aab7) !important; font-size: 11px !important;
}
.Wd4N7W_action:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .12)) !important;
  border-color: var(--dsw-alias-border-l1, rgba(128, 128, 128, .2)) !important;
  color: var(--dsw-alias-label-primary, #e8ebf1) !important;
}
.Wd4N7W_search {
  height: 24px !important; border-radius: 7px !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .2)) !important;
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, .06)) !important;
  padding: 0 8px !important;
}
.Wd4N7W_searchInput { font-size: 11.5px !important; }
.tzG23a_root {
  height: auto !important; min-height: 40px !important;
  margin: 6px 0 10px !important; padding: 6px 10px !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)) !important;
  border-radius: 9px !important;
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, .05)) !important;
}
.tzG23a_span {
  font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace !important;
  font-size: 9.5px !important; letter-spacing: .02em;
  color: var(--dsw-alias-label-secondary, #a3aab7) !important;
}
.xeixwq_event {
  min-height: 30px !important; height: auto !important; padding: 3px 0 !important;
  border-radius: 6px !important;
  font-size: 12px !important;
}
.xeixwq_eventInner {
  min-height: 24px !important; gap: 8px !important; padding: 2px 6px !important;
  border-radius: 6px !important;
}
.xeixwq_eventInner:hover { background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .09)) !important; }
.xeixwq_kindSlot { width: 68px !important; flex: none !important; }
.xeixwq_kindTag {
  height: 17px !important; padding: 0 6px !important; border-radius: 4px !important;
  font-size: 10px !important; letter-spacing: .01em; gap: 4px !important;
}
.xeixwq_kindTagLabel { font-size: 10px !important; }
.xeixwq_content { font-size: 12px !important; line-height: 1.5 !important; min-width: 0 !important; overflow: hidden !important; }
.xeixwq_contentText { font-size: 12px !important; }
.xeixwq_toolCallNameTypeface,
.xeixwq_toolCallPayload,
.xeixwq_resultRequest,
.xeixwq_inlineResultText {
  font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace !important;
  font-size: 11px !important;
}
.xeixwq_toolCallPayload {
  flex: 1 1 auto !important; min-width: 0 !important; max-width: 100% !important;
  overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;
}
.xeixwq_resultPreview { font-size: 11px !important; }
.xeixwq_arrow { color: var(--dsw-alias-label-secondary, #a3aab7) !important; opacity: .7; }
.hNGZaa_pill {
  height: 22px !important; padding: 0 10px !important; border-radius: 999px !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .2)) !important;
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, .05)) !important;
  font-size: 10.5px !important;
}
.hNGZaa_label { font-size: 10.5px !important; }
.hNGZaa_sep { opacity: .5; }


/* embedded view slot (conversation.view) */
[data-slot="conversation.view"] > div { background: var(--dsw-alias-bg-base, #0f1115); }
/* Only an embedded web view contains an <iframe>. Without the :has(iframe)
   guard these rules also hit the chat view's sticky turn-navigator slot
   (height 0) and its buttons: the slot inflated into a 51px pale band, and
   every turn mark was painted as a 26px pill, hiding the built-in ticks. */
[data-slot="conversation.view"] > div:has(iframe) > div:first-child {
  min-height: 40px !important;
  padding: 5px 12px !important;
  gap: 8px !important;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .2)) !important;
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, .05)) !important;
}
[data-slot="conversation.view"] > div:has(iframe) > div:first-child button {
  height: 26px !important;
  padding: 0 12px !important;
  border-radius: 7px !important;
  border: .5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, .28)) !important;
  background: var(--dsw-alias-bg-base, #0f1115) !important;
  color: var(--dsw-alias-label-secondary, #a3aab7) !important;
  font-size: 11.5px !important;
  font-family: inherit !important;
  line-height: 1 !important;
}
[data-slot="conversation.view"] > div:has(iframe) > div:first-child button:hover {
  color: var(--dsw-alias-label-primary, #e8ebf1) !important;
  border-color: var(--dsw-alias-border-l2, rgba(128, 128, 128, .34)) !important;
}
[data-slot="conversation.view"] iframe {
  border: 0 !important;
  display: block;
  width: 100% !important;
  height: 100% !important;
  background: var(--dsw-alias-bg-base, #0f1115);
}
/* files pane: project / changes segmented view */
.dshx-files { display: flex; flex-direction: column; min-height: 0; flex: 1 1 auto; }
.dshx-files-seg {
  display: flex; gap: 2px; margin: 0 0 8px; padding: 2px; border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .14));
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l1, rgba(128, 128, 128, .2));
}
.dshx-files-seg button {
  flex: 1 1 0; height: 24px; padding: 0 10px; border: 0; border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-secondary, #9aa2b0);
  font-size: 11.5px; font-family: inherit; line-height: 1; cursor: pointer;
  transition: background .13s ease, color .13s ease, box-shadow .13s ease;
}
.dshx-files-seg button.is-on {
  background: var(--dsw-alias-bg-overlay, #fff); color: var(--dsw-alias-label-primary, #e6e8ee);
  box-shadow: 0 .5px 2px rgba(0, 0, 0, .18), inset 0 0 0 .5px var(--dsw-alias-border-l2, rgba(128, 128, 128, .26));
}
.dshx-git { display: flex; flex-direction: column; min-height: 0; flex: 1 1 auto; }
.dshx-git-bar { display: flex; align-items: center; gap: 6px; padding: 2px 8px 6px; min-height: 24px; }
.dshx-git-repo {
  flex: 1 1 auto; min-width: 0; font-size: 9.5px; letter-spacing: .06em; text-transform: uppercase;
  color: var(--dsw-alias-label-secondary, #a3aab7); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.dshx-git-branch {
  flex: none; max-width: 88px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-family: "Cascadia Code", Consolas, monospace; font-size: 9.5px;
  color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .8;
}
.dshx-git-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 0 6px 8px; }
.dshx-git-row {
  display: flex; align-items: center; gap: 8px; width: 100%; height: 30px; padding: 0 6px;
  border: 0; border-radius: 5px; background: transparent; cursor: pointer; text-align: left;
  color: var(--dsw-alias-label-primary, #e8ebf1);
}
.dshx-git-row:hover { background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .12)); }
.dshx-git-status {
  flex: none; width: 16px; height: 16px; border-radius: 4px;
  display: inline-flex; align-items: center; justify-content: center;
  font-family: "Cascadia Code", Consolas, monospace; font-size: 9.5px; font-weight: 600;
}
.dshx-git-M { color: var(--dsw-alias-state-warn-primary, #e9b13f); background: rgba(233, 177, 63, .14); }
.dshx-git-A, .dshx-git-U { color: var(--dsw-alias-state-success-primary, #3fcf8e); background: rgba(63, 207, 142, .14); }
.dshx-git-D { color: var(--dsw-alias-state-error-primary, #ff6b6b); background: rgba(255, 107, 107, .14); }
.dshx-git-R { color: var(--dsw-alias-brand-primary, #6d8bff); background: rgba(109, 139, 255, .14); }
.dshx-git-copy { display: flex; flex-direction: column; min-width: 0; gap: 1px; }
.dshx-git-name { font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-git-dir {
  font-size: 10px; color: var(--dsw-alias-label-secondary, #a3aab7);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.dshx-side-empty-sub { margin-top: 4px; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #a3aab7); line-height: 1.5; }
/* unified diff inside the preview drawer */
.dshx-pv-diffstat { display: inline-flex; gap: 8px; margin-left: 6px; font-family: "Cascadia Code", Consolas, monospace; font-size: 10.5px; }
.dshx-pv-diffstat .is-add { color: var(--dsw-alias-state-success-primary, #3fcf8e); }
.dshx-pv-diffstat .is-del { color: var(--dsw-alias-state-error-primary, #ff6b6b); }
.dshx-diff { font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace; font-size: 11.5px; line-height: 1.6; }
.dshx-diff-row { display: flex; gap: 8px; padding: 0 8px; white-space: pre; }
.dshx-diff-mark { flex: none; width: 8px; color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .7; }
.dshx-diff-text { flex: 1 1 auto; min-width: 0; overflow-x: auto; }
.dshx-diff-row.is-add { background: rgba(63, 207, 142, .10); }
.dshx-diff-row.is-add .dshx-diff-mark { color: var(--dsw-alias-state-success-primary, #3fcf8e); opacity: 1; }
.dshx-diff-row.is-del { background: rgba(255, 107, 107, .10); }
.dshx-diff-row.is-del .dshx-diff-mark { color: var(--dsw-alias-state-error-primary, #ff6b6b); opacity: 1; }
.dshx-diff-row.is-hunk {
  color: var(--dsw-alias-brand-primary, #6d8bff); background: rgba(109, 139, 255, .08);
  padding-top: 4px; padding-bottom: 4px; margin-top: 4px;
}
.dshx-diff-row.is-meta { color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .8; }
.dshx-diff-empty {
  padding: 14px 12px; display: flex; flex-direction: column; align-items: flex-start; gap: 10px;
  font-size: 11.5px; color: var(--dsw-alias-label-secondary, #a3aab7);
}
.dshx-diff-open { height: 26px !important; padding: 0 10px !important; }

/* workbench pages: plugins / automations */
.dshx-page { height: 100%; min-height: 0; overflow: auto; background: var(--dsw-alias-bg-base, #0f1115); }
.dshx-page-inner { max-width: 1000px; margin: 0 auto; padding: 26px 30px 56px; display: flex; flex-direction: column; gap: 16px; animation: dshx-page-in 220ms cubic-bezier(.16, 1, .3, 1) both; }
@keyframes dshx-page-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
[data-motion="off"] .dshx-page-inner { animation: none !important; }
.dshx-page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; }
.dshx-page-copy { min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.dshx-page-title { margin: 0; font-family: "DSHX Montserrat", "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif; font-size: 18px; line-height: 1.25; font-weight: 600; letter-spacing: -0.01em; color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-page-meta { margin: 0; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-actions { display: flex; align-items: center; gap: 6px; flex: none; }
.dshx-pbtn { height: 27px !important; padding: 0 11px !important; border-radius: 7px !important; font-size: 11.5px !important; }
.dshx-btn.dshx-btn-primary { background: var(--dsw-alias-brand-primary, #6d8bff); border-color: transparent; color: #0b0d12; }
.dshx-page-notice { padding: 7px 11px; border-radius: 7px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); background: var(--dsw-alias-bg-layer-1, #15181e); font-size: 11.5px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-filter { display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 9px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); border-radius: 7px; background: var(--dsw-alias-bg-layer-1, #15181e); color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-filter:focus-within { border-color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-page-filter-input { flex: 1 1 auto; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; color: var(--dsw-alias-label-primary, #e8ebf1); font: inherit; font-size: 12px; }
.dshx-page-filter-input::placeholder { color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .8; }
.dshx-page-filter-input::-webkit-search-cancel-button { display: none; }
.dshx-page-filter-clear { flex: none; width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary, #a3aab7); cursor: pointer; }
.dshx-page-filter-clear:hover { background: var(--dsw-alias-bg-layer-2, #1b1f27); color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-page-sec { display: flex; flex-direction: column; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); border-radius: 10px; background: var(--dsw-alias-bg-layer-1, #15181e); overflow: hidden; }
.dshx-page-sec-head { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px; border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); }
.dshx-page-sec-title { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-sec-count { min-width: 17px; height: 17px; padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2, #1b1f27); font-size: 10px; line-height: 17px; text-align: center; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-empty { padding: 26px 14px; text-align: center; font-size: 11.5px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-prow { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.06)); min-height: 46px; }
.dshx-prow:first-child { border-top: 0; }
.dshx-prow:hover { background: var(--dsw-alias-bg-layer-2, #1b1f27); }
.dshx-prow-icon { width: 26px; height: 26px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 7px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); background: var(--dsw-alias-bg-layer-2, #1b1f27); font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-prow-copy { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dshx-prow-title { font-size: 12.5px; font-weight: 500; color: var(--dsw-alias-label-primary, #e8ebf1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshx-prow-meta { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #a3aab7); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshx-prow-time { font-family: var(--font-mono, "Cascadia Code", Consolas, monospace); font-size: 10px; color: var(--dsw-alias-label-secondary, #a3aab7); flex: none; }
.dshx-chip { flex: none; height: 19px; padding: 0 8px; border-radius: 999px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.12)); font-size: 10px; line-height: 18px; color: var(--dsw-alias-label-secondary, #a3aab7); background: transparent; }
.dshx-chip[data-tone="ok"] { color: var(--dsw-alias-state-success-primary, #3fcf8e); border-color: rgba(63,207,142,.32); background: rgba(63,207,142,.12); }
.dshx-chip[data-tone="warn"] { color: var(--dsw-alias-state-warn-primary, #e9b13f); border-color: rgba(233,177,63,.32); background: rgba(233,177,63,.12); }
.dshx-chip[data-tone="err"] { color: var(--dsw-alias-state-error-primary, #ff6b6b); border-color: rgba(255,107,107,.32); background: rgba(255,107,107,.12); }
.dshx-chip[data-tone="on"] { color: var(--dsw-alias-brand-primary, #6d8bff); border-color: rgba(109,139,255,.36); background: rgba(109,139,255,.14); }
.dshx-pswitch { flex: none; position: relative; width: 32px; height: 18px; padding: 0; border-radius: 999px; border: .5px solid var(--dsw-alias-border-l2, rgba(232,235,241,.18)); background: var(--dsw-alias-bg-layer-2, #1b1f27); cursor: pointer; transition: background .16s ease, border-color .16s ease; }
.dshx-pswitch[aria-checked="true"] { background: var(--dsw-alias-brand-primary, #6d8bff); border-color: transparent; }
.dshx-pswitch:disabled { opacity: .45; cursor: default; }
.dshx-pswitch-knob { position: absolute; top: 2px; left: 2px; width: 13px; height: 13px; border-radius: 50%; background: var(--dsw-alias-label-secondary, #a3aab7); transition: transform .16s ease, background .16s ease; }
.dshx-pswitch[aria-checked="true"] .dshx-pswitch-knob { transform: translateX(14px); background: #0b0d12; }
.dshx-sdot { width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--dsw-alias-state-idle-primary, #7a8290); }
.dshx-sdot[data-state="active"] { background: var(--dsw-alias-state-success-primary, #3fcf8e); box-shadow: 0 0 0 3px rgba(63,207,142,.14); }
.dshx-sdot[data-state="paused"] { background: var(--dsw-alias-state-warn-primary, #e9b13f); }
.dshx-sdot[data-state="ended"] { background: var(--dsw-alias-state-idle-primary, #7a8290); }

/* inline file search + sidebar panes (prototype keeps lists in the left column) */
.dshx-files-search { display: flex; align-items: center; gap: 8px; height: 30px;
  margin: 0 0 8px; padding: 0 9px; border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24));
  border-radius: 8px; background: var(--dsw-alias-bg-layer-1, #f7f7f8);
  color: var(--dsw-alias-label-secondary, #6b7280); }
.dshx-files-search:focus-within { border-color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-files-search-input { flex: 1 1 auto; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; color: var(--dsw-alias-label-primary, #e8ebf1); font: inherit; font-size: 11.5px; }
.dshx-files-search-input::placeholder { color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .8; }
.dshx-files-search-input::-webkit-search-cancel-button { display: none; }
.dshx-files-search-clear { flex: none; width: 19px; height: 19px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-secondary, #a3aab7); cursor: pointer; }
.dshx-files-search-clear:hover { background: var(--dsw-alias-bg-layer-2, #1b1f27); color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-fs { flex: 1 1 auto; min-height: 0; overflow: auto; display: flex; flex-direction: column; gap: 5px; padding: 2px 0 6px; }
.dshx-fs-sec { display: flex; flex-direction: column; }
.dshx-fs-sec-title { padding: 6px 8px 4px; font-size: 9.5px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-fs-row { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 32px; padding: 4px 8px; border: 0; border-radius: 6px; background: transparent; color: inherit; text-align: left; cursor: pointer; font: inherit; }
.dshx-fs-row:hover { background: var(--dsw-alias-bg-layer-1, #15181e); }
.dshx-fs-row.is-on { background: var(--dsw-alias-bg-layer-2, #1b1f27); box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-fs-icon { flex: none; display: flex; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-fs-badge { width: 20px; height: 20px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 5px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); background: var(--dsw-alias-bg-layer-1, #15181e); font-size: 10px; font-weight: 600; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-fs-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 auto; }
.dshx-fs-name { font-size: 12px; line-height: 1.35; color: var(--dsw-alias-label-primary, #e8ebf1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshx-fs-path, .dshx-fs-snippet { font-size: 10px; line-height: 1.4; color: var(--dsw-alias-label-secondary, #a3aab7); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshx-fs-state { width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--dsw-alias-state-idle-primary, #7a8290); }
.dshx-fs-state[data-tone="ok"] { background: var(--dsw-alias-state-success-primary, #3fcf8e); }
.dshx-fs-state[data-tone="warn"] { background: var(--dsw-alias-state-warn-primary, #e9b13f); }
.dshx-fs-state[data-tone="err"] { background: var(--dsw-alias-state-error-primary, #ff6b6b); }
.dshx-fs-state[data-tone="on"] { background: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-side-pane { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 6px; padding: 0 8px 6px; }
.dshx-side-pane-head { display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 2px; }
.dshx-side-pane-title { flex: 1 1 auto; min-width: 0; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-primary, #e8ebf1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshx-side-pane-count { font-size: 10px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-fs-note { padding: 8px 8px 12px; font-size: 10px; line-height: 1.5; color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .85; }
[data-pane="plugins"] .dshx-side-head, [data-pane="plugins"] .dshx-side-search, [data-pane="plugins"] .dshx-side-seg, [data-pane="plugins"] .dshx-side-list,
[data-pane="automations"] .dshx-side-head, [data-pane="automations"] .dshx-side-search, [data-pane="automations"] .dshx-side-seg, [data-pane="automations"] .dshx-side-list { display: none !important; }
[data-pane="skills"] .dshx-side-head, [data-pane="skills"] .dshx-side-search, [data-pane="skills"] .dshx-side-seg, [data-pane="skills"] .dshx-side-list { display: none !important; }

/* account row sits above the settings entry; the rail avatar took its place */
/* 1.9.0 account: the shipped settings launcher takes over the rail's top seat —
   the one the workbench glyph used to own. The slot lives outside the patched
   rail, so the button is a fixed overlay at the glyph's box (the client writes
   --dshx-account-top from the rail's top edge); the built-in glyph retires and
   the first nav entry reserves the seat. */
.dshx-rail > .dshx-rail-brand { display: none !important; }
[data-slot="settings.launcher"] > div {
  position: fixed; left: var(--dshx-account-left, 0px); top: var(--dshx-account-top, 48px); width: 52px; z-index: 45;
  display: flex; justify-content: center; padding: 0;
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"] {
  display: flex; align-items: center; justify-content: center;
  width: 34px; height: 34px; padding: 0; border: 0; border-radius: 9px;
  background: transparent; color: var(--dsw-alias-label-secondary, #a3aab7);
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"]:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-primary, #e8ebf1);
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"][aria-expanded="true"] {
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"] span[class*="_avatar"] {
  width: 30px; height: 30px; border-radius: 9px; overflow: hidden; display: flex; flex: none;
  box-shadow: 0 0 0 .5px var(--dsw-alias-border-l1, rgba(128,128,128,.28));
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"] span[class*="_avatar"] img {
  width: 100%; height: 100%; object-fit: cover;
  /* the shipped avatar module hard-codes border-radius:50% on the <img>; the
     rounded-square seat mirrors it on the photo itself, not just the box */
  border-radius: 9px;
  corner-shape: round;
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"] span[class*="_label"] { display: none; }
/* The shipped account popover prefers side:"top" (it opens upwards from the
   bottom rail seat). The seat now lives at the rail top, where the placement
   hook can only clamp: it would pin the panel over the brand and the button
   itself. Park the decorated account menu just below the seat instead. */
[role="menu"][data-dshx-account-list] {
  top: var(--dshx-menu-top, calc(var(--dshx-account-top, 48px) + 38px)) !important;
  bottom: auto !important;
  left: var(--dshx-menu-left, calc(var(--dshx-account-left, 0px) + 8px)) !important;
}
/* the overlaid account seat is 34px tall: the first nav entry follows it at
   the same 2px rhythm as the rest of the stack */
/* the avatar is the rail's first seat now, so the nav entries follow it down
   with the same 2px rhythm as the rest of the stack */
.dshx-rail > .dshx-rail-btn:first-of-type { margin-top: 0 !important; }
/* 1.9.3: the rail renders all four entries itself — the plan entry stays. */
.dshx-rail > .dshx-rail-btn[aria-label="搜索"], .dshx-rail > .dshx-rail-btn[aria-label="Search"] { display: none !important; }
/* The rail highlights exactly the sidebar section in view. The built-in rail
   lights a button when its panel is the active main panel, but the content tab
   and the sidebar section are separate axes now (a detail tab can stay open
   while the files pane is shown), so neutralise data-active first and light the
   entry that matches the pane. */
html[data-dshx-pane] .dshx-rail > .dshx-rail-btn[data-active="true"] {
  background: transparent;
  color: var(--dsw-alias-label-secondary, #a3aab7);
}
html[data-dshx-pane="files"] .dshx-rail > .dshx-rail-btn[aria-label="文件"],
html[data-dshx-pane="files"] .dshx-rail > .dshx-rail-btn[aria-label="Files"],
html[data-dshx-pane="sessions"] .dshx-rail > .dshx-rail-btn[aria-label="会话"],
html[data-dshx-pane="sessions"] .dshx-rail > .dshx-rail-btn[aria-label="Sessions"],
html[data-dshx-pane="plugins"] .dshx-rail > .dshx-rail-btn[aria-label="插件"],
html[data-dshx-pane="plugins"] .dshx-rail > .dshx-rail-btn[aria-label="Plugins"],
html[data-dshx-pane="automations"] .dshx-rail > .dshx-rail-btn[aria-label="自动化"],
html[data-dshx-pane="automations"] .dshx-rail > .dshx-rail-btn[aria-label="Automation"] {
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-brand-primary, #4d6bfe);
}

/* 1.9.3 — the rail belongs to the plugin now. It floats over the frame's left
   edge, and the frame reserves the same 44px gutter so the sidebar, the centre
   panel and the bottom bar keep the prototype geometry. The attribute-based
   frame/bottom selectors are hash-proof: a later app build that renames the CSS
   modules still gets the reservation. */
.dshx-rail {
  position: fixed;
  left: 0;
  top: var(--dsh-windows-titlebar-height, 0px);
  bottom: 26px;
  height: auto;
  z-index: 40;
}
.dshx-rail > .dshx-rail-btn { -webkit-app-region: no-drag; }
[class*="frame"]:has(> [data-shell-bottom]) { padding-left: 44px !important; }
[data-shell-bottom] { position: relative !important; left: -44px !important; width: calc(100% + 44px) !important; }
[class*="frame"][data-sidebar-drawer] { padding-left: 0 !important; }
[class*="frame"][data-sidebar-drawer] .dshx-rail { display: none !important; }
[class*="frame"][data-sidebar-drawer] [data-shell-bottom] { left: 0 !important; width: 100% !important; }

/* detail pages: key/value rows */
.dshx-kv { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 12px; padding: 9px 12px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.06)); font-size: 12px; }
.dshx-kv:first-child { border-top: 0; }
.dshx-kv-k { font-size: 11px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-kv-v { min-width: 0; display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-primary, #e8ebf1); word-break: break-word; }
.dshx-page-note { padding: 10px 12px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.06)); font-size: 11px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-prompt { margin: 0; padding: 12px; white-space: pre-wrap; word-break: break-word; font-family: var(--font-mono, "Cascadia Code", Consolas, monospace); font-size: 11.5px; line-height: 1.65; color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-page-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
.dshx-page-empty-icon { display: flex; margin-bottom: 6px; color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .7; }
/* automation form */
.dshx-form-row { display: flex; flex-direction: column; gap: 6px; padding: 10px 14px; }
.dshx-form-label { font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-form-input, .dshx-form-textarea { width: 100%; box-sizing: border-box; padding: 7px 9px; border-radius: 6px;
  border: .5px solid var(--dsw-alias-border-l2, rgba(232,235,241,.18)); background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.10));
  color: var(--dsw-alias-label-primary, #e8ebf1); font: inherit; font-size: 12px; }
.dshx-form-input:focus-visible, .dshx-form-textarea:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-form-textarea { resize: vertical; min-height: 96px; line-height: 1.6; font-family: var(--font-mono, "Cascadia Code", Consolas, monospace); }
.dshx-form-inline { display: flex; align-items: center; gap: 8px; }
.dshx-form-inline .dshx-form-input { flex: 1 1 auto; }
.dshx-form-inline .dshx-form-input[type="number"], .dshx-form-inline .dshx-form-input[type="time"] { flex: 0 0 128px; }
.dshx-form-hint { margin: 0; padding: 2px 14px 12px; font-size: 11px; line-height: 1.5; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-form-error { margin: 10px 14px 0; padding: 8px 10px; border-radius: 6px; font-size: 11.5px; line-height: 1.5;
  color: var(--dsw-alias-state-error-primary, #d05555); background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05555) 12%, transparent); }
.dshx-form-foot { display: flex; align-items: center; gap: 8px; width: 100%; }
.dshx-form-spacer { flex: 1 1 auto; }
.dshx-form-danger { background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05555) 16%, transparent);
  color: var(--dsw-alias-state-error-primary, #d05555); }
/* plugin install dialog */
.dshx-install-spec { font-family: var(--font-mono, "Cascadia Code", Consolas, monospace); font-size: 11.5px; }
.dshx-install-result, .dshx-install-block { margin: 4px 14px 10px; padding: 10px 12px; border-radius: 8px;
  border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.10));
  background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.07)); }
.dshx-install-result-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; font-weight: 600;
  color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-install-badge { flex: none; padding: 1px 6px; border-radius: 999px; font-size: 10px; font-weight: 500;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.12)); }
.dshx-install-desc { margin-top: 6px; font-size: 11px; line-height: 1.55; color: var(--dsw-alias-label-secondary, #a3aab7);
  word-break: break-word; }
.dshx-install-status { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px;
  color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-install-log-wrap { margin-top: 8px; border-radius: 6px; overflow: hidden;
  border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.10));
  background: var(--dsw-alias-bg-layer-2, rgba(0,0,0,.18)); }
.dshx-install-log { margin: 0; padding: 8px 10px; min-height: 42px; max-height: 208px; overflow: auto;
  white-space: pre-wrap; word-break: break-all; font-family: var(--font-mono, "Cascadia Code", Consolas, monospace);
  font-size: 11px; line-height: 1.55; color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-install-diagnostic { margin-top: 8px; max-height: 150px; border-radius: 6px;
  border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.10));
  background: var(--dsw-alias-bg-layer-2, rgba(0,0,0,.18)); }
.dshx-install-builds { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; margin-top: 10px; }
.dshx-install-build { display: flex; align-items: center; gap: 8px; font-size: 11.5px;
  font-family: var(--font-mono, "Cascadia Code", Consolas, monospace);
  color: var(--dsw-alias-label-primary, #e8ebf1); cursor: pointer; }

/* plugin list sort + match highlight */
.dshx-side-sort { flex: none; height: 20px; padding: 0 4px; border: 0; border-radius: 5px; font-size: 10px;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-hl { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 30%, transparent); color: inherit;
  border-radius: 2px; padding: 0 1px; }
/* 1.4.4 conversation fidelity: diff cards, attachments */
/* composer status row: rate / cache-hit / context / reasoning effort. The row
   is the shipped conversation.composer.dock list slot; the built-in pills and
   ring meter stay hidden and .dshx-cs renders the same readings as chips. */
[data-composer-dock] { display: flex !important; align-items: center; justify-content: center;
  min-height: 26px !important; padding-top: 5px !important; }
/* hide the shipped ActivityPill / UsagePill and the built-in ring meter; .dshx-cs
   renders the same readings with the prototype's own chip styling. */
[data-composer-dock] [data-composer-stat] { display: none !important; }
[data-composer-dock] .A6Bq1a_root { display: none !important; }
/* composer chrome: detail icons on top, effort + native actions on the bottom row */
.dshx-cm-host { display: contents; }
.dshx-cm-host-top { position: fixed; z-index: 24; height: 32px; display: block; box-sizing: border-box;
  pointer-events: none; }
.dshx-cm-host-top > * { pointer-events: auto; }
.dshx-cm-host-top.is-inline { position: static; height: auto; width: auto; }
.dshx-cm-host-top.is-inline .dshx-cm-bar { height: 26px; padding: 0 2px; }
.dshx-cm-bar { display: flex; align-items: center; justify-content: flex-start; gap: 1px; height: 30px; width: auto; margin: 0;
  padding: 0 6px 0 2px; border-radius: 9px; }
[data-dshx-cm-inner] { padding-top: 6px !important; }
[data-dshx-cm-card="on"] { position: relative !important;
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #15181e) 82%, transparent) !important; background-image: none !important;
  border-color: transparent !important; box-shadow: none !important;
  -webkit-backdrop-filter: blur(18px) saturate(1.2) !important; backdrop-filter: blur(18px) saturate(1.2) !important; }
[data-dshx-cm-shell="on"] { background: transparent !important; background-image: none !important; border-color: transparent !important;
  box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
[data-dshx-cm-card="on"]::before, [data-dshx-cm-card="on"]::after,
[data-dshx-cm-shell="on"]::before, [data-dshx-cm-shell="on"]::after { background: transparent !important; }
/* The seat keeps its own fade; the scroller must not be padded, or the seat
   (absolutely positioned at its bottom) gets pushed up into mid-column. */
/* Only the input card carries a surface: the seat stays fully transparent so
   no band is painted across the bottom of the conversation column. */
[class*="composerSeat"] { background: transparent !important; background-image: none !important; box-shadow: none !important; }
.dshx-cm-tools { display: flex; align-items: center; gap: 1px; }
.dshx-cm-popwrap { position: relative; display: inline-flex; }
.dshx-cm-btn { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px;
  padding: 0; border: 0; border-radius: 7px; background: transparent; cursor: pointer;
  color: var(--dsw-alias-label-tertiary, #8b93a1); -webkit-app-region: no-drag; }
.dshx-cm-btn:hover, .dshx-cm-btn.is-on { color: var(--dsw-alias-label-primary, #e8ebf1);
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
.dshx-cm-btn:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-cm-popwrap .dshx-cs-pop { left: 0; transform: none; }
.dshx-cm-pill { position: fixed; left: 50%; bottom: 62px; transform: translateX(-50%); z-index: 44;
  display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 14px 0 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 34%, transparent);
  border-radius: 999px; cursor: pointer; font: inherit; font-size: 12px; font-weight: 500;
  color: var(--dsw-alias-label-primary, #e8ebf1);
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #15181e) 88%, transparent);
  backdrop-filter: blur(18px) saturate(1.2); box-shadow: 0 10px 26px rgba(0,0,0,.42);
  -webkit-app-region: no-drag; }
.dshx-cm-pill:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 62%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #15181e) 82%, transparent); }
.dshx-cm-pill:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 2px; }
html[data-dshx-cmin="on"] [class*="composerSeat"] { opacity: 0 !important; visibility: hidden !important;
  pointer-events: none !important; }
html[data-dshx-cmin="on"] [data-composer-dock] { opacity: 0 !important; pointer-events: none !important; }
/* the tool row (context / rate / cache + collapse) is painted outside the
   card, so collapsing the composer has to hide it explicitly */
html[data-dshx-cmin="on"] .dshx-cm-host-top { display: none !important; }
.dshx-cs-holder { display: inline-flex; align-items: center; flex: none; margin: 0 2px; }
.dshx-cs-inrow { min-height: 26px; height: 26px; padding: 0; gap: 4px; }
.dshx-cs-inrow .dshx-cs-item { height: 26px; border-color: transparent; background: transparent; }
.dshx-cs-inrow .dshx-cs-item:hover { border-color: transparent; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
.dshx-cs-inrow .dshx-cs-info { width: 26px; height: 26px; }
/* "@12" routing chip: the composer is addressing another conversation. */
.dshx-cs-route { display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 8px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 42%, transparent);
  border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 14%, transparent);
  color: var(--dsw-alias-brand-primary, #6d8bff); font-size: 11.5px; font-weight: 600;
  font-variant-numeric: tabular-nums; white-space: nowrap; }
.dshx-cs-route.is-missing { border-color: var(--dsw-alias-border-l1, rgba(128,128,128,.3));
  background: color-mix(in srgb, var(--dsw-alias-label-tertiary, #8b93a1) 14%, transparent);
  color: var(--dsw-alias-label-tertiary, #8b93a1); }
.dshx-cs-marker { display: none; }
/* composer: the shell's own fade behind the input is what keeps messages from
   bleeding into it — overriding it made the text show through the input area,
   so only the pseudo layers are neutralised here. */
[class*="composerSeat"]::before, [class*="composerSeat"]::after {
  background-image: none !important; box-shadow: none !important; }
[class*="composerStack"] { background: transparent !important; background-image: none !important; }
[data-composer-dock] { margin-top: -2px !important; height: 24px !important; min-height: 24px !important; }
.dshx-cs { display: flex; align-items: center; justify-content: flex-start; gap: 6px; flex-wrap: nowrap;
  min-height: 21px; padding: 0 4px; user-select: none; }
.dshx-cs-info { display: inline-flex; align-items: center; justify-content: center; width: 21px; height: 21px;
  padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: pointer;
  color: var(--dsw-alias-label-tertiary, #8b93a1); }
.dshx-cs-info:hover, .dshx-cs-info.is-on { color: var(--dsw-alias-label-primary, #e8ebf1);
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
.dshx-cs-info:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-cs-pop-info { min-width: 220px; left: 0; transform: none; }
.dshx-cs-item { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, rgba(128,128,128,.1)) 60%, transparent);
  color: var(--dsw-alias-label-secondary, #a3aab7); font: inherit; font-size: 12px; line-height: normal;
  white-space: nowrap; font-variant-numeric: tabular-nums; cursor: default; }
button.dshx-cs-item { cursor: pointer; }
button.dshx-cs-item:hover { color: var(--dsw-alias-label-secondary, #a3aab7);
  border-color: var(--dsw-alias-border-l2, rgba(128,128,128,.4));
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
button.dshx-cs-item:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
button.dshx-cs-item[aria-expanded="true"] { color: var(--dsw-alias-label-primary, #e8ebf1);
  border-color: var(--dsw-alias-border-l2, rgba(128,128,128,.42));
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.18)); }
button.dshx-cs-item:disabled { cursor: default; opacity: .7; }
.dshx-cs-item.is-dim { color: var(--dsw-alias-label-caption, #6f7683); }
.dshx-cs-k { letter-spacing: .02em; opacity: .88; }
.dshx-cs-v { font-family: var(--dsw-specific-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace);
  font-size: inherit; line-height: inherit; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-cs-chev { flex: none; opacity: .55; }
.dshx-cs-eff { position: relative; display: inline-flex; }
.dshx-cs-pop { position: absolute; left: 50%; bottom: calc(100% + 7px); transform: translateX(-50%);
  z-index: 40; box-sizing: border-box; min-width: 190px; width: max-content;
  max-width: min(280px, calc(100vw - 32px)); padding: 5px;
  display: flex; flex-direction: column; gap: 1px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128,128,128,.34)); border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #15181e) 94%, var(--dsw-alias-label-primary, #ffffff) 6%);
  backdrop-filter: blur(18px) saturate(1.2);
  color: var(--dsw-alias-label-primary, #e8ebf1); box-shadow: 0 16px 40px rgba(0,0,0,.5); }
.dshx-cs-pop-head { padding: 4px 8px 5px; font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase;
  color: var(--dsw-alias-label-tertiary, #8b93a1); }
.dshx-cs-opt { display: flex; align-items: center; gap: 7px; width: 100%; height: 28px; padding: 0 8px;
  border: 0; border-radius: 7px; background: transparent; color: inherit; font: inherit; font-size: 12px;
  text-align: left; cursor: pointer; }
.dshx-cs-opt:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14)); }
.dshx-cs-opt[aria-checked="true"] { color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-cs-check { flex: none; width: 12px; height: 12px; display: inline-flex; align-items: center;
  justify-content: center; color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-cs-opt-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-cs-pop-note { padding: 2px 8px 6px; font-size: 10.5px; line-height: 1.55;
  color: var(--dsw-alias-label-tertiary, #8b93a1); }
.dshx-cs-pop-strong { color: var(--dsw-alias-label-secondary, #a3aab7); margin-bottom: 2px; }
.dshx-cs-rows { display: flex; flex-direction: column; padding: 2px 0 4px; }
.dshx-cs-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; white-space: nowrap;
  padding: 3px 8px; font-size: 11px; line-height: 1.5; }
.dshx-cs-row-k { color: var(--dsw-alias-label-tertiary, #8b93a1); }
.dshx-cs-row-v { font-family: var(--dsw-specific-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace);
  font-size: 10.5px; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary, #a3aab7); }
[data-slot="conversation.chat.node"] img { max-width: min(360px, 100%); border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28)); display: block; }
[data-slot="tool.call.toolview"] > [data-tool] {
  margin: 6px 0; border: 1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.26));
  border-radius: 10px; overflow: hidden; background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.05));
}
[data-slot="tool.call.toolview"] > [data-tool] [data-disclosure-row] { padding: 5px 9px; }
[data-slot="tool.call.toolview"] > [data-tool] [data-diff] {
  border-radius: 0; border: 0; border-top: 1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.22));
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #ffffff) 55%, transparent);
}
[data-slot="tool.call.toolview"] > [data-tool] [data-diff] [class*="_add_"] {
  color: var(--dsw-alias-state-success-primary, #3fcf8e);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #3fcf8e) 11%, transparent);
}
[data-slot="tool.call.toolview"] > [data-tool] [data-diff] [class*="_del_"],
[data-slot="tool.call.toolview"] > [data-tool] [data-diff] [class*="_remove_"] {
  color: var(--dsw-alias-state-error-primary, #d05555);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05555) 11%, transparent);
}
[data-slot="tool.call.toolview"] > [data-tool] [data-diff] [class*="_path_"] {
  color: var(--dsw-alias-label-secondary, #a3aab7);
  font-family: var(--dshx-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 10.5px;
}
[data-slot="tool.call.toolview"] > [data-tool] [class*="_diffAdded"] { color: var(--dsw-alias-state-success-primary, #3fcf8e); }
[data-slot="tool.call.toolview"] > [data-tool] [class*="_diffRemoved"] { color: var(--dsw-alias-state-error-primary, #d05555); }

/* v3 one-line session header: leading controls + document utilities only */
.an3WzG_header {
  grid-template-rows: 40px !important;
  grid-template-columns: auto minmax(0, 1fr) !important;
  align-items: center !important;
  height: 40px !important;
  min-height: 40px !important;
  max-height: 40px !important;
  padding: 0 12px !important;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.16)) !important;
}
.an3WzG_header > div:has(> .an3WzG_tabs) { display: contents !important; }
.an3WzG_headerLeading { grid-row: 1 !important; grid-column: 1 !important; }
.an3WzG_tabs {
  position: absolute !important;
  top: -2000px !important;
  left: 0 !important;
  width: 480px !important;
  height: 40px !important;
  min-height: 0 !important;
  max-height: 40px !important;
  display: flex !important;
  opacity: 0 !important;
  pointer-events: none !important;
  overflow: hidden !important;
  border: 0 !important;
  padding: 0 !important;
}
.an3WzG_titleRow {
  grid-row: 1 !important; grid-column: 2 !important;
  min-height: 40px !important; justify-content: flex-end !important;
}
.an3WzG_titleCluster { display: contents !important; }
.an3WzG_crumbs, .an3WzG_titleCluster > nav { display: none !important; }
.an3WzG_headerUtilities { gap: 4px !important; }
.an3WzG_headerActions { display: none !important; }

/* one-line header: the open-in-app control speaks the action and reads as one
   quiet ghost button, in the same stroke-icon / theme-token language as the
   neighbouring header buttons (no split border, no coloured OS app icon). */
:root {
  --dshx-folder-glyph: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M2.7 6c0-.9.7-1.6 1.6-1.6h3.3l1.7 2h6.4c.9 0 1.6.7 1.6 1.6v6.4c0 .9-.7 1.6-1.6 1.6H4.3c-.9 0-1.6-.7-1.6-1.6z' fill='none' stroke='%23000' stroke-width='1.3' stroke-linejoin='round'/%3E%3C/svg%3E");
}
.an3WzG_headerUtilities .mOxcpG_split {
  height: 26px !important; border: 0 !important; border-radius: 7px !important;
  background: transparent !important; overflow: visible !important;
}
.an3WzG_headerUtilities .mOxcpG_split:hover,
.an3WzG_headerUtilities .mOxcpG_split:focus-within {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,.14)) !important;
}
.an3WzG_headerUtilities .mOxcpG_main {
  width: auto !important; padding: 0 2px 0 8px !important; gap: 6px !important;
  color: var(--dsw-alias-label-secondary, #a3aab7) !important;
  background: transparent !important;
}
.an3WzG_headerUtilities .mOxcpG_chevron {
  border-left: 0 !important; padding: 0 7px 0 1px !important;
  color: var(--dsw-alias-label-tertiary, #8b93a1) !important;
  background: transparent !important;
}
.an3WzG_headerUtilities .mOxcpG_main:hover,
.an3WzG_headerUtilities .mOxcpG_chevron:hover { background: transparent !important; }
.an3WzG_headerUtilities .mOxcpG_main:disabled,
.an3WzG_headerUtilities .mOxcpG_chevron:disabled { opacity: .45; }
/* swap the coloured application image for a monochrome folder glyph */
.an3WzG_headerUtilities .mOxcpG_main > img,
.an3WzG_headerUtilities .mOxcpG_appIcon { display: none !important; }
.an3WzG_headerUtilities .mOxcpG_main::before {
  content: ""; width: 13px; height: 13px; flex: none;
  background: var(--dsw-alias-label-secondary, #a3aab7);
  -webkit-mask: var(--dshx-folder-glyph) center / 13px 13px no-repeat;
  mask: var(--dshx-folder-glyph) center / 13px 13px no-repeat;
}
.an3WzG_headerUtilities .mOxcpG_split:hover .mOxcpG_main::before {
  background-color: var(--dsw-alias-label-primary, #e8ebf1) !important;
}
.an3WzG_headerUtilities .mOxcpG_split:hover .mOxcpG_chevron {
  color: var(--dsw-alias-label-primary, #e8ebf1) !important;
}
.an3WzG_headerUtilities .mOxcpG_main::after {
  content: "打开方式"; font-size: 12px; font-weight: 500; line-height: 1; white-space: nowrap;
  color: var(--dsw-alias-label-secondary, #a3aab7);
}
html[lang="en"] .an3WzG_headerUtilities .mOxcpG_main::after { content: "Open in"; }
.an3WzG_headerUtilities .mOxcpG_split:hover .mOxcpG_main::after { color: var(--dsw-alias-label-primary, #e8ebf1); }

/* composer dock: visible — the composer status row renders there (see .dshx-cs) */

/* turn navigator: a slim tree rail — one trunk, a branch and a node per turn.
   The rail keeps the built-in hit area (28×~420), hover preview card and
   click-to-jump behaviour; only the tick bars are re-drawn as tree nodes. */
.SNx2jG_frame { right: 10px !important; }
.SNx2jG_marks::before {
  content: "" !important;
  position: absolute !important;
  right: 6px !important;
  top: 4px !important;
  bottom: 4px !important;
  width: 1px !important;
  background: linear-gradient(
    180deg,
    transparent 0,
    var(--dsw-alias-border-l2, rgba(128, 128, 128, .3)) 9%,
    var(--dsw-alias-border-l2, rgba(128, 128, 128, .3)) 91%,
    transparent 100%
  ) !important;
  pointer-events: none !important;
}
.SNx2jG_mark {
  height: 10px !important;
  background: transparent !important;
  border: 0 !important;
}
.SNx2jG_mark::before {
  right: 6px !important;
  width: 11px !important;
  height: 1px !important;
  border-radius: 1px !important;
  background: var(--dsw-alias-border-l2, rgba(128, 128, 128, .3)) !important;
  transform: translateY(-50%) scaleX(1) !important;
  opacity: .8 !important;
  transition: background-color .14s, width .14s, opacity .14s !important;
}
.SNx2jG_mark::after {
  content: "" !important;
  position: absolute !important;
  right: 16px !important;
  top: 50% !important;
  width: 5px !important;
  height: 5px !important;
  margin-top: -2.5px !important;
  box-sizing: border-box !important;
  border-radius: 50% !important;
  background: var(--dsw-alias-label-tertiary, #6b7280) !important;
  border: 0 !important;
  transition: transform .14s, background-color .14s, box-shadow .14s !important;
}
.SNx2jG_markUnloaded::before { opacity: .26 !important; }
.SNx2jG_markUnloaded::after { width: 4px !important; height: 4px !important; margin-top: -2px !important; right: 16.5px !important; opacity: .35 !important; }
.SNx2jG_markPreview::before { width: 11px !important; background: var(--dsw-alias-label-secondary, #a3aab7) !important; opacity: .95 !important; }
.SNx2jG_markPreview::after { width: 6px !important; height: 6px !important; margin-top: -3px !important; right: 15.5px !important; background: var(--dsw-alias-label-secondary, #a3aab7) !important; }
.SNx2jG_markActive::before { width: 12px !important; background: var(--dsw-alias-brand-primary, #6d8bff) !important; opacity: 1 !important; }
.SNx2jG_markActive::after {
  right: 14px !important;
  width: 8px !important;
  height: 8px !important;
  margin-top: -4px !important;
  background: var(--dsw-alias-brand-primary, #6d8bff) !important;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 20%, transparent) !important;
}
.SNx2jG_markBusy::before { background: var(--dsw-alias-brand-primary, #6d8bff) !important; opacity: .9 !important; }
.SNx2jG_markBusy::after {
  background: var(--dsw-alias-brand-primary, #6d8bff) !important;
  animation: dshx-turn-dot-pulse 1.2s ease-in-out infinite !important;
}
.SNx2jG_mark:hover::before { background: var(--dsw-alias-brand-primary, #6d8bff) !important; opacity: 1 !important; }
.SNx2jG_mark:hover::after {
  transform: scale(1.5) !important;
  background: var(--dsw-alias-brand-primary, #6d8bff) !important;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 18%, transparent) !important;
}
.SNx2jG_mark:focus-visible {
  outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff) !important;
  outline-offset: 1px !important;
  border-radius: 6px !important;
}
.SNx2jG_mark:focus-visible::after { box-shadow: 0 0 0 2px var(--dsw-alias-brand-primary, #6d8bff) !important; }

/* turn preview card: a colour-coded edge tells the hovered turn's state.
   blue = current turn, amber = running, grey = not loaded yet, plain = loaded */
.SNx2jG_preview {
  border-left: 2.5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, .3)) !important;
  transition: border-color .14s, background-color .14s !important;
}
.SNx2jG_frame:has(.SNx2jG_markActive:hover) .SNx2jG_preview,
.SNx2jG_frame:has(.SNx2jG_markActive:focus-visible) .SNx2jG_preview {
  border-left-color: var(--dsw-alias-brand-primary, #6d8bff) !important;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 9%, var(--dsw-alias-bg-layer-1, #15181e)) !important;
}
.SNx2jG_frame:has(.SNx2jG_markBusy:hover) .SNx2jG_preview,
.SNx2jG_frame:has(.SNx2jG_markBusy:focus-visible) .SNx2jG_preview {
  border-left-color: var(--dsw-alias-state-warn-primary, #d9a441) !important;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d9a441) 9%, var(--dsw-alias-bg-layer-1, #15181e)) !important;
}
.SNx2jG_frame:has(.SNx2jG_markUnloaded:hover) .SNx2jG_preview,
.SNx2jG_frame:has(.SNx2jG_markUnloaded:focus-visible) .SNx2jG_preview {
  border-left-color: var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)) !important;
  opacity: .88 !important;
}
.SNx2jG_preview::after {
  content: "" !important;
  position: absolute !important;
  top: 10px !important;
  right: 11px !important;
  width: 6px !important;
  height: 6px !important;
  border-radius: 50% !important;
  background: var(--dsw-alias-border-l2, rgba(128, 128, 128, .3)) !important;
  box-shadow: 0 0 0 1px var(--dsw-alias-bg-layer-1, #15181e) !important;
}
.SNx2jG_frame:has(.SNx2jG_markActive:hover) .SNx2jG_preview::after { background: var(--dsw-alias-brand-primary, #6d8bff) !important; }
.SNx2jG_frame:has(.SNx2jG_markBusy:hover) .SNx2jG_preview::after { background: var(--dsw-alias-state-warn-primary, #d9a441) !important; }
.SNx2jG_frame:has(.SNx2jG_markUnloaded:hover) .SNx2jG_preview::after { background: var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)) !important; }
/* the same states driven by the pointer handler, for cases where :has(:hover) is not evaluated */
.SNx2jG_frame[data-dshx-turn-state="active"] .SNx2jG_preview {
  border-left-color: var(--dsw-alias-brand-primary, #6d8bff) !important;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 9%, var(--dsw-alias-bg-layer-1, #15181e)) !important;
}
.SNx2jG_frame[data-dshx-turn-state="busy"] .SNx2jG_preview {
  border-left-color: var(--dsw-alias-state-warn-primary, #d9a441) !important;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d9a441) 9%, var(--dsw-alias-bg-layer-1, #15181e)) !important;
}
.SNx2jG_frame[data-dshx-turn-state="unloaded"] .SNx2jG_preview {
  border-left-color: var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)) !important;
  opacity: .88 !important;
}
.SNx2jG_frame[data-dshx-turn-state="active"] .SNx2jG_preview::after { background: var(--dsw-alias-brand-primary, #6d8bff) !important; }
.SNx2jG_frame[data-dshx-turn-state="busy"] .SNx2jG_preview::after { background: var(--dsw-alias-state-warn-primary, #d9a441) !important; }
.SNx2jG_frame[data-dshx-turn-state="unloaded"] .SNx2jG_preview::after { background: var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)) !important; }

@keyframes dshx-turn-dot-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.3); }
}
@media (prefers-reduced-motion: reduce) {
  .SNx2jG_mark::before, .SNx2jG_mark::after { transition: none !important; }
  .SNx2jG_markBusy::after { animation: none !important; }
}

/* ── content tabs ─────────────────────────────────────────────────────
   The strip is rendered from the overlay layer and positioned over the
   measured center column, so it sits above whatever main panel is active. */
.dshx-tabs {
  position: fixed;
  display: flex;
  align-items: stretch;
  box-sizing: border-box;
  height: 34px;
  z-index: 2;
  overflow: hidden;
  pointer-events: auto;
  -webkit-app-region: no-drag;
  /* fully transparent: the strip must inherit whatever sits underneath it,
     panel fill or wallpaper, so it never reads as a band of its own */
  background: transparent;
  border: 0;
  box-shadow: none;
  /* the strip draws the whole header row, so clicks must pass through its
     empty parts to whatever sits under it and stay live on its own tools */
  pointer-events: none;
}
.dshx-tabs-track {
  display: flex;
  align-items: stretch;
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
}
.dshx-tabs-more {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  padding: 0;
  border: 0;
  border-left: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .18));
  background: transparent;
  color: var(--dsw-alias-label-secondary, #9aa0ab);
  cursor: pointer;
}
.dshx-tabs-more:hover,
.dshx-tabs-more.is-open {
  color: var(--dsw-alias-label-primary, #e6e8ee);
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 10%, transparent);
}

.dshx-tab {
  --dshx-tab-accent: var(--dsw-alias-brand-primary, #5b8cff);
  position: relative;
  display: flex;
  align-items: center;
  gap: 5px;
  flex: 0 1 auto;
  box-sizing: border-box;
  min-width: 86px;
  max-width: 216px;
  margin: 4px 3px 4px 0;
  padding: 0 8px 0 9px;
  font-size: 12px;
  line-height: 1;
  color: var(--dsw-alias-label-secondary, #9aa0ab);
  cursor: pointer;
  user-select: none;
  border: 0;
  border-radius: 8px;
  background: transparent;
  transition: background 120ms ease, color 120ms ease;
}
.dshx-tab:hover {
  color: var(--dsw-alias-label-primary, #e6e8ee);
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 6%, transparent);
}
.dshx-tab.is-active {
  color: var(--dsw-alias-label-primary, #e6e8ee);
  font-weight: 600;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 8%, transparent);
  box-shadow: none;
}
.dshx-tab.is-active::before { display: none; }
.dshx-tab[data-kind="session"],
.dshx-tab-list-item[data-kind="session"] { --dshx-tab-accent: #5b8cff; }
.dshx-tab[data-kind="file"],
.dshx-tab-list-item[data-kind="file"] { --dshx-tab-accent: #0ea5a0; }
.dshx-tab[data-kind="diff"],
.dshx-tab-list-item[data-kind="diff"] { --dshx-tab-accent: #d08a1e; }
.dshx-tab[data-kind="plugin"],
.dshx-tab[data-kind="plugins"],
.dshx-tab-list-item[data-kind="plugin"],
.dshx-tab-list-item[data-kind="plugins"] { --dshx-tab-accent: #8b6cf0; }
.dshx-tab[data-kind="automation"],
.dshx-tab[data-kind="automations"],
.dshx-tab-list-item[data-kind="automation"],
.dshx-tab-list-item[data-kind="automations"] { --dshx-tab-accent: #22a06b; }
.dshx-tab[data-kind="search"],
.dshx-tab-list-item[data-kind="search"] { --dshx-tab-accent: #7c8794; }
[data-ds-dark-theme] .dshx-tab[data-kind="session"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="session"] { --dshx-tab-accent: #7aa7ff; }
[data-ds-dark-theme] .dshx-tab[data-kind="file"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="file"] { --dshx-tab-accent: #2dd4bf; }
[data-ds-dark-theme] .dshx-tab[data-kind="diff"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="diff"] { --dshx-tab-accent: #f0b74e; }
[data-ds-dark-theme] .dshx-tab[data-kind="plugin"],
[data-ds-dark-theme] .dshx-tab[data-kind="plugins"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="plugin"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="plugins"] { --dshx-tab-accent: #b19bff; }
[data-ds-dark-theme] .dshx-tab[data-kind="automation"],
[data-ds-dark-theme] .dshx-tab[data-kind="automations"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="automation"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="automations"] { --dshx-tab-accent: #45d18d; }
[data-ds-dark-theme] .dshx-tab[data-kind="search"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="search"] { --dshx-tab-accent: #9aa6b4; }

.dshx-tab-type {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 12px;
  width: 12px;
  height: 12px;
  color: var(--dsw-alias-label-secondary, #9aa0ab);
  font-size: 12px;
  line-height: 1;
}
.dshx-tab.is-active .dshx-tab-type {
  color: var(--dshx-tab-accent);
}
.dshx-tab-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dshx-tab-close {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  opacity: .5;
  cursor: pointer;
}
.dshx-tab-close:hover {
  opacity: 1;
  color: var(--dsw-alias-label-primary, #e6e8ee);
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 13%, transparent);
}

/* right-click menu on the tab strip */
.dshx-tab-menu {
  position: fixed;
  z-index: 58;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-width: 168px;
  padding: 5px;
  border: .5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, .28));
  border-radius: 8px;
  background: var(--dsw-alias-bg-overlay, #23252c);
  box-shadow: 0 10px 28px rgba(0, 0, 0, .32);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  animation: dshx-tab-menu-in 120ms ease-out;
}
@keyframes dshx-tab-menu-in {
  from { opacity: 0; transform: translateY(-3px); }
  to { opacity: 1; transform: translateY(0); }
}
.dshx-tab-menu-item {
  display: block;
  width: 100%;
  padding: 0 10px;
  height: 30px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #e6e8ee);
  font-size: 12px;
  line-height: 30px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.dshx-tab-menu-item:hover,
.dshx-tab-menu-item:focus-visible {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #5b8cff) 14%, transparent);
  outline: none;
}
.dshx-tab-menu-item.is-disabled {
  color: var(--dsw-alias-label-secondary, #9aa0ab);
  opacity: .5;
  cursor: default;
}
.dshx-tab-menu-item.is-disabled:hover { background: transparent; }
.dshx-tab-menu-item + .dshx-tab-menu-item { margin-top: 1px; }

/* dropdown that lists every tab when the strip cannot fit them */
.dshx-tab-list {
  position: fixed;
  z-index: 58;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 250px;
  max-height: 320px;
  padding: 5px;
  overflow: auto;
  border: .5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, .28));
  border-radius: 8px;
  background: var(--dsw-alias-bg-overlay, #23252c);
  box-shadow: 0 10px 28px rgba(0, 0, 0, .32);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  animation: dshx-tab-menu-in 120ms ease-out;
}
.dshx-tab-list-item {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  height: 30px;
  padding: 0 4px 0 8px;
  border-radius: 5px;
  color: var(--dsw-alias-label-primary, #e6e8ee);
  font-size: 12px;
  line-height: 30px;
  cursor: pointer;
  user-select: none;
}
.dshx-tab-list-item:hover,
.dshx-tab-list-item:focus-visible {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #5b8cff) 14%, transparent);
  outline: none;
}
.dshx-tab-list-item.is-active {
  color: var(--dsw-alias-label-primary, #e6e8ee);
  font-weight: 600;
  background: color-mix(in srgb, var(--dshx-tab-accent) 16%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dshx-tab-accent) 28%, transparent);
}
.dshx-tab-list-item + .dshx-tab-list-item { margin-top: 1px; }
.dshx-tab-list-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dshx-tab-list-close {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  opacity: .5;
  cursor: pointer;
}
.dshx-tab-list-close:hover {
  opacity: 1;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 13%, transparent);
}

/* add-file-to-session chrome: file row context menu, selection actions bar,
   session picker list and the small confirmation toast */
.dshx-file-menu {
  position: fixed;
  z-index: 59;
  display: flex;
  flex-direction: column;
  min-width: 200px;
  padding: 5px;
  border: .5px solid var(--dsw-alias-border-l2, rgba(255,255,255,.12));
  border-radius: 8px;
  background: var(--dsw-alias-bg-overlay, #23252c);
  box-shadow: 0 10px 28px rgba(0,0,0,.32);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  animation: dshx-tab-menu-in 120ms ease-out;
}
.dshx-file-menu-head {
  padding: 4px 8px 6px;
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dshx-file-menu-item {
  display: block;
  width: 100%;
  height: 30px;
  line-height: 30px;
  padding: 0 10px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #e8ebf1);
  font-size: 12px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.dshx-file-menu-item:hover,
.dshx-file-menu-item:focus-visible {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 14%, transparent);
  outline: none;
}
.dshx-selection-bar {
  position: fixed;
  z-index: 59;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border: .5px solid var(--dsw-alias-border-l2, rgba(255,255,255,.12));
  border-radius: 8px;
  background: var(--dsw-alias-bg-overlay, #23252c);
  box-shadow: 0 8px 22px rgba(0,0,0,.3);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  animation: dshx-tab-menu-in 120ms ease-out;
}
.dshx-selection-btn {
  height: 26px;
  padding: 0 9px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #e8ebf1);
  font-size: 11.5px;
  white-space: nowrap;
  cursor: pointer;
}
.dshx-selection-btn:hover,
.dshx-selection-btn:focus-visible {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 14%, transparent);
  outline: none;
}
.dshx-selection-btn.is-primary { color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-selection-sep { width: 1px; height: 14px; background: var(--dsw-alias-border-l1, rgba(255,255,255,.12)); }
.dshx-session-picker-list { margin-top: 10px; display: flex; flex-direction: column; gap: 2px; }
.dshx-session-picker-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}
.dshx-session-picker-row:hover,
.dshx-session-picker-row:focus-visible {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 12%, transparent);
  outline: none;
}
.dshx-session-picker-row.is-busy { opacity: .6; }
.dshx-session-picker-row:disabled { cursor: default; }
.dshx-session-picker-title {
  max-width: 100%;
  font-size: 12.5px;
  color: var(--dsw-alias-label-primary, #e8ebf1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dshx-session-picker-sub {
  max-width: 100%;
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dshx-toast {
  position: fixed;
  left: 50%;
  bottom: 42px;
  z-index: 72;
  max-width: min(480px, 80vw);
  padding: 8px 14px;
  border: .5px solid var(--dsw-alias-border-l1, rgba(255,255,255,.12));
  border-radius: 999px;
  background: var(--dsw-alias-bg-overlay, #23252c);
  color: var(--dsw-alias-label-primary, #e8ebf1);
  font-size: 12px;
  box-shadow: 0 10px 28px rgba(0,0,0,.35);
  transform: translateX(-50%);
  pointer-events: none;
  -webkit-app-region: no-drag;
  animation: dshx-toast-in 160ms ease-out;
}
.dshx-toast.is-error { color: var(--dsw-alias-state-error-primary, #e06c6c); }
@keyframes dshx-toast-in {
  from { opacity: 0; transform: translate(-50%, 6px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

/* tab surface: paints the active tab over the conversation column while the
   conversation itself stays mounted (switching back is instant) */
.dshx-surface {
  position: fixed;
  z-index: 1;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base, #17181c);
  color: var(--dsw-alias-label-primary, #e6e8ee);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  border-top-left-radius: var(--dsh-windows-content-radius, 0px);
}
.dshx-surface > .dshx-tab-panel,
.dshx-surface > .dshx-page {
  flex: 1 1 auto;
  min-height: 0;
}

/* Empty canvas after the last tab was closed: quiet, centered, no content. */
.dshx-blank-surface {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--dsw-alias-label-tertiary, rgba(230, 232, 238, 0.42));
}
.dshx-blank-surface > svg {
  opacity: 0.55;
  margin-bottom: 4px;
}
.dshx-blank-title {
  font-size: 13px;
  color: var(--dsw-alias-label-secondary, rgba(230, 232, 238, 0.62));
}
.dshx-blank-hint {
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary, rgba(230, 232, 238, 0.4));
}

/* While a tab surface is open, the conversation underneath stays mounted so
   switching back is instant, but it must not show through the see-through
   surface: hide it instead of unmounting it. */
html[data-dshx-surface="on"] [data-slot="main"],
html[data-dshx-surface="on"] [class*="an3WzG_root"] {
  visibility: hidden;
}

/* With a wallpaper the file / plugin / automation pages keep the same
   see-through background as the conversation (wallpaper + veil only). The tab
   strip gets no frosting either: any filter here would rebuild the band the
   strip is meant to lose. */
html[data-dshx-bg="on"] .dshx-surface,
html[data-dshx-bg="on"] .dshx-tab-panel,
html[data-dshx-bg="on"] .dshx-page {
  background: transparent !important;
}
html[data-dshx-bg="on"] .dshx-tab-panel-head {
  background: transparent !important;
  backdrop-filter: blur(14px) saturate(1.05);
  -webkit-backdrop-filter: blur(14px) saturate(1.05);
}
html[data-dshx-bg="on"] .dshx-tabs {
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

/* full-panel file / diff viewers used by the tab panels */
.dshx-tab-panel {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  height: 100%;
  background: var(--dsw-alias-bg-base, #17181c);
  color: var(--dsw-alias-label-primary, #e6e8ee);
}
.dshx-tab-panel-head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  min-height: 38px;
  padding: 0 8px 0 14px;
  border-bottom: .5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, .2));
  background: var(--dsw-alias-bg-layer-1, #15181e);
}
.dshx-tab-panel-head .dshx-icon-btn { flex: 0 0 auto; }
.dshx-tab-panel-path {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #9aa0ab);
}
.dshx-tab-panel-stat {
  display: flex;
  gap: 8px;
  flex: 0 0 auto;
  font-size: 12px;
}
.dshx-tab-panel-stat .is-add { color: var(--dsw-alias-state-success-primary, #2fae7a); }
.dshx-tab-panel-stat .is-del { color: var(--dsw-alias-state-error-primary, #e05a5a); }
.dshx-tab-panel-body {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}
.dshx-tab-panel-body > .dshx-pv-code { flex: 1 1 auto; }
.dshx-tab-panel-body .dshx-pv-code { padding-bottom: 40px; }

/* ── bottom control bar: floating dock ─────────────────────────────── */
/* The pill hovers over the panel: no seat, no reserved band, so the
   conversation keeps its full height and the dock floats on top of it. */
/* the flush taskbar is 46px tall: keep floating popovers clear of it */
html[data-dshx-bar="on"] .dshx-pop { bottom: 54px; }
.dshx-studio-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 10px; }
.dshx-studio-row-label { font-size: 12.5px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-dock {
  position: fixed; z-index: 46; display: flex; align-items: center; gap: 3px;
  padding: 5px; box-sizing: border-box; transform: translateX(-50%);
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.3)); border-radius: 13px;
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay, #15181e) calc(var(--dshx-dock-alpha, .94) * 100%), transparent);
  box-shadow: 0 14px 34px rgba(0,0,0,.34), 0 1px 0 rgba(255,255,255,.05) inset;
  backdrop-filter: blur(14px) saturate(1.2);
  touch-action: none; user-select: none; cursor: grab;
  -webkit-app-region: no-drag; app-region: no-drag;
  transition: left .22s cubic-bezier(.22,.9,.3,1), top .22s cubic-bezier(.22,.9,.3,1),
    bottom .22s cubic-bezier(.22,.9,.3,1), opacity .18s ease, transform .12s ease;
}
.dshx-dock.is-dragging { transition: none; cursor: grabbing; box-shadow: 0 18px 40px rgba(0,0,0,.44); }
.dshx-dock.is-hidden { opacity: 0; pointer-events: none; }
.dshx-dock.is-vertical { flex-direction: column; padding: 5px 0; }
.dshx-dock.is-vertical .dshx-dock-sep { width: 22px; height: 1px; margin: 3px 0; }
.dshx-dock-btn {
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  -webkit-app-region: no-drag; app-region: no-drag;
  width: var(--dshx-dock-item, 42px); height: var(--dshx-dock-item, 42px); padding: 0;
  border: 0; border-radius: 9px; background: transparent; cursor: pointer;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  transition: background .14s ease, color .14s ease, transform .12s ease;
}
.dshx-dock-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.18));
  color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-dock-btn:active { transform: scale(.94); }
.dshx-dock-btn[data-active="true"] { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 18%, transparent);
  color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-dock-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-dock-glyph { display: inline-flex; align-items: center; justify-content: center; }
.dshx-dock-label { font-size: 8.5px; line-height: 1; letter-spacing: .01em; opacity: .82;
  max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-dock-count {
  position: absolute; top: 3px; right: 4px; min-width: 13px; height: 13px; padding: 0 3px; box-sizing: border-box;
  border-radius: 7px; display: inline-flex; align-items: center; justify-content: center;
  font-size: 8.5px; font-weight: 700; line-height: 1;
  background: var(--dsw-alias-brand-primary, #6d8bff); color: #0b0d12;
}
.dshx-dock-count.is-alert { background: var(--dsw-alias-state-error-primary, #d05555); color: #fff; }
.dshx-dock-sep { width: 1px; height: 22px; margin: 0 3px; flex: none;
  background: var(--dsw-alias-border-l1, rgba(128,128,128,.26)); }
/* Snap aim: a thin lit bar on the window edge the dock is being pushed into,
   shown only while the pointer overshoots the drag clamp. */
.dshx-dock-aim {
  position: fixed; z-index: 44; pointer-events: none;
  background: var(--dsw-alias-brand-primary, #6d8bff);
  opacity: .72;
  box-shadow: 0 0 16px 2px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 55%, transparent);
  transition: opacity .12s ease;
}
.dshx-dock-aim.is-left { left: 0; top: 0; bottom: 0; width: 3px; }
.dshx-dock-aim.is-right { right: 0; top: 0; bottom: 0; width: 3px; }
.dshx-dock-aim.is-top { left: 0; right: 0; top: 0; height: 3px; }
.dshx-dock-aim.is-bottom { left: 0; right: 0; bottom: 0; height: 3px; }
/* Reveal handle: a slim tab on the window edge. It is tinted by the theme
   accent, and turns into frosted glass when a wallpaper is behind it, so it
   never reads as a foreign colour chip. */
.dshx-dock-edge {
  position: fixed; z-index: 45; display: flex; align-items: center; justify-content: center;
  padding: 0; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 46%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 16%,
    color-mix(in srgb, var(--dsw-alias-bg-overlay, #15181e) 74%, transparent));
  box-shadow: 0 3px 14px rgba(0, 0, 0, .34),
              0 0 14px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 26%, transparent),
              inset 0 1px 0 rgba(255, 255, 255, .12);
  backdrop-filter: blur(16px) saturate(1.35);
  -webkit-backdrop-filter: blur(16px) saturate(1.35);
  transition: filter .14s ease, opacity .14s ease, box-shadow .14s ease;
}
.dshx-dock-edge:hover {
  filter: brightness(1.14);
  box-shadow: 0 3px 16px rgba(0, 0, 0, .38),
              0 0 18px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 42%, transparent),
              inset 0 1px 0 rgba(255, 255, 255, .18);
}
.dshx-dock-edge:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 2px; }
.dshx-dock-edge.is-bottom { left: 50%; bottom: 0; width: 84px; height: 10px;
  transform: translateX(-50%); border-radius: 5px 5px 0 0; border-bottom: 0; }
.dshx-dock-edge.is-top { left: 50%; top: 0; width: 84px; height: 10px;
  transform: translateX(-50%); border-radius: 0 0 5px 5px; border-top: 0; }
.dshx-dock-edge.is-left { left: 0; top: 50%; width: 10px; height: 84px;
  transform: translateY(-50%); border-radius: 0 5px 5px 0; border-left: 0; }
.dshx-dock-edge.is-right { right: 0; top: 50%; width: 10px; height: 84px;
  transform: translateY(-50%); border-radius: 5px 0 0 5px; border-right: 0; }
.dshx-dock-edge-grip { display: block; border-radius: 2px; opacity: .95;
  background: var(--dsw-alias-brand-primary, #6d8bff);
  box-shadow: 0 0 8px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 65%, transparent); }
.dshx-dock-edge.is-bottom .dshx-dock-edge-grip,
.dshx-dock-edge.is-top .dshx-dock-edge-grip { width: 34px; height: 3px; }
.dshx-dock-edge.is-left .dshx-dock-edge-grip,
.dshx-dock-edge.is-right .dshx-dock-edge-grip { width: 3px; height: 34px; }
/* over a wallpaper the tab goes glassy and neutral so the photo shows through */
html[data-dshx-bg="on"] .dshx-dock-edge {
  background: rgba(14, 18, 24, .46);
  border-color: rgba(255, 255, 255, .3);
  box-shadow: 0 4px 18px rgba(0, 0, 0, .42), inset 0 1px 0 rgba(255, 255, 255, .22);
  backdrop-filter: blur(22px) saturate(1.5);
  -webkit-backdrop-filter: blur(22px) saturate(1.5);
}
html[data-dshx-bg="on"] .dshx-dock-edge-grip {
  background: var(--dsw-alias-brand-primary, #6d8bff);
  box-shadow: 0 0 10px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 70%, transparent);
}
[data-motion="off"] .dshx-dock,[data-motion="off"] .dshx-dock-btn,
[data-motion="off"] .dshx-dock-edge { transition: none !important; }

/* ── Windows caption strip: no block of its own ────────────────────────
   The strip behind the min/max/close buttons is painted twice — the layout
   frame fills it with the sidebar colour, and Desktop mirrors that colour
   into the native window-controls overlay. The frame tint stays whatever the
   page already is, and both the strip pseudo-element and the preload probe go
   transparent, so the native overlay is fed rgba(0, 0, 0, 0) and the buttons
   are drawn straight onto the page instead of onto a band of their own. */
html[data-windows-titlebar] [class*="mP3x-q_frame"] {
  --dsh-windows-content-radius: 0px;
}
html[data-windows-titlebar]:not([data-dshx-bg="on"]) [class*="mP3x-q_frame"] {
  background: var(--dsw-alias-bg-base, #15181e) !important;
}
html[data-windows-titlebar] [class*="mP3x-q_frame"]::before {
  background: transparent !important;
}
/* The preload probe carries its colour inline (visibility:hidden, no space),
   so an attribute match on "visibility" is what actually reaches it; the
   spaced spelling stays for older preload builds. Only the background goes
   transparent: the probe's colour still drives the native symbol colour. */
html[data-windows-titlebar] body > span[style*="visibility"] {
  background-color: transparent !important;
}

/* a lone cluster (the shell only renders one row of controls here) still
   belongs on the right, where the overflow menu lives */
[data-dshx-cvhead="on"] > *:has(button, [role="button"], [aria-haspopup]):only-of-type {
  margin-left: auto;
}
[data-dshx-cvhead="on"] .dshx-cv-lead-row { display: none !important; }
[data-dshx-cvhead="on"] button {
  height: 28px;
  min-height: 28px;
  padding: 0 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  cursor: pointer;
  -webkit-app-region: no-drag;
}
/* icon-only toggles (the collapse chevron, the overflow menu, the panel
   switch) are square; anything carrying a label keeps its own width */
[data-dshx-cvhead="on"] button:has(svg) {
  width: 28px;
  min-width: 28px;
  padding: 0;
}
[data-dshx-cvhead="on"] button:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 9%, transparent);
  color: var(--dsw-alias-label-primary, #e6e8ee);
}
[data-dshx-cvhead="on"] button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 12%, transparent);
  color: var(--dsw-alias-label-primary, #e6e8ee);
}

/* ── bottom control bar: flush taskbar ─────────────────────────────── */
.dshx-taskbar {
  height: 46px; box-sizing: border-box; display: flex; align-items: center; gap: 4px;
  padding: 0 8px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24));
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay, #15181e) calc(var(--dshx-dock-alpha, .94) * 100%), transparent);
  color: var(--dsw-alias-label-secondary, #a3aab7); font-size: 11.5px; line-height: 1;
  user-select: none;
}
.dshx-tb-group { display: flex; align-items: center; gap: 2px; }
.dshx-tb-spacer { flex: 1 1 auto; }
.dshx-taskbar .dshx-dock-btn { flex-direction: row; gap: 6px; width: auto; min-width: 38px;
  height: 34px; padding: 0 9px; border-radius: 8px; }
.dshx-taskbar .dshx-dock-btn[data-active="true"] { box-shadow: inset 0 -2px 0 var(--dsw-alias-brand-primary, #6d8bff);
  background: transparent; color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-taskbar .dshx-dock-label { font-size: 11.5px; opacity: .92; }
.dshx-taskbar .dshx-dock-count { position: static; margin-left: 1px; }
/* sidebar: tuck the panel under the title strip and let it own the column down
   to the status bar. No fixed footer rides the window edge any more, so the
   34px that footer used to reserve is dead band under the last session — the
   panel keeps a 2px tail instead. Height is left unset on purpose: the shell's
   stretched workspace row (grid-template-rows ... minmax(0, 1fr)) decides it,
   and WorkspaceSidebar pins an explicit height only if a slot wrapper keeps the
   panel content sized.
   The header row is pinned by holding the shell column at scrollTop 0 (see
   WorkspaceSidebar). */
.dshx-side { margin-top: 0 !important; padding-top: 8px !important;
  min-height: 0 !important; overflow: visible; overscroll-behavior: contain;
  box-sizing: border-box; padding-bottom: 2px !important; }
.dshx-side-top { flex: 0 0 auto; display: flex; flex-direction: column; gap: 0; padding: 0; margin-bottom: 4px; }
.dshx-side-list { flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden;
  overscroll-behavior: contain; }
/* The shell ships its own "new session" button at the bottom of the sidebar.
   Pin that button to the window corner instead of drawing a duplicate: the
   shell paints its status bar over the column, so an in-flow button gets
   covered, while this one sits on the very bottom edge, panel-wide. */
[data-dshx-shellnew="on"] {
  position: fixed !important;
  left: var(--dshx-snf-l, 52px) !important;
  width: var(--dshx-snf-w, 264px) !important;
  bottom: 0 !important;
  height: 27px !important;
  min-height: 27px !important;
  max-height: 27px !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  border-top: .5px solid rgba(255,255,255,.12) !important;
  border-radius: 0 !important;
  background: rgba(12,16,22,.55) !important;
  backdrop-filter: blur(16px) saturate(1.2);
  -webkit-backdrop-filter: blur(16px) saturate(1.2);
  z-index: 300 !important;
  overflow: hidden;
}
[class*="newSessionRow"] > *, [data-dshx-shellnew="on"] > * {
  width: 100% !important;
  height: 100% !important;
  max-height: 100% !important;
  margin: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
  font-size: 12px !important;
  color: var(--dsw-alias-label-secondary, #9aa4b2) !important;
}
[data-dshx-shellnew="on"] {
  position: fixed !important;
  left: var(--dshx-snf-l, 52px) !important;
  width: var(--dshx-snf-w, 264px) !important;
  bottom: 0 !important;
  height: 27px !important;
  min-height: 27px !important;
  margin: 0 !important;
  padding: 0 10px !important;
  border: 0 !important;
  border-top: .5px solid rgba(255,255,255,.12) !important;
  border-radius: 0 !important;
  background: rgba(12,16,22,.55) !important;
  backdrop-filter: blur(16px) saturate(1.2);
  -webkit-backdrop-filter: blur(16px) saturate(1.2);
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: 12px !important;
  color: var(--dsw-alias-label-secondary, #9aa4b2) !important;
  z-index: 300 !important;
}
[data-dshx-shellnew="on"]:hover {
  color: var(--dsw-alias-label-primary, #e6ebf2) !important;
  background: rgba(20,26,34,.72) !important;
}
/* The shell draws its own new-session row in the column flow, where the
   status bar covers it; this bundle draws the footer instead. */
[class*="newSessionRow"], [data-dshx-shellnew="on"] { display: none !important; }
/* Footer action strip: themed surface, brand chip, sits on the status bar. */
.dshx-snf {
  display: flex !important;
  position: fixed !important;
  left: calc(var(--dshx-snf-l, 52px) + 6px) !important;
  width: calc(var(--dshx-snf-w, 264px) - 12px) !important;
  bottom: 32px !important;
  height: 30px !important;
  min-height: 30px !important;
  margin: 0 !important;
  padding: 0 10px !important;
  border: .5px solid color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 10%, transparent) !important;
  border-radius: 8px !important;
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #12151a) 52%, transparent) !important;
  backdrop-filter: blur(18px) saturate(1.25);
  -webkit-backdrop-filter: blur(18px) saturate(1.25);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .05), 0 6px 18px rgba(0, 0, 0, .24);
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  font: inherit;
  font-size: 12px !important;
  font-weight: 550 !important;
  letter-spacing: .01em;
  color: var(--dsw-alias-label-secondary, #9aa4b2) !important;
  cursor: pointer !important;
  -webkit-app-region: no-drag !important;
  transition: color .14s ease, background .18s ease, border-color .18s ease, transform .1s ease !important;
  z-index: 400 !important;
}
.dshx-snf-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  border-radius: 6px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 15%, transparent);
  color: var(--dsw-alias-brand-primary, #6d8bff);
  transition: background .16s ease;
}
.dshx-snf-label { line-height: 1; }
.dshx-snf:hover {
  color: var(--dsw-alias-label-primary, #e6ebf2) !important;
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 34%, transparent) !important;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 10%, transparent) !important;
}
.dshx-snf:hover .dshx-snf-chip {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 26%, transparent);
}
.dshx-snf:active {
  transform: translateY(.5px);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 16%, transparent) !important;
}
.dshx-snf:focus-visible {
  outline: none !important;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 55%, transparent) !important;
}
/* leave the last rows clear of the fixed footer */
.dshx-side-list { padding-bottom: 4px; }
/* shell sizing left untouched while the sidebar diagnosis continues */
[class*="wtg9ga_root"] { padding-top: 0 !important; background: transparent !important; }
/* The shell lays its sidebar out as a grid whose workspace row is
   max-content: the row grew to the panel's own height instead of filling
   the column, so a long session list pushed the panel past the box that
   clips it and the last rows were cut, with a dead band left above the
   status bar. A 1fr row hands the panel exactly the height the column has
   left — the list's bottom edge and scrollbar then stop right above the
   status bar, whatever the shell does with its footer pile. */
[class*="wtg9ga_scrollArea"] { grid-template-rows: 8px max-content 2px minmax(0, 1fr) !important; }
/* The workspace seat can hold one slot surface or a wrapper around it. The
   shell's outlet inserts a display:contents [data-slot] element, which has no
   box of its own, so the panel is the real flex item there; a plain wrapper
   would need to be one instead. Cover both: the wrapper (when it is a box)
   becomes a filling flex column, and the panel always fills whatever box it
   finally lands in. */
[class*="wtg9ga_regionArea"] { display: flex !important; flex-direction: column !important; min-height: 0 !important; }
[class*="wtg9ga_regionArea"] > *:not([data-slot]) { display: flex !important; flex-direction: column !important;
  flex: 1 1 auto !important; min-height: 0 !important; min-width: 0 !important; }
[class*="wtg9ga_regionArea"] .dshx-side { flex: 1 1 auto !important; min-height: 0 !important; width: 100% !important; }
/* the column must never show its own thumb: the list inside owns the scrolling */
[class*="wtg9ga_scrollArea"] { overflow: hidden !important; scrollbar-width: none !important; }
[class*="wtg9ga_scrollArea"]::-webkit-scrollbar { display: none !important; }
/* The bottom-left corner belongs to the list panel: the status bar starts after
   it instead of painting over the footer button. */
[data-dshx-statusbar] { margin-left: var(--dshx-sb-left, 0px) !important; }
/* The shell paints this row full width; with the panel lifted we need it to be
   see-through so the panel's footer is visible down to the window edge. */
[class*="bottomRow"] { background: transparent !important; }
[class*="wtg9ga_scrollRegion"] { background: transparent !important; }
/* The shell fades the last 24px of the list into the sidebar fill; with the
   panel now transparent that fade reads as a lighter strip above the status
   bar, so it is switched off. */
[class*="scrollFade"] { display: none !important; }
.dshx-rail { border-right: 0 !important; }

.dshx-taskbar .dshx-dock-sep { display: none; }
.dshx-tb-tray { display: flex; align-items: center; gap: 6px; padding: 0 10px; white-space: nowrap;
  max-width: 40%; overflow: hidden; }
.dshx-tb-tray-text { overflow: hidden; text-overflow: ellipsis; }
.dshx-tb-tray-sep { opacity: .5; }
.dshx-tb-group.is-right { margin-right: 2px; }

/* ── cockpit overview page ─────────────────────────────────────────── */
.dshx-ov { gap: 18px; }
.dshx-ov-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.dshx-ov-card {
  position: relative; display: flex; flex-direction: column; gap: 6px; min-height: 104px;
  padding: 14px 14px 12px; box-sizing: border-box; overflow: hidden;
  border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); border-radius: 12px;
  background: linear-gradient(170deg, var(--dsw-alias-bg-layer-1, #15181e), var(--dsw-alias-bg-base, #0f1115));
}
.dshx-ov-card::after {
  content: ""; position: absolute; inset: 0 0 auto 0; height: 2px;
  background: var(--dsw-alias-border-l2, rgba(128,128,128,.3)); opacity: .5;
}
.dshx-ov-card[data-tone="ok"]::after { background: var(--dsw-alias-state-success-primary, #3fcf8e); opacity: .9; }
.dshx-ov-card[data-tone="on"]::after { background: var(--dsw-alias-brand-primary, #6d8bff); opacity: .9; }
.dshx-ov-card[data-tone="warn"]::after { background: var(--dsw-alias-state-warn-primary, #e9b13f); opacity: .9; }
.dshx-ov-card-title { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase;
  color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-ov-card-value { font-family: "DSHX Montserrat", "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif;
  font-size: 24px; line-height: 1.1; font-weight: 600; letter-spacing: -.01em;
  color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-ov-card-note { flex: 1 1 auto; min-height: 0; font-size: 11.5px; line-height: 1.45;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.dshx-ov-card-foot { font-size: 10px; letter-spacing: .04em; color: var(--dsw-alias-label-secondary, #a3aab7);
  opacity: .75; }
.dshx-ov-row { width: 100%; border: 0; background: transparent; text-align: left; cursor: pointer;
  font: inherit; color: inherit; }
.dshx-ov-row .dshx-prow-time { min-width: 62px; text-align: right; }
.dshx-ov-hint { font-size: 11px; line-height: 1.6; color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .8; }
@media (max-width: 860px) { .dshx-ov-cards { grid-template-columns: minmax(0, 1fr); } }

/* ── one-row header: the strip draws it itself ───────────────────────
   The shell header lives above the scroll container and is clipped by it,
   so pulling it onto the strip line never reaches the screen (its rects
   still measure, which is why geometry probes lie). The strip therefore
   paints the row: collapse on the left, tabs in the middle, the more menu
   and the panel switch on the right, and forwards those two clicks to the
   shell header buttons, which stay mounted but invisible. */
/* The shell header is moved out of the scroll container (which clips it) into
   a zero-cost ghost layer sitting exactly on the strip line: invisible, inert,
   but with real rects, so the popovers it opens anchor where our buttons are. */
html[data-dshx-strip="on"] .an3WzG_header {
  position: fixed !important;
  left: 0 !important;
  right: 0 !important;
  top: var(--dsh-windows-titlebar-height, 0px) !important;
  width: auto !important;
  height: 34px !important;
  min-height: 34px !important;
  max-height: 34px !important;
  margin: 0 !important;
  padding: 0 6px !important;
  display: grid !important;
  grid-template-rows: 34px !important;
  grid-template-columns: auto minmax(0, 1fr) auto !important;
  align-items: center !important;
  overflow: visible !important;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  opacity: 0 !important;
  pointer-events: none !important;
  z-index: 4 !important;
}
html[data-dshx-strip="on"] .an3WzG_header > div:has(> .an3WzG_tabs) { display: contents !important; }
html[data-dshx-strip="on"] .an3WzG_header .an3WzG_tabs { display: none !important; }
html[data-dshx-strip="on"] .an3WzG_header .an3WzG_headerLeading { grid-column: 1 !important; }
html[data-dshx-strip="on"] .an3WzG_header .an3WzG_titleRow {
  grid-row: 1 !important;
  grid-column: 3 !important;
  display: flex !important;
  justify-content: flex-end !important;
  align-items: center !important;
  height: 34px !important;
  min-height: 34px !important;
  max-height: 34px !important;
  padding: 0 !important;
}
.dshx-tabs { display: flex !important; align-items: center !important; gap: 2px !important; padding: 0 6px !important; }
.dshx-tabs-lead, .dshx-tabs-trail { display: inline-flex; align-items: center; gap: 2px; flex: 0 0 auto; pointer-events: auto; }
.dshx-tabs-trail { padding-left: 5px; border-left: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)); }
.dshx-tabs-lead { padding-right: 4px; }
.dshx-tabs-track, .dshx-tabs .dshx-tab, .dshx-tabs .dshx-tab-close,
.dshx-tabs .dshx-tabs-more, .dshx-tabs .dshx-tab-menu { pointer-events: auto; }
.dshx-tabs-tool {
  width: 26px; min-width: 26px; height: 26px; min-height: 26px; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 7px; background: transparent; box-shadow: none;
  color: var(--dsw-alias-label-secondary, #a3aab7); cursor: pointer;
  -webkit-app-region: no-drag;
}
.dshx-tabs-tool:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 9%, transparent);
  color: var(--dsw-alias-label-primary, #e6e8ee);
}
.dshx-tabs-tool:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #5b8cff); outline-offset: 1px; }

/* ── tab pills ───────────────────────────────────────────────────────
   Quiet at rest: no container fill, no dividers, no border on the band. The
   active tab is the only raised surface, tinted with the brand and ringed a
   hair, so the row reads as one line of content rather than a toolbar. */
.dshx-tabs .dshx-tab {
  height: 26px;
  margin: 0;
  padding: 0 8px 0 8px;
  gap: 6px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  box-shadow: none;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: .004em;
  transition: background .13s ease, color .13s ease, box-shadow .13s ease;
}
.dshx-tabs .dshx-tab:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 6%, transparent);
  color: var(--dsw-alias-label-primary, #e6e8ee);
}
.dshx-tabs .dshx-tab.is-active {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #5b8cff) 15%, transparent);
  color: var(--dsw-alias-label-primary, #f2f4f8);
  font-weight: 600;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, .16),
    inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary, #5b8cff) 26%, transparent);
}
.dshx-tabs .dshx-tab.is-active::before { display: none; }
.dshx-tabs .dshx-tab .dshx-tab-type { opacity: .75; }
.dshx-tabs .dshx-tab.is-active .dshx-tab-type { opacity: 1; }
.dshx-tabs .dshx-tab-close {
  width: 16px;
  height: 16px;
  margin-left: 0;
  border-radius: 5px;
  opacity: 0;
  transition: opacity .12s ease, background .12s ease;
}
.dshx-tabs .dshx-tab:hover .dshx-tab-close { opacity: .85; }
.dshx-tabs .dshx-tab.is-active .dshx-tab-close { opacity: .55; }
.dshx-tabs .dshx-tab-close:hover { opacity: 1; background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 14%, transparent); }

/* ── appearance studio: a quiet settings sheet ────────────────────────
   One label column, one control column, hairline rows. Each group opens with
   a small-caps eyebrow whose rule runs out to the right edge, so the sheet
   reads top-down like a table instead of a stack of mixed widgets. */
.dshx-set { display: flex; flex-direction: column; padding: 0 0 8px; }
.dshx-set-sect { display: flex; flex-direction: column; padding: 2px 20px 6px; }
.dshx-set-sect + .dshx-set-sect { border-top: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .16)); }
.dshx-set-head {
  display: flex; align-items: center; gap: 8px; width: 100%; min-height: 42px;
  margin: 0; padding: 0; border: 0; border-radius: 8px; background: transparent;
  color: inherit; font: inherit; text-align: left; cursor: pointer;
}
.dshx-set-head:hover .dshx-set-title { color: var(--dsw-alias-label-primary, #e6e8ee); }
.dshx-set-head:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-set-chevron {
  display: inline-flex; flex: none; color: var(--dsw-alias-label-secondary, #8f97a5);
  transform: rotate(-90deg); transition: transform .16s ease;
}
.dshx-set-sect.is-open .dshx-set-chevron { transform: rotate(0deg); }
.dshx-set-title {
  flex: none; font-size: 10px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
  color: var(--dsw-alias-label-secondary, #8f97a5); transition: color .13s ease;
}
.dshx-set-sum {
  margin-left: auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-size: 11.5px; color: var(--dsw-alias-label-secondary, #8f97a5); opacity: .85;
}
.dshx-set-sect.is-open .dshx-set-sum { display: none; }
.dshx-set-body { padding: 2px 0 8px; animation: dshx-set-in .16s ease-out; }
@keyframes dshx-set-in { from { opacity: 0; transform: translateY(-2px); } to { opacity: 1; transform: none; } }
.dshx-set-row {
  display: grid; grid-template-columns: minmax(84px, 148px) minmax(0, 1fr);
  align-items: center; gap: 16px; min-height: 38px; padding: 4px 0;
}
.dshx-set-row + .dshx-set-row {
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22));
}
.dshx-set-label { font-size: 12px; line-height: 1.35; color: var(--dsw-alias-label-secondary, #9aa2b0); }
.dshx-set-label.is-strong { color: var(--dsw-alias-label-primary, #e6e8ee); }
.dshx-set-label-col { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dshx-set-hint { font-size: 10.5px; line-height: 1.4; color: var(--dsw-alias-label-secondary, #8b93a1); opacity: .8; }
.dshx-set-ctl { display: flex; align-items: center; justify-content: flex-end; gap: 10px; min-width: 0; }
.dshx-set-ctl > .dshx-accent-row { justify-content: flex-end; }
.dshx-set-seg {
  display: flex; gap: 2px; width: 100%; max-width: 232px; padding: 2px; border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .14));
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l1, rgba(128, 128, 128, .2));
}
.dshx-set-seg button {
  flex: 1 1 0; min-width: 0; height: 26px; padding: 0 10px; border: 0; border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-secondary, #9aa2b0);
  font: inherit; font-size: 11.5px; line-height: 1; cursor: pointer;
  transition: background .13s ease, color .13s ease, box-shadow .13s ease;
}
.dshx-set-seg button:hover { color: var(--dsw-alias-label-primary, #e6e8ee); }
.dshx-set-seg button.is-on {
  background: var(--dsw-alias-bg-overlay, #fff); color: var(--dsw-alias-label-primary, #e6e8ee);
  box-shadow: 0 .5px 2px rgba(0, 0, 0, .2), inset 0 0 0 .5px var(--dsw-alias-border-l2, rgba(128, 128, 128, .28));
}
.dshx-set-seg button:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-set-slider { display: flex; align-items: center; gap: 12px; flex: 1 1 auto; min-width: 0; }
.dshx-set-range {
  flex: 1 1 auto; min-width: 0; height: 18px; margin: 0; background: transparent;
  -webkit-appearance: none; appearance: none; cursor: pointer;
}
.dshx-set-range::-webkit-slider-runnable-track {
  height: 4px; border-radius: 2px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #222) 16%, transparent);
}
.dshx-set-range::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none; width: 13px; height: 13px; margin-top: -4.5px;
  border: 0; border-radius: 50%; background: var(--dsw-alias-brand-primary, #6d8bff);
  box-shadow: 0 0 0 3px var(--dsw-alias-bg-overlay, #fff), 0 1px 3px rgba(0, 0, 0, .3);
}
.dshx-set-range:focus-visible { outline: none; }
.dshx-set-range:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 3px var(--dsw-alias-bg-overlay, #fff), 0 0 0 5px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 45%, transparent);
}
.dshx-set-value {
  flex: none; width: 42px; text-align: right; font-size: 11px; font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary, #9aa2b0);
}
.dshx-set-note { padding: 2px 0 8px; font-size: 10.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary, #8b93a1); }
.dshx-set-bg { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; gap: 14px; padding: 2px 0 10px; }
.dshx-set-thumb {
  width: 44px; height: 44px; border-radius: 10px; background-size: cover; background-position: center;
  background-color: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .14));
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l2, rgba(128, 128, 128, .3));
}
.dshx-set-thumb.is-empty { display: flex; align-items: center; justify-content: center; color: var(--dsw-alias-label-secondary, #8b93a1); }
.dshx-set-bgcopy { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.dshx-set-bgname {
  font-size: 12px; color: var(--dsw-alias-label-primary, #e6e8ee);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.dshx-set-bgsub {
  font-size: 10.5px; color: var(--dsw-alias-label-secondary, #8b93a1);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.dshx-set-bgact { display: flex; align-items: center; gap: 8px; }
.dshx-set-foot { display: flex; align-items: center; gap: 8px; width: 100%; }
.dshx-set-foot-note {
  flex: 1 1 auto; min-width: 0; font-size: 10.5px; letter-spacing: .02em;
  color: var(--dsw-alias-label-secondary, #8b93a1);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
@media (max-width: 560px) {
  .dshx-set-row { grid-template-columns: 1fr; gap: 6px; padding: 8px 0; }
  .dshx-set-ctl { justify-content: flex-start; }
}
/* ── skills browser ──────────────────────────────────────────────── */
.dshx-skill-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.dshx-skill-stat { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); border-radius: 10px; background: var(--dsw-alias-bg-layer-1, #15181e); }
.dshx-skill-stat-k { font-size: 9.5px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-skill-stat-v { font-size: 20px; line-height: 1.2; color: var(--dsw-alias-label-primary, #e8ebf1); font-variant-numeric: tabular-nums; }
.dshx-skill-stat-v.is-small { font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-secondary, #c9cfdb); }
.dshx-skill-group { display: flex; flex-direction: column; gap: 8px; }
.dshx-skill-group-head { display: flex; align-items: baseline; gap: 8px; padding: 2px 2px 0; }
.dshx-skill-group-title { font-size: 10px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-skill-group-count { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #8b93a1); font-variant-numeric: tabular-nums; }
.dshx-skill-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; }
.dshx-skill-card { display: flex; flex-direction: column; align-items: stretch; gap: 6px; padding: 12px 14px; text-align: left; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); border-radius: 10px; background: var(--dsw-alias-bg-layer-1, #15181e); color: inherit; cursor: pointer; transition: border-color 120ms ease, transform 120ms ease, background 120ms ease; }
.dshx-skill-card:hover { border-color: var(--dsw-alias-border-l2, rgba(232,235,241,.18)); background: var(--dsw-alias-bg-layer-2, #1b1f27); transform: translateY(-1px); }
.dshx-skill-card-top { display: flex; align-items: center; gap: 6px; }
.dshx-skill-tag { display: inline-flex; align-items: center; padding: 1px 6px; border-radius: 999px; border: .5px solid var(--dsw-alias-border-l2, rgba(232,235,241,.2)); font-size: 9px; letter-spacing: .06em; text-transform: uppercase; color: var(--dsw-alias-label-secondary, #b8c0ce); }
.dshx-skill-tag.is-dim { opacity: .6; border-style: dashed; text-transform: none; letter-spacing: 0; }
.dshx-skill-card-name { font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary, #e8ebf1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-skill-card-desc { font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary, #a3aab7); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.dshx-skill-body { margin: 0; padding: 14px 16px; max-height: none; overflow-x: auto; font-family: "Cascadia Mono", "Consolas", "SFMono-Regular", monospace; font-size: 11.5px; line-height: 1.65; white-space: pre-wrap; word-break: break-word; color: var(--dsw-alias-label-primary, #dfe3ea); background: var(--dsw-alias-bg-base, #101317); border-top: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.06)); }
.dshx-skill-body:focus-visible { outline: 1px solid var(--dsw-alias-brand-primary, #7aa2ff); outline-offset: -2px; }
@media (max-width: 720px) { .dshx-skill-stats { grid-template-columns: 1fr; } }
`;

