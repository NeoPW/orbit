import { BookOpenText } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import './paper.css';

const paper: Experiment = {
  id: 'paper',
  area: 'look',
  name: 'Paper',
  description: 'A light paper planner: serif headings, ink and ruled lines instead of boxes',
  icon: BookOpenText,
  ground: '#f7f8fa',
};

export default paper;
