import { ChevronRight, Inbox } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import styles from './AtlasNav.module.css';
import { linkTo } from './link.ts';
import { describe, treeKey, visibleRows, type Atlas, type AtlasItem } from './tree.ts';

const RADIUS = 7;
const LENGTH = 2 * Math.PI * RADIUS;

function Ring({ progress }: { progress: number | null }) {
  return (
    <svg viewBox="0 0 18 18" className={styles.ring}>
      <circle cx="9" cy="9" r={RADIUS} />
      {progress !== null && progress > 0 && (
        <circle className={styles.arc} cx="9" cy="9" r={RADIUS} strokeDasharray={`${progress * LENGTH} ${LENGTH}`} transform="rotate(-90 9 9)" />
      )}
    </svg>
  );
}

function Mark({ item }: { item: AtlasItem }) {
  if (item.kind === 'goal') return <Ring progress={item.progress} />;
  if (item.kind === 'backlog') return <Inbox className={styles.inbox} />;
  // The letter shows in the rail only, where the colour alone would have to tell projects apart.
  return <span className={styles.station}>{[...item.title.trim()][0]?.toUpperCase()}</span>;
}

export interface AtlasTreeProps {
  atlas: Atlas;
  /** Key of the place of the open page. */
  place: string | null;
  /** The open page is that place itself, not one of its tasks. */
  exact: boolean;
  rail: boolean;
  onToggle: (key: string) => void;
}

/** The map: goals with their projects on a line, as an ARIA tree of links with one tab stop. */
export function AtlasTree({ atlas, place, exact, rail, onToggle }: AtlasTreeProps) {
  const tree = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const rows = visibleRows(atlas);
  const shown = (key: string | null) => rows.some((row) => row.item.key === key);
  const tabStop = shown(focused) ? focused : shown(place) ? place : rows[0]?.item.key;
  const element = (key: string) => tree.current?.querySelector<HTMLElement>(`[data-key="${key}"]`);

  // Also when the map comes back after focus mode, the open page is in sight.
  const placeShown = shown(place);
  useEffect(() => {
    if (place && placeShown) tree.current?.querySelector(`[data-key="${place}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [place, placeShown]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    const from = (event.target as HTMLElement).dataset.key;
    const move = from ? treeKey(event.key, rows, from) : undefined;
    if (move === undefined) return;
    // The arrows also move through Home's tasks and habits.
    event.preventDefault();
    event.stopPropagation();
    if (move && 'focus' in move) element(move.focus)?.focus();
    if (move && 'toggle' in move) onToggle(move.toggle);
  }

  function row(item: AtlasItem, siblings: number, position: number, level: 1 | 2): ReactNode {
    const here = item.key === place;
    const inside = !item.expanded && item.children.some((child) => child.key === place);
    const label = describe(item);
    const props = {
      role: 'treeitem',
      className: styles.row,
      style: item.color ? ({ '--pc': item.color } as CSSProperties) : undefined,
      'data-key': item.key,
      'data-kind': item.kind,
      'data-here': here ? 'page' : inside ? 'inside' : undefined,
      'data-tip': rail ? label : undefined,
      title: rail ? undefined : label,
      tabIndex: item.key === tabStop ? 0 : -1,
      'aria-label': label,
      'aria-level': level,
      'aria-setsize': siblings,
      'aria-posinset': position,
      'aria-expanded': item.expanded ?? undefined,
      'aria-current': here ? (exact ? ('page' as const) : ('true' as const)) : undefined,
      onFocus: () => setFocused(item.key),
    };
    const content = (
      <>
        <span className={styles.mark}>
          <Mark item={item} />
          {item.hint && <span className={styles.flag} data-tone={item.hint.tone} />}
        </span>
        <span className={styles.body}>
          <span className={styles.title}>{item.title}</span>
          {item.hint && (
            <span className={styles.hint} data-tone={item.hint.tone}>
              <span>{item.hint.label}</span>
            </span>
          )}
          {item.count !== null && <span className={styles.count}>{item.count}</span>}
          {item.expanded !== null && (
            <span
              className={styles.chevron}
              data-open={item.expanded}
              onClick={(event: MouseEvent) => {
                if (!item.route) return;
                event.preventDefault();
                event.stopPropagation();
                onToggle(item.key);
              }}
            >
              <ChevronRight />
            </span>
          )}
        </span>
      </>
    );
    return item.route ? (
      <a key={item.key} {...props} {...linkTo(item.route)}>
        {content}
      </a>
    ) : (
      <button key={item.key} type="button" {...props} onClick={() => onToggle(item.key)}>
        {content}
      </button>
    );
  }

  const { goals, loose, backlog } = atlas;
  const top = goals.length + loose.length + (backlog ? 1 : 0);
  const branch = (item: AtlasItem, position: number) => (
    <div key={item.key} role="none" className={styles.branch} data-open={item.expanded === true} style={item.color ? ({ '--line': item.color } as CSSProperties) : undefined}>
      {row(item, top, position, 1)}
      {item.expanded && item.children.map((child, i) => row(child, item.children.length, i + 1, 2))}
    </div>
  );

  return (
    <div ref={tree} role="tree" aria-label="Goals and projects" className={styles.tree} onKeyDown={onKeyDown}>
      {goals.map((goal, i) => branch(goal, i + 1))}
      {loose.length > 0 && (
        <div role="none" className={styles.loose}>
          {goals.length > 0 && (
            <span className={styles.caption} aria-hidden="true">
              Without a goal
            </span>
          )}
          {loose.map((project, i) => row(project, top, goals.length + i + 1, 1))}
        </div>
      )}
      {backlog && branch(backlog, top)}
    </div>
  );
}
