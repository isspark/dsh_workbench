    // ── syntax highlighting ─────────────────────────────────────────────
    // The host streams file previews as plain text, so the workbench colours
    // the common language families locally: enough to read like an editor
    // without shipping a highlighting library.
    const HL_EXTENSIONS = {
      js: 'js', mjs: 'js', cjs: 'js', jsx: 'jsx', ts: 'ts', tsx: 'tsx',
      json: 'json', jsonc: 'json',
      css: 'css', scss: 'css', less: 'css',
      html: 'html', htm: 'html', xml: 'html', svg: 'html', vue: 'html', svelte: 'html',
      md: 'md', markdown: 'md', mdx: 'md',
      py: 'py', pyw: 'py', rb: 'rb', php: 'php', java: 'java', kt: 'kotlin', kts: 'kotlin',
      swift: 'swift', c: 'c', h: 'c', cpp: 'cpp', cc: 'cpp', hpp: 'cpp', cs: 'cs',
      go: 'go', rs: 'rust', lua: 'lua', sql: 'sql',
      sh: 'sh', bash: 'sh', zsh: 'sh', fish: 'sh', ps1: 'ps1', psm1: 'ps1', bat: 'bat', cmd: 'bat',
      yml: 'yaml', yaml: 'yaml', toml: 'toml', ini: 'ini', cfg: 'ini', conf: 'ini',
    };
    const HL_KEYWORDS_C =
      'abstract as async await break case catch class const continue debugger default delete do else enum export extends ' +
      'false finally for from function get if implements import in instanceof interface let new null of package private ' +
      'protected public readonly return set static super switch this throw true try type typeof undefined var void while ' +
      'with yield';
    const HL_KEYWORDS_EXTRA = {
      ts: 'any boolean number string unknown never object keyof infer declare namespace satisfies asserts is',
      jsx: 'React Fragment',
      py: 'and assert def del elif except exec global is lambda nonlocal not or pass print raise self',
      rb: 'and begin def defined end ensure elsif module next nil not or redo rescue retry then undef unless until when require puts',
      php: 'echo elseif endif endwhile namespace require include foreach as public private protected',
      java: 'extends final native synchronized transient volatile strictfp',
      cs: 'using string int bool double float decimal object internal virtual override sealed struct enum delegate event',
      go: 'chan defer fallthrough go map range select struct func nil iota',
      rust: 'fn let mut pub use crate mod impl trait match loop move ref self Self where dyn unsafe extern usize bool str',
      lua: 'and break do elseif end false for goto if in local nil not or repeat return then true until while',
      sh: 'then fi done esac elif do while until for in select case echo export local read unset shift exit return trap source alias',
      bat: 'echo set if goto call exit for in do not exist errorlevel',
      ps1: 'param begin process end function filter foreach if elseif else switch while do return trap throw try catch finally',
      sql: 'select from where insert update delete create drop alter table index join left right inner outer on group by order having limit offset union all distinct values into primary key foreign references default unique check',
      css: 'important from to and not only media supports import charset font-face keyframes',
    };
    const HL_LITERALS = new Set('true false null undefined NaN Infinity nil None True False yes no on off'.split(' '));
    const HL_KEYWORD_SETS = {};

    function hlKeywordSet(lang) {
      if (!HL_KEYWORD_SETS[lang]) {
        const set = new Set(HL_KEYWORDS_C.split(' '));
        const extra = HL_KEYWORDS_EXTRA[lang] || '';
        if (extra) {
          extra.split(' ').forEach((word) => {
            if (word) set.add(word);
          });
        }
        HL_KEYWORD_SETS[lang] = set;
      }
      return HL_KEYWORD_SETS[lang];
    }

    function hlSpec(lang) {
      if (lang === 'py') return { line: '#', triple: true, template: false };
      if (lang === 'rb') return { line: '#', template: false };
      if (lang === 'sh') return { line: '#', sigil: true, template: false };
      if (lang === 'bat') return { line: '::', template: false };
      if (lang === 'ps1') return { line: '#', block: ['<#', '#>'], sigil: true, template: false };
      if (lang === 'sql') return { line: '--', block: ['/*', '*/'], template: false };
      if (lang === 'lua') return { line: '--', block: ['--[[', ']]'], template: false };
      if (lang === 'css') return { line: null, block: ['/*', '*/'], props: true, template: false };
      if (lang === 'json') return { line: '//', block: ['/*', '*/'], template: false };
      if (lang === 'php') return { line: '//', block: ['/*', '*/'], sigil: true, template: true };
      return {
        line: '//',
        block: ['/*', '*/'],
        template: lang === 'js' || lang === 'ts' || lang === 'jsx' || lang === 'tsx' || lang === 'kotlin' || lang === 'swift',
      };
    }

    function hlTokenizeCode(lines, lang) {
      const spec = hlSpec(lang);
      const keywords = hlKeywordSet(lang);
      const out = [];
      let blockType = '';
      let blockClose = '';
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const line = lines[lineIndex];
        const tokens = [];
        const push = (type, text) => {
          if (text) tokens.push({ c: type, s: text });
        };
        if (line.length > 5000) {
          push('plain', line);
          out.push(tokens);
          continue;
        }
        let i = 0;
        while (i < line.length) {
          if (blockType) {
            const at = line.indexOf(blockClose, i);
            if (at < 0) {
              push(blockType, line.slice(i));
              i = line.length;
            } else {
              push(blockType, line.slice(i, at + blockClose.length));
              i = at + blockClose.length;
              blockType = '';
              blockClose = '';
            }
            continue;
          }
          const ch = line[i];
          if (ch === ' ' || ch === '\t') {
            push('plain', ch);
            i += 1;
            continue;
          }
          if (spec.line && line.startsWith(spec.line, i)) {
            push('comment', line.slice(i));
            i = line.length;
            continue;
          }
          if (spec.block && line.startsWith(spec.block[0], i)) {
            blockType = 'comment';
            blockClose = spec.block[1];
            continue;
          }
          if (spec.triple && (line.startsWith('"""', i) || line.startsWith("'''", i))) {
            const opener = line.startsWith('"""', i) ? '"""' : "'''";
            push('string', opener);
            blockType = 'string';
            blockClose = opener;
            i += 3;
            continue;
          }
          if (ch === '"' || ch === "'" || (spec.template && ch === '`')) {
            const quote = ch;
            let j = i + 1;
            let closed = false;
            while (j < line.length) {
              const nextChar = line[j];
              if (nextChar.charCodeAt(0) === 92) {
                j += 2;
                continue;
              }
              if (nextChar === quote) {
                j += 1;
                closed = true;
                break;
              }
              j += 1;
            }
            if (closed) {
              push('string', line.slice(i, j));
              i = j;
            } else if (quote === '`') {
              push('string', line.slice(i));
              blockType = 'string';
              blockClose = '`';
              i = line.length;
            } else {
              push('string', line.slice(i));
              i = line.length;
            }
            continue;
          }
          const numberMatch = /^(?:0[xX][0-9a-fA-F]+|0[bB][01]+|[0-9][0-9_]*(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?)/.exec(line.slice(i));
          if (numberMatch) {
            push('number', numberMatch[0]);
            i += numberMatch[0].length;
            continue;
          }
          const wordMatch = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(line.slice(i));
          if (wordMatch) {
            const word = wordMatch[0];
            const rest = line.slice(i + word.length);
            let type = 'plain';
            if (spec.sigil && word[0] === '$') type = 'var';
            else if (HL_LITERALS.has(word)) type = 'literal';
            else if (keywords.has(word)) type = 'keyword';
            else if (spec.props && /^[ \t]*:/.test(rest)) type = 'prop';
            else if (/^[ \t]*\(/.test(rest)) type = 'func';
            else if (/^[A-Z]/.test(word) && word.length > 1) type = 'type';
            push(type, word);
            i += word.length;
            continue;
          }
          const opMatch = /^[-+*/%=<>!&|^~?:.]+/.exec(line.slice(i));
          if (opMatch) {
            push('punct', opMatch[0]);
            i += opMatch[0].length;
            continue;
          }
          push('plain', ch);
          i += 1;
        }
        out.push(tokens);
      }
      return out;
    }

    function hlTokenizeHtml(lines) {
      const out = [];
      let inComment = false;
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const line = lines[lineIndex];
        const tokens = [];
        const push = (type, text) => {
          if (text) tokens.push({ c: type, s: text });
        };
        let i = 0;
        while (i < line.length) {
          if (inComment) {
            const at = line.indexOf('-->', i);
            if (at < 0) {
              push('comment', line.slice(i));
              i = line.length;
            } else {
              push('comment', line.slice(i, at + 3));
              i = at + 3;
              inComment = false;
            }
            continue;
          }
          if (line.startsWith('<!--', i)) {
            inComment = true;
            continue;
          }
          const tagMatch = /^<\/?[A-Za-z][A-Za-z0-9_:.-]*/.exec(line.slice(i));
          if (tagMatch) {
            push('tag', tagMatch[0]);
            i += tagMatch[0].length;
            continue;
          }
          if (line.startsWith('/>', i)) {
            push('tag', '/>');
            i += 2;
            continue;
          }
          if (line[i] === '>') {
            push('tag', '>');
            i += 1;
            continue;
          }
          const attrMatch = /^[A-Za-z_:][A-Za-z0-9_:.-]*(?=[ \t]*=)/.exec(line.slice(i));
          if (attrMatch) {
            push('attr', attrMatch[0]);
            i += attrMatch[0].length;
            continue;
          }
          if (line[i] === '"' || line[i] === "'") {
            const quote = line[i];
            let j = i + 1;
            while (j < line.length) {
              if (line[j].charCodeAt(0) === 92) {
                j += 2;
                continue;
              }
              if (line[j] === quote) {
                j += 1;
                break;
              }
              j += 1;
            }
            push('string', line.slice(i, j));
            i = j;
            continue;
          }
          if (line[i] === '=') {
            push('punct', '=');
            i += 1;
            continue;
          }
          if (line[i] === ' ' || line[i] === '\t') {
            push('plain', line[i]);
            i += 1;
            continue;
          }
          const wordMatch = /^[A-Za-z_:][A-Za-z0-9_:.-]*/.exec(line.slice(i));
          if (wordMatch) {
            const word = wordMatch[0];
            const rest = line.slice(i + word.length);
            push(/^[ \t]*=/.test(rest) ? 'attr' : 'plain', word);
            i += word.length;
            continue;
          }
          let j = i + 1;
          while (j < line.length && '<>="\'/'.indexOf(line[j]) < 0) j += 1;
          push('plain', line.slice(i, j));
          i = j;
        }
        out.push(tokens);
      }
      return out;
    }

    function hlTokenizeMarkdown(lines) {
      const out = [];
      let inFence = false;
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const line = lines[lineIndex];
        const tokens = [];
        const push = (type, text) => {
          if (text) tokens.push({ c: type, s: text });
        };
        if (/^[ \t]*(```|~~~)/.test(line)) {
          inFence = !inFence;
          push('meta', line);
          out.push(tokens);
          continue;
        }
        if (inFence) {
          push('string', line);
          out.push(tokens);
          continue;
        }
        if (/^[ \t]*#{1,6}[ \t]/.test(line)) {
          push('head', line);
          out.push(tokens);
          continue;
        }
        if (/^[ \t]*>/.test(line)) {
          push('comment', line);
          out.push(tokens);
          continue;
        }
        if (/^[ \t]*([-*+]|[0-9]+\.)[ \t]/.test(line)) push('punct', line.slice(0, line.indexOf(' ') + 1));
        let i = tokens.length ? tokens[0].s.length : 0;
        while (i < line.length) {
          if (line[i] === '`') {
            const end = line.indexOf('`', i + 1);
            if (end > i) {
              push('string', line.slice(i, end + 1));
              i = end + 1;
              continue;
            }
          }
          if (line.startsWith('**', i)) {
            const end = line.indexOf('**', i + 2);
            if (end > i) {
              push('head', line.slice(i, end + 2));
              i = end + 2;
              continue;
            }
          }
          if (line[i] === '*' || line[i] === '_') {
            const end = line.indexOf(line[i], i + 1);
            if (end > i) {
              push('keyword', line.slice(i, end + 1));
              i = end + 1;
              continue;
            }
          }
          const linkMatch = /^\[[^\]]*\]\([^)]*\)/.exec(line.slice(i));
          if (linkMatch) {
            push('link', linkMatch[0]);
            i += linkMatch[0].length;
            continue;
          }
          let j = i + 1;
          while (j < line.length && '`*_[!'.indexOf(line[j]) < 0) j += 1;
          push('plain', line.slice(i, j));
          i = j;
        }
        out.push(tokens);
      }
      return out;
    }

    function pushHlValue(push, text) {
      let i = 0;
      while (i < text.length) {
        const ch = text[i];
        if (ch === ' ' || ch === '\t') {
          push('plain', ch);
          i += 1;
          continue;
        }
        if (ch === '#' && (i === 0 || text[i - 1] === ' ' || text[i - 1] === '\t')) {
          push('comment', text.slice(i));
          return;
        }
        if (ch === '"' || ch === "'") {
          const quote = ch;
          let j = i + 1;
          while (j < text.length) {
            if (text[j].charCodeAt(0) === 92) {
              j += 2;
              continue;
            }
            if (text[j] === quote) {
              j += 1;
              break;
            }
            j += 1;
          }
          push('string', text.slice(i, j));
          i = j;
          continue;
        }
        const numberMatch = /^[+-]?[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(text.slice(i));
        if (numberMatch) {
          push('number', numberMatch[0]);
          i += numberMatch[0].length;
          continue;
        }
        const wordMatch = /^[A-Za-z_][A-Za-z0-9_.-]*/.exec(text.slice(i));
        if (wordMatch) {
          const word = wordMatch[0];
          push(HL_LITERALS.has(word) ? 'literal' : 'plain', word);
          i += word.length;
          continue;
        }
        push('punct', ch);
        i += 1;
      }
    }

    function hlTokenizeConfig(lines, lang) {
      const out = [];
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const line = lines[lineIndex];
        const tokens = [];
        const push = (type, text) => {
          if (text) tokens.push({ c: type, s: text });
        };
        const trimmed = line.replace(/^[ \t]+/, '');
        if (!trimmed) {
          out.push(tokens);
          continue;
        }
        if (trimmed[0] === '#') {
          push('comment', line);
          out.push(tokens);
          continue;
        }
        if (lang === 'toml' && trimmed[0] === '[') {
          push('tag', line);
          out.push(tokens);
          continue;
        }
        const keyMatch = /^([ \t]*)([A-Za-z0-9_.-]+)([ \t]*[:=])/.exec(line);
        if (keyMatch) {
          push('plain', keyMatch[1]);
          push('prop', keyMatch[2]);
          push('punct', keyMatch[3]);
          pushHlValue(push, line.slice(keyMatch[0].length));
        } else {
          push('plain', line);
        }
        out.push(tokens);
      }
      return out;
    }

    function hlTokensFor(lines, lang) {
      if (!lang || !lines || !lines.length) return null;
      try {
        if (lang === 'md') return hlTokenizeMarkdown(lines);
        if (lang === 'html') return hlTokenizeHtml(lines);
        if (lang === 'yaml' || lang === 'ini' || lang === 'toml') return hlTokenizeConfig(lines, lang);
        return hlTokenizeCode(lines, lang);
      } catch {
        return null;
      }
    }

    const HL_CACHE = new WeakMap();

    function highlightedPreview(preview) {
      if (!preview || preview.kind === 'diff' || preview.binary) return null;
      if (!preview.lines || !preview.lines.length) return null;
      const path = preview.path || '';
      const dot = path.lastIndexOf('.');
      const ext = dot >= 0 ? path.slice(dot + 1).toLowerCase() : '';
      const lang = HL_EXTENSIONS[ext] || '';
      if (!lang) return null;
      const firstN = preview.lines[0] && preview.lines[0].n ? preview.lines[0].n : 1;
      const cached = HL_CACHE.get(preview);
      if (cached && cached.lang === lang && cached.firstN === firstN && cached.count === preview.lines.length) return cached;
      const texts = preview.lines.map((line) => line.text || '');
      const value = { lang, firstN, count: texts.length, tokens: hlTokensFor(texts, lang) };
      HL_CACHE.set(preview, value);
      return value;
    }

    function hlRowContent(tokens, text) {
      if (!tokens || !tokens.length) return text === '' ? ' ' : text;
      return tokens.map((token, index) =>
        token.c === 'plain' ? token.s : h('span', { key: index, className: `dshx-hl-${token.c}` }, token.s),
      );
    }

    function previewRowContent(highlight, line) {
      if (!highlight || !highlight.tokens) return line.text === '' ? ' ' : line.text;
      const tokens = highlight.tokens[line.n - highlight.firstN];
      if (!tokens) return line.text === '' ? ' ' : line.text;
      return hlRowContent(tokens, line.text);
    }

    function sizeLabel(bytes) {
      const value = Number(bytes) || 0;
      if (value < 1024) return `${value} B`;
      if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
      if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
      return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    }

    // Images, audio, video and PDFs are streamed from `/raw` and rendered by the
    // browser itself; only failures fall back to a text card.
    function SystemOpenAction(props) {
      const target = props.path || '';
      const [busy, setBusy] = React.useState(false);
      if (!target) return null;
      const run = async () => {
        if (busy) return;
        setBusy(true);
        try {
          await openFileInSystem(target);
        } finally {
          setBusy(false);
        }
      };
      return h(
        'div',
        { className: 'dshx-pv-media-actions' },
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-pv-media-btn',
            onClick: run,
            disabled: busy,
            title: tr('openInSystem'),
          },
          icon('file', 14),
          h('span', null, tr('openInSystem')),
        ),
      );
    }

    function MediaPreview(props) {
      const preview = props.preview || {};
      const kind = props.kind;
      const name = basename(preview.path || '');
      const meta = `${preview.mime || 'application/octet-stream'} · ${sizeLabel(preview.size)}`;
      const [failed, setFailed] = React.useState(false);
      const fail = () => setFailed(true);
      if (failed) {
        return h(
          'div',
          { className: 'dshx-pv-media' },
          h(
            'div',
            { className: 'dshx-pv-media-card is-error' },
            h('div', { className: 'dshx-pv-media-icon' }, icon('alert', 22)),
            h(
              'div',
              { className: 'dshx-pv-media-main' },
              h('div', { className: 'dshx-pv-media-name' }, name),
              h('div', { className: 'dshx-pv-media-hint is-error' }, tr('previewMediaFail')),
              h('div', { className: 'dshx-pv-media-meta' }, meta),
              h(SystemOpenAction, { path: preview.path || '' }),
            ),
          ),
        );
      }
      const src = fileRawUrl(preview.path || '');
      if (kind === 'image') {
        return h(
          'div',
          { className: 'dshx-pv-media' },
          h('img', { className: 'dshx-pv-image', src, alt: name, draggable: false, onError: fail }),
          h('div', { className: 'dshx-pv-media-caption' }, `${name} · ${meta}`),
        );
      }
      if (kind === 'video') {
        return h(
          'div',
          { className: 'dshx-pv-media' },
          h('video', { className: 'dshx-pv-video', src, controls: true, preload: 'metadata', onError: fail }),
          h('div', { className: 'dshx-pv-media-caption' }, `${name} · ${meta}`),
        );
      }
      if (kind === 'pdf') {
        return h(
          'div',
          { className: 'dshx-pv-media dshx-pv-media-pdf' },
          h('iframe', { className: 'dshx-pv-pdf', src, title: name }),
          h('div', { className: 'dshx-pv-media-caption' }, `${name} · ${meta}`),
          h(SystemOpenAction, { path: preview.path || '' }),
        );
      }
      return h(
        'div',
        { className: 'dshx-pv-media' },
        h(
          'div',
          { className: 'dshx-pv-media-card' },
          h('div', { className: 'dshx-pv-media-icon' }, icon('music', 26)),
          h(
            'div',
            { className: 'dshx-pv-media-main' },
            h('div', { className: 'dshx-pv-media-name' }, name),
            h('div', { className: 'dshx-pv-media-meta' }, meta),
            h('audio', { className: 'dshx-pv-audio', src, controls: true, preload: 'metadata', onError: fail }),
          ),
        ),
      );
    }

    // Shared body renderer for file / diff previews: the search drawer and the
    // content tabs use the same code so both stay visually identical.
    function renderPreviewBody(preview, options) {
      if (!preview) return null;
      const opts = options || {};
      const openFile = typeof opts.onOpenFile === 'function' ? opts.onOpenFile : (path) => openFinderPreview({ path });
      const focusLine = preview.line || 0;
      // Large files can carry thousands of lines; render a window around the hit
      // so the surface stays responsive.
      const MAX_PREVIEW_ROWS = 600;
      const allLines = preview.lines || [];
      const totalLines = allLines.length;
      let shownLines = allLines;
      let windowFrom = 1;
      let windowTo = totalLines;
      if (totalLines > MAX_PREVIEW_ROWS) {
        const focusIndex = Math.max(0, Math.min(totalLines - 1, (focusLine > 0 ? focusLine : 1) - 1));
        const start = Math.max(0, Math.min(totalLines - MAX_PREVIEW_ROWS, focusIndex - Math.floor(MAX_PREVIEW_ROWS / 2)));
        shownLines = allLines.slice(start, start + MAX_PREVIEW_ROWS);
        windowFrom = start + 1;
        windowTo = start + shownLines.length;
      }

      if (preview.loading) return h('div', { className: 'dshx-empty' }, tr('searchLoading'));
      if (preview.error) {
        return h('div', { className: 'dshx-empty dshx-empty-error' }, `${tr('searchNoPreview')} · ${preview.error}`);
      }
      if (preview.kind === 'image' || preview.kind === 'audio' || preview.kind === 'video' || preview.kind === 'pdf') {
        return h(MediaPreview, { key: 'media', preview, kind: preview.kind });
      }
      if (preview.binary) {
        const sizeText = sizeLabel(preview.size);
        const metaText = `${preview.mime || 'application/octet-stream'}${sizeText ? ` · ${sizeText}` : ''}`;
        return h(
          'div',
          { className: 'dshx-pv-media' },
          h(
            'div',
            { className: 'dshx-pv-media-card' },
            h('div', { className: 'dshx-pv-media-icon' }, icon('file', 26)),
            h(
              'div',
              { className: 'dshx-pv-media-main' },
              h('div', { className: 'dshx-pv-media-name' }, basename(preview.path || '')),
              h('div', { className: 'dshx-pv-media-meta' }, metaText),
              h(
                'div',
                { className: 'dshx-pv-media-hint' },
                preview.kind === 'text' ? tr('previewTooLarge') : tr('previewBinaryHint'),
              ),
              h(SystemOpenAction, { path: preview.path || '' }),
            ),
          ),
        );
      }

      if (preview.kind === 'diff') {
        return h(
          'div',
          { className: opts.wrapClassName || 'dshx-pv-code dshx-scroll dshx-diff', 'data-dshx-code': 'diff' },
          preview.untracked
            ? h(
                'div',
                { className: 'dshx-diff-empty' },
                tr('sideDiffUntracked'),
                h(
                  'button',
                  { type: 'button', className: 'dshx-btn dshx-diff-open', onClick: () => openFile(preview.path) },
                  tr('sideDiffOpenFile'),
                ),
              )
            : shownLines.length
              ? shownLines.map((line) =>
                  h(
                    'div',
                    { key: line.n, className: `dshx-diff-row is-${line.type}` },
                    h('span', { className: 'dshx-diff-mark' }, line.type === 'add' ? '+' : line.type === 'del' ? '-' : ''),
                    h('span', { className: 'dshx-diff-text' }, line.text === '' ? ' ' : line.text),
                  ),
                )
              : h('div', { className: 'dshx-diff-empty' }, tr('sideDiffEmpty')),
          preview.truncated ? h('div', { className: 'dshx-pv-note' }, tr('sideDiffTruncated')) : null,
        );
      }

      const highlight = highlightedPreview(preview);

      return h(
        'div',
        { className: opts.wrapClassName || 'dshx-pv-code dshx-scroll', 'data-dshx-code': 'file' },
        shownLines.map((line) =>
          h(
            'div',
            { key: line.n, className: focusLine > 0 && line.n === focusLine ? 'dshx-pv-row is-focus' : 'dshx-pv-row' },
            h('span', { className: 'dshx-pv-ln' }, String(line.n)),
            h('span', { className: 'dshx-pv-text' }, previewRowContent(highlight, line)),
          ),
        ),
        preview.truncated ? h('div', { className: 'dshx-pv-note' }, tr('searchPreviewTruncated')) : null,
        totalLines > MAX_PREVIEW_ROWS
          ? h(
              'div',
              { className: 'dshx-pv-note' },
              tr('searchPreviewRows')
                .replace('{from}', String(windowFrom))
                .replace('{to}', String(windowTo))
                .replace('{total}', String(totalLines)),
            )
          : null,
      );
    }

    function SearchPreview(props) {
      const state = store.state;
      const preview = state.finderPreview;
      if (!preview) return null;
      const focusLine = preview.line || 0;
      const isDiff = preview.kind === 'diff';
      const body = renderPreviewBody(preview);

      return h(
        'div',
        { className: 'dshx-preview', 'data-dshx-surface': 'finder' },
        h(
          'div',
          { className: 'dshx-pv-head' },
          h(
            'button',
            { type: 'button', className: 'dshx-icon-btn', onClick: closeFinderPreview, 'aria-label': tr('searchBack'), title: tr('searchBack') },
            icon('back', 14),
          ),
          h(
            'span',
            { className: 'dshx-pv-path', title: preview.path },
            preview.path,
            isDiff || focusLine <= 0
              ? null
              : h('span', { className: 'dshx-pv-line' }, ` :${focusLine}`),
          ),
          isDiff
            ? h(
                'span',
                { className: 'dshx-pv-diffstat' },
                h('span', { className: 'is-add' }, `+${preview.additions || 0}`),
                h('span', { className: 'is-del' }, `−${preview.deletions || 0}`),
              )
            : null,
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-icon-btn',
              onClick: () => closeFinderPreview(),
              'aria-label': tr('close'),
              title: tr('close'),
            },
            icon('close', 14),
          ),
        ),
        body,
      );
    }

