import type { MouseEvent } from 'react';
import { pathOf, type Route } from '../../core/routing/routes.ts';
import { navigate } from '../../core/routing/useRoute.ts';

/** Props of a link inside the app; modified clicks (new tab or window) stay with the browser. */
export function linkTo(route: Route) {
  return {
    href: pathOf(route),
    onClick(event: MouseEvent<HTMLAnchorElement>) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(route);
    },
  };
}
