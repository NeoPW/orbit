import { Orbit } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import { DialHome } from './DialHome.tsx';

const dial: Experiment = {
  id: 'dial',
  area: 'home',
  name: 'Dial',
  description: 'The day as one orbit: work, habits and now around what you focus on.',
  icon: Orbit,
  screens: { home: DialHome },
};

export default dial;
