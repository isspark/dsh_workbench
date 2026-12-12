export function apply(ctx, rawConfig) {
  const config = rawConfig && typeof rawConfig === 'object' ? rawConfig : {};

  ctx.inject(['workingDirectory'], (scoped) => {
    const directory = scoped.workingDirectory;
    if (directory && typeof directory.defaultDirectory === 'string' && directory.defaultDirectory) {
      sharedRoot = path.resolve(directory.defaultDirectory);
    }
  });

  ctx.inject(['sessionQuery'], (scoped) => {
    try {
      sessionQueryService = scoped.sessionQuery || null;
    } catch {
      sessionQueryService = null;
    }
  });

  // The one service that may admit a prompt into *another* session; the
  // number registry and the "@12" routing in the composer build on it.
  ctx.inject(['sessionController'], (scoped) => {
    try {
      sessionControllerService = scoped.sessionController || null;
    } catch {
      sessionControllerService = null;
    }
  });

  ctx.inject(['pluginManager'], (scoped) => {
    try {
      pluginManagerService = scoped.pluginManager || null;
    } catch {
      pluginManagerService = null;
    }
  });

  // The layered skills registry backs the SKILLS pane; it is optional because
  // a stripped profile may not mount it at all.
  ctx.inject(['skills'], (scoped) => {
    try {
      skillsService = scoped.skills || null;
    } catch {
      skillsService = null;
    }
  });

  ctx.inject(['schedule'], (scoped) => {
    try {
      scheduleService = scoped.schedule || null;
    } catch {
      scheduleService = null;
    }
  });

  // The durable workspace registry is what the sidebar calls a project; the
  // overview filter and the new-session picker reuse the same identity so a
  // renamed workspace is one project everywhere. Optional: stripped profiles
  // may not mount it, in which case the overview falls back to cwd buckets.
  ctx.inject(['workspaceRegistry'], (scoped) => {
    try {
      workspaceRegistryService = scoped.workspaceRegistry || null;
    } catch {
      workspaceRegistryService = null;
    }
  });

  // The plugin manager emits pnpm output and phase changes while an install
  // runs; the routes cannot await it, so cache both on the matching job.
  ctx.effect(() => {
    const offLog = ctx.on('plugin-manager/install-log', (chunk) => recordPluginInstallLog(chunk));
    const offState = ctx.on('plugin-manager/install-state', (progress) => recordPluginInstallState(progress));
    return () => {
      if (typeof offLog === 'function') offLog();
      if (typeof offState === 'function') offState();
    };
  }, 'dsh-ui-prototype: plugin install progress');

  ctx.effect(() => watchNotifications(ctx), 'dsh-ui-prototype: notifications');

  ctx.effect(() => {
    applyWindowOpacity(readAppearance().winOpacity);
    startWindowOpacityWatch();
    return () => {
      if (windowOpacityTimer) {
        clearInterval(windowOpacityTimer);
        windowOpacityTimer = null;
      }
    };
  }, 'dsh-ui-prototype: window opacity');

  ctx.inject(['webServer'], (scoped) => {
    scoped.effect(() => {
      const webServer = scoped.webServer;
      if (!webServer || typeof webServer.register !== 'function') return () => {};
      const dispose = webServer.register({
        kind: 'prefix',
        path: BASE_PATH,
        handler: createHandler((req) => rootForRequest(req, config)),
      });
      // Warm the overview scan in the background: it is the one route that can
      // take seconds on a big transcript store, and by the time the user opens
      // the overview panel the cache is usually ready.
      void Promise.resolve().then(() => overviewPayloadAsync('')).catch(() => {});
      disposeRoutes = dispose;
      pushNotification('info', '界面增强已启用', '状态栏、文件搜索、终端与通知已经就绪。');
      return () => {
        try {
          if (typeof dispose === 'function') dispose();
        } catch {
          // Route removal after a replaced Web server is best effort.
        }
        disposeRoutes = null;
      };
    }, 'dsh-ui-prototype: local API route');
  });
}

