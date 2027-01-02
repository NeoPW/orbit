import { Sunrise } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import { DaybreakHome } from './DaybreakHome.tsx';
import './daybreak.css';

const experiment: Experiment = {
  id: 'daybreak',
  area: 'home',
  name: 'Day line',
  description: 'The whole day as one line across the top, and one answer to “what now?” below it.',
  icon: Sunrise,
  screens: { home: DaybreakHome },
};

export default experiment;
