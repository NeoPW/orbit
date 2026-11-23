import { describe, expect, it } from 'vitest';
import { dropMarker, homeDrop, type DropRow } from './home-drop.ts';

const row = (id: string, projectId: string | null = null): DropRow => ({ id, projectId });
// To do: a standalone task, then P's next step A. Below: P's B, C, then Q's D.
const todo = [row('tax'), row('A', 'P')];
const more = [row('B', 'P'), row('C', 'P'), row('D', 'Q')];

describe('homeDrop', () => {
  it('reorders To do', () => {
    expect(homeDrop('A', todo, more, { zone: 'todo', index: 0 })).toEqual({ kind: 'todo', index: 0 });
  });

  it('leaves a To do task dropped at its own place', () => {
    expect(homeDrop('A', todo, more, { zone: 'todo', index: 1 })).toBeNull();
  });

  it('moves a more task into To do at the drop position', () => {
    expect(homeDrop('D', todo, more, { zone: 'todo', index: 1 })).toEqual({ kind: 'into', index: 1 });
  });

  it('moves a next step into its project group at the drop position', () => {
    expect(homeDrop('A', todo, more, { zone: 'more', index: 1 })).toEqual({ kind: 'out', index: 1 });
  });

  it('puts a next step dropped next to another project at the top of its group', () => {
    expect(homeDrop('A', todo, more, { zone: 'more', index: 3 })).toEqual({ kind: 'out', index: 0 });
  });

  it('takes a next step of a project without a group to the top', () => {
    expect(homeDrop('E', [row('E', 'R')], more, { zone: 'more', index: 2 })).toEqual({ kind: 'out', index: 0 });
  });

  it('keeps a standalone task in To do', () => {
    expect(homeDrop('tax', todo, more, { zone: 'more', index: 0 })).toBeNull();
  });

  it('reorders within a project group', () => {
    expect(homeDrop('C', todo, more, { zone: 'more', index: 0 })).toEqual({ kind: 'within', index: 0 });
  });

  it('leaves a more task dropped at its own place', () => {
    expect(homeDrop('C', todo, more, { zone: 'more', index: 1 })).toBeNull();
  });

  it("leaves a task dropped in another project's group where it was", () => {
    expect(homeDrop('B', todo, more, { zone: 'more', index: 2 })).toBeNull();
    expect(homeDrop('D', todo, more, { zone: 'more', index: 0 })).toBeNull();
  });
});

describe('dropMarker', () => {
  it('marks the To do row the task lands before', () => {
    expect(dropMarker('D', todo, more, { kind: 'into', index: 1 })).toEqual({ id: 'A', side: 'before' });
  });

  it('marks the last row of the project group for a drop at its end', () => {
    expect(dropMarker('A', todo, more, { kind: 'out', index: 2 })).toEqual({ id: 'C', side: 'after' });
  });

  it('marks nothing for a project whose group is not shown', () => {
    expect(dropMarker('E', [row('E', 'R')], more, { kind: 'out', index: 0 })).toBeNull();
  });
});
