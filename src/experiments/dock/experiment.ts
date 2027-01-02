import { PanelLeftDashed } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import { Dock } from './Dock.tsx';
import './dock.css';

const experiment: Experiment = {
  id: 'dock',
  area: 'navigation',
  name: 'Dock',
  description: 'A slim dock at the left with the running session on every screen',
  icon: PanelLeftDashed,
  Nav: Dock,
};

export default experiment;
