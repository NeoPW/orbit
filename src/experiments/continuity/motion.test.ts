import { describe, expect, it } from 'vitest';
import type { Route } from '../../core/routing/routes.ts';
import { directionOf, isSeen, morphKeys, moveOf, titleStart } from './motion.ts';

const home: Route = { name: 'home' };
const plan: Route = { name: 'plan' };
const stats: Route = { name: 'stats' };
const project: Route = { name: 'project', id: 'p' };
const goal: Route = { name: 'goal', id: 'g' };
const at = (route: Route, index = 0) => ({ route, index });

describe('moveOf', () => {
  it('opens, leaves and crosses', () => {
    expect(moveOf(at(home), at(plan, 1))).toBe('across');
    expect(moveOf(at(home), at(project, 1))).toBe('in');
    expect(moveOf(at(project, 1), at(home))).toBe('out');
    expect(moveOf(at(goal, 1), at(project, 2))).toBe('in');
    expect(moveOf(at(project, 2), at(goal, 1))).toBe('out');
  });

  it('leaves a project for its own section, and crosses to another one', () => {
    expect(moveOf(at(project, 1), at(plan, 2))).toBe('out');
    expect(moveOf(at(project, 1), at(stats, 2))).toBe('across');
  });

  it('stays still within a screen and around focus mode', () => {
    expect(moveOf(at(stats), at({ name: 'stats', period: '2026' }, 1))).toBe('none');
    expect(moveOf(at(home), at({ name: 'focus' }, 1))).toBe('none');
    expect(moveOf(at(project), at({ name: 'project', id: 'q' }, 1))).toBe('fade');
  });
});

it('follows what is opened, and on the way out what is left', () => {
  expect(morphKeys(home, project, 'in')).toEqual(['project:p']);
  expect(morphKeys(goal, project, 'in')).toEqual(['project:p', 'goal:g']);
  expect(morphKeys(project, goal, 'out')).toEqual(['project:p', 'goal:g']);
  expect(morphKeys(home, plan, 'across')).toEqual([]);
});

describe('directionOf', () => {
  it('follows the navigation as drawn', () => {
    expect(directionOf('across', home, plan, { x: 10, y: 50 }, { x: 10, y: 90 })).toEqual({ x: 0, y: 1 });
    expect(directionOf('across', plan, home, { x: 90, y: 700 }, { x: 40, y: 700 })).toEqual({ x: -1, y: 0 });
  });

  it('falls back to the order of the destinations', () => {
    expect(directionOf('across', stats, plan)).toEqual({ x: 0, y: -1 });
    expect(directionOf('across', project, stats)).toEqual({ x: 0, y: 1 });
  });
});

it('only follows what is on screen', () => {
  const view = { x: 220, y: 0, width: 1000, height: 800 };
  expect(isSeen({ x: 300, y: 700, width: 400, height: 300 }, view)).toBe(true);
  expect(isSeen({ x: 300, y: 790, width: 400, height: 300 }, view)).toBe(false);
  expect(isSeen({ x: 300, y: 100, width: 0, height: 0 }, view)).toBe(false);
});

it('draws the new title over the old one', () => {
  const small = { offset: { x: 14, y: 2 }, fontSize: 15, lines: 1 };
  const large = { offset: { x: 0, y: 0 }, fontSize: 30, lines: 1 };
  expect(titleStart(small, large)).toEqual({ scale: 0.5, x: 14, y: 2 });
  expect(titleStart(small, { ...large, lines: 2 })).toBeNull();
});
