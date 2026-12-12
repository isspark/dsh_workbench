// Browser half of the UI prototype bundle.
//
// Adds the four surfaces the prototype introduced, without touching the
// shipped shell:
//   shell.bottom  a 26px status bar (run state / tasks / activity / terminal /
//                 notifications)
//   shell.overlay the terminal drawer, the notification popover, the task and
//                 activity popovers, and the quick search drawer
//   sidebar.panellist + main  a full "Search" page
//
// Plain script, not ESM: the module loader evaluates this file and expects a
// factory registration. React arrives through the shared module table.
window.__ModuleLoader__.load({
  id: 'dsh-ui-prototype',
  factory: (require) => {
    const React = require('react');
    const h = React.createElement;
    // The tab overflow dropdown renders through a portal on document.body so
    // that no ancestor (backdrop-filter, transform, clipped flex row) can
    // shift its fixed coordinates away from the rail button.
    const ReactDOM = require('react-dom');

    const NS = 'dsh-ui-prototype';
    const API = '/api/dsh-ui-prototype';
    const PANEL_ID = 'ui-search';
    const PANEL_PLUGINS = 'ui-plugins';
    const PANEL_AUTOMATIONS = 'ui-automations';
    const PANEL_FILE = 'ui-file';
    const PANEL_DIFF = 'ui-diff';
    const PANEL_OVERVIEW = 'ui-overview';
    const PANEL_SKILLS = 'ui-skills';
    const NOTIF_POLL_MS = 20000;
    const TAB_STRIP_HEIGHT = 34;
    const TAB_KINDS = ['session', 'file', 'diff', 'plugin', 'plugins', 'automation', 'automations', 'search', 'overview', 'skills', 'skill'];
    const TAB_PANEL_KEYS = ['conversation', PANEL_FILE, PANEL_DIFF, PANEL_PLUGINS, PANEL_AUTOMATIONS, PANEL_OVERVIEW, PANEL_SKILLS];

