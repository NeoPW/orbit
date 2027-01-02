import { useCallback, useState, type ReactNode } from 'react';
import { useServices } from '../../../app/services.ts';
import { ConfirmDialog } from '../../../core/ui/components/ConfirmDialog.tsx';
import { useMessages } from '../../../core/ui/messages/MessageProvider.tsx';
import { useIsPhone } from '../../../core/ui/useIsPhone.ts';
import { applyNextStepChoice, type NextStepChoice } from '../../tasks/data/tasks-repository.ts';
import { usePromptNextStep } from '../../tasks/ui/useCompleteTask.ts';
import { completeTimer, discardTimer, endTimer, pauseTimer, resumeTimer } from '../data/timer-repository.ts';
import { nextStepPromptAfterStop, type TimerView } from '../data/timer-view.ts';
import { workedMs } from '../domain/timer.ts';
import { CompleteDialog } from './CompleteDialog.tsx';
import { PhoneCompleteSheet } from './PhoneCompleteSheet.tsx';

const clock = () => new Date();

export interface SessionActions {
  /** Logs the running stretch and pauses, without a dialog. */
  pause: () => void;
  resume: () => void;
  askComplete: () => void;
  /** Logs the running stretch and ends the session without completing the task, without a dialog. */
  end: () => void;
  /** Discards at once while paused; asks first while running (the running stretch is lost). */
  askDiscard: () => void;
  /** The dialogs; render them once next to the buttons. */
  dialogs: ReactNode;
}

/**
 * Pause, resume and End (no dialog), Complete (with "What did you get done?", then "Work logged" and, when it applies, the
 * next-step prompt) and Discard of the focus session. `onEnded` runs after Complete, End or Discard, for example to close focus mode.
 */
export function useSessionActions(view: TimerView, onEnded?: () => void): SessionActions {
  const { db } = useServices();
  const messages = useMessages();
  const promptNextStep = usePromptNextStep();
  const isPhone = useIsPhone();
  const [dialog, setDialog] = useState<'complete' | 'discard' | null>(null);
  const paused = view.timer.pausedAt !== null;

  const complete = useCallback(
    async (note: string, markDone: boolean, next?: NextStepChoice) => {
      await completeTimer(db, clock, note, { markHabitDone: markDone });
      // After completing, so a task that was the project's last next step is done by now.
      const prompt = await nextStepPromptAfterStop(db, view.timer);
      // The phone's sheet has asked already, so its answer is applied before it closes.
      if (prompt && next) await applyNextStepChoice(db, clock, prompt.projectId, next);
      setDialog(null);
      onEnded?.();
      messages.show({ text: 'Work logged' });
      if (prompt && !next) await promptNextStep(prompt);
    },
    [db, messages, onEnded, promptNextStep, view.timer],
  );

  const end = useCallback(async () => {
    const logged = await endTimer(db, clock);
    if (logged === null) return;
    onEnded?.();
    messages.show({ text: logged ? 'Work logged' : 'Session ended' });
  }, [db, messages, onEnded]);

  const discard = useCallback(async () => {
    await discardTimer(db, clock);
    setDialog(null);
    onEnded?.();
  }, [db, onEnded]);

  return {
    pause: () => void pauseTimer(db, clock),
    resume: () => void resumeTimer(db, clock),
    askComplete: () => setDialog('complete'),
    end: () => void end(),
    askDiscard: () => (paused ? void discard() : setDialog('discard')),
    dialogs: (
      <>
        {dialog === 'complete' && isPhone && (
          <PhoneCompleteSheet
            timer={view.timer}
            title={view.title}
            workedMs={workedMs(view.timer, clock())}
            offerMarkDone={view.habit !== null && !view.habit.checkedToday}
            onComplete={(note, markDone, next) => void complete(note, markDone, next)}
            onCancel={() => setDialog(null)}
          />
        )}
        {dialog === 'complete' && !isPhone && (
          <CompleteDialog
            title={view.title}
            workedMs={workedMs(view.timer, clock())}
            offerMarkDone={view.habit !== null && !view.habit.checkedToday}
            onComplete={(note, markDone) => void complete(note, markDone)}
            onCancel={() => setDialog(null)}
          />
        )}
        {dialog === 'discard' && (
          <ConfirmDialog
            title="Discard this stretch"
            text="The time since you last started or resumed is not logged. Earlier stretches stay."
            confirmLabel="Discard"
            danger
            onCancel={() => setDialog(null)}
            onConfirm={() => void discard()}
          />
        )}
      </>
    ),
  };
}
