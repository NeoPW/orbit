import { Waypoints } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import './continuity.css';
import { ContinuityLayer } from './ContinuityLayer.tsx';

const experiment: Experiment = {
  id: 'continuity',
  area: 'motion',
  name: 'Continuity',
  description: 'Projects and goals grow into their page, screens move the way the navigation does',
  icon: Waypoints,
  Layer: ContinuityLayer,
};

export default experiment;
