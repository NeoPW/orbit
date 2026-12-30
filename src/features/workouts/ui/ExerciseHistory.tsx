import { ArrowLeft, Dumbbell, History, Pencil } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { localToday } from '../../../core/dates/deadline.ts';
import { formatDate } from '../../../core/dates/format.ts';
import { useLiveQuery } from '../../../core/db/live.ts';
import { navigate, useRoute } from '../../../core/routing/useRoute.ts';
import { itemColor } from '../../../core/ui/colors.ts';
import { Button, IconButton } from '../../../core/ui/components/Button.tsx';
import { EmptyState } from '../../../core/ui/components/EmptyState.tsx';
import { SegmentedControl } from '../../../core/ui/components/SegmentedControl.tsx';
import { TrendChart } from '../../../core/ui/components/TrendChart.tsx';
import { loadExerciseHistory, type ExerciseHistoryData } from '../data/history-repository.ts';
import { figures, METRICS, trend, type Metric } from '../domain/history.ts';
import { formatSet } from '../domain/sessions.ts';
import { KIND_COLORS } from '../domain/workouts.ts';
import styles from './ExerciseHistory.module.css';
import { ExerciseSheet, KIND_OPTIONS } from './ExerciseSheet.tsx';

const toWorkouts = () => navigate({ name: 'workouts' });
const dateOf = (instant: string) => formatDate(localToday(new Date(instant)));

function Figure({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={styles.figure}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

/** The chart of one value per session, with its switches. */
function Trend({ data }: { data: ExerciseHistoryData }) {
  const metrics = METRICS[data.exercise.kind] ?? [];
  const [metric, setMetric] = useState<Metric>(metrics[0]?.value ?? 'best');
  const label = metrics.find((m) => m.value === metric)?.label ?? '';
  const unit = metric === 'best' || metric === 'reps' ? 'reps' : 'kg';
  const points = trend(data.sessions, metric).map(({ session, value }) => ({
    label: dateOf(session.startedAt).slice(0, 5),
    value,
    title: `${dateOf(session.startedAt)}: ${value} ${unit}`,
  }));
  return (
    <section className={styles.trend} aria-label="Trend">
      <SegmentedControl label="Value" options={metrics} value={metric} onChange={setMetric} />
      <TrendChart bare title={`${label} of the last ${points.length} sessions`} points={points} format={(v) => `${v} ${unit}`} />
    </section>
  );
}

function Body({ data }: { data: ExerciseHistoryData }) {
  const { exercise, sessions, bests } = data;
  const { kind, distanceUnit } = exercise;
  const lead = figures(kind, sessions);
  if (lead.sessions === 0) return <EmptyState icon={History} text="No sets yet" />;
  return (
    <>
      <div className={styles.figures}>
        {lead.best && <Figure label="Best set" value={formatSet(kind, lead.best, distanceUnit)} />}
        {lead.e1rm !== null && <Figure label="Est. 1RM" value={`${lead.e1rm} kg`} />}
        {lead.sessionReps !== null && <Figure label="Best session" value={`${lead.sessionReps} reps`} />}
        <Figure label="Sessions" value={lead.sessions} />
      </div>
      {METRICS[kind] && lead.sessions >= 2 && <Trend data={data} />}
      <h2 className={styles.heading}>Sessions</h2>
      <ul className={styles.list}>
        {[...sessions].reverse().map((session) => (
          <li key={session.id}>
            <button type="button" onClick={() => navigate({ name: 'workout-summary', id: session.id })}>
              <span className={styles.when}>
                <span>{dateOf(session.startedAt)}</span>
                <span>{session.name}</span>
              </span>
              <span className={styles.sets}>{session.sets.map((s) => formatSet(kind, s, distanceUnit)).join(', ')}</span>
              {bests.has(session.id) && <span className={styles.badge}>Best</span>}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/** One exercise over time (see openspec exercise-history). */
export function ExerciseHistory() {
  const route = useRoute();
  const id = route.name === 'exercise-history' ? route.id : '';
  // Wrapped, so that `undefined` means loading and `history: null` means the exercise is gone.
  const data = useLiveQuery(async (db) => ({ history: (await loadExerciseHistory(db, id)) ?? null }), [id]);
  const [editing, setEditing] = useState(false);

  if (!data) return null;
  const { history } = data;
  if (!history) {
    return (
      <EmptyState
        icon={Dumbbell}
        text="This exercise no longer exists"
        action={
          <Button variant="primary" onClick={toWorkouts}>
            Workouts
          </Button>
        }
      />
    );
  }
  const { exercise } = history;
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <IconButton label="Back to Workouts" tooltip="none" icon={<ArrowLeft />} className={styles.touch} onClick={toWorkouts} />
        <div className={styles.title}>
          <p style={{ '--kind': itemColor(KIND_COLORS[exercise.kind]) } as CSSProperties}>{KIND_OPTIONS.find((o) => o.value === exercise.kind)?.label}</p>
          <h1>{exercise.name}</h1>
        </div>
        <Button icon={<Pencil />} className={styles.touch} onClick={() => setEditing(true)}>
          Edit
        </Button>
      </header>
      <Body data={history} />
      {editing && <ExerciseSheet exercise={exercise} onClose={() => setEditing(false)} />}
    </div>
  );
}
