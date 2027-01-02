import { Waypoints } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import { AtlasNav } from './AtlasNav.tsx';

export default {
  id: 'atlas',
  area: 'navigation',
  name: 'Atlas',
  description: 'The sidebar is a live map of your goals and projects',
  icon: Waypoints,
  Nav: AtlasNav,
} satisfies Experiment;
