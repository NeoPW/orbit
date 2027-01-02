import { Dock as DockIcon } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import { Dock } from './Dock.tsx';
import './dock.css';

const experiment: Experiment = {
  id: 'dock',
  area: 'navigation',
  name: 'Dock',
  description: 'No sidebar: a dock at the bottom with the running session on every screen',
  icon: DockIcon,
  Nav: Dock,
};

export default experiment;
