import { vibrateTouch } from '../../platform/notify.ts';

/** Short vibrations that answer a touch on Android; silent everywhere else and where vibrating fails. */
function pulse(ms: number): void {
  void vibrateTouch(ms).catch(() => {});
}

/** A light tick: something was checked. */
export function tapFeedback(): void {
  pulse(10);
}

/** Something was completed. */
export function successFeedback(): void {
  pulse(20);
}

/** A long press was recognised. */
export function longPressFeedback(): void {
  pulse(15);
}
