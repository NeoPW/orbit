import { Waves } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import { ImmersionScreen } from './ImmersionScreen.tsx';

const experiment: Experiment = {
  id: 'immersion',
  area: 'focus',
  name: 'Immersion',
  description: "The window takes the project's colour and fills up with the session's time",
  icon: Waves,
  screens: { focus: ImmersionScreen },
};

export default experiment;
