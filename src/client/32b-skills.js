// ── skills browser ─────────────────────────────────────────────────
    // The host owns discovery: /skills returns the merged, scope-aware catalog
    // and /skills/detail returns one parsed body. This half keeps a small
    // module-level cache so the rail pane and the tabs share one request, and
    // subscribes components to it instead of threading a store slice through
    // the shell. Filters are per-surface component state, like the files pane.
    const SKILL_PAGE_LIMIT = 240;

    const skillsState = {
      status: 'idle', // idle | loading | ready | error
      available: true,
      reason: '',
      skills: [],
      counts: null,
      root: '',
      error: '',
    };
    const skillsListeners = new Set();
    let skillsTicket = 0;

    function notifySkills() {
      skillsListeners.forEach((listener) => {
        try {
          listener();
        } catch (error) {
          console.warn('[dsh-ui-prototype] skill listener failed', error && error.message ? error.message : error);
        }
      });
    }

    function useSkillsSnapshot() {
      const [, bump] = React.useState(0);
      React.useEffect(() => {
        const listener = () => bump((value) => value + 1);
        skillsListeners.add(listener);
        return () => {
          skillsListeners.delete(listener);
        };
      }, []);
      return skillsState;
    }

    async function loadSkills(force) {
      if (!force && (skillsState.status === 'ready' || skillsState.status === 'loading')) return;
      const ticket = ++skillsTicket;
      if (force || skillsState.status !== 'ready') {
        skillsState.status = 'loading';
        skillsState.error = '';
        notifySkills();
      }
      try {
        const data = await api('/skills');
        if (ticket !== skillsTicket) return;
        const rows = Array.isArray(data && data.skills) ? data.skills : [];
        skillsState.status = 'ready';
        skillsState.available = data && data.available !== false;
        skillsState.reason = data && data.reason ? String(data.reason) : '';
        skillsState.root = data && data.root ? String(data.root) : '';
        skillsState.counts = data && data.counts ? data.counts : null;
        skillsState.skills = rows;
        skillsState.error = '';
      } catch (error) {
        if (ticket !== skillsTicket) return;
        skillsState.status = 'error';
        skillsState.error = error && error.message ? error.message : String(error);
      } finally {
        if (ticket === skillsTicket) notifySkills();
      }
    }

    function skillSourceGroup(source) {
      const value = String(source || '');
      if (value === 'project-dsh' || value === 'project-agents') return 'project';
      if (value === 'user-dsh' || value === 'user-agents') return 'user';
      if (value === 'runtime' || value === 'custom') return 'runtime';
      if (value === 'bundled') return 'bundled';
      return 'other';
    }

    function skillSourceLabel(source) {
      const group = skillSourceGroup(source);
      if (group === 'project') return tr('skillSourceProject');
      if (group === 'user') return tr('skillSourceUser');
      if (group === 'runtime') return tr('skillSourceRuntime');
      if (group === 'bundled') return tr('skillSourceBundled');
      return source ? String(source) : tr('skillSourceOther');
    }

    const SKILL_SOURCE_ORDER = ['project', 'user', 'runtime', 'bundled', 'other'];

    function skillSourceTitle(group) {
      if (group === 'project') return tr('skillSourceProject');
      if (group === 'user') return tr('skillSourceUser');
      if (group === 'runtime') return tr('skillSourceRuntime');
      if (group === 'bundled') return tr('skillSourceBundled');
      return tr('skillSourceOther');
    }

    // Compact path shown under a row name: keep the tail so the row never
    // wraps, and never leak a full home directory into the narrow pane.
    function skillPathTail(skill) {
      const raw = skill && skill.path ? String(skill.path) : '';
      if (!raw) return '';
      const parts = raw.split(/[\\/]+/).filter(Boolean);
      if (!parts.length) return raw;
      const marker = parts.findIndex((part) => part === 'skills');
      if (marker >= 0 && parts.length > marker + 2) return parts.slice(marker + 1).join('/');
      return parts.slice(-2).join('/');
    }

    function SidebarSkillList() {
      useStore();
      useLocaleRevision();
      const snapshot = useSkillsSnapshot();
      const [query, setQuery] = React.useState('');
      const tab = activeTabEntry();
      const selected = tab && tab.kind === 'skill' && tab.payload ? tab.payload.name || '' : '';
      const normalized = query.trim().toLowerCase();
      const rows = snapshot.skills
        .filter((skill) => matchesFilter(`${skill.name} ${skill.description} ${skill.whenToUse || ''}`, normalized))
        .slice()
        .sort((left, right) => String(left.name).localeCompare(String(right.name)));
      const grouped = new Map();
      for (const group of SKILL_SOURCE_ORDER) grouped.set(group, []);
      rows.forEach((skill) => {
        const group = skillSourceGroup(skill.source);
        if (!grouped.has(group)) grouped.set(group, []);
        grouped.get(group).push(skill);
      });
      const shown = [];
      let truncated = false;
      for (const [group, entries] of grouped) {
        for (const skill of entries) {
          if (shown.length >= SKILL_PAGE_LIMIT) {
            truncated = true;
            break;
          }
          shown.push({ group, skill });
        }
        if (truncated) break;
      }
      const loading = snapshot.status === 'loading' && !snapshot.skills.length;
      let status = null;
      if (snapshot.status === 'error') status = snapshot.error || tr('pageFailed');
      else if (!snapshot.available) status = snapshot.reason || tr('skillUnavailable');
      return h(
        'div',
        { className: 'dshx-side-pane' },
        h(
          'div',
          { className: 'dshx-side-pane-head' },
          h('span', { className: 'dshx-side-pane-title' }, tr('pageSkillsTitle')),
          h('span', { className: 'dshx-side-pane-count' }, String(snapshot.skills.length)),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('pageRefresh'),
              title: tr('pageRefresh'),
              onClick: () => void loadSkills(true),
            },
            icon('refresh', 12),
          ),
        ),
        h(
          'div',
          { className: 'dshx-files-search' },
          icon('search', 12),
          h('input', {
            className: 'dshx-files-search-input',
            type: 'search',
            value: query,
            placeholder: tr('skillFilterPlaceholder'),
            'aria-label': tr('skillFilterPlaceholder'),
            onChange: (event) => setQuery(event.target.value),
          }),
        ),
        h(
          'div',
          { className: 'dshx-fs dshx-scroll' },
          loading
            ? h('div', { className: 'dshx-side-empty' }, tr('pageLoading'))
            : status
              ? h('div', { className: 'dshx-side-empty' }, status)
              : !rows.length
                ? h('div', { className: 'dshx-side-empty' }, normalized ? tr('pageFilterEmpty') : tr('skillEmpty'))
                : (() => {
                    const sections = [];
                    let lastGroup = '';
                    for (const entry of shown) {
                      if (entry.group !== lastGroup) {
                        lastGroup = entry.group;
                        const count = grouped.get(entry.group) ? grouped.get(entry.group).length : 0;
                        sections.push(
                          h(
                            'div',
                            { className: 'dshx-fs-sec-title', key: `g:${entry.group}` },
                            `${skillSourceTitle(entry.group)} · ${count}`,
                          ),
                        );
                      }
                      const skill = entry.skill;
                      const isOn = selected === skill.name;
                      sections.push(
                        h(
                          'button',
                          {
                            key: `s:${skill.name}`,
                            type: 'button',
                            className: isOn ? 'dshx-fs-row is-on' : 'dshx-fs-row',
                            title: skill.description || skill.name,
                            onClick: () => openSkillTab(skill.name),
                          },
                          h(
                            'span',
                            { className: 'dshx-fs-badge', 'aria-hidden': 'true' },
                            String(skill.name || '?').slice(0, 1).toUpperCase(),
                          ),
                          h(
                            'span',
                            { className: 'dshx-fs-copy' },
                            h('span', { className: 'dshx-fs-name' }, highlightMatch(skill.name, normalized)),
                            h('span', { className: 'dshx-fs-path' }, skillPathTail(skill) || skill.provider || ''),
                          ),
                          h(
                            'span',
                            {
                              className: 'dshx-fs-state',
                              'data-tone': skill.modelInvocable ? 'ok' : 'idle',
                              title: skill.modelInvocable ? tr('skillModelInvocable') : tr('skillModelHidden'),
                            },
                            '',
                          ),
                        ),
                      );
                    }
                    if (truncated) {
                      sections.push(
                        h(
                          'div',
                          { className: 'dshx-fs-note', key: 'truncated' },
                          tr('pageListTruncated').replace('{n}', String(shown.length)),
                        ),
                      );
                    }
                    return sections;
                  })(),
        ),
      );
    }

    function SkillCard(skill) {
      return h(
        'button',
        {
          key: `card:${skill.name}`,
          type: 'button',
          className: 'dshx-skill-card',
          onClick: () => openSkillTab(skill.name),
          title: skill.description || skill.name,
        },
        h(
          'span',
          { className: 'dshx-skill-card-top' },
          h('span', { className: 'dshx-skill-tag' }, skillSourceLabel(skill.source)),
          skill.modelInvocable ? null : h('span', { className: 'dshx-skill-tag is-dim' }, tr('skillAgentOnly')),
        ),
        h('span', { className: 'dshx-skill-card-name' }, skill.name),
        h('span', { className: 'dshx-skill-card-desc' }, skill.description || tr('skillNoDescription')),
      );
    }

    function SkillsPage() {
      useStore();
      useLocaleRevision();
      const snapshot = useSkillsSnapshot();
      React.useEffect(() => {
        void loadSkills(false);
      }, []);
      const counts = snapshot.counts || {};
      const total = snapshot.skills.length;
      const groups = SKILL_SOURCE_ORDER.map((group) => ({
        group,
        rows: snapshot.skills.filter((skill) => skillSourceGroup(skill.source) === group),
      })).filter((entry) => entry.rows.length);
      let body = null;
      if (snapshot.status === 'loading' && !total) {
        body = h('div', { className: 'dshx-page-empty' }, tr('pageLoading'));
      } else if (snapshot.status === 'error') {
        body = h('div', { className: 'dshx-page-empty' }, snapshot.error || tr('pageFailed'));
      } else if (!snapshot.available) {
        body = h('div', { className: 'dshx-page-empty' }, snapshot.reason || tr('skillUnavailable'));
      } else if (!total) {
        body = h('div', { className: 'dshx-page-empty' }, tr('skillEmpty'));
      } else {
        const cards = [];
        for (const entry of groups) {
          cards.push(
            h(
              'div',
              { className: 'dshx-skill-group', key: `group:${entry.group}` },
              h(
                'div',
                { className: 'dshx-skill-group-head' },
                h('span', { className: 'dshx-skill-group-title' }, skillSourceTitle(entry.group)),
                h('span', { className: 'dshx-skill-group-count' }, String(entry.rows.length)),
              ),
              h(
                'div',
                { className: 'dshx-skill-cards', role: 'list' },
                entry.rows.slice(0, 60).map((skill) => SkillCard(skill)),
              ),
            ),
          );
        }
        body = cards;
      }
      return h(
        'div',
        { className: 'dshx-page dshx-scroll' },
        h(
          'div',
          { className: 'dshx-page-inner' },
          PageHead({
            title: tr('pageSkillsTitle'),
            meta: total
              ? `${tr('pageSkillsSub')} · ${total} ${tr('pageSkillsUnit')}`
              : tr('pageSkillsSub'),
            actions: [pageButton(tr('pageRefresh'), () => void loadSkills(true))],
          }),
          h(
            'div',
            { className: 'dshx-skill-stats' },
            h(
              'div',
              { className: 'dshx-skill-stat' },
              h('span', { className: 'dshx-skill-stat-k' }, tr('pageSkillsStatTotal')),
              h('span', { className: 'dshx-skill-stat-v' }, String(total)),
            ),
            h(
              'div',
              { className: 'dshx-skill-stat' },
              h('span', { className: 'dshx-skill-stat-k' }, tr('skillModelInvocable')),
              h('span', { className: 'dshx-skill-stat-v' }, String(counts.modelInvocable || 0)),
            ),
            h(
              'div',
              { className: 'dshx-skill-stat' },
              h('span', { className: 'dshx-skill-stat-k' }, tr('skillSourceLabel')),
              h(
                'span',
                { className: 'dshx-skill-stat-v is-small' },
                groups.length
                  ? groups
                      .map((entry) => `${skillSourceTitle(entry.group)} ${entry.rows.length}`)
                      .join(' · ')
                  : tr('skillEmpty'),
              ),
            ),
          ),
          body,
        ),
      );
    }

    function skillInvocationLines(skill) {
      const lines = [];
      lines.push({ label: tr('skillModelInvocable'), value: skill.modelInvocable ? tr('skillOn') : tr('skillOff') });
      lines.push({ label: tr('skillUserInvocable'), value: skill.userInvocable ? tr('skillOn') : tr('skillOff') });
      return lines;
    }

    function SkillDetailPage(props) {
      useStore();
      useLocaleRevision();
      const tab = activeTabEntry();
      const name = (props && props.name) || (tab && tab.kind === 'skill' && tab.payload ? tab.payload.name : '');
      const [state, setState] = React.useState({ status: 'idle', skill: null, error: '' });
      React.useEffect(() => {
        let live = true;
        if (!name) {
          setState({ status: 'error', skill: null, error: tr('skillNameMissing') });
          return () => {
            live = false;
          };
        }
        setState({ status: 'loading', skill: null, error: '' });
        api(`/skills/detail?name=${encodeURIComponent(name)}`)
          .then((data) => {
            if (!live) return;
            setState({ status: 'ready', skill: (data && data.skill) || null, error: '' });
          })
          .catch((error) => {
            if (!live) return;
            setState({
              status: 'error',
              skill: null,
              error: error && error.message ? error.message : String(error),
            });
          });
        return () => {
          live = false;
        };
      }, [name]);
      const skill = state.skill;
      const meta = skill
        ? [skillSourceLabel(skill.source), skill.provider, skillPathTail(skill)].filter(Boolean).join(' · ')
        : tr('pageSkillsSub');
      let body = null;
      if (state.status === 'loading') body = h('div', { className: 'dshx-page-empty' }, tr('pageLoading'));
      else if (state.status === 'error') body = h('div', { className: 'dshx-page-empty' }, state.error);
      else if (!skill) body = h('div', { className: 'dshx-page-empty' }, tr('skillNotFound'));
      else {
        const content = String(skill.content || '');
        const overviewRows = [
          kvRow(tr('skillName'), skill.name, 'name'),
          kvRow(tr('skillDescription'), skill.description, 'description'),
          kvRow(tr('skillWhenToUse'), skill.whenToUse, 'whenToUse'),
          kvRow(tr('skillSourceLabel'), skillSourceLabel(skill.source), 'source'),
          kvRow(tr('skillProvider'), skill.provider, 'provider'),
          kvRow(tr('skillPath'), skill.path, 'path'),
          ...skillInvocationLines(skill).map((line) => kvRow(line.label, line.value, line.label)),
          skill.resourceBase && skill.resourceBase.kind === 'directory'
            ? kvRow(tr('skillResources'), skill.resourceBase.path, 'resources')
            : null,
          skill.resourceBase && skill.resourceBase.kind === 'url'
            ? kvRow(tr('skillResources'), skill.resourceBase.url, 'resources')
            : null,
        ].filter(Boolean);
        body = [
          h(
            'div',
            { className: 'dshx-skill-block', key: 'overview' },
            PageSection({
              title: tr('skillSectionOverview'),
              count: overviewRows.length,
              children: overviewRows,
            }),
          ),
          h(
            'div',
            { className: 'dshx-skill-block', key: 'body' },
            PageSection({
              title: tr('skillSectionBody'),
              count: content ? content.split('\n').length : 0,
              children: h('pre', { className: 'dshx-skill-body', tabIndex: 0 }, content),
            }),
          ),
        ];
      }
      return h(
        'div',
        { className: 'dshx-page dshx-scroll' },
        h(
          'div',
          { className: 'dshx-page-inner' },
          PageHead({ title: name || tr('pageSkillsTitle'), meta, actions: null }),
          body,
        ),
      );
    }

    // One registered panel serves both kinds: the detail page owns the active
    // tab's payload, so the tab strip does not have to thread props through the
    // slot registry.
    function SkillsPanel() {
      useStore();
      const tab = activeTabEntry();
      if (tab && tab.kind === 'skill') return h(SkillDetailPage, { name: tab.payload ? tab.payload.name : '' });
      return h(SkillsPage);
    }