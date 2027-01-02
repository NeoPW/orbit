import { HomeScreen, type HomeParts } from '../../features/home/ui/HomeScreen.tsx';
import { DayDial } from './DayDial.tsx';
import styles from './DialHome.module.css';

/** Home around one 24-hour dial, with To do beside it. */
export function DialHome() {
  return <HomeScreen arrange={(parts) => <Arrangement parts={parts} />} />;
}

function Arrangement({ parts }: { parts: HomeParts }) {
  return (
    <div className={styles.home}>
      {parts.header}
      <div className={styles.layout}>
        <div className={styles.dial}>
          <DayDial today={parts.today} habits={parts.data.habits} onToggleHabit={parts.toggleHabit} focus={parts.focus} />
        </div>
        <div className={`${styles.beside} ${styles.plain}`}>
          {parts.data.habits.length > 0 && parts.habits}
          {parts.note}
        </div>
        <div className={`${styles.tasks} ${styles.plain}`}>
          {parts.todo}
          {parts.done && <div className={styles.done}>{parts.done}</div>}
        </div>
        <div className={styles.projects}>{parts.projects}</div>
      </div>
    </div>
  );
}
