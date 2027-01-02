import { TextCursor } from 'lucide-react';
import type { Experiment } from '../_core/types.ts';
import './editor.css';

const editor: Experiment = {
  id: 'editor',
  area: 'look',
  name: 'Editor',
  description: 'One typeface on one dark ground: alignment, weight and five quiet tones instead of boxes',
  icon: TextCursor,
  ground: '#24272c',
};

export default editor;
