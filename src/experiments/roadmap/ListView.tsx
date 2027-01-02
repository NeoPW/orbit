import { useRef, type ComponentType } from 'react';
import { ArchiveSection } from '../../features/plan/ui/ArchiveSection.tsx';
import { AreasSection } from '../../features/plan/ui/AreasSection.tsx';
import { BacklogSection } from '../../features/plan/ui/BacklogSection.tsx';
import { GoalsSection } from '../../features/plan/ui/GoalsSection.tsx';
import { HabitsPlanSection } from '../../features/plan/ui/HabitsPlanSection.tsx';
import { ProjectsWithoutGoalSection } from '../../features/plan/ui/ProjectsWithoutGoalSection.tsx';
import type { PlanSectionProps } from '../../features/plan/ui/sections.ts';
import styles from './Roadmap.module.css';

// The sections of the original PlanScreen, in its order; its own header would repeat the title and the "New" menu.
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
    <div data-ui="section-list" className={styles.list}>
      <nav aria-label="Sections of Plan" data-ui="section-index" className={styles.index}>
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
