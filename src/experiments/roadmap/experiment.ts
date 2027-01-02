import { ChartGantt } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import './roadmap.css';
import { RoadmapScreen } from './RoadmapScreen.tsx';

const roadmap: Experiment = {
  id: 'roadmap',
  area: 'plan',
  name: 'Roadmap',
  description: 'Goals, projects and deadlines on one calendar axis, so pace and collisions are visible at a glance.',
  icon: ChartGantt,
  screens: { plan: RoadmapScreen },
};

export default roadmap;
