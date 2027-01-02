import { useState, type CSSProperties, type FocusEvent, type PointerEvent } from 'react';
import styles from './AtlasNav.module.css';

interface Tip {
  text: string;
  style: CSSProperties;
}

/**
 * Tooltips for everything below an element with `data-tip`, shown on hover and keyboard focus. They are placed on the
 * window, because the scrolling map would cut them off: to the right of a rail, else below the control.
 */
export function useTip(beside: boolean) {
  const [tip, setTip] = useState<Tip | null>(null);

  function show(target: EventTarget) {
    const owner = (target as Element).closest<HTMLElement>('[data-tip]');
    if (!owner) return setTip(null);
    const box = owner.getBoundingClientRect();
    const style = beside ? { left: box.right + 8, top: box.top + box.height / 2, translate: '0 -50%' } : { left: box.left, top: box.bottom + 6 };
    setTip({ text: owner.dataset.tip ?? '', style });
  }
  const hide = () => setTip(null);

  return {
    handlers: {
      onPointerOver: (event: PointerEvent) => event.pointerType !== 'touch' && show(event.target),
      onPointerLeave: hide,
      onFocus: (event: FocusEvent) => event.target.matches(':focus-visible') && show(event.target),
      onBlur: hide,
      onClick: hide,
      onScrollCapture: hide,
    },
    tip: tip && (
      <span key={tip.text} className={styles.tip} style={tip.style} aria-hidden="true">
        {tip.text}
      </span>
    ),
  };
}
