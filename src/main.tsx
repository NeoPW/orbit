import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './core/ui/theme.css';
import { startInputModality } from './core/ui/input-modality.ts';
import { watchKeyboardInset } from './core/ui/keyboard-inset.ts';
import './experiments/_core/combinations.css';
import { startExperiments } from './experiments/_core/store.ts';
import { AppRoot } from './app/AppRoot.tsx';

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');

startInputModality();
watchKeyboardInset();
startExperiments();

createRoot(root).render(
  <StrictMode>
    <AppRoot />
  </StrictMode>,
);
