import { useSyncExternalStore } from 'react';

export const BREAKPOINTS = {
  narrow: 479, // Device width under which horizontal space is constrained
  openable: 889, // Device width at which the sidebar becomes an openable hamburger menu (must match .ui__navigation-bar's visibility cutoff in components.scss)
  // Whippy Edition: up to this width the bottom navigation bar, which holds
  // the popup composer, is shown and the sidebar is not ($mobile-menu-breakpoint
  // in styles/mastodon/_variables.scss and navigation_panel/mobile_nav.module.scss).
  // Between this and `openable` the sidebar is still on screen.
  mobileMenu: 760,
  full: 1174, // Device width at which all 3 columns can be displayed
  // Whippy Edition: below this the search field and server links move from
  // the right-hand column into the sidebar (columns_area/styles.module.scss)
  rightColumn: 1199,
};

type Breakpoint = keyof typeof BREAKPOINTS;

export const useBreakpoint = (breakpoint: Breakpoint) => {
  const query = `(max-width: ${BREAKPOINTS[breakpoint]}px)`;

  const isMatching = useSyncExternalStore(
    (callback) => {
      const mediaWatcher = window.matchMedia(query);

      mediaWatcher.addEventListener('change', callback);

      return () => {
        mediaWatcher.removeEventListener('change', callback);
      };
    },
    () => window.matchMedia(query).matches,
  );

  return isMatching;
};

interface WithBreakpointType {
  matchesBreakpoint: boolean;
}

export function withBreakpoint<P>(
  Component: React.ComponentType<P & WithBreakpointType>,
  breakpoint: Breakpoint = 'full',
) {
  const displayName = `withMobileLayout(${Component.displayName ?? Component.name})`;

  const ComponentWithBreakpoint = (props: P) => {
    const matchesBreakpoint = useBreakpoint(breakpoint);

    return <Component matchesBreakpoint={matchesBreakpoint} {...props} />;
  };

  ComponentWithBreakpoint.displayName = displayName;

  return ComponentWithBreakpoint;
}
