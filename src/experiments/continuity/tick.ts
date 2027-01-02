/** As long as the answer in continuity.css takes, and a little more. */
const TICK_MS = 320;

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function tick(element: HTMLElement) {
  if (still()) return;
  element.dataset.ticked = '';
  window.setTimeout(() => delete element.dataset.ticked, TICK_MS);
}

/** Answers a completed task and a checked habit: marks the control with `data-ticked` for a moment. */
export function startTicks(): () => void {
  // A task's checkbox is never checked itself: the row leaves. React takes the check back right after the click, so the
  // tick is shown from the click on.
  function onClick(event: Event) {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox' || !input.checked) return;
    if (input.labels?.[0] && input.nextElementSibling?.querySelector('svg')) tick(input.labels[0]);
  }
  // A habit is a toggle button; its state changes by click and by keyboard shortcut.
  const habits = new MutationObserver((changes) => {
    for (const { target, oldValue } of changes) {
      if (!(target instanceof HTMLButtonElement) || oldValue !== 'false' || target.ariaPressed !== 'true') continue;
      if (target.querySelector(':scope > [aria-hidden] > svg')) tick(target);
    }
  });
  const main = document.querySelector('[data-ui="main"]');
  if (main) habits.observe(main, { subtree: true, attributeFilter: ['aria-pressed'], attributeOldValue: true });
  window.addEventListener('click', onClick, true);
  return () => {
    habits.disconnect();
    window.removeEventListener('click', onClick, true);
  };
}
