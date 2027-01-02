import { Telescope } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import { Sky } from './Sky.tsx';
import './observatory.css';

const experiment: Experiment = {
  id: 'observatory',
  area: 'look',
  name: 'Observatory',
  description: 'A Hubble photograph behind every destination, which also gives it its colour.',
  icon: Telescope,
  ground: '#05060b',
  Layer: Sky,
};

export default experiment;
