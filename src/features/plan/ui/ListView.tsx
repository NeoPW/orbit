import { useRef, type ComponentType } from 'react';
import { ArchiveSection } from './ArchiveSection.tsx';
import { AreasSection } from './AreasSection.tsx';
import { BacklogSection } from './BacklogSection.tsx';
import { GoalsSection } from './GoalsSection.tsx';
import { HabitsPlanSection } from './HabitsPlanSection.tsx';
import { ProjectsWithoutGoalSection } from './ProjectsWithoutGoalSection.tsx';
import type { PlanSectionProps } from './sections.ts';
import styles from './roadmap/Roadmap.module.css';

// In the order of the page.
const SECTIONS: { label: string; Section: ComponentType<PlanSectionProps> }[] = [
  { label: 'Goals', Section: GoalsSection },
  { label: 'Without a goal', Section: ProjectsWithoutGoalSection },
  { label: 'Backlog', Section: BacklogSection },
  { label: 'Habits', Section: HabitsPlanSection },
  { label: 'Areas', Section: AreasSection },
  { label: 'Archive', Section: ArchiveSection },
];

/** Everything of Plan as sections, with an index to jump to one. */
export function ListView({ onCreate }: PlanSectionProps) {
  const sections = useRef<HTMLDivElement>(null);

  function jump(index: number) {
    const section = sections.current?.children[index];
    if (!(section instanceof HTMLElement)) return;
    section.scrollIntoView({ block: 'start' });
    section.focus({ preventScroll: true });
  }

  return (
    <div className={styles.list}>
      <nav aria-label="Sections of Plan" className={styles.index}>
        {SECTIONS.map(({ label }, i) => (
          <button key={label} type="button" onClick={() => jump(i)}>
            {label}
          </button>
        ))}
      </nav>
      <div ref={sections} className={styles.sections}>
        {SECTIONS.map(({ label, Section }) => (
          <div key={label} tabIndex={-1} className={styles.section}>
            <Section onCreate={onCreate} />
          </div>
        ))}
      </div>
    </div>
  );
}
