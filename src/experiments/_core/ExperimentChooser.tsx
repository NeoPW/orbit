import { Circle, type LucideIcon } from 'lucide-react';
import styles from './ExperimentChooser.module.css';
import { EXPERIMENTS } from './registry.ts';
import { byArea } from './selection.ts';
import { chooseExperiment, useSelection } from './store.ts';
import { AREA_LABELS } from './types.ts';

interface OptionProps {
  name: string;
  description: string;
  icon: LucideIcon;
  selected: boolean;
  onSelect: () => void;
}

function Option({ name, description, icon: Icon, selected, onSelect }: OptionProps) {
  return (
    <button type="button" data-ui="choice" className={styles.option} aria-pressed={selected} onClick={onSelect}>
      <Icon aria-hidden="true" />
      <span className={styles.text}>
        <span className={styles.name}>{name}</span>
        <span className={styles.description}>{description}</span>
      </span>
    </button>
  );
}

/** For every area of the app: the original design or one of its experiments. */
export function ExperimentChooser() {
  const selection = useSelection();
  return (
    <div className={styles.areas}>
      {byArea(EXPERIMENTS).map(({ area, experiments }) => (
        <div key={area} role="group" aria-label={AREA_LABELS[area]} className={styles.area}>
          <h3 className={styles.heading}>{AREA_LABELS[area]}</h3>
          <Option
            name="Original"
            description="As in Orbit today"
            icon={Circle}
            selected={!experiments.some((e) => selection.includes(e.id))}
            onSelect={() => chooseExperiment(area, null)}
          />
          {experiments.map((e) => (
            <Option
              key={e.id}
              name={e.name}
              description={e.description}
              icon={e.icon}
              selected={selection.includes(e.id)}
              onSelect={() => chooseExperiment(area, e.id)}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
