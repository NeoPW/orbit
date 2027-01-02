import { TriangleAlert } from 'lucide-react';
import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { navigate, useRoute } from '../core/routing/useRoute.ts';
import { useIsPhone } from '../core/ui/useIsPhone.ts';
import { sectionOf, type RouteName, isPhoneOnly } from '../core/routing/routes.ts';
import { MessageHost } from '../core/ui/messages/MessageHost.tsx';
import { GoalPage } from '../features/goals/ui/GoalPage.tsx';
import { HomeScreen } from '../features/home/ui/HomeScreen.tsx';
import { ProjectPage } from '../features/projects/ui/ProjectPage.tsx';
import { PlanScreen } from '../features/plan/ui/PlanScreen.tsx';
import { ReviewFlow } from '../features/review/ui/ReviewFlow.tsx';
import { ReviewHistoryPage } from '../features/review/ui/ReviewHistoryPage.tsx';
import { ReviewScreen } from '../features/review/ui/ReviewScreen.tsx';
import { StatsScreen } from '../features/stats/ui/StatsScreen.tsx';
import { SettingsScreen } from '../features/settings/ui/SettingsScreen.tsx';
import { CompleteTaskProvider } from '../features/tasks/ui/CompleteTaskProvider.tsx';
import { EntryEditorProvider } from '../features/work-log/ui/EntryEditor.tsx';
import { TaskPopupProvider } from '../features/tasks/ui/TaskPopup.tsx';
import { NotificationClicks } from './useNotificationClicks.ts';
import { TaskPage } from '../features/tasks/ui/TaskPage.tsx';
import { FocusMode } from '../features/timer/ui/FocusMode.tsx';
import { ExerciseHistory } from '../features/workouts/ui/ExerciseHistory.tsx';
import { SessionScreen } from '../features/workouts/ui/SessionScreen.tsx';
import { SessionSummary } from '../features/workouts/ui/SessionSummary.tsx';
import { WorkoutsScreen } from '../features/workouts/ui/WorkoutsScreen.tsx';
import { WorkoutSummaryProvider } from '../features/workouts/ui/WorkoutSummary.tsx';
import { TodayScreen } from '../features/timeline/ui/TodayScreen.tsx';
import { ExperimentSwitcher } from '../experiments/_core/ExperimentSwitcher.tsx';
import { useActiveExperiments } from '../experiments/_core/store.ts';
import { NotFound } from './NotFound.tsx';
import { useServices } from './services.ts';
import { Sidebar } from './Sidebar.tsx';
import { BottomNav } from './BottomNav.tsx';
import styles from './Shell.module.css';
import { AppSheets } from './shortcuts/AppSheets.tsx';
import { ShortcutProvider } from './shortcuts/ShortcutProvider.tsx';
import { useScreenNavigation } from './useScreenNavigation.ts';

// The gallery is only imported in development; the production bundle has no trace of it.
const ComponentGallery: ComponentType | null = import.meta.env.DEV ? lazy(() => import('./dev/ComponentGallery.tsx')) : null;

// Page of each route. A page reads its parameters with `useRoute()`. A route
// without an entry shows NotFound; later changes add their pages here.
const SCREENS: Partial<Record<RouteName, ComponentType>> = {
  home: HomeScreen,
  today: TodayScreen,
  workouts: WorkoutsScreen,
  'workout-session': SessionScreen,
  'workout-exercise': SessionScreen,
  'workout-summary': SessionSummary,
  'exercise-history': ExerciseHistory,
  plan: PlanScreen,
  goal: GoalPage,
  project: ProjectPage,
  task: TaskPage,
  review: ReviewScreen,
  stats: StatsScreen,
  'review-flow': ReviewFlow,
  'review-history': ReviewHistoryPage,
  settings: SettingsScreen,
  'dev-components': ComponentGallery ?? undefined,
};

export function Shell() {
  const route = useRoute();
  const { storage } = useServices();
  const isPhone = useIsPhone();
  const experiments = useActiveExperiments();
  const replaced = experiments.find((e) => e.screens?.[route.name])?.screens;
  const Screen = replaced?.[route.name] ?? SCREENS[route.name] ?? NotFound;
  const Focus = replaced?.focus ?? FocusMode;
  const Nav = experiments.find((e) => e.Nav)?.Nav ?? Sidebar;
  const { scroller, content, onScroll } = useScreenNavigation(route, isPhone);

  // The Today and workout screens exist only in the phone layout; wide windows show Home.
  const phoneOnlyOnWide = isPhoneOnly(route) && !isPhone;
  useEffect(() => {
    if (phoneOnlyOnWide) navigate({ name: 'home' });
  }, [phoneOnlyOnWide]);

  // Focus mode fills the window without the sidebar or the bottom navigation.
  if (route.name === 'focus') {
    return (
      <CompleteTaskProvider>
        <TaskPopupProvider>
          <EntryEditorProvider>
            <WorkoutSummaryProvider>
              <NotificationClicks />
              <AppSheets>
                <ShortcutProvider>
                  <div className={styles.fullWindow}>
                    <Focus />
                  </div>
                </ShortcutProvider>
              </AppSheets>
            </WorkoutSummaryProvider>
          </EntryEditorProvider>
        </TaskPopupProvider>
        <MessageHost />
      </CompleteTaskProvider>
    );
  }

  return (
    <CompleteTaskProvider>
      <TaskPopupProvider>
        <EntryEditorProvider>
          <WorkoutSummaryProvider>
            <NotificationClicks />
            <AppSheets>
              <ShortcutProvider>
                <div data-ui="shell" className={`${styles.shell} ${isPhone ? styles.phone : ''}`}>
                  {experiments.map(({ id, Layer }) => Layer && <Layer key={id} />)}
                  {!isPhone && <Nav current={sectionOf(route)} />}
                  <div ref={scroller} data-ui="main" className={styles.main} onScroll={onScroll}>
                    {storage === 'memory' && (
                      <p className={styles.banner} role="alert">
                        <TriangleAlert aria-hidden="true" />
                        This browser offers no storage for Orbit: data is not saved and is lost when the page is closed.
                      </p>
                    )}
                    <main ref={content} data-ui="content" data-screen={route.name} className={styles.content}>
                      <Suspense fallback={null}>
                        <Screen />
                      </Suspense>
                    </main>
                  </div>
                  {/* The task screen has its own action bar at the bottom. */}
                  {isPhone && route.name !== 'task' && <BottomNav current={sectionOf(route)} />}
                  {!isPhone && <ExperimentSwitcher />}
                  <MessageHost />
                </div>
              </ShortcutProvider>
            </AppSheets>
          </WorkoutSummaryProvider>
        </EntryEditorProvider>
      </TaskPopupProvider>
    </CompleteTaskProvider>
  );
}
