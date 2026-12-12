    // ── workbench pages: plugins / automations ────────────────────────
    async function loadPluginsPage(force) {
      const page = store.state.pluginsPage;
      if (!force && (page.status === 'loading' || page.status === 'ready')) return;
      store.patch({ pluginsPage: { ...page, status: 'loading', error: '', notice: '' } });
      try {
        const data = await api('/plugins');
        store.patch({
          pluginsPage: {
            status: 'ready',
            error: '',
            plugins: Array.isArray(data.plugins) ? data.plugins : [],
            bundles: Array.isArray(data.bundles) ? data.bundles : [],
            counts: data.counts || null,
            notice: '',
            selectedId: page.selectedId || '',
          },
        });
      } catch (error) {
        store.patch({
          pluginsPage: {
            status: 'error',
            error: error && error.message ? error.message : String(error),
            plugins: [],
            bundles: [],
            counts: null,
            notice: '',
            selectedId: page.selectedId || '',
          },
        });
      }
    }

    async function togglePluginEntry(entry) {
      try {
        const data = await api('/plugins/toggle', {
          method: 'POST',
          body: JSON.stringify({ id: entry.id, enabled: !entry.enabled }),
        });
        const notice = data && data.ok
          ? (data.application === 'restart-required' ? tr('pageRestartNeeded') : tr('pageApplied'))
          : (data && data.error) || tr('pageFailed');
        store.patch({ pluginsPage: { ...store.state.pluginsPage, notice } });
        await loadPluginsPage(true);
      } catch (error) {
        store.patch({
          pluginsPage: { ...store.state.pluginsPage, notice: error && error.message ? error.message : String(error) },
        });
      }
    }

    async function toggleBundleEntry(bundle) {
      try {
        const data = await api('/plugins/toggle', {
          method: 'POST',
          body: JSON.stringify({ bundle: bundle.name, enabled: !bundle.enabled }),
        });
        const notice = data && data.ok
          ? (data.application === 'restart-required' ? tr('pageRestartNeeded') : tr('pageApplied'))
          : (data && data.error) || tr('pageFailed');
        store.patch({ pluginsPage: { ...store.state.pluginsPage, notice } });
        await loadPluginsPage(true);
      } catch (error) {
        store.patch({
          pluginsPage: { ...store.state.pluginsPage, notice: error && error.message ? error.message : String(error) },
        });
      }
    }

    const CORE_BUNDLES = new Set(['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app']);

    // ── plugin installation ───────────────────────────────────────────
    // Installs are Host jobs (see the /plugins/install routes), so the dialog
    // posts a request and polls. Closing the dialog leaves a running poll in
    // place: the install keeps going and a toast reports the outcome.
    const PLUGIN_INSTALL_POLL_MS = 900;
    let pluginInstallPoller = 0;

    function stopPluginInstallPolling() {
      if (pluginInstallPoller) {
        clearInterval(pluginInstallPoller);
        pluginInstallPoller = 0;
      }
    }

    function patchPluginInstall(patch) {
      const install = store.state.pluginInstall;
      if (install) store.patch({ pluginInstall: { ...install, ...patch } });
    }

    function pluginInstallErrorText(error) {
      const text = error && error.message ? String(error.message) : String(error || '');
      if (text === 'plugin-manager-unavailable') return tr('pagePluginsInstallManagerUnavailable');
      if (text === 'spec-required') return tr('pagePluginsInstallNoSpec');
      return text;
    }

    function pluginInstallProblemLabel(problem) {
      switch (problem) {
        case 'invalid-spec': return tr('pagePluginsInstallProblemInvalid');
        case 'already-installed': return tr('pagePluginsInstallProblemInstalled');
        case 'not-found': return tr('pagePluginsInstallProblemNotFound');
        case 'not-a-package': return tr('pagePluginsInstallProblemPackage');
        case 'not-a-bundle': return tr('pagePluginsInstallProblemBundle');
        case 'network': return tr('pagePluginsInstallProblemNetwork');
        default: return tr('pagePluginsInstallProblemUnknown');
      }
    }

    function pluginInstallKindLabel(kind) {
      switch (kind) {
        case 'registry': return tr('pagePluginsInstallKindRegistry');
        case 'path': return tr('pagePluginsInstallKindPath');
        case 'git': return tr('pagePluginsInstallKindGit');
        case 'tarball': return tr('pagePluginsInstallKindTarball');
        default: return '';
      }
    }

    function pluginInstallPhaseText(job) {
      if (!job) return '';
      switch (job.phase) {
        case 'installing': return tr('pagePluginsInstallPhaseInstalling');
        case 'applying': return tr('pagePluginsInstallPhaseApplying');
        case 'cancelling': return tr('pagePluginsInstallPhaseCancelling');
        default: return tr('pagePluginsInstallPhaseStarting');
      }
    }

    function pluginInstallResultText(result) {
      if (!result) return '';
      if (result.application === 'restart-required') return tr('pagePluginsInstallRestart');
      if (result.application === 'cancelled') return tr('pagePluginsInstallCancelled');
      if (result.application === 'failed') return tr('pagePluginsInstallFailed');
      return tr('pagePluginsInstallDone');
    }

    function startPluginInstallPolling(requestId) {
      stopPluginInstallPolling();
      let misses = 0;
      const poll = async () => {
        try {
          const data = await api(`/plugins/install?request=${encodeURIComponent(requestId)}`);
          const install = store.state.pluginInstall;
          if (!install || install.requestId !== requestId) {
            stopPluginInstallPolling();
            return;
          }
          misses = 0;
          if (!data.job) {
            stopPluginInstallPolling();
            patchPluginInstall({ pollError: tr('pagePluginsInstallLost') });
            return;
          }
          const job = data.job;
          patchPluginInstall({ job, pollError: '' });
          if (job.status === 'running') return;
          stopPluginInstallPolling();
          void loadPluginsPage(true);
          const current = store.state.pluginInstall;
          if (!current || current.open) return;
          if (job.error) showWorkbenchToast(`${tr('pagePluginsInstallFailed')} · ${job.error}`, 'fail');
          else if (job.result && job.result.application === 'failed') showWorkbenchToast(tr('pagePluginsInstallFailed'), 'fail');
          else showWorkbenchToast(pluginInstallResultText(job.result), job.result && job.result.application === 'restart-required' ? 'info' : 'ok');
        } catch (error) {
          misses += 1;
          if (misses >= 3) {
            stopPluginInstallPolling();
            patchPluginInstall({ pollError: pluginInstallErrorText(error) });
          }
        }
      };
      void poll();
      pluginInstallPoller = setInterval(() => void poll(), PLUGIN_INSTALL_POLL_MS);
    }

    function openPluginInstall() {
      const install = store.state.pluginInstall;
      if (install && install.job && install.job.status === 'running') {
        store.patch({ pluginInstall: { ...install, open: true } });
        return;
      }
      stopPluginInstallPolling();
      store.patch({
        pluginInstall: {
          open: true,
          spec: '',
          registry: '',
          inspect: null,
          inspectError: '',
          inspecting: false,
          starting: false,
          requestId: '',
          job: null,
          approved: [],
          error: '',
          pollError: '',
        },
      });
    }

    function closePluginInstall() {
      patchPluginInstall({ open: false });
    }

    async function inspectPluginInstall() {
      const install = store.state.pluginInstall;
      if (!install || install.inspecting) return;
      const spec = String(install.spec || '').trim();
      if (!spec) {
        patchPluginInstall({ inspectError: tr('pagePluginsInstallNoSpec'), inspect: null });
        return;
      }
      patchPluginInstall({ inspecting: true, inspectError: '', inspect: null, error: '' });
      try {
        const data = await api('/plugins/inspect', {
          method: 'POST',
          body: JSON.stringify({ spec, registry: install.registry ? install.registry.trim() : '' }),
        });
        patchPluginInstall({ inspecting: false, inspect: data.inspect || null });
      } catch (error) {
        patchPluginInstall({ inspecting: false, inspect: null, inspectError: pluginInstallErrorText(error) });
      }
    }

    async function startPluginInstall(approvedBuilds) {
      const install = store.state.pluginInstall;
      if (!install || install.starting) return;
      const spec = String(install.spec || '').trim();
      if (!spec) {
        patchPluginInstall({ error: tr('pagePluginsInstallNoSpec') });
        return;
      }
      stopPluginInstallPolling();
      const builds = Array.isArray(approvedBuilds) ? approvedBuilds.filter(Boolean) : [];
      patchPluginInstall({ starting: true, error: '', inspectError: '', job: null, approved: [], requestId: '' });
      try {
        const data = await api('/plugins/install', {
          method: 'POST',
          body: JSON.stringify({
            spec,
            registry: install.registry ? install.registry.trim() : '',
            approvedBuilds: builds.length ? builds : undefined,
          }),
        });
        patchPluginInstall({ starting: false, requestId: data.requestId || '', job: data.job || null });
        if (data.requestId) startPluginInstallPolling(data.requestId);
        else void loadPluginsPage(true);
      } catch (error) {
        patchPluginInstall({ starting: false, error: pluginInstallErrorText(error) });
      }
    }

    function togglePluginInstallBuild(name) {
      const install = store.state.pluginInstall;
      if (!install) return;
      const approved = Array.isArray(install.approved) ? install.approved.slice() : [];
      const at = approved.indexOf(name);
      if (at >= 0) approved.splice(at, 1);
      else approved.push(name);
      patchPluginInstall({ approved });
    }

    async function cancelPluginInstall() {
      const install = store.state.pluginInstall;
      if (!install || !install.requestId) return;
      try {
        const data = await api('/plugins/install/cancel', {
          method: 'POST',
          body: JSON.stringify({ requestId: install.requestId }),
        });
        if (data.status === 'too-late') patchPluginInstall({ error: tr('pagePluginsInstallTooLate') });
      } catch (error) {
        patchPluginInstall({ error: pluginInstallErrorText(error) });
      }
    }

    function matchesFilter(text, query) {
      if (!query) return true;
      return String(text || '').toLowerCase().indexOf(query) >= 0;
    }

    async function loadAutomationsPage(force) {
      const page = store.state.automationsPage;
      if (!force && (page.status === 'loading' || page.status === 'ready')) return;
      store.patch({ automationsPage: { ...page, status: 'loading', error: '', notice: '' } });
      try {
        const data = await api('/automations');
        store.patch({
          automationsPage: {
            status: 'ready',
            error: '',
            tasks: Array.isArray(data.tasks) ? data.tasks : [],
            counts: data.counts || null,
            notice: '',
            selectedId: page.selectedId || '',
          },
        });
      } catch (error) {
        store.patch({
          automationsPage: {
            status: 'error',
            error: error && error.message ? error.message : String(error),
            tasks: [],
            counts: null,
            notice: '',
            selectedId: page.selectedId || '',
          },
        });
      }
    }

    async function runAutomationTask(task) {
      try {
        const data = await api('/automations/run', { method: 'POST', body: JSON.stringify({ id: task.id }) });
        const notice = data && data.ok ? tr('pageApplied') : (data && (data.code || data.error)) || tr('pageFailed');
        store.patch({ automationsPage: { ...store.state.automationsPage, notice } });
        await loadAutomationsPage(true);
      } catch (error) {
        store.patch({
          automationsPage: { ...store.state.automationsPage, notice: error && error.message ? error.message : String(error) },
        });
      }
    }

    function timingFromTask(task) {
      if (task.kind === 'every' && task.everySeconds) return { kind: 'every', everyMinutes: Math.max(1, Math.round(task.everySeconds / 60)) };
      if (task.kind === 'after' && task.afterSeconds) return { kind: 'after', afterMinutes: Math.max(1, Math.round(task.afterSeconds / 60)) };
      if (task.kind === 'daily') return { kind: 'daily', dailyTime: task.time || '09:00' };
      return { kind: 'every', everyMinutes: 60 };
    }

    function openAutomationForm(task) {
      const timing = task ? timingFromTask(task) : { kind: 'every', everyMinutes: 60 };
      store.patch({
        automationForm: {
          mode: task ? 'edit' : 'create',
          id: task ? task.id : '',
          title: task ? task.title || '' : '',
          prompt: task ? task.prompt || '' : '',
          kind: timing.kind,
          everyMinutes: timing.everyMinutes || 60,
          afterMinutes: timing.afterMinutes || 30,
          dailyTime: timing.dailyTime || '09:00',
          active: task ? task.status === 'active' : true,
          busy: false,
          error: '',
          confirmDelete: false,
        },
      });
    }

    function closeAutomationForm() {
      store.patch({ automationForm: null });
    }

    function automationTiming(form) {
      let zone = 'UTC';
      try {
        zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      } catch {
        zone = 'UTC';
      }
      if (form.kind === 'daily') return { kind: 'daily', daily: { time: form.dailyTime || '09:00', time_zone: zone } };
      if (form.kind === 'after') return { kind: 'after', after_seconds: Math.max(1, Number(form.afterMinutes) || 1) * 60 };
      return { kind: 'every', every_seconds: Math.max(1, Number(form.everyMinutes) || 1) * 60 };
    }

    async function submitAutomationForm() {
      const form = store.state.automationForm;
      if (!form) return;
      const title = String(form.title || '').trim();
      const prompt = String(form.prompt || '').trim();
      if (!title || !prompt) {
        store.patch({ automationForm: { ...form, error: tr('formInvalid') } });
        return;
      }
      store.patch({ automationForm: { ...form, busy: true, error: '' } });
      try {
        const timing = automationTiming(form);
        const notice = form.mode === 'edit' ? tr('formUpdated') : tr('formCreated');
        let data;
        if (form.mode === 'edit' && form.id) {
          data = await api('/automations/update', {
            method: 'POST',
            body: JSON.stringify({ id: form.id, patch: { title, prompt, timing, active: Boolean(form.active) } }),
          });
        } else {
          data = await api('/automations/create', { method: 'POST', body: JSON.stringify({ title, prompt, timing }) });
        }
        if (!data || data.ok === false) throw new Error((data && data.error) || tr('pageFailed'));
        const nextId = form.mode === 'edit' ? form.id : data.id || '';
        store.patch({
          automationForm: null,
          automationsPage: { ...store.state.automationsPage, selectedId: nextId, notice },
        });
        await loadAutomationsPage(true);
        store.patch({
          automationsPage: { ...store.state.automationsPage, selectedId: nextId, notice },
        });
      } catch (error) {
        store.patch({
          automationForm: { ...store.state.automationForm, busy: false, error: error && error.message ? error.message : String(error) },
        });
      }
    }

    async function deleteAutomationTask(task) {
      if (!task) return;
      try {
        const data = await api('/automations/delete', { method: 'POST', body: JSON.stringify({ id: task.id }) });
        if (!data || data.ok === false) throw new Error((data && data.error) || tr('pageFailed'));
        store.patch({
          automationForm: null,
          automationsPage: { ...store.state.automationsPage, selectedId: '', notice: tr('formDeleted') },
        });
        await loadAutomationsPage(true);
      } catch (error) {
        store.patch({
          automationForm: { ...store.state.automationForm, busy: false, error: error && error.message ? error.message : String(error) },
        });
      }
    }

    function AutomationFormDialog() {
      useStore();
      useLocaleRevision();
      const form = store.state.automationForm;
      if (!form) return null;
      const update = (patch) => store.patch({ automationForm: { ...store.state.automationForm, ...patch } });
      const row = (label, control, key) =>
        h('div', { className: 'dshx-form-row', key }, h('span', { className: 'dshx-form-label' }, label), control);
      const timingKind = h(
        'select',
        {
          className: 'dshx-form-input',
          value: form.kind,
          'aria-label': tr('formFieldTiming'),
          onChange: (event) => update({ kind: event.target.value }),
        },
        h('option', { value: 'every' }, tr('formTimingEvery')),
        h('option', { value: 'daily' }, tr('formTimingDaily')),
        h('option', { value: 'after' }, tr('formTimingAfter')),
      );
      const timingValue =
        form.kind === 'daily'
          ? h('input', {
              className: 'dshx-form-input',
              type: 'time',
              value: form.dailyTime || '09:00',
              onChange: (event) => update({ dailyTime: event.target.value }),
            })
          : h('input', {
              className: 'dshx-form-input',
              type: 'number',
              min: 1,
              step: 1,
              value: form.kind === 'after' ? form.afterMinutes : form.everyMinutes,
              onChange: (event) =>
                update(form.kind === 'after' ? { afterMinutes: event.target.value } : { everyMinutes: event.target.value }),
            });
      const task = form.id ? store.state.automationsPage.tasks.find((entry) => entry.id === form.id) : null;
      const footer = h(
        'div',
        { className: 'dshx-form-foot' },
        form.mode === 'edit' && task
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshx-btn dshx-form-danger',
                onClick: () => {
                  if (!form.confirmDelete) {
                    update({ confirmDelete: true });
                    return;
                  }
                  void deleteAutomationTask(task);
                },
              },
              form.confirmDelete ? tr('formDeleteConfirm') : tr('formDelete'),
            )
          : null,
        h('span', { className: 'dshx-form-spacer' }),
        h('button', { type: 'button', className: 'dshx-btn dshx-btn-ghost', onClick: closeAutomationForm }, tr('formCancel')),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-btn',
            disabled: Boolean(form.busy),
            onClick: () => void submitAutomationForm(),
          },
          form.busy ? tr('formBusy') : tr('formSave'),
        ),
      );
      return h(ModalShell, {
        title: form.mode === 'edit' ? tr('formEditTitle') : tr('formNewTitle'),
        subtitle: tr('formSubtitle'),
        onClose: closeAutomationForm,
        labelledBy: 'dshx-automation-form-title',
        children: [
          form.error ? h('div', { className: 'dshx-form-error', key: 'error', role: 'alert' }, form.error) : null,
          row(
            tr('formFieldTitle'),
            h('input', {
              className: 'dshx-form-input',
              type: 'text',
              value: form.title,
              maxLength: 120,
              onChange: (event) => update({ title: event.target.value }),
            }),
            'title',
          ),
          row(
            tr('formFieldPrompt'),
            h('textarea', {
              className: 'dshx-form-textarea',
              rows: 5,
              value: form.prompt,
              onChange: (event) => update({ prompt: event.target.value }),
            }),
            'prompt',
          ),
          row(tr('formFieldTiming'), h('div', { className: 'dshx-form-inline' }, timingKind, timingValue), 'timing'),
          form.mode === 'edit'
            ? h(
                'div',
                { className: 'dshx-form-row', key: 'active' },
                h('span', { className: 'dshx-form-label' }, tr('formActive')),
                h(PageSwitch, { on: Boolean(form.active), onToggle: () => update({ active: !form.active }) }),
              )
            : null,
          h('p', { className: 'dshx-form-hint', key: 'hint' }, tr('formHint')),
        ].filter(Boolean),
        footer,
      });
    }

    function PluginInstallDialog() {
      useStore();
      useT();
      const install = store.state.pluginInstall;
      const logRef = React.useRef(null);
      const job = install ? install.job : null;
      const logCount = job && Array.isArray(job.log) ? job.log.length : 0;
      const running = Boolean(install && install.open && (install.starting || (job && job.status === 'running')));
      React.useEffect(() => {
        const node = logRef.current;
        if (node) node.scrollTop = node.scrollHeight;
      }, [logCount, running]);
      if (!install || !install.open) return null;
      const result = job && job.result ? job.result : null;
      const pending = result && Array.isArray(result.pendingBuilds) ? result.pendingBuilds : [];
      const inspected = install.inspect || null;
      const busy = running || Boolean(install.inspecting);
      const update = (patch) => patchPluginInstall(patch);
      const row = (label, control, key) =>
        h('div', { className: 'dshx-form-row', key }, h('span', { className: 'dshx-form-label' }, label), control);
      const specRow = row(
        tr('pagePluginsInstallLabel'),
        h('input', {
          className: 'dshx-form-input dshx-install-spec',
          type: 'text',
          value: install.spec || '',
          placeholder: tr('pagePluginsInstallPlaceholder'),
          autoFocus: true,
          spellCheck: false,
          autoComplete: 'off',
          disabled: running,
          onChange: (event) => update({ spec: event.target.value, inspect: null, inspectError: '' }),
          onKeyDown: (event) => {
            if (event.key === 'Enter' && !busy) {
              event.preventDefault();
              void inspectPluginInstall();
            }
          },
        }),
        'spec',
      );
      const registryRow = row(
        tr('pagePluginsInstallRegistry'),
        h('input', {
          className: 'dshx-form-input',
          type: 'text',
          value: install.registry || '',
          placeholder: tr('pagePluginsInstallRegistryPlaceholder'),
          spellCheck: false,
          autoComplete: 'off',
          disabled: running,
          onChange: (event) => update({ registry: event.target.value, inspect: null, inspectError: '' }),
        }),
        'registry',
      );
      const inspectBlock = inspected
        ? h(
            'div',
            { className: 'dshx-install-result', key: 'inspect' },
            h(
              'div',
              { className: 'dshx-install-result-title' },
              inspected.status === 'accepted' ? icon('check', 13) : icon('alert', 13),
              h(
                'span',
                null,
                inspected.status === 'accepted'
                  ? inspected.name || String(install.spec || '').trim()
                  : tr('pagePluginsInstallRefused'),
              ),
              inspected.version ? h('span', { className: 'dshx-install-badge' }, `v${inspected.version}`) : null,
              inspected.status === 'accepted' && inspected.bundle === true
                ? h('span', { className: 'dshx-install-badge' }, tr('pagePluginsInstallBundleBadge'))
                : null,
              inspected.status === 'accepted' && inspected.bundle === false
                ? h('span', { className: 'dshx-install-badge' }, tr('pagePluginsInstallNotBundleBadge'))
                : null,
            ),
            inspected.status === 'accepted'
              ? [
                  inspected.description
                    ? h('div', { className: 'dshx-install-desc', key: 'desc' }, inspected.description)
                    : null,
                  [pluginInstallKindLabel(inspected.kind), inspected.registry]
                    .filter(Boolean)
                    .map((text, index) =>
                      h('div', { className: 'dshx-install-desc', key: `meta-${index}` }, text),
                    ),
                ]
              : [
                  h(
                    'div',
                    { className: 'dshx-install-desc', key: 'problem' },
                    pluginInstallProblemLabel(inspected.problem),
                  ),
                  inspected.reason
                    ? h('div', { className: 'dshx-install-desc', key: 'reason' }, inspected.reason)
                    : null,
                  inspected.registries && inspected.registries.length
                    ? h('div', { className: 'dshx-install-desc', key: 'registries' }, inspected.registries.join('  ·  '))
                    : null,
                ],
          )
        : null;
      const logText = job && Array.isArray(job.log) ? job.log.map((entry) => entry.text).join('') : '';
      const jobBlock = job
        ? h(
            'div',
            { className: 'dshx-install-block', key: 'job' },
            h(
              'div',
              { className: 'dshx-install-status' },
              h('span', { className: 'dshx-install-badge' }, running ? pluginInstallPhaseText(job) : tr('pagePluginsInstallFinished')),
              job.attempt
                ? h(
                    'span',
                    { className: 'dshx-install-desc' },
                    tr('pagePluginsInstallAttempt')
                      .replace('{index}', String(job.attempt.index))
                      .replace('{total}', String(job.attempt.total)),
                  )
                : null,
              running && install.requestId
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'dshx-btn dshx-btn-ghost',
                      onClick: () => void cancelPluginInstall(),
                    },
                    tr('pagePluginsInstallCancel'),
                  )
                : null,
            ),
            h(
              'div',
              { className: 'dshx-install-log-wrap' },
              h(
                'pre',
                { className: 'dshx-install-log dshx-scroll', ref: logRef, 'aria-label': tr('pagePluginsInstallLog') },
                logText || tr('pagePluginsInstallLogEmpty'),
              ),
            ),
            job.logTruncated
              ? h('p', { className: 'dshx-form-hint' }, tr('pagePluginsInstallLogTruncated'))
              : null,
          )
        : null;
      const resultBlock = result
        ? h(
            'div',
            { className: 'dshx-install-block', key: 'result' },
            h(
              'div',
              { className: 'dshx-install-status' },
              icon(result.application === 'failed' ? 'alert' : result.application === 'cancelled' ? 'stop' : 'check', 13),
              h('span', null, pluginInstallResultText(result)),
              result.version ? h('span', { className: 'dshx-install-badge' }, `v${result.version}`) : null,
            ),
            result.error && result.error.diagnostic
              ? h(
                  'pre',
                  { className: 'dshx-install-log dshx-install-diagnostic dshx-scroll' },
                  result.error.diagnostic,
                )
              : null,
            result.error && !result.error.diagnostic && result.error.code
              ? h('p', { className: 'dshx-form-hint' }, result.error.code)
              : null,
            result.warnings && result.warnings.length
              ? h(
                  'p',
                  { className: 'dshx-form-hint' },
                  `${tr('pagePluginsInstallWarnings')}：${result.warnings.join(' · ')}`,
                )
              : null,
            pending.length
              ? h(
                  'div',
                  { className: 'dshx-install-builds' },
                  h('span', { className: 'dshx-form-label' }, tr('pagePluginsInstallPendingBuilds')),
                  pending.map((name) =>
                    h(
                      'label',
                      { className: 'dshx-install-build', key: `build-${name}` },
                      h('input', {
                        type: 'checkbox',
                        checked: (install.approved || []).indexOf(name) >= 0,
                        onChange: () => togglePluginInstallBuild(name),
                      }),
                      h('span', null, name),
                    ),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'dshx-btn',
                      disabled: !install.approved || !install.approved.length,
                      onClick: () => void startPluginInstall(install.approved.slice()),
                    },
                    tr('pagePluginsInstallApprove'),
                  ),
                )
              : null,
          )
        : null;
      const footer = h(
        'div',
        { className: 'dshx-form-foot' },
        h('span', { className: 'dshx-form-spacer' }),
        h(
          'button',
          { type: 'button', className: 'dshx-btn dshx-btn-ghost', onClick: closePluginInstall },
          tr('pagePluginsInstallClose'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-btn',
            disabled: busy,
            onClick: () => void inspectPluginInstall(),
          },
          install.inspecting ? tr('pagePluginsInstallInspecting') : tr('pagePluginsInstallInspect'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-btn dshx-btn-primary',
            disabled: busy,
            onClick: () => void startPluginInstall([]),
          },
          install.starting ? tr('pagePluginsInstallStarting') : tr('pagePluginsInstallStart'),
        ),
      );
      return h(ModalShell, {
        title: tr('pagePluginsInstallTitle'),
        subtitle: tr('pagePluginsInstallSub'),
        onClose: closePluginInstall,
        labelledBy: 'dshx-install-dialog-title',
        wide: true,
        children: [
          install.error
            ? h('div', { className: 'dshx-form-error', key: 'error', role: 'alert' }, install.error)
            : null,
          install.pollError
            ? h('div', { className: 'dshx-form-error', key: 'poll', role: 'alert' }, install.pollError)
            : null,
          install.inspectError
            ? h('div', { className: 'dshx-form-error', key: 'inspect-error', role: 'alert' }, install.inspectError)
            : null,
          specRow,
          registryRow,
          inspectBlock,
          h('p', { className: 'dshx-form-hint', key: 'hint' }, tr('pagePluginsInstallHint')),
          jobBlock,
          resultBlock,
        ].filter(Boolean),
        footer,
      });
    }

    function comparePluginRows(left, right, sort) {
      if (sort === 'version') {
        return String(right.version || '').localeCompare(String(left.version || ''), 'en', { numeric: true });
      }
      if (sort === 'source') {
        return String(left.moduleName || left.id || '').localeCompare(String(right.moduleName || right.id || ''), 'zh-Hans-CN');
      }
      return String(left.title || left.moduleName || left.id || '').localeCompare(String(right.title || right.moduleName || right.id || ''), 'zh-Hans-CN');
    }

    function compareBundleRows(left, right, sort) {
      if (sort === 'version') {
        return String(right.version || '').localeCompare(String(left.version || ''), 'en', { numeric: true });
      }
      if (sort === 'source') {
        return String(left.name || '').localeCompare(String(right.name || ''), 'en');
      }
      return String(left.title || left.name || '').localeCompare(String(right.title || right.name || ''), 'zh-Hans-CN');
    }

    function highlightMatch(valueText, query) {
      const value = String(valueText || '');
      const needle = String(query || '').trim();
      if (!needle) return value;
      const at = value.toLowerCase().indexOf(needle.toLowerCase());
      if (at < 0) return value;
      return [
        value.slice(0, at),
        h('mark', { className: 'dshx-hl', key: 'hl' }, value.slice(at, at + needle.length)),
        value.slice(at + needle.length),
      ];
    }

    function scheduleText(task) {
      const minutes = task.everySeconds ? Math.max(1, Math.round(task.everySeconds / 60)) : 1;
      const afterMinutes = task.afterSeconds ? Math.max(1, Math.round(task.afterSeconds / 60)) : 1;
      const days = (task.weekdays || []).join(', ');
      switch (task.kind) {
        case 'every':
          return tr('schedEvery').replace('{n}', String(minutes));
        case 'after':
          return tr('schedAfter').replace('{n}', String(afterMinutes));
        case 'daily':
          return tr('schedDaily').replace('{time}', task.time || '');
        case 'weekly':
          return tr('schedWeekly').replace('{days}', days).replace('{time}', task.time || '');
        case 'cron':
          return tr('schedCron').replace('{expr}', task.expression || '');
        case 'at':
          return tr('schedAt').replace('{when}', task.scheduledAt || '');
        case 'rrule':
          return tr('schedRrule').replace('{expr}', task.expression || '');
        default:
          return task.kind || '';
      }
    }

    function phaseTone(phase) {
      if (phase === 'active') return 'ok';
      if (phase === 'failed') return 'err';
      if (phase === 'loading' || phase === 'pending') return 'warn';
      return 'idle';
    }

    function phaseLabel(phase) {
      if (phase === 'active') return tr('pagePhaseActive');
      if (phase === 'failed') return tr('pagePhaseFailed');
      if (phase === 'loading') return tr('pagePhaseLoading');
      if (phase === 'pending') return tr('pagePhasePending');
      return tr('pagePhaseOff');
    }

    function pageButton(label, onClick, primary, key) {
      return h(
        'button',
        {
          type: 'button',
          key: key || label,
          className: primary ? 'dshx-btn dshx-btn-primary dshx-pbtn' : 'dshx-btn dshx-pbtn',
          onClick,
        },
        label,
      );
    }

    function PageHead(options) {
      return h(
        'div',
        { className: 'dshx-page-head' },
        h(
          'div',
          { className: 'dshx-page-copy' },
          h('h1', { className: 'dshx-page-title' }, options.title),
          options.meta ? h('p', { className: 'dshx-page-meta' }, options.meta) : null,
        ),
        h('div', { className: 'dshx-page-actions' }, options.actions || null),
      );
    }

    function PageSection(options) {
      return h(
        'section',
        { className: 'dshx-page-sec' },
        h(
          'div',
          { className: 'dshx-page-sec-head' },
          h('span', { className: 'dshx-page-sec-title' }, options.title),
          h('span', { className: 'dshx-page-sec-count' }, String(options.count || 0)),
        ),
        options.children,
      );
    }

    function PageSwitch(options) {
      return h(
        'button',
        {
          type: 'button',
          className: 'dshx-pswitch',
          role: 'switch',
          'aria-checked': options.on ? 'true' : 'false',
          'aria-label': options.label,
          title: options.label,
          disabled: !!options.disabled,
          onClick: options.onToggle,
        },
        h('span', { className: 'dshx-pswitch-knob', 'aria-hidden': 'true' }),
      );
    }

    function PageNotice(props) {
      return props.text
        ? h('div', { className: 'dshx-page-notice', role: 'status', 'aria-live': 'polite' }, props.text)
        : null;
    }

    function kvRow(label, value, key) {
      return value
        ? h(
            'div',
            { className: 'dshx-kv', key: key || label },
            h('span', { className: 'dshx-kv-k' }, label),
            h('span', { className: 'dshx-kv-v' }, value),
          )
        : null;
    }

    function DetailEmpty(hint) {
      return h(
        'div',
        { className: 'dshx-page-empty' },
        h('span', { className: 'dshx-page-empty-icon', 'aria-hidden': 'true' }, icon('file', 20)),
        h('span', null, hint),
      );
    }

    function PluginsPage() {
      useStore();
      useT();
      React.useEffect(() => {
        void loadPluginsPage(false);
      }, []);
      const page = store.state.pluginsPage;
      const counts = page.counts || {};
      const selected = page.selectedId || '';
      const isBundle = selected.startsWith('b:');
      const plugin = isBundle ? null : page.plugins.find((entry) => `p:${entry.id}` === selected);
      const bundle = isBundle ? page.bundles.find((entry) => `b:${entry.name}` === selected) : null;
      React.useEffect(() => {
        if (selected || !page.plugins.length) return;
        store.patch({ pluginsPage: { ...store.state.pluginsPage, selectedId: `p:${page.plugins[0].id}` } });
      }, [selected, page.plugins.length]);
      const entry = plugin || bundle;
      const title = entry ? entry.title || entry.moduleName || entry.name : tr('pagePluginsTitle');
      const meta = entry
        ? isBundle
          ? [bundle.version ? `v${bundle.version}` : '', bundle.availability || '', `${bundle.rows || 0} rows`]
              .filter(Boolean)
              .join(' · ')
          : [plugin.moduleName, phaseLabel(plugin.fiberPhase)].filter(Boolean).join(' · ')
        : `${tr('pagePluginsSub')} · ${counts.active || 0}/${counts.plugins || 0} ${tr('pagePhaseActive')}`;
      const body = !entry
        ? DetailEmpty(tr('pageSelectItem'))
        : isBundle
          ? PageSection({
              title: tr('pagePluginsGroupBundles'),
              count: null,
              children: [
                kvRow(tr('pageName'), bundle.title || bundle.name, 'title'),
                kvRow(tr('pagePackage'), bundle.name, 'name'),
                kvRow(tr('pageVersion'), bundle.version ? `v${bundle.version}` : '', 'version'),
                kvRow(tr('pageAvailability'), bundle.availability, 'availability'),
                kvRow(tr('pageRows'), String(bundle.rows || 0), 'rows'),
                kvRow(tr('pageSource'), bundle.source, 'source'),
                kvRow(tr('pageDescription'), bundle.description, 'description'),
                h(
                  'div',
                  { className: 'dshx-kv', key: 'switch' },
                  h('span', { className: 'dshx-kv-k' }, tr('pageEnabled')),
                  h(
                    'span',
                    { className: 'dshx-kv-v' },
                    PageSwitch({
                      on: bundle.enabled,
                      disabled: CORE_BUNDLES.has(bundle.name) || Boolean(bundle.readOnlyReason) || bundle.availability === 'missing',
                      label: bundle.title || bundle.name,
                      onToggle: () => void toggleBundleEntry(bundle),
                    }),
                  ),
                ),
              ],
            })
          : PageSection({
              title: tr('pagePluginsGroupPlugins'),
              count: null,
              children: [
                kvRow(tr('pageName'), plugin.title || plugin.moduleName, 'title'),
                kvRow(tr('pageModule'), plugin.moduleName, 'module'),
                kvRow(tr('pageId'), plugin.id, 'id'),
                kvRow(tr('pagePhase'), phaseLabel(plugin.fiberPhase), 'phase'),
                kvRow(tr('pageDescription'), plugin.description, 'description'),
                plugin.diagnostic ? kvRow(tr('pageDiagnostic'), plugin.diagnostic, 'diagnostic') : null,
                h(
                  'div',
                  { className: 'dshx-kv', key: 'switch' },
                  h('span', { className: 'dshx-kv-k' }, tr('pageEnabled')),
                  h(
                    'span',
                    { className: 'dshx-kv-v' },
                    PageSwitch({
                      on: plugin.enabled,
                      disabled: plugin.readOnly,
                      label: plugin.title || plugin.moduleName,
                      onToggle: () => void togglePluginEntry(plugin),
                    }),
                  ),
                ),
                plugin.readOnly ? h('div', { className: 'dshx-page-note', key: 'readnote' }, tr('pageReadOnly')) : null,
              ],
            });
      return h(
        'div',
        { className: 'dshx-page dshx-scroll' },
        h(
          'div',
          { className: 'dshx-page-inner' },
          React.cloneElement(
            PageHead({
              title,
              meta,
              actions: [
                pageButton(tr('pagePluginsInstall'), () => openPluginInstall(), true),
                pageButton(tr('pageRefresh'), () => void loadPluginsPage(true)),
              ],
            }),
            { key: 'head' },
          ),
          page.notice ? React.cloneElement(PageNotice({ text: page.notice }), { key: 'notice' }) : null,
          Array.isArray(body) ? body.map((node, index) => (node ? React.cloneElement(node, { key: 'body-' + index }) : null)) : body ? React.cloneElement(body, { key: 'body' }) : null,
        ),
      );
    }

    function AutomationsPage() {
      useStore();
      useT();
      React.useEffect(() => {
        void loadAutomationsPage(false);
      }, []);
      const page = store.state.automationsPage;
      const counts = page.counts || {};
      const selected = page.selectedId || '';
      const task = page.tasks.find((entry) => entry.id === selected) || null;
      React.useEffect(() => {
        if (selected || !page.tasks.length) return;
        store.patch({ automationsPage: { ...store.state.automationsPage, selectedId: page.tasks[0].id } });
      }, [selected, page.tasks.length]);
      const body = !task
        ? DetailEmpty(tr('pageSelectItem'))
        : [
            PageSection({
              title: tr('pageAutomationsTitle'),
              count: null,
              children: [
                kvRow(tr('pageName'), task.title || task.id, 'title'),
                kvRow(tr('pageStatus'), phaseLabel(task.status === 'active' ? 'active' : task.status === 'paused' ? 'pending' : 'off'), 'status'),
                kvRow(tr('pageSchedule'), scheduleText(task), 'schedule'),
                kvRow(
                  tr('pageTarget'),
                  task.target === 'session' ? tr('pageTargetSession') : task.target === 'new_once' ? tr('pageTargetNewOnce') : tr('pageTargetNew'),
                  'target',
                ),
                kvRow(tr('pageNextRun'), task.scheduledAt ? relativeTime(Date.parse(task.scheduledAt) || 0) : '', 'next'),
                kvRow(tr('pageLastDelivered'), task.lastDeliveredAt ? relativeTime(Date.parse(task.lastDeliveredAt) || 0) : '', 'last'),
                kvRow(tr('pageCreatedAt'), task.createdAt ? relativeTime(Date.parse(task.createdAt) || 0) : '', 'created'),
                kvRow(tr('pageUpdatedAt'), task.updatedAt ? relativeTime(Date.parse(task.updatedAt) || 0) : '', 'updated'),
              ],
            }),
            task.prompt
              ? PageSection({
                  title: tr('pagePrompt'),
                  count: null,
                  children: h('pre', { className: 'dshx-page-prompt' }, task.prompt),
                })
              : null,
          ];
      return h(
        'div',
        { className: 'dshx-page dshx-scroll' },
        h(
          'div',
          { className: 'dshx-page-inner' },
          React.cloneElement(PageHead({
            title: task ? task.title || task.id : tr('pageAutomationsTitle'),
            meta: task
              ? [scheduleText(task), task.executionActive ? tr('pageAutomationsRunning') : ''].filter(Boolean).join(' · ')
              : `${tr('pageAutomationsSub')} · ${counts.active || 0} ${tr('pageSchedActive')} / ${counts.total || 0}`,
            actions: [
              task && task.status !== 'ended'
                ? pageButton(
                    task.executionActive ? tr('pageAutomationsRunning') : tr('pageAutomationsRun'),
                    () => void runAutomationTask(task),
                    true,
                  )
                : null,
              task ? pageButton(tr('formEdit'), () => openAutomationForm(task)) : null,
              pageButton(tr('pageAutomationsNew'), () => openAutomationForm(null)),
              pageButton(tr('pageRefresh'), () => void loadAutomationsPage(true)),
            ].filter(Boolean),
          }), { key: 'head' }),
          page.notice ? React.cloneElement(PageNotice({ text: page.notice }), { key: 'notice' }) : null,
          Array.isArray(body) ? body.map((node, index) => (node ? React.cloneElement(node, { key: 'body-' + index }) : null)) : body ? React.cloneElement(body, { key: 'body' }) : null,
        ),
      );
    }

