# Tasks

- [ ] 1 Write the delta specs in `specs/<capability>/spec.md` for the capabilities in the proposal; `openspec validate phone-workout-builder --strict` passes
- [ ] 2 `src/features/workouts/ui/PickExercisesSheet.tsx`: search, multiple choice, "New exercise" through `ExerciseSheet`
- [ ] 3 `WorkoutSheet.tsx`: uses it; drag handles through `useRowDrag`, supersets keep their meaning after a move; bodyweight exercises work like the others
- [ ] 4 `npm run typecheck`, `npx eslint <changed files>` and the affected Vitest tests pass
- [ ] 5 Checked on the Android emulator (done by the orchestrator)
