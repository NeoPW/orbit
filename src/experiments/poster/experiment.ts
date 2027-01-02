import { Square } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import './poster.css';

const poster: Experiment = {
  id: 'poster',
  area: 'look',
  name: 'Poster',
  description: 'Projects and goals as solid blocks of their colour; everything else stays quiet.',
  icon: Square,
  ground: '#161615',
};

export default poster;
