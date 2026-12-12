// ── overview · mission control (prototype v6, landed) ────────────────────────────────────
// The 3D session sheet from prototypes/overview/v6.html, rebuilt on live data:
// the focused window is a real session replay, satellites fan to both sides,
// and the drawer continues the session through /session-task. Styles are the
// prototype stylesheet, renamed to mcx-* and scoped under this surface.
  const MC_CSS = "html[data-dshx-mc=\"on\"],html[data-dshx-mc=\"on\"] body{overflow:hidden!important}html[data-dshx-mc=\"on\"] .dshx-cm-pill,html[data-dshx-mc=\"on\"] .dshx-cm-host{display:none!important}html[data-dshx-mc=\"on\"] [class*=\"centerCol\"]{visibility:hidden!important}html[data-dshx-mc=\"on\"] [class*=\"sidebarCol\"],html[data-dshx-mc=\"on\"] [class*=\"rightbarCol\"],html[data-dshx-mc=\"on\"] [class*=\"bottomRow\"],html[data-dshx-mc=\"on\"] .dshx-tabstrip{display:none!important}html[data-dshx-mc=\"on\"] .dshx-rail{display:none!important}html[data-dshx-mc=\"on\"] [class*=\"dshx-tabs-lead\"],html[data-dshx-mc=\"on\"] [class*=\"dshx-tabs-tool\"],html[data-dshx-mc=\"on\"] [class*=\"dshx-tabs-trail\"]{display:none!important}html[data-dshx-mc=\"on\"] [class*=\"dshx-tab\"]:not(.dshx-tabs-lead):not(.dshx-tabs-tool){display:none!important}html[data-dshx-mc=\"on\"] [class*=\"an3WzG_header\"]{display:none!important}html[data-dshx-mc=\"on\"] [role=\"menubar\"]{display:none!important}html[data-dshx-mc=\"on\"] div[data-windows-menu]{display:none!important}\n.mcx-root{\n  /* One design system: every surface reads the same appearance tokens the\n     conversation page uses, so colourway / scheme / accent / wallpaper reach\n     the overview too. */\n  --bg:var(--dsw-alias-bg-base,#0f1115);\n  --panel:var(--dsw-alias-bg-layer-1,#15181e);\n  --ink:var(--dsw-alias-label-primary,#e8ebf1);\n  --muted:var(--dsw-alias-label-secondary,#a3aab7);\n  --dim:var(--dsw-alias-label-tertiary,color-mix(in srgb,var(--muted) 66%,var(--bg)));\n  --line:var(--dsw-alias-border-l1,rgba(232,235,241,.08));\n  --line2:color-mix(in srgb,var(--line) 65%,transparent);\n  --now:var(--dsw-alias-state-warn-primary,#e9b13f);\n  --teal:var(--dsw-alias-brand-primary,#6d8bff);\n  --teal2:color-mix(in srgb,var(--teal) 62%,var(--ink));\n  --danger:var(--dsw-alias-state-error-primary,#ff6b6b);\n  --ok:var(--dsw-alias-state-success-primary,#3fcf8e);\n  --shadow-color:rgba(0,0,0,.58);\n  --vignette:rgba(0,0,0,.62);\n  --f-display:var(--dsw-specific-font-ui,-apple-system,\"Segoe UI\",\"Microsoft YaHei\",system-ui,sans-serif);\n  --f-ui:var(--dsw-specific-font-ui,-apple-system,\"Segoe UI\",\"Microsoft YaHei\",system-ui,sans-serif);\n  --f-lat:var(--dsw-specific-font-ui,-apple-system,\"Segoe UI\",\"Microsoft YaHei\",system-ui,sans-serif);\n  --mono:var(--dsw-specific-font-mono,ui-monospace,\"SF Mono\",Menlo,Consolas,monospace);\n  --ease:cubic-bezier(.16,1,.3,1);\n}\nbody:not([data-ds-dark-theme]) .mcx-root{--shadow-color:rgba(20,25,27,.18);--vignette:rgba(20,25,27,0)}\n.mcx-root *{box-sizing:border-box;margin:0;padding:0}\n\n.mcx-root{position:fixed;inset:0;z-index:1;background:var(--bg);color:var(--ink);font-family:var(--f-ui);overflow:hidden;-webkit-font-smoothing:antialiased;font-feature-settings:\"tnum\" 1}\n::selection{background:color-mix(in srgb,var(--teal) 25%,transparent)}\n\n/* ============ space ============ */\n.mcx-space{position:fixed;inset:0;overflow:hidden;\n  background:\n    radial-gradient(95% 60% at 50% 34%,color-mix(in srgb,var(--teal) 9%,transparent),transparent 64%),\n    radial-gradient(50% 34% at 50% 100%,color-mix(in srgb,var(--now) 3%,transparent),transparent 72%),\n    var(--bg);\n}\n.mcx-aurora{position:absolute;inset:-20%;\n  background:\n    radial-gradient(28% 22% at 34% 30%,color-mix(in srgb,var(--teal) 12%,transparent),transparent 70%),\n    radial-gradient(24% 20% at 68% 24%,color-mix(in srgb,var(--teal) 7%,transparent),transparent 70%),\n    radial-gradient(30% 24% at 56% 78%,color-mix(in srgb,var(--teal) 14%,transparent),transparent 72%);\n  filter:blur(30px);opacity:.75;animation:mcx-aurora 26s ease-in-out infinite alternate}\n@keyframes mcx-aurora{\n  from{transform:translate3d(-2%,-1%,0) scale(1)}\n  to{transform:translate3d(3%,2%,0) scale(1.08)}\n}\n.mcx-floor{position:absolute;left:-40%;right:-40%;top:56%;height:130%;\n  transform:rotateX(74deg);transform-origin:50% 0;\n  background:\n    repeating-linear-gradient(90deg,color-mix(in srgb,var(--ink) 14%,transparent) 0 1px,transparent 1px 88px),\n    repeating-linear-gradient(0deg,color-mix(in srgb,var(--ink) 10%,transparent) 0 1px,transparent 1px 88px);\n  -webkit-mask-image:radial-gradient(58% 68% at 50% 0,#000 8%,rgba(0,0,0,.6) 46%,transparent 78%);\n  mask-image:radial-gradient(58% 68% at 50% 0,#000 8%,rgba(0,0,0,.6) 46%,transparent 78%);\n  opacity:.85;pointer-events:none;animation:mcx-floorDrift 40s linear infinite}\n@keyframes mcx-floorDrift{from{background-position:0 0,0 0}to{background-position:0 88px,0 88px}}\n.mcx-beacon{position:fixed;left:50%;top:46%;width:1180px;height:1180px;margin:-590px 0 0 -590px;\n  border-radius:50%;z-index:1;pointer-events:none;filter:blur(16px);opacity:.55;\n  background:conic-gradient(from 0deg,transparent 0 74%,color-mix(in srgb,var(--teal) 8%,transparent) 86%,color-mix(in srgb,var(--now) 4%,transparent) 92%,transparent 100%);\n  animation:mcx-spin 30s linear infinite}\n@keyframes mcx-spin{to{transform:rotate(360deg)}}\n.mcx-horizon{position:absolute;left:0;right:0;top:53.5%;height:1px;background:\n  linear-gradient(90deg,transparent,color-mix(in srgb,var(--teal) 20%,transparent) 22%,color-mix(in srgb,var(--now) 16%,transparent) 50%,color-mix(in srgb,var(--teal) 20%,transparent) 78%,transparent);\n  filter:blur(.4px);opacity:.5;pointer-events:none}\n.mcx-haze{position:absolute;inset:0;pointer-events:none;\n  background:radial-gradient(46% 40% at 50% 44%,color-mix(in srgb,var(--teal) 6%,transparent),transparent 72%)}\n.mcx-dust{position:absolute;inset:0;pointer-events:none;overflow:hidden}\n.mcx-dust i{position:absolute;width:2px;height:2px;border-radius:50%;background:var(--ink);\n  animation:mcx-drift linear infinite}\n@keyframes mcx-drift{\n  0%{transform:translate3d(0,0,0);opacity:0}\n  12%{opacity:.5}\n  85%{opacity:.3}\n  100%{transform:translate3d(var(--dx,10px),-150px,0);opacity:0}\n}\n.mcx-vignette{position:absolute;inset:0;pointer-events:none;\n  background:radial-gradient(118% 88% at 50% 44%,transparent 52%,var(--vignette) 100%)}\n.mcx-noise{position:absolute;inset:0;pointer-events:none;opacity:.045;\n  background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\")}\n\n/* ============ chrome ============ */\n.mcx-top{position:fixed;left:0;right:0;top:0;height:64px;display:flex;align-items:center;\n  padding:0 30px;gap:22px;z-index:60;\n  background:linear-gradient(to bottom,color-mix(in srgb,var(--bg) 90%,transparent),color-mix(in srgb,var(--bg) 0%,transparent))}\n.mcx-brand{display:flex;align-items:center;gap:10px;font-family:var(--f-lat);font-size:15px;\n  letter-spacing:.30em;font-weight:600}\n.mcx-brand .mcx-wave{width:20px;height:12px;flex:none}\n.mcx-top .mcx-sep{width:1px;height:16px;background:var(--line)}\n.mcx-crumb{font-size:13px;color:var(--ink);letter-spacing:.06em}\n.mcx-top .mcx-grow{flex:1}\n.mcx-sync{font-size:10.5px;color:var(--muted);display:flex;align-items:center;gap:7px}\n.mcx-sync i{width:5px;height:5px;border-radius:50%;background:var(--teal);\n  box-shadow:0 0 8px var(--teal);animation:mcx-beat 2.4s infinite}\n@keyframes mcx-beat{0%,100%{opacity:.35}50%{opacity:1}}\n.mcx-tbtn{font:400 12px/1 var(--f-ui);color:var(--muted);background:none;\n  border:1px solid var(--line);padding:7px 12px;display:flex;gap:9px;align-items:center;cursor:pointer;\n  transition:color .2s,border-color .2s,background .2s,box-shadow .2s}\n.mcx-tbtn:hover{color:var(--ink);border-color:color-mix(in srgb,var(--muted) 28%,transparent)}\n.mcx-tbtn kbd{font-family:var(--mono);font-size:9px;color:var(--dim);border:1px solid var(--line);padding:2px 4px}\n.mcx-tbtn.mcx-now{color:var(--now);border-color:color-mix(in srgb,var(--now) 32%,transparent)}\n.mcx-tbtn.mcx-now kbd{color:color-mix(in srgb,var(--now) 55%,transparent);border-color:color-mix(in srgb,var(--now) 24%,transparent)}\n.mcx-tbtn.mcx-now:hover{background:color-mix(in srgb,var(--now) 10%,transparent);border-color:var(--now);box-shadow:0 0 22px -8px var(--now)}\n.mcx-tbtn.mcx-now kbd{color:color-mix(in srgb,var(--now) 60%,transparent)}\n\n/* ============ hud ============ */\n.mcx-hud{position:fixed;z-index:50;pointer-events:none}\n.mcx-hud.mcx-tl{left:30px;top:82px}\n.mcx-clock{font-family:var(--f-display);font-size:58px;line-height:.86;font-weight:600;letter-spacing:.01em}\n.mcx-clock small{font-size:15px;color:var(--dim);font-weight:400;letter-spacing:.14em;margin-left:6px}\n.mcx-date{margin-top:10px;font-size:11.5px;color:var(--muted);letter-spacing:.10em}\n.mcx-date b{color:var(--ink);font-weight:500}\n\n/* the day's total is the one headline; the live states sit beneath it as a\n   single quiet line. At rest everything but the counter dims; a state lights\n   its chip only when it has something to report. */\n.mcx-hud.mcx-tr{right:30px;top:82px;display:flex;flex-direction:column;align-items:flex-end;gap:9px;text-align:right}\n.mcx-total{display:flex;align-items:baseline;justify-content:flex-end;gap:11px;line-height:1}\n.mcx-total .mcx-k{line-height:1;font-size:10px;color:var(--dim);letter-spacing:.14em}\n.mcx-total .mcx-v{font-family:var(--f-display);font-size:37px;line-height:1;font-weight:600;color:var(--ink);letter-spacing:.01em;font-variant-numeric:tabular-nums}\n.mcx-run-row{display:flex;align-items:center;gap:16px;margin-top:-4px}\n.mcx-stat{display:flex;align-items:center;gap:6px;color:var(--dim);transition:color .4s var(--ease)}\n.mcx-stat .mcx-k{color:var(--dim);font-size:10px;letter-spacing:.15em;white-space:nowrap}\n.mcx-stat .mcx-v{color:inherit;font-family:var(--f-display);font-size:15px;line-height:1;font-weight:600;letter-spacing:.03em;font-variant-numeric:tabular-nums;min-width:9px}\n.mcx-mk{flex:none;width:9px;height:9px;color:inherit;opacity:.55;transition:opacity .4s var(--ease),color .4s var(--ease)}\n.mcx-stat.is-on{color:var(--ink)}\n.mcx-stat.is-on .mcx-mk{opacity:1}\n.mcx-stat.mcx-st-run.is-on{color:var(--now)}\n.mcx-stat.mcx-st-unread.is-on{color:var(--danger)}\n.mcx-mk-run{background:linear-gradient(currentColor,currentColor) 0 100%/2px 4px no-repeat,linear-gradient(currentColor,currentColor) 3.5px 100%/2px 9px no-repeat,linear-gradient(currentColor,currentColor) 7px 100%/2px 5.5px no-repeat}\n.mcx-stat.is-on .mcx-mk-run{animation:mcx-pulse 1.15s ease-in-out infinite alternate}\n@keyframes mcx-pulse{from{opacity:.62}to{opacity:1}}\n.mcx-mk-wait{border:1.4px solid currentColor;border-radius:50%}\n.mcx-mk-unread{width:6px;height:6px;margin:0 1.5px;border-radius:50%;background:currentColor}\n\n.mcx-hud.mcx-bl{left:30px;bottom:26px;width:300px}\n.mcx-hud.mcx-bl .mcx-lab{display:flex;justify-content:space-between;align-items:baseline;\n  font-size:9.5px;color:var(--dim);letter-spacing:.16em;margin-bottom:9px}\n.mcx-hud.mcx-bl .mcx-lab b{font-family:var(--f-display);font-size:17px;color:var(--ink);font-weight:600;letter-spacing:.02em}\n.mcx-strip{display:flex;align-items:flex-end;gap:2px;height:38px}\n.mcx-strip i{flex:1;background:color-mix(in srgb,var(--teal) 26%,transparent);min-height:1px;transition:background .3s}\n.mcx-strip i.on{background:var(--teal)}\n.mcx-strip i.mcx-peak{background:var(--now);box-shadow:0 0 12px -2px var(--now)}\n\n.mcx-hud.mcx-br{right:30px;bottom:26px;text-align:right;font-size:10px;color:var(--dim);line-height:2.1;\n  letter-spacing:.06em}\n.mcx-hud.mcx-br kbd{font-family:var(--mono);font-size:9px;border:1px solid var(--line);\n  padding:2px 5px;color:var(--muted);margin:0 2px}\n\n/* ============ stage ============ */\n.mcx-stage{position:fixed;inset:0;perspective:1700px;perspective-origin:50% 42%;z-index:10}\n.mcx-world{position:absolute;inset:0;transform-style:preserve-3d;\n  transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));\n  transition:transform .9s cubic-bezier(.2,.75,.2,1)}\n.mcx-slot{position:absolute;left:50%;top:50%;width:480px;height:470px;margin:-235px 0 0 -240px;\n  transform-style:preserve-3d;\n  transition:transform 1.05s var(--ease),opacity .7s ease,filter .7s ease;\n  will-change:transform,opacity}\n.mcx-slot .mcx-lift{width:100%;height:100%;transform-style:preserve-3d;position:relative}\n.mcx-slot.float .mcx-lift{animation:mcx-hover 8.5s ease-in-out infinite alternate}\n@keyframes mcx-hover{\n  from{transform:translate3d(0,-4px,0) rotateZ(-.25deg)}\n  to{transform:translate3d(0,5px,0) rotateZ(.25deg)}\n}\n\n/* ============ window ============ */\n.mcx-win{position:absolute;inset:0;display:flex;flex-direction:column;\n  background:linear-gradient(180deg,color-mix(in srgb,var(--panel) 96%,transparent),color-mix(in srgb,var(--panel) 97.5%,transparent));\n  border:1px solid color-mix(in srgb,var(--muted) 13%,transparent);\n  box-shadow:0 50px 100px -34px var(--shadow-color),0 0 0 1px color-mix(in srgb,var(--ink) 8%,transparent) inset;\n  color:var(--ink);text-align:left;cursor:pointer;overflow:hidden;\n  transition:border-color .45s,box-shadow .45s,transform .45s var(--ease)}\n.mcx-win:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--teal) 30%,transparent)}\n.mcx-win::after{content:\"\";position:absolute;inset:0;pointer-events:none;\n  background:linear-gradient(180deg,color-mix(in srgb,var(--teal) 6%,transparent),transparent 26%)}\n.mcx-slot.is-focus .mcx-win{border-color:color-mix(in srgb,var(--now) 34%,transparent);\n  box-shadow:0 70px 150px -40px var(--shadow-color),0 0 90px -26px color-mix(in srgb,var(--teal) 28%,transparent),0 0 0 1px color-mix(in srgb,var(--now) 10%,transparent) inset}\n.mcx-slot.is-focus .mcx-win:hover{transform:none}\n/* 聚焦角标 */\n.mcx-corner{position:absolute;width:13px;height:13px;border:1px solid var(--now);opacity:0;\n  transition:opacity .35s;pointer-events:none;z-index:3}\n.mcx-corner.mcx-tl{left:-5px;top:-5px;border-right:0;border-bottom:0}\n.mcx-corner.mcx-tr{right:-5px;top:-5px;border-left:0;border-bottom:0}\n.mcx-corner.mcx-bl{left:-5px;bottom:-5px;border-right:0;border-top:0}\n.mcx-corner.mcx-br{right:-5px;bottom:-5px;border-left:0;border-top:0}\n.mcx-slot.is-focus .mcx-corner{opacity:.9}\n.mcx-win:focus-visible{outline:1px solid var(--teal);outline-offset:5px}\n.mcx-state.wait{color:var(--now)}\n.mcx-state.wait::before{content:\"\";width:6px;height:6px;border-radius:50%;border:1px solid var(--now);\n  box-shadow:0 0 10px -2px var(--now)}\n/* 扫描线 */\n.mcx-slot.is-focus .mcx-win .mcx-scan{position:absolute;left:0;right:0;height:1px;top:0;pointer-events:none;\n  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--teal) 50%,transparent),transparent);\n  animation:mcx-scan 7.5s linear infinite;opacity:.35}\n@keyframes mcx-scan{from{top:8%}to{top:94%}}\n\n.mcx-win-bar{height:40px;flex:none;display:flex;align-items:center;gap:10px;padding:0 13px;\n  border-bottom:1px solid var(--line2);background:color-mix(in srgb,var(--ink) 1.2%,transparent)}\n.mcx-lights{display:flex;gap:6px;flex:none}\n.mcx-lights i{width:9px;height:9px;border-radius:50%;background:var(--dim);transition:background .3s}\n.mcx-slot.is-focus .mcx-lights i.mcx-l1{background:var(--danger)}\n.mcx-slot.is-focus .mcx-lights i.mcx-l2{background:var(--now)}\n.mcx-slot.is-focus .mcx-lights i.mcx-l3{background:var(--ok)}\n.mcx-win-t{flex:1;font-size:12.5px;color:var(--muted);letter-spacing:.03em;\n  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mcx-win-t b{color:var(--ink);font-weight:500}\n.mcx-pulse{display:flex;align-items:flex-end;gap:2px;height:11px;flex:none;margin-right:4px}\n.mcx-pulse i{width:2px;background:color-mix(in srgb,var(--teal) 45%,transparent);height:3px}\n.mcx-pulse.live i{background:var(--now);animation:mcx-pulseBar 1.3s ease-in-out infinite}\n@keyframes mcx-pulseBar{0%,100%{height:3px;opacity:.5}50%{height:11px;opacity:1}}\n.mcx-win-id{font-family:var(--mono);font-size:9.5px;color:var(--dim);letter-spacing:.04em}\n.mcx-unread{font-family:var(--mono);font-size:9px;color:var(--now);border:1px solid color-mix(in srgb,var(--now) 45%,transparent);\n  padding:1px 5px;border-radius:8px;letter-spacing:.02em;line-height:1.2}\n\n.mcx-win-body{flex:1;display:flex;flex-direction:column;overflow:hidden;position:relative}\n.mcx-win-meta{display:flex;align-items:center;gap:10px;padding:12px 17px 8px;flex:none}\n.mcx-proj{display:inline-flex;align-items:center;gap:6px;font-size:9.5px;color:var(--muted);letter-spacing:.08em}\n.mcx-proj i{width:6px;height:6px;border-radius:1px}\n.mcx-state{font-size:9.5px;letter-spacing:.10em;color:var(--dim);margin-left:auto;display:flex;align-items:center;gap:6px}\n.mcx-state.live{color:var(--now)}\n.mcx-state.live::before{content:\"\";width:5px;height:5px;border-radius:50%;background:var(--now);\n  box-shadow:0 0 10px var(--now);animation:mcx-beat 1.6s infinite}\n.mcx-state.ready::before{content:\"\";width:5px;height:5px;border-radius:50%;background:var(--dim)}\n\n.mcx-trans{flex:1;overflow-y:auto;overflow-x:hidden;padding:4px 19px 10px;display:flex;flex-direction:column;gap:12px;\n  scrollbar-width:none;\n  -webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 16px,#000 93%,transparent 100%);\n  mask-image:linear-gradient(to bottom,transparent 0,#000 16px,#000 93%,transparent 100%)}\n.mcx-trans::-webkit-scrollbar{display:none}\n.mcx-msg{display:flex;flex-direction:column;gap:5px;flex:none;\n  transition:opacity .4s ease,transform .45s var(--ease)}\n.mcx-msg .mcx-who{font-size:9px;letter-spacing:.16em;color:var(--dim)}\n.mcx-msg.mcx-u .mcx-who{color:color-mix(in srgb,var(--ink) 42%,transparent)}\n.mcx-msg.mcx-u p{font-size:12.5px;line-height:1.65;color:var(--ink);background:color-mix(in srgb,var(--ink) 3.5%,transparent);\n  border:1px solid var(--line2);padding:8px 11px;align-self:flex-start;max-width:94%}\n.mcx-msg.mcx-a p{font-size:12.5px;line-height:1.72;color:var(--ink)}\n.mcx-msg .mcx-tool{font-family:var(--mono);font-size:10px;color:var(--muted);display:flex;gap:8px;align-items:center;\n  padding:5px 9px;border:1px solid var(--line2);background:color-mix(in srgb,var(--teal) 5%,transparent);align-self:flex-start}\n.mcx-msg .mcx-tool s{text-decoration:none;color:var(--teal)}\n.mcx-caret{display:inline-block;width:7px;height:13px;background:var(--now);vertical-align:-2px;\n  margin-left:2px;animation:mcx-blink 1s steps(1) infinite}\n@keyframes mcx-blink{50%{opacity:0}}\n\n.mcx-win-foot{flex:none;border-top:1px solid var(--line2);padding:10px 15px;\n  display:flex;align-items:center;gap:10px;background:color-mix(in srgb,var(--ink) 4%,transparent)}\n.mcx-win-foot .mcx-dot{width:6px;height:6px;border-radius:50%;background:var(--now);\n  box-shadow:0 0 10px var(--now);flex:none;animation:mcx-beat 1.6s infinite}\n.mcx-win-foot .mcx-txt{font-size:10.5px;color:var(--muted);letter-spacing:.04em;flex:1;\n  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.mcx-win-foot .mcx-num{font-family:var(--f-display);font-size:15px;color:var(--dim);letter-spacing:.04em}\n.mcx-win-foot.ready .mcx-dot{background:var(--dim);box-shadow:none;animation:none}\n.mcx-win-foot.ready .mcx-txt{color:var(--dim)}\n\n/* 卫星窗：虚化 + 低饱和 */\n.mcx-slot:not(.is-focus) .mcx-win{filter:saturate(.9)}\n.mcx-slot.far .mcx-win{filter:blur(.7px) saturate(.85) brightness(.9)}\n.mcx-win.compact .mcx-trans{gap:10px;padding-bottom:2px}\n.mcx-win.compact .mcx-msg p{font-size:11px;line-height:1.62}\n\n/* ============ pager ============ */\n.mcx-pager{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:55;\n  display:flex;align-items:center;gap:14px;font-size:10px;color:var(--dim);letter-spacing:.14em;\n  pointer-events:none}\n.mcx-pager b{font-family:var(--f-display);font-size:15px;color:var(--ink);font-weight:600;letter-spacing:.05em}\n.mcx-pager .mcx-bar{width:120px;height:1px;background:var(--line);position:relative;overflow:hidden}\n.mcx-pager .mcx-bar span{position:absolute;left:0;top:0;height:1px;background:var(--teal);transition:width .6s var(--ease)}\n/* ============ detail 详情层 ============ */\n.mcx-detail{position:fixed;inset:0;z-index:78;display:grid;place-items:center;\n  background:radial-gradient(58% 60% at 50% 42%,color-mix(in srgb,var(--bg) 40%,transparent),color-mix(in srgb,var(--bg) 80%,transparent));\n  backdrop-filter:blur(12px);opacity:0;pointer-events:none;transition:opacity .35s ease}\n.mcx-detail.on{opacity:1;pointer-events:auto}\n.mcx-detail-card{width:min(900px,90vw);height:auto;min-height:520px;max-height:82vh;display:flex;flex-direction:column;\n  background:linear-gradient(180deg,color-mix(in srgb,var(--panel) 97%,transparent),color-mix(in srgb,var(--panel) 98%,transparent));\n  border:1px solid var(--line2);box-shadow:0 70px 160px -70px var(--shadow-color),0 0 0 1px color-mix(in srgb,var(--teal) 10%,transparent) inset;\n  transform:translateY(26px) scale(.975);opacity:0;\n  transition:transform .5s var(--ease),opacity .4s ease}\n.mcx-detail.on .mcx-detail-card{transform:none;opacity:1}\n.mcx-detail-head{flex:none;display:flex;align-items:center;gap:16px;padding:15px 20px;\n  border-bottom:1px solid var(--line2);position:relative}\n.mcx-d-back{font:500 11px/1 var(--f-ui);color:var(--muted);background:none;border:1px solid var(--line);\n  padding:7px 11px;cursor:pointer;letter-spacing:.04em;transition:all .25s;flex:none}\n.mcx-d-back:hover{color:var(--ink);border-color:var(--line2)}\n.mcx-d-titlewrap{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}\n.mcx-d-title{font:500 17px/1.2 var(--f-display);color:var(--ink);letter-spacing:.02em;margin:0;\n  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mcx-d-sub{display:flex;align-items:center;gap:9px;font-family:var(--mono);font-size:9.5px;\n  color:var(--dim);letter-spacing:.05em}\n.mcx-d-proj{display:flex;align-items:center;gap:5px}\n.mcx-d-proj i{width:6px;height:6px;border-radius:2px;background:var(--pc,var(--muted))}\n.mcx-d-sub .mcx-sep{width:1px;height:9px;background:var(--line2)}\n.mcx-d-dot{width:5px;height:5px;border-radius:50%;background:var(--now)}\n.mcx-d-dot.wait{background:none;border:1px solid var(--now)}\n.mcx-d-actions{display:flex;align-items:center;gap:12px;position:relative;flex:none}\n.mcx-d-id{font-family:var(--mono);font-size:10px;color:var(--dim);letter-spacing:.05em}\n.mcx-d-menu-btn{background:none;border:1px solid var(--line);color:var(--muted);\n  width:28px;height:28px;cursor:pointer;font-size:14px;line-height:1;transition:all .25s}\n.mcx-d-menu-btn:hover{color:var(--ink);border-color:var(--line2)}\n.mcx-d-menu{position:absolute;right:0;top:34px;min-width:190px;padding:5px;display:none;\n  background:color-mix(in srgb,var(--panel) 98%,transparent);border:1px solid var(--line2);\n  box-shadow:0 24px 60px -20px var(--shadow-color);z-index:5}\n.mcx-d-menu.on{display:block}\n.mcx-d-menu button{display:block;width:100%;text-align:left;background:none;border:0;color:var(--muted);\n  font:400 11.5px/1 var(--f-ui);letter-spacing:.03em;padding:10px 11px;cursor:pointer}\n.mcx-d-menu button:hover{background:color-mix(in srgb,var(--ink) 5%,transparent);color:var(--ink)}\n.mcx-d-menu button.mcx-danger{color:var(--now)}\n.mcx-d-detail-body{flex:1 1 auto;min-height:0;overflow-y:auto}\n.mcx-d-detail-body .mcx-trans{flex:none;overflow:visible;max-height:none}\n.mcx-d-trans{gap:18px;padding:22px 26px 26px}\n.mcx-d-trans .mcx-msg p{font-size:13.5px;line-height:1.78}\n.mcx-d-trans .mcx-msg .mcx-who{font-size:10px}\n.mcx-d-foot{flex:none;display:flex;flex-direction:column;gap:8px;padding:12px 20px 10px;\n  border-top:1px solid var(--line2)}\n.mcx-d-composer{display:flex;align-items:center;gap:10px}\n.mcx-d-composer input{flex:1;background:color-mix(in srgb,var(--ink) 2.8%,transparent);border:1px solid var(--line);\n  color:var(--ink);font:400 12.5px/1.4 var(--f-ui);letter-spacing:.03em;padding:10px 12px;outline:none;\n  transition:border-color .25s,background .25s}\n.mcx-d-composer input::placeholder{color:var(--dim)}\n.mcx-d-composer input:focus{border-color:color-mix(in srgb,var(--teal) 50%,transparent);background:color-mix(in srgb,var(--teal) 4%,transparent)}\n.mcx-d-send{flex:none;background:color-mix(in srgb,var(--now) 10%,transparent);border:1px solid color-mix(in srgb,var(--now) 50%,transparent);\n  color:var(--now);font:500 11px/1 var(--f-ui);letter-spacing:.05em;padding:10px 14px;\n  cursor:pointer;transition:all .25s}\n.mcx-d-send:hover{background:color-mix(in srgb,var(--now) 18%,transparent);color:var(--ink)}\n.mcx-d-hint{display:flex;gap:8px;align-items:center;font-family:var(--mono);font-size:9.5px;\n  color:var(--dim);letter-spacing:.05em}\n.mcx-toast{position:fixed;left:50%;top:76px;transform:translateX(-50%) translateY(-8px);z-index:70;\n  font-size:11px;color:var(--ink);background:color-mix(in srgb,var(--panel) 94%,transparent);border:1px solid var(--line);\n  padding:8px 15px;letter-spacing:.06em;opacity:0;pointer-events:none;\n  transition:opacity .3s,transform .3s var(--ease)}\n.mcx-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}\n.mcx-root.expo .mcx-hud.mcx-tl .mcx-clock{opacity:.30;transition:opacity .5s}\n.mcx-root.expo .mcx-pager{opacity:.55}\n@media (max-width:1100px){\n  .mcx-hud.mcx-tr{gap:10px}\n  .mcx-run-row{gap:13px}\n  .mcx-total .mcx-v{font-size:30px}\n  .mcx-hud.mcx-br{display:none}\n}\n@media (prefers-reduced-motion: reduce){\n  .mcx-floor,.mcx-beacon,.mcx-aurora,.mcx-dust i,.mcx-pulse.live i,.mcx-slot.is-focus .mcx-win .mcx-scan,.mcx-slot.float .mcx-lift{animation:none!important}\n}\n\n/* ---- shell layout patch ---- */\n.mcx-top{padding-right:30px}\n.mcx-build{font:400 9px/1 var(--mono);letter-spacing:.16em;color:var(--dim);opacity:.8;white-space:nowrap}\n.mcx-hud.mcx-tr{top:82px;right:30px;display:flex;flex-direction:column;align-items:flex-end;gap:9px;text-align:right}\n.mcx-hud.mcx-actions{top:auto;bottom:26px;right:30px;display:flex;gap:10px;justify-content:flex-end;align-items:center}\n.mcx-hud.mcx-brstats{display:none!important}\n.mcx-pager{display:none!important}\n@media (max-width:1240px){.mcx-hud.mcx-tr{top:78px;right:16px;gap:10px}.mcx-hud.mcx-actions{bottom:22px;right:20px}\n  .mcx-run-row{gap:14px}.mcx-total .mcx-v{font-size:31px}}\n\n/* ---- drawer: conversation surface, same rhythm as the session page ---- */\n.mcx-detail{background:radial-gradient(70% 70% at 50% 30%,color-mix(in srgb,var(--bg) 55%,transparent),color-mix(in srgb,var(--bg) 88%,transparent))}\n.mcx-detail-card{width:min(980px,92vw);height:min(760px,86vh);min-height:0;max-height:none;\n  background:var(--panel);border:1px solid var(--line2);box-shadow:0 70px 160px -70px var(--shadow-color)}\n.mcx-detail-head{padding:12px 18px;gap:14px;background:color-mix(in srgb,var(--ink) 1.2%,transparent)}\n.mcx-d-back{font:500 11px/1 var(--f-ui);letter-spacing:.04em;padding:7px 10px}\n.mcx-d-title{font-size:15px}\n.mcx-d-detail-body{flex:1 1 auto;min-height:0;overflow:hidden;\n  background:linear-gradient(180deg,color-mix(in srgb,var(--teal) 3.5%,transparent),transparent 160px)}\n.mcx-chat{height:100%;overflow-y:auto;padding:28px 30px 20px;display:flex;flex-direction:column;gap:22px;\n  scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--ink) 14%,transparent) transparent}\n.mcx-chat::-webkit-scrollbar{width:6px}\n.mcx-chat::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ink) 14%,transparent)}\n.mcx-chat .mcx-msg{max-width:780px;width:100%;align-self:center;display:flex;flex-direction:column;gap:7px;\n  flex:none;transition:opacity .45s ease,transform .5s var(--ease)}\n.mcx-chat .mcx-msg.mcx-a p{font-size:13px;line-height:1.85;color:var(--ink);white-space:pre-wrap;word-break:break-word}\n.mcx-chat .mcx-msg.mcx-u{align-self:flex-end;max-width:min(640px,86%)}\n.mcx-chat .mcx-msg.mcx-u p{font-size:13px;line-height:1.78;color:var(--ink);white-space:pre-wrap;word-break:break-word;\n  background:color-mix(in srgb,var(--teal) 7%,transparent);border:1px solid color-mix(in srgb,var(--teal) 22%,transparent);padding:11px 14px;border-radius:2px}\n.mcx-msg-head{display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:9.5px;\n  letter-spacing:.08em;color:var(--dim)}\n.mcx-avatar{width:18px;height:18px;display:grid;place-items:center;color:var(--teal);\n  border:1px solid color-mix(in srgb,var(--teal) 35%,transparent);font-size:9px;line-height:1}\n.mcx-msg-time{font-family:var(--mono);font-size:9px;color:var(--dim);letter-spacing:.06em}\n.mcx-chat .mcx-toolmsg{max-width:780px;align-self:center;width:100%}\n.mcx-chat .mcx-msg .mcx-tool{white-space:pre-wrap;word-break:break-word;max-width:100%}\n.mcx-d-foot{padding:10px 18px 10px;background:color-mix(in srgb,var(--bg) 55%,transparent);border-top:1px solid var(--line2)}\n.mcx-d-composer{max-width:780px;width:100%;margin:0 auto}\n.mcx-d-composer input{font:400 13px/1.4 var(--f-ui);padding:11px 13px}\n.mcx-d-hint{max-width:780px;width:100%;margin:0 auto}\n.mcx-md-h{font-weight:600;color:var(--ink);letter-spacing:.02em;margin:5px 0 3px}\n.mcx-md-h1{font-size:14.5px}\n.mcx-md-h2{font-size:13.5px}\n.mcx-md-h3{font-size:13px}\n.mcx-md-p{margin:2px 0}\n.mcx-md-gap{height:6px}\n.mcx-md-li{display:flex;gap:7px;align-items:flex-start}\n.mcx-md-dot{color:var(--teal);line-height:1.7}\n.mcx-md-code{font-family:var(--mono);font-size:11.5px;background:color-mix(in srgb,var(--ink) 6%,transparent);\n  padding:1px 5px;border-radius:2px;color:var(--ink)}\n\n/* ---- real conversation clone: the session page's own chat DOM in the drawer ----\n   The chat package ships its CSS modules globally (style[data-plugin-css]), so a\n   cloned flow keeps the exact session-page look; only the scroll shell is ours. */\n.mcx-clone-host{display:block;height:100%;min-height:0;overflow:hidden;padding:0!important;gap:0!important}\n.mcx-clone{height:100%;overflow-y:auto;margin:0 auto;scrollbar-width:thin;\n  scrollbar-color:color-mix(in srgb,var(--ink) 14%,transparent) transparent}\n.mcx-clone::-webkit-scrollbar{width:6px}\n.mcx-clone::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ink) 14%,transparent)}\n\n/* ---- session modal ----\n   Clicking a window opens the shell's own session page full-bleed; the\n   overview world stays mounted but is clipped by a rounded-rect hole, so the\n   page itself shows through the frame with its real markup, font sizes,\n   scrolling and composer. The page is pulled up by half the leftover space so\n   its tab strip sits above the hole (no header) while the composer still lands\n   on the hole's bottom edge. */\nhtml[data-dshx-mc=\"session\"] .dshx-mc{pointer-events:none}\n/* The shell's window header (title row + tab strip) must not show inside the\n   frame; the conversation column is then sized to the hole instead of being\n   shifted, so nothing of the page is cropped. */\nhtml[data-dshx-mc] [class*=\"an3WzG_header\"],html[data-dshx-mc] [class*=\"an3WzG_tabs\"]{display:none!important}\n/* v1.15.18 real resize: the conversation column itself becomes the card window.\n   Its size is driven by the hole rect the overlay computes (--mcx-hole-*),\n   created by mcApplyHoleLayout in the engine. */\nhtml[data-dshx-mc=\"session\"] [class*=\"centerCol\"]{\n  position:fixed!important;\n  left:var(--mcx-hole-x,50%)!important;top:var(--mcx-hole-y,50%)!important;\n  width:var(--mcx-hole-w,60vw)!important;height:var(--mcx-hole-h,80vh)!important;\n  margin:0!important;padding:0!important;transform:none!important;clip-path:none!important;\n  align-self:auto!important;overflow:hidden!important;visibility:visible!important;\n  border-radius:16px!important;box-shadow:0 30px 90px rgba(0,0,0,.6)!important}\nhtml[data-dshx-mc=\"session\"] [class*=\"mP3x-q_mainPanel\"],\nhtml[data-dshx-mc=\"session\"] [class*=\"an3WzG_root\"],\nhtml[data-dshx-mc=\"session\"] [class*=\"an3WzG_body\"]{height:100%!important;min-height:0!important}\nhtml[data-dshx-mc=\"session\"] [data-conversation-scroll]{height:100%!important;min-height:0!important;overflow-y:auto!important}\nhtml[data-dshx-mc] header[data-window-drag],html[data-dshx-mc] [data-window-drag]{display:none!important}\nhtml[data-dshx-mc=\"session\"] [class*=\"tabstrip\"],html[data-dshx-mc=\"session\"] [class*=\"tabStrip\"]{display:none!important}\nhtml[data-dshx-mc=\"session\"] .mcx-root{background:transparent!important;pointer-events:none!important}\nhtml[data-dshx-mc=\"session\"] .mcx-top,html[data-dshx-mc=\"session\"] .mcx-hud,html[data-dshx-mc=\"session\"] .mcx-toast{display:none!important}\nhtml[data-dshx-mc=\"session\"] .mcx-stage{pointer-events:none}\nhtml[data-dshx-mc=\"session\"] .mcx-world{transform:none!important}\nhtml[data-dshx-mc=\"session\"] .dshx-rail,html[data-dshx-mc=\"session\"] .dshx-tabstrip,\nhtml[data-dshx-mc=\"session\"] [class*=\"sidebarCol\"],html[data-dshx-mc=\"session\"] [class*=\"rightbarCol\"],\nhtml[data-dshx-mc=\"session\"] [class*=\"bottomRow\"],html[data-dshx-mc=\"session\"] [role=\"menubar\"],\nhtml[data-dshx-mc=\"session\"] div[data-windows-menu],html[data-dshx-mc=\"session\"] .dshx-dock{display:none!important}\n.mcx-hole{position:fixed;inset:0;z-index:9000;pointer-events:none;animation:mcxHoleIn .22s cubic-bezier(.2,.75,.25,1) both}\n@keyframes mcxHoleIn{from{opacity:0}to{opacity:1}}\n.mcx-hole-scrim{--bg:var(--dsw-alias-bg-base,#0f1115);position:fixed;inset:0;z-index:9100;pointer-events:none;\n  background:color-mix(in srgb,var(--bg) 56%,transparent);backdrop-filter:blur(6px) saturate(.8)}\n.mcx-hole-ring{position:fixed;z-index:9150;pointer-events:none;border-radius:16px;\n  border:1px solid color-mix(in srgb,var(--teal) 30%,transparent);\n  box-shadow:0 46px 130px -46px var(--shadow-color),0 10px 34px -18px var(--shadow-color),\n    inset 0 1px 0 color-mix(in srgb,var(--ink) 7%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--bg) 55%,transparent)}\n@media (prefers-reduced-motion:reduce){.mcx-hole{animation:none}}\n.mcx-hole-catch{position:fixed;z-index:9200;pointer-events:auto;background:transparent;cursor:default}\n\n\n/* ---- appearance: motion + density switches ---- */\n.dshx-mc[data-motion=\"off\"] *{animation:none!important}\n.dshx-mc[data-motion=\"off\"] .mcx-slot.float .mcx-lift{animation:none!important}\n.dshx-mc[data-density=\"compact\"] .mcx-clock{font-size:46px}\n.dshx-mc[data-density=\"compact\"] .mcx-date{margin-top:6px}\n.dshx-mc[data-density=\"compact\"] .mcx-hud.mcx-tl{top:76px}\n.dshx-mc[data-density=\"compact\"] .mcx-total .mcx-v{font-size:31px}\n.dshx-mc[data-density=\"compact\"] .mcx-hud.mc-tr{top:76px;gap:7px}\n\n/* ============ wallpaper (appearance studio) ============ */\n/* The image is painted by the shell on body::before with the studio's blur /\n   dim / fit. The console only has to stop covering it and drop the stage\n   props that would fight with a photograph. */\nhtml[data-dshx-bg=\"on\"] .mcx-root,\nhtml[data-dshx-bg=\"on\"] .mcx-space{background:none}\nhtml[data-dshx-bg=\"on\"] .mcx-floor,\nhtml[data-dshx-bg=\"on\"] .mcx-dust,\nhtml[data-dshx-bg=\"on\"] .mcx-noise,\nhtml[data-dshx-bg=\"on\"] .mcx-vignette{display:none}\nhtml[data-dshx-bg=\"on\"] .mcx-aurora{opacity:.35}\nhtml[data-dshx-bg=\"on\"] .mcx-top{background:linear-gradient(to bottom,color-mix(in srgb,var(--bg) 72%,transparent),transparent)}\n/* A halo for text that sits straight on the photo (clock, HUD, brand). */\nhtml[data-dshx-bg=\"on\"] .mcx-top,\nhtml[data-dshx-bg=\"on\"] .mcx-hud,\nhtml[data-dshx-bg=\"on\"] .mcx-brand,\nhtml[data-dshx-bg=\"on\"] .mcx-clock,\nhtml[data-dshx-bg=\"on\"] .mcx-date{text-shadow:0 1px 16px color-mix(in srgb,var(--bg) 88%,transparent),0 0 3px color-mix(in srgb,var(--bg) 55%,transparent)}\n\n/* ---- today's turn sparkline: the day drawn so far, ghosted after now ---- */\n.mcx-spark{width:148px;height:20px;margin-top:-1px;color:var(--ink)}\n.mcx-spark svg{display:block;width:100%;height:100%;overflow:visible}\n.mcx-spark .mcx-sp-area{fill:url(#mcx-sp-fill)}\n.mcx-spark .mcx-sp-line{fill:none;stroke:currentColor;stroke-width:1.25;stroke-opacity:.6;stroke-linejoin:round;stroke-linecap:round}\n.mcx-spark .mcx-sp-ghost{fill:none;stroke:currentColor;stroke-width:1;stroke-opacity:.13;stroke-dasharray:2 4;stroke-linecap:round}\n.mcx-spark .mcx-sp-ring{fill:none;stroke:var(--now);stroke-width:1;stroke-opacity:.45}\n.mcx-spark .mcx-sp-now{fill:var(--now)}\n";

  // Scope picker chrome. Kept out of MC_CSS so the prototype sheet stays a
  // faithful copy; these rules only ever apply to nodes this file creates.
  const MC_SCOPE_CSS = `
/* ============ workspace scope ============ */
.mcx-scope{position:relative;display:flex;align-items:center}
.mcx-scope-btn{display:flex;align-items:center;gap:8px;height:26px;padding:0 10px;
  border:1px solid var(--line);background:color-mix(in srgb,var(--panel) 46%,transparent);
  color:var(--muted);font-family:var(--f-ui);font-size:11px;letter-spacing:.10em;cursor:pointer;
  transition:border-color .25s,color .25s,background .25s}
.mcx-scope-btn:hover,.mcx-scope-btn.open{border-color:color-mix(in srgb,var(--teal) 42%,transparent);
  color:var(--ink);background:color-mix(in srgb,var(--panel) 78%,transparent)}
.mcx-scope-btn:focus-visible{outline:1px solid color-mix(in srgb,var(--teal) 60%,transparent);outline-offset:2px}
.mcx-scope-mark{width:5px;height:5px;border-radius:50%;background:var(--teal);flex:none;
  box-shadow:0 0 8px color-mix(in srgb,var(--teal) 80%,transparent)}
.mcx-scope-btn[data-all="1"] .mcx-scope-mark{background:var(--dim);box-shadow:none}
.mcx-scope-name{max-width:168px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mcx-scope-caret{width:0;height:0;border-left:3px solid transparent;border-right:3px solid transparent;
  border-top:4px solid currentColor;opacity:.65;transition:transform .25s var(--ease)}
.mcx-scope-btn.open .mcx-scope-caret{transform:rotate(180deg)}
.mcx-scope-menu{position:absolute;left:0;top:33px;width:262px;padding:6px;display:none;z-index:5;
  background:color-mix(in srgb,var(--panel) 97%,transparent);border:1px solid var(--line);
  box-shadow:0 34px 80px -28px rgba(0,0,0,.95),0 0 0 1px rgba(0,0,0,.35) inset;
  -webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.mcx-scope-menu.open{display:block;animation:mcx-scope-in .2s var(--ease)}
@keyframes mcx-scope-in{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:none}}
.mcx-scope-hd{display:flex;justify-content:space-between;align-items:baseline;padding:5px 8px 7px;
  font-size:9px;letter-spacing:.18em;color:var(--dim);border-bottom:1px solid var(--line2);margin-bottom:4px}
.mcx-scope-item{display:flex;align-items:center;gap:9px;width:100%;padding:7px 8px;border:0;background:none;
  color:var(--ink);font-family:var(--f-ui);font-size:12px;letter-spacing:.03em;text-align:left;cursor:pointer;
  transition:background .18s}
.mcx-scope-item:hover,.mcx-scope-item.is-active{background:color-mix(in srgb,var(--teal) 11%,transparent)}
.mcx-scope-item:focus-visible{outline:1px solid color-mix(in srgb,var(--teal) 55%,transparent);outline-offset:-1px}
.mcx-scope-item .mcx-sw-dot{width:6px;height:6px;border-radius:50%;flex:none;box-shadow:0 0 7px -1px currentColor}
.mcx-scope-item .mcx-sw-n{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mcx-scope-item .mcx-sw-tag{font-size:8.5px;letter-spacing:.10em;color:var(--dim);
  border:1px solid var(--line2);padding:1px 4px;flex:none}
.mcx-scope-item .mcx-sw-c{font-family:var(--mono);font-size:9.5px;color:var(--dim);flex:none}
.mcx-scope-item .mcx-sw-k{width:10px;flex:none;font-size:10px;color:var(--teal);text-align:right}
.mcx-scope-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:7px 8px 3px;border-top:1px solid var(--line2);margin-top:4px;
  font-size:8.5px;letter-spacing:.08em;color:var(--dim)}
.mcx-scope-foot .mcx-sw-hint{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mcx-scope-new{border:0;background:none;padding:2px 0;color:color-mix(in srgb,var(--teal) 66%,var(--ink));
  font-family:var(--f-ui);font-size:9.5px;letter-spacing:.10em;cursor:pointer;white-space:nowrap;
  border-bottom:1px dashed color-mix(in srgb,var(--teal) 40%,transparent);
  transition:color .2s,border-color .2s}
.mcx-scope-new:hover{color:var(--ink);border-bottom-color:color-mix(in srgb,var(--teal) 78%,transparent)}
.mcx-scope-new:focus-visible{outline:1px solid color-mix(in srgb,var(--teal) 55%,transparent);outline-offset:1px}
.mcx-newbtn{display:flex;align-items:center;gap:7px;height:26px;padding:0 11px 0 9px;
  border:1px solid color-mix(in srgb,var(--teal) 26%,var(--line));
  background:color-mix(in srgb,var(--teal) 8%,transparent);
  color:color-mix(in srgb,var(--teal) 70%,var(--ink));font-family:var(--f-ui);font-size:11px;
  letter-spacing:.10em;cursor:pointer;transition:border-color .25s,color .25s,background .25s}
.mcx-newbtn:hover{border-color:color-mix(in srgb,var(--teal) 60%,transparent);color:var(--ink);
  background:color-mix(in srgb,var(--teal) 16%,transparent)}
.mcx-newbtn:focus-visible{outline:1px solid color-mix(in srgb,var(--teal) 60%,transparent);outline-offset:2px}
.mcx-newbtn i{font-style:normal;font-size:13px;line-height:1;margin-top:-1px;color:var(--teal)}
.mcx-off{display:none !important}
.mcx-empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:13px;text-align:center;z-index:20;pointer-events:none}
.mcx-empty h6{font-family:var(--f-display);font-size:27px;font-weight:600;letter-spacing:.14em;color:var(--ink)}
.mcx-empty p{font-size:11px;color:var(--muted);letter-spacing:.08em}
.mcx-empty button{margin-top:8px;pointer-events:auto;height:30px;padding:0 16px;border:1px solid var(--line);
  background:color-mix(in srgb,var(--panel) 60%,transparent);color:var(--ink);font-family:var(--f-ui);
  font-size:11px;letter-spacing:.12em;cursor:pointer;transition:border-color .25s,background .25s}
.mcx-empty button:hover{border-color:color-mix(in srgb,var(--teal) 45%,transparent);
  background:color-mix(in srgb,var(--panel) 82%,transparent)}
@media (max-width:1240px){.mcx-scope-name{max-width:110px}.mcx-scope-menu{width:238px}}
/* Electron (win32) paints a native caption band over the top of the window
   (titleBarStyle:"hidden" + titleBarOverlay, ~40px) and the shell fills it with
   a -webkit-app-region:drag strip, which swallows clicks in that band. Carve
   the scope chip and its menu out of the draggable region so they stay
   clickable where the band overlaps the top bar. */
.mcx-scope,.mcx-scope-btn,.mcx-scope-menu,.mcx-newbtn,.mcx-scope-new{-webkit-app-region:no-drag}

/* ============ cost of the scene ============ */
/* The parallax engine writes --rx/--ry every frame while it runs. A 0.9s
   transition on the same transform would queue a second interpolator behind
   those writes (and keep the compositor busy after the pointer stops), so the
   world is driven by the engine alone. */
.mcx-world{transition:none}
/* A soft blur costs more the bigger the radius, on the GPU and on the software
   rasteriser alike; these layers are atmosphere, not content. */
.mcx-aurora{filter:blur(20px)}
.mcx-beacon{filter:blur(10px)}
/* Hidden tab: nothing on this surface is visible, so the ambient animation
   timeline is parked (the engine also stops its rAF loop). */
.dshx-mc[data-paused="1"] *{animation-play-state:paused!important}
/* Reduced motion: drop the particles instead of animating 42 of them. */
.dshx-mc[data-motion="off"] .mcx-dust{display:none}
`;

  const MC_REFRESH_MS = 30000;
  const MC_MAX_WINS = 6;
  const MC_COLORS = ['#2F979B', '#C6A87E', '#7DB3D6', '#C98FBF', '#8CC79B', '#D08B7E', '#9A9EE0', '#B6A06B'];

  function mcTitleOf(row) {
    const raw = row && row.title ? String(row.title).trim() : '';
    if (!raw || /^session[-_][0-9a-f-]{8,}/i.test(raw) || /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(raw)) return '未命名会话';
    return raw;
  }

  function mcHashOf(str) {
    let h = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i += 1) h = ((h * 31) >>> 0) + s.charCodeAt(i);
    return h >>> 0;
  }

  function mcShort(id) {
    const m = String(id || '').match(/([0-9a-f]{8})/i);
    return m ? m[1] : String(id || '').slice(0, 8);
  }

  function mcColorOf(name) {
    return MC_COLORS[mcHashOf(name) % MC_COLORS.length];
  }

  function mcProjectOf(cwd) {
    if (!cwd) return 'default-workspace';
    const parts = String(cwd).split(/[\\/]/).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : 'default-workspace';
  }

  const mcPad = (n) => String(n).padStart(2, '0');
  const mcMd = (d) => (d.getMonth() + 1) + '.' + mcPad(d.getDate());
  const mcHms = (d) => mcPad(d.getHours()) + ':' + mcPad(d.getMinutes()) + ':' + mcPad(d.getSeconds());

  function mcRel(ms) {
    if (!ms || ms < 0) return '刚刚';
    const minute = 60000;
    const hour = 60 * minute;
    const day = 24 * hour;
    if (ms < minute) return '刚刚';
    if (ms < hour) return Math.max(1, Math.round(ms / minute)) + ' 分钟前';
    if (ms < day) return Math.round(ms / hour) + ' 小时前';
    if (ms < 7 * day) return Math.round(ms / day) + ' 天前';
    return mcMd(new Date(ms));
  }

  function mcEl(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const SKELETON = `
  <div class="mcx-space">
    <div class="mcx-aurora"></div>
    <div class="mcx-floor"></div>
    <div class="mcx-beacon"></div>
    <div class="mcx-horizon"></div>
    <div class="mcx-haze"></div>
    <div class="mcx-dust"></div>
    <div class="mcx-vignette"></div>
    <div class="mcx-noise"></div>
  </div>
  <div class="mcx-top">
    <span class="mcx-brand">
      <svg class="mcx-wave" viewBox="0 0 20 12" fill="none" stroke="url(#mcxwl)" stroke-width="1.3" stroke-linecap="round">
        <path d="M0 6 L3.2 6 L4.3 2 L5.6 10 L6.8 4.5 L8 6 L11 6 L12.2 1.5 L13.6 10.5 L15 4 L16.2 6 L20 6"></path>
      </svg>
      HARNESS
    </span>
    <span class="mcx-sep"></span>
    <span class="mcx-crumb">总览 · 运行中的会话</span>
    <span class="mcx-sep"></span>
    <div class="mcx-scope" data-scope>
      <button class="mcx-scope-btn" data-scope-btn type="button" data-all="1" aria-haspopup="listbox"
        aria-expanded="false" title="按工作区筛选会话">
        <span class="mcx-scope-mark"></span>
        <span class="mcx-scope-name" data-scope-name>全部工作区</span>
        <span class="mcx-scope-caret"></span>
      </button>
      <div class="mcx-scope-menu" data-scope-menu role="listbox" aria-label="工作区筛选"></div>
    </div>
    <button class="mcx-newbtn" data-new-session type="button" title="在当前筛选的工作区里新建会话">
      <i>+</i><span>新建会话</span>
    </button>
    <span class="mcx-sep"></span>
    <span class="mcx-sync"><i></i>数据同步 <span data-sync>--:--:--</span></span>
    <span class="mcx-grow"></span>
    <span class="mcx-build" data-build title="自检：直接打开弹框层">BUILD</span>
  </div>
  <div class="mcx-hud mcx-tl">
    <div class="mcx-clock" data-clock>--:--<small>--</small></div>
    <div class="mcx-date" data-date></div>
  </div>
  <div class="mcx-hud mcx-tr">
    <div class="mcx-total"><span class="mcx-k">今日轮次</span><b class="mcx-v" data-turns>0</b></div>
    <div class="mcx-spark" data-spark></div>
    <div class="mcx-run-row">
      <div class="mcx-stat mcx-st-run" data-chip="run"><i class="mcx-mk mcx-mk-run"></i><span class="mcx-k">运行中</span><b class="mcx-v" data-run>0</b></div>
      <div class="mcx-stat mcx-st-wait" data-chip="wait"><i class="mcx-mk mcx-mk-wait"></i><span class="mcx-k">等待输入</span><b class="mcx-v" data-wait>0</b></div>
      <div class="mcx-stat mcx-st-unread" data-chip="unread"><i class="mcx-mk mcx-mk-unread"></i><span class="mcx-k">未读</span><b class="mcx-v" data-unread>0</b></div>
    </div>
  </div>
  <div class="mcx-hud mcx-bl">
    <div class="mcx-lab"><span>会话 · 30 天</span><b><span data-wave-total>0</span><span style="font-size:10px;color:var(--dim);margin-left:3px">天</span></b></div>
    <div class="mcx-strip" data-strip></div>
  </div>
  <div class="mcx-stage" data-stage><div class="mcx-world" data-world></div></div>
  <div class="mcx-toast" data-toast role="status"></div>`;

  function createEngine(host, deps) {
    const labelOf = (id) => {
      const map = (deps && deps.getLabels && deps.getLabels()) || {};
      return map && map[id] ? '#' + map[id] : '#' + mcShort(id);
    };
    // The stylesheet outlives the page: the session modal keeps using the
    // session-mode rules after the overview unmounts on the tab switch.
    let style = document.getElementById('dshx-mc-css');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dshx-mc-css';
      style.setAttribute('data-dsh-ui-prototype', 'mission');
      document.head.appendChild(style);
    }
    // Always rewrite: a remount after an upgrade must pick the new rules up,
    // but the sheet is only rebuilt when its bytes actually changed (parsing
    // 60KB of CSS on every open is a cost with no benefit).
    const cssText = MC_CSS + MC_SCOPE_CSS;
    let cssKey = 0;
    for (let i = 0; i < cssText.length; i += 5) cssKey = (cssKey * 31 + cssText.charCodeAt(i)) | 0;
    const cssStamp = String(cssKey) + ':' + String(deps.version || '');
    if (style.dataset.mcCss !== cssStamp) {
      style.textContent = cssText;
      style.dataset.mcCss = cssStamp;
    }

    const root = document.createElement('div');
    root.className = 'mcx-root';
    root.innerHTML = SKELETON;
    const buildTag = root.querySelector('[data-build]');
    if (buildTag) {
      if (deps.version) buildTag.textContent = 'BUILD ' + deps.version;
      buildTag.addEventListener('click', () => {
        document.documentElement.dataset.dshxMc = 'session';
        mcPaintHole();
      });
    }
    host.appendChild(root);

    const q = (sel) => root.querySelector(sel);
    const stage = q('.mcx-stage');
    const world = q('.mcx-world');
    const toastBox = q('[data-toast]');
    const scopeWrap = q('[data-scope]');
    const scopeBtn = q('[data-scope-btn]');
    const scopeMenu = q('[data-scope-menu]');
    const scopeName = q('[data-scope-name]');
    const newSessionBtn = q('[data-new-session]');

    let destroyed = false;
    let sessions = [];
    let slots = [];
    let mode = 'focus';
    let current = 0;
    let k = 1;
    // Per-window reveal timers: one entry per window keeps its own stagger
    // alive, so starting an entrance on one window never freezes another's
    // messages at opacity 0.
    const revealPending = new Map();
    let booted = false;
    let drawnSpark = '';
    let toastTimer = 0;
    let wheelLock = 0;
    let refreshTimer = 0;
    // Workspace scope: '' means every project. The host does the filtering
    // through ?project=, so the sheet, the KPIs and the 30-day strip all read
    // one consistent payload. Persisted per window so a reload keeps the lens.
    let scopeId = '';
    try { scopeId = String(localStorage.getItem('dshx.mission.scope') || ''); } catch (error) { scopeId = ''; }
    let scopeRows = [];
    let scopeOpen = false;
    let scopeGone = false;

    const crew = [
      { x: -430, y: -160, z: -140, ry: 15, rx: 3, s: 0.70, o: 0.95 },
      { x: 0, y: -198, z: -250, ry: 0, rx: 4, s: 0.64, o: 0.90 },
      { x: 430, y: -160, z: -140, ry: -15, rx: 3, s: 0.70, o: 0.95 },
      { x: -400, y: 196, z: -280, ry: 13, rx: -3, s: 0.64, o: 0.88 },
      { x: 0, y: 216, z: -360, ry: 0, rx: -3, s: 0.60, o: 0.84 },
      { x: 400, y: 196, z: -280, ry: -13, rx: -3, s: 0.64, o: 0.88 }
    ];

    function relOf(i) {
      if (mode === 'expo') return { side: 0, d: 0 };
      const n = slots.length;
      const rel = ((i - current) % n + n) % n;
      if (rel === 0) return { side: 0, d: 0 };
      return { side: rel % 2 === 1 ? 1 : -1, d: Math.ceil(rel / 2) };
    }

    function posFor(i) {
      if (mode === 'expo') return crew[i % crew.length];
      const rel = relOf(i);
      if (rel.d === 0) return { x: 0, y: 0, z: 210, ry: 0, rx: 0, rz: 0, s: 1, o: 1 };
      const side = rel.side;
      if (rel.d === 1) return { x: 430 * side, y: -6, z: -280, ry: 14 * side, rx: 1.5, rz: 1.1 * side, s: 0.78, o: 0.70 };
      if (rel.d === 2) return { x: 690 * side, y: 30, z: -500, ry: 18 * side, rx: 2, rz: 1.8 * side, s: 0.60, o: 0.38 };
      return { x: 830 * side, y: 64, z: -660, ry: 22 * side, rx: 2.5, rz: 2.4 * side, s: 0.48, o: 0.16 };
    }

    function apply() {
      slots.forEach((it, i) => {
        const p = posFor(i);
        const focused = mode === 'focus' && i === current;
        it.slot.style.transform =
          'translate3d(' + (p.x * k).toFixed(1) + 'px,' + (p.y * k).toFixed(1) + 'px,' + (p.z * k).toFixed(1) + 'px) ' +
          'rotateY(' + p.ry + 'deg) rotateX(' + p.rx + 'deg) rotateZ(' + (p.rz || 0) + 'deg) scale(' + (p.s * k) + ')';
        it.slot.style.opacity = p.o;
        const rel = relOf(i);
        it.slot.style.zIndex = focused ? 40 : mode === 'expo' ? (crew[i % crew.length].y > 0 ? 25 : 20) : 30 - rel.d;
        it.slot.classList.toggle('is-focus', focused);
        it.slot.classList.toggle('far', mode === 'focus' && rel.d >= 2);
        it.win.classList.toggle('compact', mode === 'focus' && !focused);
      });
      const num = q('[data-pg-num]');
      const all = q('[data-pg-all]');
      if (num) num.textContent = mcPad(current + 1);
      if (all) all.textContent = mcPad(slots.length);
      const bar = q('[data-pg-bar]');
      if (bar) bar.style.width = slots.length ? ((current + 1) / slots.length * 100) + '%' : '0%';
      const name = q('[data-pg-name]');
      if (name) name.textContent = slots[current] ? slots[current].s.title : '';
    }

    function mcHm(ts) {
      if (!ts) return '';
      const d = new Date(Number(ts) || 0);
      return mcPad(d.getHours()) + ':' + mcPad(d.getMinutes());
    }

    function inlineInto(el, text) {
      const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
      let last = 0;
      let m = re.exec(text);
      while (m) {
        if (m.index > last) el.appendChild(document.createTextNode(text.slice(last, m.index)));
        const tok = m[0];
        if (tok.slice(0, 2) === '**') el.appendChild(mcEl('b', null, tok.slice(2, -2)));
        else el.appendChild(mcEl('code', 'mcx-md-code', tok.slice(1, -1)));
        last = m.index + tok.length;
        m = re.exec(text);
      }
      if (last < text.length) el.appendChild(document.createTextNode(text.slice(last)));
    }

    // Light markdown for the assistant preview: headings, bullets, bold and
    // inline code, the same shapes the conversation page renders, so a replayed
    // turn reads like the real transcript instead of showing raw markers.
    function richInto(p, text) {
      String(text || '').split(/\r?\n/).forEach((raw) => {
        const line = raw.replace(/\s+$/, '');
        if (!line.trim()) { p.appendChild(mcEl('div', 'mcx-md-gap')); return; }
        const head = line.match(/^(#{1,3})\s+(.*)$/);
        if (head) {
          const el = mcEl('div', 'mcx-md-h mcx-md-h' + head[1].length);
          inlineInto(el, head[2]);
          p.appendChild(el);
          return;
        }
        const li = line.match(/^\s*[-*]\s+(.*)$/);
        if (li) {
          const el = mcEl('div', 'mcx-md-li');
          el.appendChild(mcEl('span', 'mcx-md-dot', '·'));
          const body = mcEl('span', null);
          inlineInto(body, li[1]);
          el.appendChild(body);
          p.appendChild(el);
          return;
        }
        const el = mcEl('div', 'mcx-md-p');
        inlineInto(el, line);
        p.appendChild(el);
      });
    }

    function msgNode(ln, asChat) {
      if (ln.t === 'tool') {
        const node = mcEl('div', 'mcx-msg mcx-toolmsg');
        if (!asChat) node.className = 'mcx-msg';
        const tool = mcEl('span', 'mcx-tool');
        const mark = mcEl('span', 'mcx-tool-mark', '·');
        tool.appendChild(mark);
        tool.appendChild(document.createTextNode(' ' + String(ln.s || '')));
        node.appendChild(tool);
        return node;
      }
      if (!asChat) {
        const node = mcEl('div', 'mcx-msg ' + (ln.t === 'u' ? 'mcx-u' : 'mcx-a'));
        node.appendChild(mcEl('span', 'mcx-who', ln.t === 'u' ? '你' : 'HARNESS'));
        const p = document.createElement('p');
        p.textContent = ln.s;
        node.appendChild(p);
        return node;
      }
      const mine = ln.t === 'u';
      const node = mcEl('div', 'mcx-msg ' + (mine ? 'mcx-u' : 'mcx-a'));
      if (!mine) {
        const head = mcEl('div', 'mcx-msg-head');
        head.appendChild(mcEl('span', 'mcx-avatar', '◆'));
        head.appendChild(mcEl('span', 'mcx-who', 'HARNESS'));
        if (ln.time) head.appendChild(mcEl('span', 'mcx-msg-time', mcHm(ln.time)));
        node.appendChild(head);
      }
      const p = document.createElement('p');
      if (mine) p.textContent = String(ln.s || '');
      else richInto(p, ln.s);
      node.appendChild(p);
      if (mine && ln.time) node.appendChild(mcEl('span', 'mcx-msg-time', mcHm(ln.time)));
      return node;
    }

    function footText(s) {
      if (s.running) return '正在生成回复 · ' + s.turns + ' 轮';
      if (s.waiting) return '等待你的确认 · ' + s.turns + ' 轮';
      return '最近活动 ' + s.rel + ' · ' + s.turns + ' 轮';
    }

    function syncFoot(it) {
      const s = it.s;
      const foot = it.win.querySelector('.mcx-win-foot');
      const txt = foot && foot.querySelector('.mcx-txt');
      const num = foot && foot.querySelector('.mcx-num');
      const state = it.win.querySelector('.mcx-state');
      if (txt) txt.textContent = footText(s);
      if (num) num.textContent = String(s.turns);
      if (foot) foot.classList.toggle('ready', !s.running);
      if (state) {
        state.className = 'mcx-state ' + (s.running ? 'live' : s.waiting ? 'wait' : 'ready');
        state.textContent = s.running ? '正在生成' : s.waiting ? '等待输入' : '已就绪';
      }
    }

    function renderWin(it) {
      const trans = it.win.querySelector('.mcx-trans');
      trans.innerHTML = '';
      it.s.transcript.forEach((ln) => trans.appendChild(msgNode(ln)));
      syncFoot(it);
      it.win.classList.toggle('compact', mode === 'focus' && slots.indexOf(it) !== current);
      trans.scrollTop = trans.scrollHeight;
    }

    // The staggered entrance is the only animated transition a window needs;
    // re-rendering the transcript to replay it would throw away scroll state.
    // Cancellation is per window: a new entrance on this window finishes the
    // previous one, but never cancels another window's stagger (which used to
    // leave its messages at opacity 0 for good).
    function animateWin(it) {
      if (reduced) return;
      const trans = it.win.querySelector('.mcx-trans');
      if (!trans) return;
      const pending = revealPending.get(it);
      if (pending) {
        revealPending.delete(it);
        pending.forEach((entry) => {
          clearTimeout(entry.timer);
          entry.el.style.opacity = '1';
          entry.el.style.transform = 'none';
        });
      }
      const items = Array.from(trans.querySelectorAll('.mcx-msg'));
      items.forEach((m) => { m.style.opacity = '0'; m.style.transform = 'translateY(8px)'; });
      const entry = [];
      items.forEach((m, i) => {
        const timer = setTimeout(() => {
          m.style.opacity = '1';
          m.style.transform = 'none';
          if (i === items.length - 1) trans.scrollTop = trans.scrollHeight;
        }, Math.min(i, 14) * 55);
        entry.push({ el: m, timer });
      });
      revealPending.set(it, entry);
    }

    function focus(i) {
      if (!slots[i]) return;
      mode = 'focus';
      current = i;
      root.classList.remove('expo');
      apply();
      // Only the arriving window animates: the others are still in the DOM and
      // their transcripts did not change.
      animateWin(slots[i]);
    }

    function expoMode() {
      mode = 'expo';
      root.classList.add('expo');
      slots.forEach((it) => { it.slot.style.transitionDelay = (slots.indexOf(it) * 45) + 'ms'; });
      apply();
      setTimeout(() => slots.forEach((it) => { it.slot.style.transitionDelay = '0ms'; }), 1200);
    }

    // ── session page ─────────────────────────────────────────────────────────────────────
    // A window click opens the shell's real session page. The shell renderer is
    // the only faithful conversation surface (scroll, composer, markdown, tool
    // blocks), so the overview never draws its own copy: the overlay keeps a
    // "back to overview" pill while the page underneath stays untouched.
    function backToOverview() {
      if (deps.back) deps.back();
    }

    function toast(text) {
      if (!toastBox) return;
      toastBox.textContent = text;
      toastBox.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastBox.classList.remove('show'), 2200);
    }

    function syncStats() {
      const run = q('[data-run]');
      const wait = q('[data-wait]');
      const unread = q('[data-unread]');
      const turns = q('[data-turns]');
      const running = sessions.filter((s) => s.running);
      const waiting = sessions.filter((s) => s.waiting);
      const unreadCount = sessions.reduce((n, s) => n + (s.unread || 0), 0);
      if (run) run.textContent = String(running.length);
      if (wait) wait.textContent = String(waiting.length);
      if (unread) unread.textContent = String(unreadCount);
      if (turns) turns.textContent = String((deps.payload && deps.payload.todayTurns) || 0);
      syncSpark();
      /* a chip lights up only when it has something to report; at rest the whole
         row stays dim so the day counter keeps the eye instead of four numbers */
      const light = (name, on) => {
        const chip = q('[data-chip="' + name + '"]');
        if (chip) chip.classList.toggle('is-on', Boolean(on));
      };
      light('run', running.length);
      light('wait', waiting.length);
      light('unread', unreadCount);
    }

    /* 24h sparkline: a hairline through one sample per hour of today, drawn only
       as far as the clock has got and faded past it. A line instead of bars
       because most hours of a working day are empty — bars turn that into a
       broken row of nubs, while a line reads as "quiet, then work, then quiet".
       The numbers stay in the chips underneath; this strip only carries shape. */
    function syncSpark() {
      const box = q('[data-spark]');
      if (!box) return;
      const raw = (deps.payload && deps.payload.turnHours) || [];
      const exact = Array.isArray(raw) && raw.length >= 24;
      const hours = [];
      for (let i = 0; i < 24; i += 1) hours.push(exact ? Math.max(0, Number(raw[i]) || 0) : 0);
      // A host that has not been restarted yet only sends aggregates, so fall
      // back to when today's sessions were last active: same shape, coarser
      // meaning, and it upgrades to real turn timestamps on its own.
      if (!exact) {
        const dayOf = (date) => date.getFullYear() + '-' + date.getMonth() + '-' + date.getDate();
        const today = dayOf(new Date());
        sessions.forEach((s) => {
          const time = Number(s.lastTime) || 0;
          if (!time) return;
          const date = new Date(time);
          if (dayOf(date) !== today) return;
          const hour = date.getHours();
          if (hour >= 0 && hour < 24) hours[hour] += 1;
        });
      }
      const unit = exact ? ' 轮' : ' 个会话';
      const nowHour = new Date().getHours();
      const W = 148;
      const H = 20;
      const top = 2.5;
      const bottom = H - 2;
      const max = Math.max(1, ...hours);
      const xOf = (hour) => (hour * W) / 23;
      const yOf = (value) => bottom - (value / max) * (bottom - top);
      const pts = [];
      for (let i = 0; i < 24; i += 1) pts.push([xOf(i), yOf(hours[i])]);
      // Quadratic smoothing through midpoints: rounds the corner of a lone
      // spike into a hill without the overshoot a spline would add.
      const curve = (list) => {
        if (list.length < 2) return '';
        let d = 'M' + list[0][0].toFixed(1) + ' ' + list[0][1].toFixed(1);
        for (let i = 1; i < list.length; i += 1) {
          const prev = list[i - 1];
          const cur = list[i];
          d += 'Q' + prev[0].toFixed(1) + ' ' + prev[1].toFixed(1) +
            ' ' + ((prev[0] + cur[0]) / 2).toFixed(1) + ' ' + ((prev[1] + cur[1]) / 2).toFixed(1);
        }
        const last = list[list.length - 1];
        return d + 'L' + last[0].toFixed(1) + ' ' + last[1].toFixed(1);
      };
      const past = pts.slice(0, nowHour + 1);
      const future = pts.slice(nowHour);
      const solid = curve(past);
      const area = solid +
        'L' + past[past.length - 1][0].toFixed(1) + ' ' + bottom +
        'L' + past[0][0].toFixed(1) + ' ' + bottom + 'Z';
      const nowX = pts[nowHour][0].toFixed(1);
      const nowY = pts[nowHour][1].toFixed(1);
      const tip = String(nowHour).padStart(2, '0') + ':00 · ' + hours[nowHour] + unit;
      const peaks = hours.indexOf(max);
      const aria = '今日逐时轮次：' + (lastDone(hours)) + '，峰值 ' + String(peaks).padStart(2, '0') + ':00 ' + max + unit;
      // The store patches far more often than the histogram changes; rebuilding
      // this SVG for an identical shape is pure garbage.
      const sparkKey = nowHour + '|' + max + '|' + hours.join(',');
      if (sparkKey === drawnSpark) return;
      drawnSpark = sparkKey;
      box.innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="' + aria + '">' +
        '<defs><linearGradient id="mcx-sp-fill" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="currentColor" stop-opacity=".26"/>' +
        '<stop offset="1" stop-color="currentColor" stop-opacity="0"/>' +
        '</linearGradient></defs>' +
        '<path class="mcx-sp-area" d="' + area + '"/>' +
        (future.length > 1 ? '<path class="mcx-sp-ghost" d="' + curve(future) + '"/>' : '') +
        '<path class="mcx-sp-line" d="' + solid + '"/>' +
        '<circle class="mcx-sp-ring" cx="' + nowX + '" cy="' + nowY + '" r="3.4"/>' +
        '<circle class="mcx-sp-now" cx="' + nowX + '" cy="' + nowY + '" r="1.5"><title>' + tip + '</title></circle>' +
        '</svg>';
    }

    function lastDone(hours) {
      for (let i = 23; i >= 0; i -= 1) {
        if (hours[i]) return String(i).padStart(2, '0') + ' 点以来有轮次';
      }
      return '今天还没有轮次';
    }

    // The store patches several times per second while a turn streams, and each
    // patch used to rebuild the sparkline and walk every window. One pass per
    // animation frame is the most the screen can show anyway.
    let liveQueued = false;
    function syncLive() {
      if (liveQueued || destroyed) return;
      liveQueued = true;
      requestAnimationFrame(() => {
        liveQueued = false;
        if (!destroyed) syncLiveNow();
      });
    }

    function syncLiveNow() {
      const live = deps.getLive() || {};
      const rows = Array.isArray(live.list) ? live.list : [];
      const byId = new Map();
      for (const row of rows) if (row && row.id) byId.set(String(row.id), row);
      sessions.forEach((s) => {
        const row = byId.get(String(s.id));
        if (!row) return;
        s.running = Boolean(row.running);
        s.waiting = Boolean(row.pending);
        s.unread = Math.max(0, Number(row.unread) || 0);
      });
      slots.forEach((it) => {
        const s = it.s;
        const pulse = it.win.querySelector('.mcx-pulse');
        if (pulse) pulse.classList.toggle('live', s.running);
        const unread = it.win.querySelector('.mcx-unread');
        if (unread) {
          const text = String(s.unread);
          if (unread.textContent !== text) unread.textContent = text;
          const display = s.unread ? '' : 'none';
          if (unread.style.display !== display) unread.style.display = display;
        }
        syncFoot(it);
        const idEl = it.win.querySelector('.mcx-win-id');
        if (idEl) idEl.textContent = labelOf(s.id);
        const scan = it.win.querySelector('.mcx-scan');
        if (s.running && !scan) it.win.appendChild(mcEl('span', 'mcx-scan'));
        else if (!s.running && scan) scan.remove();
      });
      syncStats();
    }

    function syncWave() {
      const strip = q('[data-strip]');
      const days = (deps.payload && Array.isArray(deps.payload.days) ? deps.payload.days : []).slice(-30);
      if (!strip) return;
      strip.innerHTML = '';
      const turns = days.map((row) => Number(row.turns) || 0);
      const max = Math.max(1, ...turns);
      const peak = turns.indexOf(Math.max(...turns));
      turns.forEach((v, i) => {
        const bar = document.createElement('i');
        bar.style.height = Math.max(1, Math.round((v / max) * 38)) + 'px';
        bar.className = i === peak && v > 0 ? 'mcx-peak' : i === turns.length - 1 ? 'mcx-on' : '';
        bar.title = (days[i] && days[i].label ? days[i].label : '') + ' · ' + v + ' 轮';
        strip.appendChild(bar);
      });
      const total = q('[data-wave-total]');
      if (total) total.textContent = String(turns.reduce((a, b) => a + b, 0));
    }

    // The clock ticks once a second; the date and the sync stamp hardly ever
    // change, so only the second element is rewritten in the common case.
    let clockAt = '';
    let dateAt = '';
    let syncAt = '';
    function updateClock() {
      if (document.visibilityState === 'hidden') return;
      const d = new Date();
      const clock = q('[data-clock]');
      const at = d.getHours() + ':' + d.getMinutes() + ':' + d.getSeconds();
      if (clock && at !== clockAt) {
        clockAt = at;
        clock.innerHTML = mcPad(d.getHours()) + ':' + mcPad(d.getMinutes()) + '<small>' + mcPad(d.getSeconds()) + '</small>';
      }
      const day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      const date = q('[data-date]');
      if (date && day !== dateAt) {
        dateAt = day;
        date.innerHTML = '<b>' + (d.getMonth() + 1) + ' 月' + d.getDate() + ' 日</b> 星期' + '日一二三四五六'[d.getDay()] + ' · ' + d.getFullYear();
      }
      const sync = q('[data-sync]');
      const stamp = (deps.payload && deps.payload.generatedAt) ? mcHms(new Date(deps.payload.generatedAt)) : mcHms(d);
      if (sync && stamp !== syncAt) {
        syncAt = stamp;
        sync.textContent = stamp;
      }
    }

    function dust() {
      const box = q('.mcx-dust');
      if (!box) return;
      for (let i = 0; i < 24; i += 1) {
        const d = document.createElement('i');
        d.style.left = (Math.random() * 100) + '%';
        d.style.top = (55 + Math.random() * 50) + '%';
        d.style.setProperty('--dx', (Math.random() * 46 - 23) + 'px');
        d.style.animationDuration = (12 + Math.random() * 16) + 's';
        d.style.animationDelay = (-Math.random() * 22) + 's';
        d.style.opacity = (0.10 + Math.random() * 0.35).toFixed(2);
        box.appendChild(d);
      }
    }

    // Everything that can change a window's DOM in a way renderWin would draw.
    // Same signature means the existing node is still correct, so the refresh
    // can keep it instead of rebuilding six transcripts every 30 seconds.
    // Live-only fields (running/waiting/unread) are deliberately excluded: the
    // live poll repaints those in place through syncLive, so including them
    // would recreate an otherwise unchanged window on every status tick.
    function sigOf(s) {
      const last = s.transcript.length ? s.transcript[s.transcript.length - 1] : null;
      return [
        s.id,
        s.title,
        s.proj,
        s.turns,
        s.lastTime,
        s.transcript.length,
        last ? (last.time || 0) + ':' + String(last.s || '').length : '',
      ].join('|');
    }

    function buildWorld() {
      const reuse = new Map();
      for (const it of slots) if (it.sig) reuse.set(it.sig, it);
      const next = [];
      sessions.slice(0, MC_MAX_WINS).forEach((s) => {
        const sig = sigOf(s);
        const old = reuse.get(sig);
        if (old) {
          old.s = s;
          world.appendChild(old.slot);
          next.push(old);
          return;
        }
        const slot = mcEl('div', 'mcx-slot float');
        const lift = mcEl('div', 'mcx-lift');
        const win = mcEl('div', 'mcx-win compact');
        win.tabIndex = 0;
        win.setAttribute('role', 'button');
        win.setAttribute('aria-label', '会话 #' + s.id + ' ' + s.title + '，点击聚焦');
        const pulseBars = Array.from({ length: 11 }, (_, k2) =>
          '<i style="animation-delay:' + (-k2 * 0.12).toFixed(2) + 's"></i>').join('');
        win.innerHTML =
          '<div class="mcx-win-bar">' +
            '<span class="mcx-lights"><i class="mcx-l1"></i><i class="mcx-l2"></i><i class="mcx-l3"></i></span>' +
            '<span class="mcx-win-t"><b></b></span>' +
            '<span class="mcx-pulse' + (s.running ? ' live' : '') + '">' + pulseBars + '</span>' +
            '<span class="mcx-unread"></span>' +
            '<span class="mcx-win-id"></span>' +
          '</div>' +
          '<div class="mcx-win-body">' +
            '<div class="mcx-win-meta">' +
              '<span class="mcx-proj"><i></i><b></b></span>' +
              '<span class="mcx-state ready"></span>' +
            '</div>' +
            '<div class="mcx-trans"></div>' +
            '<div class="mcx-win-foot ready">' +
              '<span class="mcx-dot"></span>' +
              '<span class="mcx-txt"></span><span class="mcx-num"></span>' +
            '</div>' +
          '</div>' +
          (s.running ? '<span class="mcx-scan"></span>' : '');
        win.querySelector('.mcx-win-t b').textContent = s.title;
        win.querySelector('.mcx-win-id').textContent = labelOf(s.id);
        win.querySelector('.mcx-proj i').style.background = s.color;
        win.querySelector('.mcx-proj b').textContent = s.proj;
        const unread = win.querySelector('.mcx-unread');
        if (unread) {
          unread.textContent = String(s.unread);
          unread.style.display = s.unread ? '' : 'none';
        }
        lift.appendChild(win);
        ['tl', 'tr', 'bl', 'br'].forEach((c) => lift.appendChild(mcEl('span', 'mcx-corner mcx-' + c)));
        slot.appendChild(lift);
        world.appendChild(slot);
        const it = { slot, win, s, sig };
        next.push(it);
        const activate = () => {
          const idx = slots.indexOf(it);
          if (mode === 'expo') focus(idx);
          else if (idx !== current) focus(idx);
          else deps.openSession(it.s.id, it.s.title);
        };
        win.addEventListener('click', activate);
        win.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
        });
        renderWin(it);
      });
      // Windows beyond the sheet (deleted sessions, reordered tail) go away.
      for (const node of Array.from(world.children)) {
        if (!next.some((it) => it.slot === node)) node.remove();
      }
      slots = next;
    }

    function applyLayout() {
      const wasCurrent = current;
      const focusedId = sessions[current] ? sessions[current].id : null;
      buildWorld();
      const idx = sessions.findIndex((s) => s.id === focusedId);
      current = idx >= 0 ? idx : 0;
      if (current >= slots.length) current = 0;
      apply();
      // A refresh only animates what changed: the first paint plays the whole
      // entrance, a focus move replays the arriving window, and a plain data
      // refresh stays still (no flicker, no timers, no forced scroll layout).
      if (!booted) {
        booted = true;
        slots.forEach((it) => animateWin(it));
      } else if (current !== wasCurrent && slots[current]) {
        animateWin(slots[current]);
      }
    }

    // ── workspace scope ──────────────────────────────────────────────────────────────────
    // The picker never filters locally: it re-asks the host for ?project=, so
    // sessions, KPIs and the 30-day strip always come from one payload.
    function saveScope() {
      try {
        if (scopeId) localStorage.setItem('dshx.mission.scope', scopeId);
        else localStorage.removeItem('dshx.mission.scope');
      } catch (error) { /* private mode: the scope just won't survive a reload */ }
    }

    function scopeRowOf(id) {
      return scopeRows.find((row) => row.id === id) || null;
    }

    function scopeTotal() {
      return scopeRows.reduce((sum, row) => sum + row.sessions, 0);
    }

    function syncScope() {
      const payload = deps.payload || {};
      const list = Array.isArray(payload.projects) ? payload.projects : [];
      scopeRows = list.map((row) => {
        const id = String(row.id || '');
        const name = String(row.name || mcProjectOf(row.path || ''));
        return {
          id,
          name,
          unowned: /^cwd:/i.test(id),
          sessions: Number(row.sessions) || 0,
          color: mcColorOf(name)
        };
      });
      const row = scopeRowOf(scopeId);
      if (scopeName) scopeName.textContent = row ? row.name : '全部工作区';
      if (newSessionBtn) {
        const bucket = !!(row && row.unowned);
        newSessionBtn.classList.toggle('mcx-off', !canStartSession());
        newSessionBtn.title = bucket
          ? '「未归属」桶没有工作区，将在当前工作区新建会话'
          : row ? '在「' + row.name + '」中新建会话' : '在当前工作区新建会话';
      }
      if (scopeBtn) {
        scopeBtn.dataset.all = row ? '0' : '1';
        scopeBtn.title = '按工作区筛选会话 · 当前：' + (row ? row.name : '全部工作区');
      }
      renderScopeMenu();
    }

    function scopeItemNode(row, isAll) {
      const active = isAll ? !scopeId : scopeId === row.id;
      const item = mcEl('button', 'mcx-scope-item' + (active ? ' is-active' : ''));
      item.type = 'button';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', active ? 'true' : 'false');
      item.dataset.scopeKey = isAll ? '*' : row.id;
      const dot = mcEl('i', 'mcx-sw-dot');
      dot.style.background = isAll ? 'var(--teal)' : row.color;
      dot.style.color = isAll ? 'var(--teal)' : row.color;
      item.appendChild(dot);
      item.appendChild(mcEl('span', 'mcx-sw-n', isAll ? '全部工作区' : row.name));
      if (!isAll && row.unowned) item.appendChild(mcEl('span', 'mcx-sw-tag', '未归属'));
      item.appendChild(mcEl('span', 'mcx-sw-c', String(isAll ? scopeTotal() : row.sessions)));
      item.appendChild(mcEl('span', 'mcx-sw-k', active ? '✓' : ''));
      item.addEventListener('click', () => chooseScope(isAll ? '' : row.id));
      return item;
    }

    function renderScopeMenu() {
      if (!scopeMenu) return;
      const wasOpen = scopeOpen;
      const active = document.activeElement;
      const focusKey = active && active.dataset ? String(active.dataset.scopeKey || '') : '';
      scopeMenu.innerHTML = '';
      const head = mcEl('div', 'mcx-scope-hd');
      head.appendChild(mcEl('span', null, '工作区筛选'));
      head.appendChild(mcEl('span', null, scopeTotal() + ' 个会话'));
      scopeMenu.appendChild(head);
      [scopeItemNode(null, true)].concat(scopeRows.map((row) => scopeItemNode(row, false)))
        .forEach((node) => scopeMenu.appendChild(node));
      const foot = mcEl('div', 'mcx-scope-foot');
      foot.appendChild(mcEl('span', 'mcx-sw-hint',
        scopeId ? '只统计该工作区的会话与轮次' : '全部工作区 · cwd 桶标为未归属'));
      const addWorkspace = mcEl('button', 'mcx-scope-new', '+ 新建工作区');
      addWorkspace.type = 'button';
      addWorkspace.title = '选择一个本地目录，登记为工作区';
      addWorkspace.classList.toggle('mcx-off', !canCreateWorkspace());
      addWorkspace.addEventListener('click', (event) => {
        event.stopPropagation();
        void createWorkspaceHere();
      });
      foot.appendChild(addWorkspace);
      scopeMenu.appendChild(foot);
      scopeMenu.classList.toggle('open', wasOpen);
      if (scopeBtn) {
        scopeBtn.classList.toggle('open', wasOpen);
        scopeBtn.setAttribute('aria-expanded', wasOpen ? 'true' : 'false');
      }
      if (wasOpen && focusKey) {
        const again = Array.from(scopeMenu.querySelectorAll('.mcx-scope-item'))
          .find((node) => node.dataset.scopeKey === focusKey);
        if (again) again.focus({ preventScroll: true });
      }
    }

    function setScopeOpen(next) {
      const open = Boolean(next);
      scopeOpen = open;
      if (open) renderScopeMenu();
      if (scopeMenu) scopeMenu.classList.toggle('open', open);
      if (scopeBtn) {
        scopeBtn.classList.toggle('open', open);
        scopeBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (open) {
        const target = scopeMenu && (scopeMenu.querySelector('.is-active') || scopeMenu.querySelector('.mcx-scope-item'));
        if (target) target.focus({ preventScroll: true });
      } else if (scopeBtn && scopeMenu && scopeMenu.contains(document.activeElement)) {
        scopeBtn.focus({ preventScroll: true });
      }
    }

    function moveScopeFocus(delta) {
      if (!scopeMenu) return;
      const items = Array.from(scopeMenu.querySelectorAll('.mcx-scope-item'));
      if (!items.length) return;
      const at = items.indexOf(document.activeElement);
      const next = at < 0
        ? items[delta > 0 ? 0 : items.length - 1]
        : items[(at + delta + items.length) % items.length];
      if (next) next.focus({ preventScroll: true });
    }

    function chooseScope(id) {
      setScopeOpen(false);
      if (id === scopeId) return;
      scopeId = id;
      saveScope();
      const row = scopeRowOf(id);
      toast(id
        ? '工作区 · ' + (row ? row.name + ' · ' + row.sessions + ' 个会话' : '已切换')
        : '全部工作区');
      void refresh();
    }

    // ── create actions ───────────────────────────────────────────────────────────────────
    // Both actions ride the shipped client services; when a host (or the
    // static harness) doesn't provide them the entry points simply hide.
    function mcService(name) {
      const ctx = window.__dshxCtx;
      if (!ctx) return null;
      try {
        if (typeof ctx.get === 'function') {
          const got = ctx.get(name);
          if (got) return got;
        }
      } catch (error) {}
      try {
        return ctx[name] || null;
      } catch (error) {
        return null;
      }
    }

    function canStartSession() {
      const ui = mcService('uiWorkspace');
      return !!(ui && typeof ui.startSession === 'function');
    }

    function canCreateWorkspace() {
      const ui = mcService('uiWorkspace');
      const store = mcService('workspaces');
      return !!(ui && typeof ui.pickDirectory === 'function' && store && typeof store.create === 'function');
    }

    // The overview never navigates away for a new session: the blank session is
    // created in place and then opened through the same modal hole a session
    // card uses. `connectWorkspace` is the one shipped entry that returns the
    // id without switching the main surface.
    function defaultWorkspaceId() {
      const payload = deps.payload || {};
      // The newest session's workspace is the "current" one; fall back to the
      // project rows (real workspaces only, cwd buckets have nowhere to create).
      for (const row of Array.isArray(payload.sessions) ? payload.sessions : []) {
        const id = String((row && row.projectId) || '');
        if (id && !/^cwd:/i.test(id)) return id;
      }
      for (const row of Array.isArray(payload.projects) ? payload.projects : []) {
        const id = String((row && row.id) || '');
        if (id && !/^cwd:/i.test(id)) return id;
      }
      // The registry service is the same source `connectWorkspace` validates
      // against; keep it as a fallback for hosts whose overview payload omits
      // the project list.
      try {
        const service = mcService('workspaces');
        const items = service && service.list && typeof service.list.getSnapshot === 'function'
          ? (service.list.getSnapshot().items || [])
          : [];
        for (const item of items) {
          const id = String((item && item.workspaceId) || '');
          if (id) return id;
        }
      } catch (error) {}
      return '';
    }

    let creatingSession = false;

    async function openNewSession(workspaceId, label) {
      const ui = mcService('uiWorkspace');
      if (!ui || typeof ui.connectWorkspace !== 'function') {
        toast('当前宿主不支持在总览中新建会话');
        return false;
      }
      if (creatingSession) return false;
      creatingSession = true;
      if (newSessionBtn) newSessionBtn.disabled = true;
      try {
        const id = await ui.connectWorkspace(workspaceId);
        if (destroyed || activeKind() !== 'overview') return false;
        if (!id) {
          toast('新建会话失败：宿主没有返回会话 id');
          return false;
        }
        deps.openSession(String(id), '');
        toast(label ? '已在「' + label + '」新建会话' : '已在当前工作区新建会话');
        return true;
      } catch (error) {
        toast('新建会话失败：' + (error && error.message ? error.message : error));
        return false;
      } finally {
        creatingSession = false;
        if (newSessionBtn) newSessionBtn.disabled = false;
      }
    }

    function startSessionHere() {
      if (creatingSession) return;
      const ui = mcService('uiWorkspace');
      if (!ui || (typeof ui.connectWorkspace !== 'function' && typeof ui.startSession !== 'function')) {
        toast('当前宿主不支持新建会话');
        return;
      }
      const row = scopeRowOf(scopeId);
      const target = row && !row.unowned ? row.id : defaultWorkspaceId();
      if (!target) {
        toast('当前还没有工作区，请先新建工作区');
        return;
      }
      const label = (scopeRowOf(target) || {}).name || (row && row.unowned ? '' : (row && row.name) || '');
      void openNewSession(target, label);
    }

    async function createWorkspaceHere() {
      const ui = mcService('uiWorkspace');
      const store = mcService('workspaces');
      if (!ui || typeof ui.pickDirectory !== 'function' || !store || typeof store.create !== 'function') {
        toast('当前宿主不支持新建工作区');
        return;
      }
      setScopeOpen(false);
      let dir = '';
      try {
        dir = (await ui.pickDirectory()) || '';
      } catch (error) {
        toast('选择目录失败：' + (error && error.message ? error.message : error));
        return;
      }
      if (!dir) return;
      let result = null;
      try {
        result = await store.create({ path: dir });
      } catch (error) {
        toast('新建工作区失败：' + (error && error.message ? error.message : error));
        return;
      }
      if (result && result.ok === false) {
        const why = (result.error && (result.error.message || result.error)) || '未知错误';
        toast('新建工作区失败：' + why);
        return;
      }
      const view = result && result.ok ? (result.value && result.value.workspace) || result.value : result;
      const id = String((view && (view.id || view.workspaceId)) || '');
      if (!id) {
        toast('工作区已创建，但宿主没有返回 id');
        void refresh();
        return;
      }
      scopeId = id;
      saveScope();
      toast('工作区已就绪 · ' + ((view && (view.title || view.name)) || mcProjectOf(dir)));
      void refresh();
      try {
        ui.startSession(id);
      } catch (error) {}
    }

    // Empty lenses get an explanation instead of four empty satellites.
    function syncEmpty() {
      let box = stage.querySelector('.mcx-empty');
      if (sessions.length) {
        if (box) box.remove();
        return;
      }
      if (!box) {
        box = mcEl('div', 'mcx-empty');
        box.appendChild(mcEl('h6', null, '还没有会话'));
        box.appendChild(mcEl('p', null, ''));
        const back = mcEl('button', null, '查看全部工作区');
        back.type = 'button';
        back.addEventListener('click', () => chooseScope(''));
        box.appendChild(back);
        stage.appendChild(box);
      }
      const row = scopeRowOf(scopeId);
      box.querySelector('h6').textContent = row ? '这个工作区还没有会话' : '还没有任何会话';
      box.querySelector('p').textContent = row
        ? '「' + row.name + '」下暂无会话 · 换一个工作区看看'
        : '打开一个会话后，它会出现在这张台面上';
      box.querySelector('button').style.display = row ? '' : 'none';
    }

    // Only one request at a time, and none while the tab is in the background:
    // a hidden surface has nothing to show, and a slow response must not stack
    // requests behind it.
    let refreshing = false;
    // `force` is for loads the user is looking at right now (mount, drawer
    // opened, tab restored): those must not be skipped just because the
    // document reports itself hidden in a headless or prerendering context.
    async function refresh(options) {
      if (refreshing || destroyed) return;
      if (!(options && options.force) && document.visibilityState === 'hidden') return;
      refreshing = true;
      try {
        await loadOverview();
      } finally {
        refreshing = false;
      }
    }

    async function loadOverview() {
      let payload;
      try {
        payload = await deps.api('/overview' + (scopeId ? '?project=' + encodeURIComponent(scopeId) : ''));
        // A remembered workspace can vanish (folder gone or registry change)
        // while the window is closed: fall back to the full view once.
        if (scopeId && !(payload.projects || []).some((row) => String(row.id) === scopeId)) {
          scopeGone = true;
          scopeId = '';
          saveScope();
          payload = await deps.api('/overview');
        }
      } catch (error) {
        if (!toastBox || destroyed) return;
        toast('数据同步失败：' + (error && error.message ? error.message : String(error)));
        return;
      }
      if (destroyed) return;
      deps.payload = payload;
      if (scopeGone) {
        scopeGone = false;
        toast('当前工作区已不存在，已回到全部工作区');
      }
      syncScope();
      const live = deps.getLive() || {};
      const liveById = new Map();
      for (const item of Array.isArray(live.list) ? live.list : []) {
        if (item && item.id) liveById.set(String(item.id), item);
      }
      const list = Array.isArray(payload.sessions) ? payload.sessions : [];
      sessions = list.map((row) => {
        const stateRow = liveById.get(String(row.id)) || {};
        // Guard: injected context (time/runtime/skill catalog) must never read
        // as a user turn, even if an older host payload still carries it.
        const preview = (Array.isArray(row.preview) ? row.preview : []).filter(
          (p) =>
            !/^(Time sampled while preparing|Browser time zone for this request|Elapsed since the preceding model-visible)/.test(
              String((p && p.text) || '')
            )
        );
        const transcript = preview.length
          ? preview.map((p) => ({
              t: p.role === 'user' || p.t === 'u' ? 'u' : 'a',
              s: String(p.text || ''),
              time: Number(p.time) || 0
            }))
          : [{ t: 'a', s: '（这个会话还没有可回放的转写预览）', time: 0 }];
        return {
          id: row.id,
          title: mcTitleOf(row),
          proj: row.project || mcProjectOf(row.cwd),
          color: mcColorOf(row.project || mcProjectOf(row.cwd)),
          turns: Number(row.turns) || 0,
          lastTime: Number(row.lastTime) || 0,
          running: Boolean(stateRow.running),
          waiting: Boolean(stateRow.pending),
          unread: Math.max(0, Number(stateRow.unread) || 0),
          rel: mcRel(Date.now() - (Number(row.lastTime) || 0)),
          transcript
        };
      });
      sessions.sort((a, b) => {
        if (a.running !== b.running) return a.running ? -1 : 1;
        if (a.waiting !== b.waiting) return a.waiting ? -1 : 1;
        return b.lastTime - a.lastTime;
      });
      applyLayout();
      syncStats();
      syncWave();
      updateClock();
      syncEmpty();
    }

    // ── interactions ─────────────────────────────────────────────────────────────────────
    const onKeyDown = (event) => {
      if (deps.isSession && deps.isSession()) return; // the session page owns the keys
      const target = event.target;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable === true);
      if (scopeOpen) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          setScopeOpen(false);
          return;
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          event.stopPropagation();
          moveScopeFocus(event.key === 'ArrowDown' ? 1 : -1);
          return;
        }
        if (typing) return;
        return; // the open menu owns every other key until it closes
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (mode === 'focus') expoMode(); else focus(current);
        return;
      }
      if (typing) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); focus((current + 1) % slots.length); return; }
      if (event.key === 'ArrowLeft') { event.preventDefault(); focus((current - 1 + slots.length) % slots.length); return; }
      if (event.key === 'Enter' && mode === 'focus' && slots[current]) {
        const s = slots[current].s;
        deps.openSession(s.id, s.title);
      }
    };

    const onWheel = (event) => {
      if (mode === 'expo') return;
      const target = event.target;
      if (target && target.closest('.mcx-slot.is-focus .mcx-trans')) return;
      event.preventDefault();
      const now = performance.now();
      if (now - wheelLock < 420) return;
      wheelLock = now;
      if (Math.abs(event.deltaY) < 6) return;
      focus((current + (event.deltaY > 0 ? 1 : -1) + slots.length) % slots.length);
    };

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = null;
    let lastMove = 0;
    let lastFrame = 0;
    let appliedRy = '';
    let appliedRx = '';
    let reduced = false;

    const paused = () => document.visibilityState === 'hidden';

    const onPointer = (event) => {
      if (reduced || destroyed) return;
      tx = (event.clientX / window.innerWidth - 0.5) * 8;
      ty = -(event.clientY / window.innerHeight - 0.5) * 5.5;
      lastMove = performance.now();
      wake();
    };

    function wake() {
      if (raf || destroyed || reduced || paused()) return;
      raf = requestAnimationFrame(loop);
    }

    // The world turns for two reasons: a pointer that is still moving (follow
    // it at 30 Hz) and a slow ambient drift once it stopped (10 Hz is
    // indistinguishable on a five-second sine). Before this the loop ran at the
    // display frame rate forever, rewriting two custom properties per frame and
    // keeping the blurred 3D scene repainting behind a static screen.
    function loop(now) {
      raf = null;
      if (destroyed || reduced) return;
      if (paused()) return; // a visibilitychange brings it back
      const idle = now - lastMove > 2500;
      if (now - lastFrame < (idle ? 100 : 33)) { raf = requestAnimationFrame(loop); return; }
      lastFrame = now;
      if (idle) {
        tx = Math.sin(now / 5500) * 2.4;
        ty = Math.cos(now / 7000) * 1.4;
      }
      const ease = idle ? 0.05 : 0.09;
      cx += (tx - cx) * ease;
      cy += (ty - cy) * ease;
      const ry = cx.toFixed(2) + 'deg';
      const rx = cy.toFixed(2) + 'deg';
      if (ry !== appliedRy) { appliedRy = ry; world.style.setProperty('--ry', ry); }
      if (rx !== appliedRx) { appliedRx = rx; world.style.setProperty('--rx', rx); }
      raf = requestAnimationFrame(loop);
    }

    function fit() {
      // The sheet grows a little past its 1440 reference on large monitors so a
      // 4K desk is not a stamp in an empty field; 1.15 keeps the hero card and
      // the console comfortable before the edges get clipped.
      k = Math.min(1.15, Math.max(0.62, window.innerWidth / 1460));
      apply();
    }

    // ── wiring ───────────────────────────────────────────────────────────────────────────
    const listeners = [];
    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      listeners.push(() => target.removeEventListener(type, fn, opts));
    };

    on(document, 'keydown', onKeyDown, true);
    on(stage, 'wheel', onWheel, { passive: false });
    on(stage, 'pointermove', onPointer);
    on(window, 'resize', fit);
    on(scopeBtn, 'click', (event) => {
      event.stopPropagation();
      setScopeOpen(!scopeOpen);
    });
    if (newSessionBtn) {
      on(newSessionBtn, 'click', (event) => {
        event.stopPropagation();
        startSessionHere();
      });
    }
    on(document, 'pointerdown', (event) => {
      if (!scopeOpen || !scopeWrap) return;
      if (scopeWrap.contains(event.target)) return;
      setScopeOpen(false);
    }, true);

    // payload lives on deps for hosts that want it later; the engine fills it.
    deps.payload = null;

    reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    // A hidden tab is not being looked at: the clock, the polling and the
    // ambient scene all stop, and the CSS parks the animation timeline too. The
    // first visible frame refreshes once so the sheet never shows stale numbers.
    on(document, 'visibilitychange', () => {
      const hidden = document.visibilityState === 'hidden';
      host.dataset.paused = hidden ? '1' : '0';
      if (hidden) {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        return;
      }
      updateClock();
      wake();
      void refresh({ force: true });
    });

    dust();
    updateClock();
    fit();
    void refresh({ force: true });
    refreshTimer = setInterval(() => void refresh(), MC_REFRESH_MS);
    const clockTimer = setInterval(updateClock, 1000);
    wake();

    return {
      syncLive,
      destroy() {
        destroyed = true;
        clearInterval(refreshTimer);
        clearInterval(clockTimer);
        if (raf) cancelAnimationFrame(raf);
        revealPending.forEach((entries) => entries.forEach((entry) => clearTimeout(entry.timer)));
        revealPending.clear();
        listeners.forEach((off) => off());
        delete host.dataset.paused;
        // keep the sheet for the document-level modal layer
        host.innerHTML = '';
      }
    };
  }

  // The session modal is a persistent document-level hole: the shell's own
  // session page is opened below the overview, and a fixed layer with a
  // rounded-rect cutout dims everything except the page inside the frame.
  // It lives outside the page component so it survives the tab switch.
  let mcHoleEsc = null;

  function mcHolePathOf(g) {
    const vw = g.vw;
    const vh = g.vh;
    const w = g.w;
    const hh = g.h;
    const x = g.x;
    const y = g.y;
    const r = g.r;
    return 'M0 0H' + vw + 'V' + vh + 'H0Z '
      + 'M' + (x + r) + ' ' + y + 'H' + (x + w - r)
      + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r)
      + 'V' + (y + hh - r)
      + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + hh)
      + 'H' + (x + r)
      + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + hh - r)
      + 'V' + (y + r)
      + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z';
  }

  function mcHoleRect() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(Math.round(vw * .88), 1040);
    const hh = Math.round(vh * .86);
    return {
      vw, vh, w, h: hh,
      x: Math.round((vw - w) / 2),
      y: Math.round((vh - hh) / 2),
      r: 14
    };
  }

  // v1.15.18: publish the hole rect as CSS vars so the real conversation
  // column (centerCol) can be sized/positioned into the card window.
  function mcApplyHoleLayout(g) {
    const s = document.documentElement.style;
    s.setProperty('--mcx-hole-x', g.x + 'px');
    s.setProperty('--mcx-hole-y', g.y + 'px');
    s.setProperty('--mcx-hole-w', g.w + 'px');
    s.setProperty('--mcx-hole-h', g.h + 'px');
  }

  function mcPaintHole() {
    const g = mcHoleRect();
    let host = document.getElementById('mcx-hole');
    if (!host) {
      host = document.createElement('div');
      host.id = 'mcx-hole';
      host.className = 'mcx-hole';
      const part = (cls) => {
        const el = document.createElement('div');
        el.className = cls;
        host.appendChild(el);
        return el;
      };
      const scrim = part('mcx-hole-scrim');
      const ring = part('mcx-hole-ring');
      const catches = [part('mcx-hole-catch'), part('mcx-hole-catch'), part('mcx-hole-catch'), part('mcx-hole-catch')];
      catches.forEach((el) => el.addEventListener('click', () => mcCloseHole()));
      scrim.dataset.role = 'scrim';
      ring.dataset.role = 'ring';
      document.body.appendChild(host);
      window.addEventListener('resize', mcPaintHole);
      mcHoleEsc = (event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        const report = document.getElementById('mcx-report');
        if (report) { report.remove(); return; }
        mcCloseHole();
      };
      document.addEventListener('keydown', mcHoleEsc, true);
    }
    const scrim = host.querySelector('.mcx-hole-scrim');
    const ring = host.querySelector('.mcx-hole-ring');
    const catches = host.querySelectorAll('.mcx-hole-catch');
    const clip = 'path(evenodd, "' + mcHolePathOf(g) + '")';
    scrim.style.clipPath = clip;
    Object.assign(ring.style, {
      left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px', borderRadius: g.r + 'px'
    });
    const boxes = [
      { left: 0, top: 0, width: g.vw, height: g.y },
      { left: 0, top: g.y + g.h, width: g.vw, height: g.vh - g.y - g.h },
      { left: 0, top: g.y, width: g.x, height: g.h },
      { left: g.x + g.w, top: g.y, width: g.vw - g.x - g.w, height: g.h }
    ];
    catches.forEach((el, i) => {
      const b = boxes[i];
      Object.assign(el.style, {
        left: b.left + 'px', top: b.top + 'px', width: Math.max(0, b.width) + 'px', height: Math.max(0, b.height) + 'px'
      });
    });
    mcApplyHoleLayout(g);
  }

  function mcEnsureHole() {
    if (document.documentElement.dataset.dshxMc !== 'session') return;
    if (document.getElementById('mcx-hole')) return;
    mcPaintHole();
  }

  // Shell chrome (the window-level tab strip) lives outside the conversation
  // column and survives the session swap. Hide the top band while the sheet is
  // open; it is restored the moment the sheet closes.
  let mcTopHid = [];
  function mcHideTopChrome() {
    if (mcTopHid.length) return;
    const cands = [];
    document.querySelectorAll('body *').forEach((el) => {
      if (el.closest('#mcx-hole') || el.closest('.mcx-root')) return;
      if (el.closest('[class*="centerCol"]') || el.closest('[class*="an3WzG"]')) return;
      const r = el.getBoundingClientRect();
      if (r.width < 60 || r.height < 8 || r.height > 80) return;
      if (r.top < 0 || r.top > 46) return;
      cands.push({ el, r });
    });
    for (const c of cands) {
      if (!c.el.isConnected) continue;
      const parentHit = cands.some((o) => o.el !== c.el && o.el.contains(c.el));
      if (parentHit) continue;
      c.el._mcxTopShown = c.el.style.display;
      c.el.style.setProperty('display', 'none', 'important');
      mcTopHid.push(c.el);
    }
  }
  function mcShowTopChrome() {
    for (const el of mcTopHid) {
      if (!el.isConnected) continue;
      if (el._mcxTopShown) el.style.display = el._mcxTopShown;
      else el.style.removeProperty('display');
      delete el._mcxTopShown;
    }
    mcTopHid = [];
  }

  function mcOpenHole(id, title) {
    document.documentElement.dataset.dshxMc = 'session';
    void api('/menu', { method: 'POST', body: JSON.stringify({ visible: true }) }).catch(() => {});
    mcPaintHole();
    openSession(id, title);
    mcHideTopChrome();
    // The shell swaps the whole tab tree on the way in; if anything re-mounts
    // and drops the layer, put it back on the next frame.
    setTimeout(mcEnsureHole, 60);
    setTimeout(mcHideTopChrome, 300);
    setTimeout(mcHideTopChrome, 900);
    setTimeout(mcEnsureHole, 500);
  }

  function mcCloseHole() {
    mcShowTopChrome();
    const host = document.getElementById('mcx-hole');
    if (!host) return;
    host.remove();
    window.removeEventListener('resize', mcPaintHole);
    if (mcHoleEsc) {
      document.removeEventListener('keydown', mcHoleEsc, true);
      mcHoleEsc = null;
    }
    delete document.documentElement.dataset.dshxMc;
    const s = document.documentElement.style;
    s.removeProperty('--mcx-hole-x');
    s.removeProperty('--mcx-hole-y');
    s.removeProperty('--mcx-hole-w');
    s.removeProperty('--mcx-hole-h');
    s.removeProperty('--mcx-shift');
    void api('/menu', { method: 'POST', body: JSON.stringify({ visible: false }) }).catch(() => {});
    openOverviewTab();
  }

  // One-shot DOM sampling for the desktop renderer (no devtools port). The
  // sample goes through the host's /audit route into .dsh-probe/live-audit.jsonl.
  let mcAuditLast = 0;
  function mcAuditState(text) {
    let el = document.getElementById('mcx-audit-state');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mcx-audit-state';
      el.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:99999;pointer-events:none;' +
        'background:rgba(0,0,0,.82);color:#7fd0c6;font:11px/1.4 ui-monospace,monospace;padding:5px 9px;border-radius:7px;border:1px solid #2c5';
      document.body.appendChild(el);
    }
    el.textContent = text;
  }
  function mcReportText() {
    const info = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const attrs = Array.from(el.attributes || [])
        .filter((a) => a.name === 'class' || a.name.startsWith('data-'))
        .map((a) => a.name + '=' + String(a.value).slice(0, 90));
      return el.tagName.toLowerCase() + ' ' + attrs.join(' ') + ' | ' +
        [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',') +
        ' pos=' + cs.position + ' z=' + cs.zIndex + ' ov=' + cs.overflowY +
        ' disp=' + cs.display + ' tf=' + String(cs.transform).slice(12, 60);
    };
    const parent = (el) => el && el.parentElement ? info(el.parentElement) : null;
    const grand = (el) => el && el.parentElement && el.parentElement.parentElement ? info(el.parentElement.parentElement) : null;
    const lines = [];
    lines.push('v=' + (document.querySelector('[data-build]') || {}).textContent + ' dpr=' + devicePixelRatio);
    lines.push('vp=' + innerWidth + 'x' + innerHeight + ' shift=' + getComputedStyle(document.documentElement).getPropertyValue('--mcx-shift'));
    const sels = [
      ['centerCol', '[class*="centerCol"]'],
      ['main', '[data-slot="main"]'],
      ['scroll', '[data-conversation-scroll]'],
      ['content', '[data-conversation-content]'],
      ['session', '[data-conversation-session]'],
      ['composer', '[data-composer-seat], [data-composer-card]'],
      ['tabs', '[class*="tabs"], [class*="tabstrip"], [class*="tabStrip"]']
    ];
    for (const [name, sel] of sels) {
      const el = document.querySelector(sel);
      lines.push('## ' + name);
      lines.push('  ' + info(el));
      lines.push('  p: ' + parent(el));
      lines.push('  g: ' + grand(el));
    }
    // top band: every wide, shallow element that paints in the window's top strip
    lines.push('## top band');
    const band = [];
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top > -8 && r.top < 96 && r.height > 6 && r.width > 120) band.push({ el, top: r.top, w: r.width });
    });
    band.sort((a, b) => a.top - b.top || b.w - a.w);
    for (const b of band.slice(0, 30)) lines.push('  ' + info(b.el).slice(0, 170));
    // shallow class tree: body-level layout containers
    const tree = [];
    const walk = (el, depth) => {
      if (!el || depth > 4 || tree.length > 90) return;
      const r = el.getBoundingClientRect();
      if (r.width < 120 || r.height < 60) return;
      tree.push(' '.repeat(depth) + info(el).slice(0, 150));
      for (const c of el.children) walk(c, depth + 1);
    };
    walk(document.body, 0);
    lines.push('## tree');
    lines.push(tree.join('\n'));
    return lines.join('\n');
  }

  function mcShowReport() {
    let box = document.getElementById('mcx-report');
    if (box) return;
    box = document.createElement('div');
    box.id = 'mcx-report';
    box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.92);display:flex;flex-direction:column;padding:22px;gap:10px';
    const tip = document.createElement('div');
    tip.style.cssText = 'color:#9fe8de;font:12px/1.5 ui-monospace,monospace';
    tip.textContent = '布局诊断：已全屏，按 Ctrl+C 复制，然后按 Esc 关闭，把文本粘贴给助手。';
    const ta = document.createElement('textarea');
    ta.readOnly = true;
    ta.style.cssText = 'flex:1;background:#0b1418;color:#cfe9e6;border:1px solid #2c5;border-radius:8px;padding:12px;font:11px/1.45 ui-monospace,monospace';
    ta.value = mcReportText();
    box.appendChild(tip);
    box.appendChild(ta);
    document.body.appendChild(box);
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); tip.textContent += '（已尝试自动复制）'; } catch (e) { /* noop */ }
  }

  function mcAudit() {
    if (Date.now() - mcAuditLast < 8000) return;
    mcAuditLast = Date.now();
    const pick = (el) => {
      if (!el || !el.getBoundingClientRect) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        id: el.id || '',
        cls: String(el.className || ''),
        attrs: Array.from(el.attributes || []).map((a) => a.name + '=' + String(a.value).slice(0, 120)).slice(0, 24),
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        pos: cs.position, z: cs.zIndex, display: cs.display, overflow: cs.overflowY, transform: cs.transform
      };
    };
    const chain = (el) => {
      const out = [];
      for (let n = el; n && n !== document.body && out.length < 12; n = n.parentElement) out.push(pick(n));
      return out;
    };
    const scroll = document.querySelector('[data-conversation-scroll]');
    const composer = document.querySelector('[data-composer-seat]') || document.querySelector('[data-composer-card]');
    const main = document.querySelector('[data-slot="main"]');
    const root = document.querySelector('[class*="centerCol"]');
    const body = {
      kind: 'mc-dump',
      at: Date.now(),
      viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio },
      hole: mcHoleRect(),
      shift: getComputedStyle(document.documentElement).getPropertyValue('--mcx-shift').trim(),
      mainChain: chain(main),
      scrollChain: chain(scroll),
      composerChain: chain(composer),
      rootChain: chain(root),
      mainHtml: main ? String(main.outerHTML).replace(/>[^<]{2,}</g, '><').slice(0, 400000) : '',
      candidates: Array.from(document.querySelectorAll('[class]')).slice(0, 900).map((el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 60 || r.height < 24) return null;
        return {
          tag: el.tagName.toLowerCase(),
          cls: String(el.className || '').slice(0, 160),
          rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
          z: getComputedStyle(el).zIndex
        };
      }).filter(Boolean)
    };
    mcAuditState('AUD 采集中…');
    const json = JSON.stringify(body);
    const fallback = () => {
      try {
        void fetch(location.origin + '/api/dsh-ui-prototype/audit', {
          method: 'POST', headers: { 'content-type': 'application/json' }, body: json
        }).then((r) => mcAuditState('AUD fb ' + r.status)).catch((e) => mcAuditState('AUD fb err ' + String(e && e.message || e).slice(0, 50)));
      } catch (e) { /* nothing else to try */ }
    };
    try {
      if (typeof deps.api === 'function') {
        Promise.resolve(deps.api('/audit', { method: 'POST', body: json }))
          .then(() => mcAuditState('AUD ok api'))
          .catch((e) => { mcAuditState('AUD fail api ' + String(e && e.message || e).slice(0, 60)); fallback(); });
      } else { mcAuditState('AUD no api'); fallback(); }
    } catch (e) { mcAuditState('AUD throw ' + String(e && e.message || e).slice(0, 60)); fallback(); }
  }

  function MissionControl() {
    useStore();
    useSessionNumbers();
    useLocaleRevision();
    const active = activeKind() === 'overview';
    const hostRef = React.useRef(null);

    React.useEffect(() => {
      const onKey = (event) => {
        if (event.ctrlKey && event.altKey && (event.key === 'd' || event.key === 'D')) {
          event.preventDefault();
          mcShowReport();
        }
      };
      document.addEventListener('keydown', onKey, true);
      return () => document.removeEventListener('keydown', onKey, true);
    }, []);

    React.useEffect(() => {
      if (!active || !hostRef.current) return undefined;
      const deps = {
        api,
        payload: null,
        version: (store.state.meta && store.state.meta.version) || '',
        getLive: () => store.state.live || {},
        getLabels: () => store.state.sessionNumbers || {},
        openSession: (id, title) => mcOpenHole(id, title),
        showConversationTab,
        back: () => mcCloseHole(),
        isSession: () => !!document.getElementById('mcx-hole')
      };
      const engine = createEngine(hostRef.current, deps);
      const unsubscribe = store.subscribe(() => engine.syncLive());
      return () => {
        unsubscribe();
        engine.destroy();
      };
    }, [active]);

    // Overview hides the native chrome and menu bar; the modal restores it.
    React.useEffect(() => {
      if (!active) return undefined;
      document.documentElement.dataset.dshxMc = 'on';
      void api('/menu', { method: 'POST', body: JSON.stringify({ visible: false }) }).catch(() => {});
      return () => {
        if (document.getElementById('mcx-hole')) return;
        delete document.documentElement.dataset.dshxMc;
        void api('/menu', { method: 'POST', body: JSON.stringify({ visible: true }) }).catch(() => {});
      };
    }, [active]);

    // The console is part of the appearance studio's surface: motion and
    // density switches apply here exactly as they do to the conversation page.
    const look = store.state.appearance || {};
    const lookMotion = look.motion !== false;
    const lookDensity = look.density === 'compact' ? 'compact' : 'cozy';
    React.useEffect(() => {
      const host = hostRef.current;
      if (!host) return;
      host.dataset.motion = lookMotion ? 'on' : 'off';
      host.dataset.density = lookDensity;
    }, [active, lookMotion, lookDensity]);

    if (!active) return null;
    return h('div', { ref: hostRef, className: 'dshx-mc' });
  }
