    // ── plugin ─────────────────────────────────────────────────────────
    return {
      inject: ['slots', 'locale', 'theme'],
      apply(ctx) {
        localeFace = ctx.locale;
        appCtx = ctx;
        window.__dshxCtx = ctx;
        window.__dshxRender = window.__dshxRender || {};
        window.__dshxErrors = [];
        if (!window.__dshxErrorHooked) {
          window.__dshxErrorHooked = true;
          window.addEventListener('error', (event) => {
            window.__dshxErrors.push('error: ' + (event.message || '') + ' @' + (event.filename || ''));
          });
          window.addEventListener('unhandledrejection', (event) => {
            const reason = event.reason;
            window.__dshxErrors.push('rejection: ' + (reason && reason.message ? reason.message : String(reason)));
          });
        }
        translate = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-prototype: locale');

        // Child seats are injected by their own name: the shipped sidebar and
        // conversation packages declare their children only when their own
        // entry registers, so injecting the parent fires too early to see them.
        const claimSeat = (name, meta, component) => {
          ctx.slots.inject(name, () => {
            const log = (ok, error) => {
              window.__dshxSeats = window.__dshxSeats || [];
              window.__dshxSeats.push({ seat: name, ok, error: error || '' });
            };
            let dispose = () => {};
            try {
              dispose = ctx.slots.register({ name, ...meta }, component) || (() => {});
              log(true);
            } catch (error) {
              log(false, error && error.message ? error.message : String(error));
              console.warn('[dsh-ui-prototype] seat ' + name + ' failed', error && error.message ? error.message : error);
              dispose = () => {};
            }
            return () => {
              try {
                dispose();
              } catch {}
            };
          });
        };

        // Single-seat replacement: the lowest priority renders, so a negative
        // priority shadows the shipped occupant at priority 0.
        claimSeat('sidebar.brand.mark', { priority: -1 }, BrandMark);
        claimSeat('sidebar.brand.name', { priority: -1 }, BrandName);
        claimSeat('sidebar.workspaces', { priority: -1 }, WorkspaceSidebar);
        claimSeat('conversation.header.leading', {}, ConversationLeading);
        claimSeat('conversation.composer.dock', { id: 'prototype-status', order: 2, locale: NS }, ComposerStatus);
        // The one-line header no longer exposes the view tabs; make sure the
        // document always opens on the conversation view so nobody is stranded
        // on a view they cannot leave.
        ctx.effect(() => {
          let tries = 0;
          const timer = setInterval(() => {
            const buttons = Array.from(document.querySelectorAll('[data-conversation-tabs] button'));
            if (buttons.length > 0) {
              if (buttons[0].getAttribute('aria-selected') !== 'true') buttons[0].click();
              clearInterval(timer);
              return;
            }
            if (++tries > 40) clearInterval(timer);
          }, 250);
          return () => clearInterval(timer);
        }, 'ui-prototype: default conversation view');
        ctx.effect(() => installAccountMenuExtras(), 'ui-prototype: account menu');
        ctx.effect(() => installTurnPreviewTint(), 'ui-prototype: turn preview tint');
        ctx.slots.inject('shell.bottom', () => {
          const disposeStatus = ctx.slots.register({ name: 'shell.bottom' }, DockBar);
          return () => {
            disposeStatus();
          };
        });

        ctx.slots.inject('shell.overlay', () => {
          const disposeOverlay = ctx.slots.register({ name: 'shell.overlay', id: 'ui-prototype', order: 80 }, OverlayRoot);
          return () => {
            disposeOverlay();
          };
        });

        ctx.slots.inject('main', () => {
          let disposePluginsPanel = () => {};
          let disposeAutomationsPanel = () => {};
          let disposeOverviewPanel = () => {};
          let disposeSkillsPanel = () => {};
          let disposeFilePanel = () => {};
          let disposeDiffPanel = () => {};
          try {
            disposeFilePanel = ctx.slots.register({ name: 'main', key: PANEL_FILE, priority: -1 }, FileTabPanel) || disposeFilePanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] file panel failed', error && error.message ? error.message : error);
          }
          try {
            disposeDiffPanel = ctx.slots.register({ name: 'main', key: PANEL_DIFF, priority: -1 }, DiffTabPanel) || disposeDiffPanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] diff panel failed', error && error.message ? error.message : error);
          }
          try {
            disposePluginsPanel = ctx.slots.register({ name: 'main', key: PANEL_PLUGINS, priority: -1 }, PluginsPage) || disposePluginsPanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] plugins panel failed', error && error.message ? error.message : error);
          }
          try {
            disposeAutomationsPanel = ctx.slots.register({ name: 'main', key: PANEL_AUTOMATIONS, priority: -1 }, AutomationsPage) || disposeAutomationsPanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] automations panel failed', error && error.message ? error.message : error);
          }
          try {
            disposeOverviewPanel = ctx.slots.register({ name: 'main', key: PANEL_OVERVIEW, priority: -1 }, OverviewPage) || disposeOverviewPanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] overview panel failed', error && error.message ? error.message : error);
          }
          try {
            disposeSkillsPanel = ctx.slots.register({ name: 'main', key: PANEL_SKILLS, priority: -1 }, SkillsPanel) || disposeSkillsPanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] skills panel failed', error && error.message ? error.message : error);
          }
          return () => {
            try {
              disposePluginsPanel();
            } catch {}
            try {
              disposeAutomationsPanel();
            } catch {}
            try {
              disposeOverviewPanel();
            } catch {}
            try {
              disposeSkillsPanel();
            } catch {}
            try {
              disposeFilePanel();
            } catch {}
            try {
              disposeDiffPanel();
            } catch {}
          };
        });

        ctx.slots.inject('main', () =>
          ctx.slots.inject('sidebar.panellist', () => {
            const disposePanel = ctx.slots.register({ name: 'main', key: PANEL_ID }, FinderBoundary);
            const disposeIcon = ctx.slots.register(
              {
                name: 'sidebar.panellist',
                id: PANEL_ID,
                order: 45,
                label: () => tr('panelTitle'),
                locale: NS,
              },
              SearchIcon,
            );
            return () => {
              disposePanel();
              disposeIcon();
            };
          }),
        );
      },
    };
  },
});
