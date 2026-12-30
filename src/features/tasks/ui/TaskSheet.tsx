import { useState } from 'react';
import { useServices } from '../../../app/services.ts';
import { ConfirmDialog } from '../../../core/ui/components/ConfirmDialog.tsx';
import { DateField } from '../../../core/ui/components/DateField.tsx';
import { Select, type SelectGroup, type SelectOption } from '../../../core/ui/components/Select.tsx';
import { Sheet } from '../../../core/ui/components/Sheet.tsx';
import { TextArea, TextField } from '../../../core/ui/components/TextField.tsx';
import { SuggestionField } from '../../../core/ui/components/SuggestionField.tsx';
import { createTask, deleteTask, updateTask, type Task } from '../data/tasks-repository.ts';
import { parseNewTaskTitle } from '../domain/tasks.ts';
import { projectSuggestions, useTaskOptions } from './task-options.ts';

export interface TaskSheetProps {
  /** The task to edit; a new task without it. */
  task?: Task;
  /** Preselected assignment of a new task. */
  projectId?: string | null;
  goalId?: string | null;
  /** What was already entered for a new task (the phone's quick add). */
  initial?: { title: string; dueDate: string | null; assignment: string };
  /** Called with the new task's id after creating. */
  onCreated?: (id: string) => void;
  /** Called after the task was deleted from the sheet (the sheet is then closed too). */
  onDeleted?: () => void;
  onClose: () => void;
}

const clock = () => new Date();

export function TaskSheet({ task, projectId, goalId, initial, onCreated, onDeleted, onClose }: TaskSheetProps) {
  const { db } = useServices();
  const initialProject = task ? task.projectId : (projectId ?? null);
  const initialGoal = task ? task.goalId : (goalId ?? null);
  const [title, setTitle] = useState(task?.title ?? initial?.title ?? '');
  const [notes, setNotes] = useState(task?.notes ?? '');
  const [dueDate, setDueDate] = useState<string | null>(task?.dueDate ?? initial?.dueDate ?? null);
  const [dateValid, setDateValid] = useState(true);
  const [assignment, setAssignment] = useState(
    initial?.assignment ?? (initialProject ? `project:${initialProject}` : initialGoal ? `goal:${initialGoal}` : ''),
  );
  const [error, setError] = useState<string | undefined>();
  const [confirming, setConfirming] = useState(false);
  const options = useTaskOptions(initialProject, initialGoal);

  const assignmentOptions: (SelectOption | SelectGroup)[] = [{ value: '', label: 'Standalone' }];
  if (options?.projects.length) assignmentOptions.push({ group: 'Projects', options: options.projects });
  if (options?.goals.length) assignmentOptions.push({ group: 'Goals', options: options.goals });

  const suggestions = task
    ? []
    : projectSuggestions(title, options?.active ?? [], (id, rest) => {
        setTitle(rest);
        setAssignment(`project:${id}`);
        setError(undefined);
      });

  async function save() {
    let saveTitle = title;
    let saveAssignment = assignment;
    if (!task) {
      const parsed = parseNewTaskTitle(title, options?.active ?? []);
      if ('error' in parsed) {
        setError(parsed.error);
        return;
      }
      saveTitle = parsed.title;
      if (parsed.projectId) saveAssignment = `project:${parsed.projectId}`;
    }
    if (saveTitle.trim() === '') {
      setError('Enter a title');
      return;
    }
    if (!dateValid) return;
    const [kind, id] = saveAssignment.split(':');
    const input = {
      title: saveTitle,
      notes,
      dueDate,
      projectId: kind === 'project' ? id! : null,
      goalId: kind === 'goal' ? id! : null,
    };
    if (task) await updateTask(db, clock, task.id, input);
    else {
      const newId = await createTask(db, clock, input);
      onCreated?.(newId);
    }
    onClose();
  }

  return (
    <>
      <Sheet
        title={task ? 'Edit task' : 'New task'}
        onClose={onClose}
        onSave={() => void save()}
        saveDisabled={!dateValid}
        dirty={initial !== undefined && title.trim() !== ''}
        onDelete={task ? () => setConfirming(true) : undefined}
      >
        {task ? (
          <TextField
            label="Title"
            value={title}
            error={error}
            onChange={(event) => {
              setTitle(event.target.value);
              setError(undefined);
            }}
          />
        ) : (
          <SuggestionField
            label="Title"
            value={title}
            error={error}
            suggestions={suggestions}
            onChange={(value) => {
              setTitle(value);
              setError(undefined);
            }}
          />
        )}
        <TextArea label="Notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
        <DateField label="Due date" value={dueDate} onChange={setDueDate} onValidity={setDateValid} />
        <Select label="Assigned to" value={assignment} onChange={setAssignment} options={assignmentOptions} />
      </Sheet>
      {confirming && task && (
        <ConfirmDialog
          title="Delete task"
          text={`Delete "${task.title}"? Work already logged on it stays.`}
          confirmLabel="Delete"
          danger
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            void deleteTask(db, clock, task.id).then(() => {
              onDeleted?.();
              onClose();
            });
          }}
        />
      )}
    </>
  );
}
