import { PanelsTopLeft } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import './workbench.css';

const workbench: Experiment = {
  id: 'workbench',
  area: 'look',
  name: 'Workbench',
  description: 'Flush panes in neutral greys, like the window of an IDE',
  icon: PanelsTopLeft,
  ground: '#1f2024',
};

export default workbench;
