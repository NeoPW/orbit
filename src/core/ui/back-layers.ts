import { useEffect, useRef } from 'react';

// Everything open over a screen (sheets, menus, dialogs, pickers) registers here, so the phone's Back closes the
// topmost one before it leaves the screen (see openspec mobile-layout, "Back on the phone").

interface Layer {
  close: () => void;
}

const layers: Layer[] = [];

/** Registers an open layer on top of the others. Returns the function that takes it away again. */
export function pushBackLayer(close: () => void): () => void {
  const layer: Layer = { close };
  layers.push(layer);
  return () => {
    const at = layers.indexOf(layer);
    if (at >= 0) layers.splice(at, 1);
  };
}

/** Asks the topmost layer to close; false when nothing is open. A layer may stay open, for example to ask about unsaved changes. */
export function closeTopLayer(): boolean {
  const top = layers.at(-1);
  if (!top) return false;
  top.close();
  return true;
}

/** Makes Back call `onClose` while `open`; the latest `onClose` is used. */
export function useBackLayer(open: boolean, onClose: () => void): void {
  const latest = useRef(onClose);
  useEffect(() => {
    latest.current = onClose;
  });
  useEffect(() => (open ? pushBackLayer(() => latest.current()) : undefined), [open]);
}
