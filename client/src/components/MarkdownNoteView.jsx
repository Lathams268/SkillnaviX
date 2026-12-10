import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  Eye,
  Lightbulb,
  ListTree,
  Terminal
} from 'lucide-react';

function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/`+/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'section';
}

function stripInlineMarkdown(text) {
  return String(text || '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .trim();
}

function renderInline(text) {
  const parts = String(text || '').split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*\n]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function isTableSeparatorLine(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return false;
  const cells = trimmed
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
  return cells.length >= 2 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

/**
 * Parses Markdown into structured blocks (headings, code fences, GFM tables,
 * collapsible <details> blocks, lists, horizontal rules, paragraphs) while
 * collecting unique anchor IDs for Table of Contents generation.
 */
function parseMarkdownBlocks(markdown, { collectToc = true } = {}) {
  const lines = String(markdown || '').replace(/\r\n/g, '\n').split('\n');
  const blocks = [];
  const toc = [];
  const slugCounts = new Map();

  function makeUniqueId(title) {
    const base = slugifyHeading(title);
    const count = (slugCounts.get(base) || 0) + 1;
    slugCounts.set(base, count);
    return count === 1 ? base : `${base}-${count}`;
  }

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Collapsible <details> block (for Hints & Hidden Solutions)
    if (/^<details\b[^>]*>/i.test(trimmed)) {
      const innerLines = [];
      let summary = 'Show Details';
      i += 1;
      while (i < lines.length && !/^<\/details>/i.test(lines[i].trim())) {
        const line = lines[i];
        const sumMatch = line.trim().match(/^<summary\b[^>]*>([\s\S]*?)<\/summary>$/i);
        if (sumMatch) {
          summary = sumMatch[1].trim();
        } else {
          innerLines.push(line);
        }
        i += 1;
      }
      if (i < lines.length && /^<\/details>/i.test(lines[i].trim())) {
        i += 1;
      }
      const nested = parseMarkdownBlocks(innerLines.join('\n'), { collectToc: false });
      blocks.push({
        type: 'details',
        summary,
        children: nested.blocks
      });
      continue;
    }

    // Fenced code block
    const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_-]*)\s*$/);
    if (fenceMatch) {
      const language = (fenceMatch[1] || '').toLowerCase();
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push({
        type: 'code',
        language,
        code: codeLines.join('\n').trimEnd()
      });
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i += 1;
      continue;
    }

    // Headings (#, ##, ###, ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const rawText = headingMatch[2].trim();
      const plainText = stripInlineMarkdown(rawText);
      const id = makeUniqueId(plainText);
      blocks.push({
        type: 'heading',
        level,
        id,
        text: rawText,
        plainText
      });
      if (collectToc && (level === 2 || level === 3)) {
        toc.push({ level, id, title: plainText });
      }
      i += 1;
      continue;
    }

    // GFM Pipe Table
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const headers = splitTableRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes('|') && lines[i].trim() !== '') {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ type: 'table', headers, rows });
      continue;
    }

    // Unordered list (supports 2-space nested bullets cleanly)
    if (/^\s*[-*]\s+/.test(rawLine)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const indent = lines[i].match(/^(\s*)/)[1].length;
        const content = lines[i].replace(/^\s*[-*]\s+/, '').trim();
        const extraLines = [content];
        i += 1;
        // Collect indented continuation lines (e.g. **Answer:** line right under Q1)
        while (
          i < lines.length &&
          lines[i].trim() !== '' &&
          !/^\s*[-*]\s+/.test(lines[i]) &&
          !/^\s*\d+\.\s+/.test(lines[i]) &&
          !/^#{1,4}\s+/.test(lines[i].trim()) &&
          !/^```/.test(lines[i].trim()) &&
          !/^<details/i.test(lines[i].trim()) &&
          !/^---+$/.test(lines[i].trim()) &&
          /^\s{2,}/.test(lines[i])
        ) {
          extraLines.push(lines[i].trim());
          i += 1;
        }
        items.push({ nested: indent >= 2, lines: extraLines });
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(rawLine)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const matchNum = lines[i].match(/^\s*(\d+)\.\s+(.*)$/);
        items.push({ num: matchNum[1], text: matchNum[2].trim() });
        i += 1;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Paragraph (join contiguous plain lines)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !/^```/.test(lines[i].trim()) &&
      !/^<details\b/i.test(lines[i].trim()) &&
      !/^<\/details>/i.test(lines[i].trim()) &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(
        lines[i].trim().includes('|') &&
        i + 1 < lines.length &&
        isTableSeparatorLine(lines[i + 1])
      )
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: paraLines.join(' ') });
    } else {
      i += 1;
    }
  }

  return { blocks, toc };
}

function getCodeLabel(language) {
  switch (language) {
    case 'python':
    case 'py':
      return { label: 'Python', kind: 'code' };
    case 'output':
      return { label: 'Output', kind: 'output' };
    case 'diagram':
      return { label: 'Flow Diagram', kind: 'diagram' };
    case 'sql':
      return { label: 'SQL', kind: 'code' };
    case 'javascript':
    case 'js':
      return { label: 'JavaScript', kind: 'code' };
    case 'java':
      return { label: 'Java', kind: 'code' };
    case 'bash':
    case 'sh':
      return { label: 'Shell', kind: 'code' };
    default:
      return { label: language ? language.toUpperCase() : 'Code', kind: 'code' };
  }
}

function CodeBlock({ language, code }) {
  const [copied, setCopied] = useState(false);
  const { label, kind } = getCodeLabel(language);

  async function handleCopy() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const el = document.createElement('textarea');
        el.value = code;
        el.setAttribute('readonly', '');
        el.style.position = 'absolute';
        el.style.left = '-9999px';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={`lesson-code-card lesson-code-${kind}`}>
      <div className="lesson-code-header">
        <span className="lesson-code-lang">
          {kind === 'output' ? <Terminal size={14} /> : <Code2 size={14} />}
          {label}
        </span>
        <button
          type="button"
          className={`lesson-copy-btn ${copied ? 'copied' : ''}`}
          onClick={handleCopy}
          aria-label={`Copy ${label} block`}
        >
          {copied ? (
            <>
              <Check size={13} /> Copied
            </>
          ) : (
            <>
              <Copy size={13} /> Copy
            </>
          )}
        </button>
      </div>
      <pre className="lesson-code-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function DisclosureBlock({ summary, children }) {
  const [open, setOpen] = useState(false);
  const isHint = /hint/i.test(summary);
  const isSolution = /solution/i.test(summary);
  const variant = isHint ? 'hint' : isSolution ? 'solution' : 'default';

  const displayLabel = open
    ? summary.replace(/^show\s+/i, 'Hide ')
    : summary;

  return (
    <div className={`lesson-disclosure lesson-disclosure-${variant}`}>
      <button
        type="button"
        className="lesson-disclosure-toggle"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="lesson-disclosure-label">
          {isHint ? (
            <Lightbulb size={15} />
          ) : isSolution ? (
            <Eye size={15} />
          ) : (
            <ChevronRight size={15} />
          )}
          {displayLabel}
        </span>
        {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </button>
      {open && (
        <div className="lesson-disclosure-body">
          <BlockList blocks={children} />
        </div>
      )}
    </div>
  );
}

function BlockList({ blocks }) {
  return blocks.map((block, idx) => {
    if (block.type === 'hr') {
      return <hr key={idx} className="lesson-hr" />;
    }

    if (block.type === 'heading') {
      if (block.level === 1) {
        return (
          <h2 key={idx} id={block.id} className="lesson-h1">
            {renderInline(block.text)}
          </h2>
        );
      }
      if (block.level === 2) {
        return (
          <h3 key={idx} id={block.id} className="lesson-h2">
            {renderInline(block.text)}
          </h3>
        );
      }
      if (block.level === 3) {
        return (
          <h4 key={idx} id={block.id} className="lesson-h3">
            {renderInline(block.text)}
          </h4>
        );
      }
      return (
        <h5 key={idx} id={block.id} className="lesson-h4">
          {renderInline(block.text)}
        </h5>
      );
    }

    if (block.type === 'code') {
      return <CodeBlock key={idx} language={block.language} code={block.code} />;
    }

    if (block.type === 'details') {
      return (
        <DisclosureBlock key={idx} summary={block.summary}>
          {block.children}
        </DisclosureBlock>
      );
    }

    if (block.type === 'table') {
      return (
        <div key={idx} className="table-wrap lesson-table-wrap">
          <table className="lesson-table">
            <thead>
              <tr>
                {block.headers.map((h, hIdx) => (
                  <th key={hIdx}>{renderInline(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {block.headers.map((_, cIdx) => (
                    <td key={cIdx}>{renderInline(row[cIdx] || '')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    if (block.type === 'ul') {
      return (
        <ul key={idx} className="lesson-ul">
          {block.items.map((item, iIdx) => (
            <li key={iIdx} className={item.nested ? 'lesson-li-nested' : ''}>
              {item.lines.map((l, lIdx) => (
                <div key={lIdx} className={lIdx > 0 ? 'lesson-li-followup' : ''}>
                  {renderInline(l)}
                </div>
              ))}
            </li>
          ))}
        </ul>
      );
    }

    if (block.type === 'ol') {
      return (
        <ol key={idx} className="lesson-ol">
          {block.items.map((item, iIdx) => (
            <li key={iIdx}>{renderInline(item.text)}</li>
          ))}
        </ol>
      );
    }

    return (
      <p key={idx} className="lesson-p">
        {renderInline(block.text)}
      </p>
    );
  });
}

function buildTocTree(tocItems) {
  const groups = [];
  let currentGroup = null;
  for (const item of tocItems) {
    if (item.level === 2) {
      currentGroup = { ...item, children: [] };
      groups.push(currentGroup);
    } else if (item.level === 3) {
      if (currentGroup) {
        currentGroup.children.push(item);
      } else {
        groups.push({ ...item, children: [] });
      }
    }
  }
  return groups;
}

export function MarkdownNoteView({ markdown, showToc = true }) {
  const { blocks, toc } = useMemo(
    () => parseMarkdownBlocks(markdown, { collectToc: true }),
    [markdown]
  );
  const tocGroups = useMemo(() => buildTocTree(toc), [toc]);
  const hasToc = showToc && tocGroups.length >= 2;

  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [activeId, setActiveId] = useState(tocGroups[0]?.id || '');
  const [expandedGroups, setExpandedGroups] = useState(() => {
    const initial = {};
    if (tocGroups[0]?.id) initial[tocGroups[0].id] = true;
    return initial;
  });

  function jumpToHeading(id) {
    setActiveId(id);
    setMobileTocOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function toggleGroup(id) {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const tocNav = (
    <nav className="lesson-toc-nav" aria-label="Lesson table of contents">
      {tocGroups.map((group) => {
        const isExpanded = Boolean(expandedGroups[group.id]);
        const hasChildren = group.children.length > 0;
        return (
          <div key={group.id} className="lesson-toc-group">
            <div className="lesson-toc-row">
              <button
                type="button"
                className={`lesson-toc-link ${activeId === group.id ? 'active' : ''}`}
                onClick={() => {
                  jumpToHeading(group.id);
                  if (hasChildren) {
                    setExpandedGroups((prev) => ({ ...prev, [group.id]: true }));
                  }
                }}
              >
                {group.title}
              </button>
              {hasChildren && (
                <button
                  type="button"
                  className="lesson-toc-expand"
                  onClick={() => toggleGroup(group.id)}
                  aria-label={`Toggle subsections for ${group.title}`}
                  aria-expanded={isExpanded}
                >
                  {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              )}
            </div>
            {hasChildren && isExpanded && (
              <div className="lesson-toc-children">
                {group.children.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    className={`lesson-toc-sublink ${activeId === child.id ? 'active' : ''}`}
                    onClick={() => jumpToHeading(child.id)}
                  >
                    {child.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  if (!hasToc) {
    return (
      <div className="notes-box lesson-body">
        <BlockList blocks={blocks} />
      </div>
    );
  }

  return (
    <div className="lesson-layout">
      {/* Mobile collapsible TOC */}
      <div className="lesson-toc-mobile">
        <button
          type="button"
          className="lesson-toc-mobile-toggle"
          onClick={() => setMobileTocOpen((v) => !v)}
          aria-expanded={mobileTocOpen}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <ListTree size={16} color="#356081" />
            Table of Contents ({tocGroups.length} sections)
          </span>
          {mobileTocOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        {mobileTocOpen && <div className="lesson-toc-mobile-panel">{tocNav}</div>}
      </div>

      {/* Desktop sticky sidebar TOC */}
      <aside className="lesson-toc-sidebar">
        <div className="lesson-toc-title">
          <ListTree size={15} color="#356081" />
          <span>Table of Contents</span>
        </div>
        {tocNav}
      </aside>

      {/* Main lesson content */}
      <article className="notes-box lesson-body">
        <BlockList blocks={blocks} />
      </article>
    </div>
  );
}
