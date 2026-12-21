import { useCallback, useRef } from 'react';

import classNames from 'classnames';

import { Search } from '@/mastodon/components/search';
import { ComposePanel } from '@/mastodon/features/compose/panel';
import { ComposeButton } from '@/mastodon/features/compose/trigger';
import { NavigationPanel } from '@/mastodon/features/navigation_panel';
import { FooterLinks } from '@/mastodon/features/navigation_panel/footer_links';
import { MobileNavigation } from '@/mastodon/features/navigation_panel/mobile_nav';
import { useScrollSensor } from '@/mastodon/hooks/useScrollSensor';
import { useStorageState } from '@/mastodon/hooks/useStorage';
import { useIdentity } from '@/mastodon/identity_context';
import { selectComposerIsChanged } from '@/mastodon/reducers/slices/composer';
import { useAppSelector } from '@/mastodon/store';
import { Footer } from 'mastodon/features/custom_homepage/components/footer';

import { useBreakpoint } from '../../hooks/useBreakpoint';

import { MultiColumnContent } from './multi_column_content';
import classes from './styles.module.scss';
import multiColClasses from './styles_multi_column.module.scss';

export const ColumnsArea: React.FC<{
  singleColumn?: boolean;
  minimalShell?: boolean;
  children: React.ReactElement | React.ReactElement[];
  ref?: React.Ref<HTMLDivElement>;
}> = ({ children, minimalShell, singleColumn, ref }) => {
  const isMobile = useBreakpoint('openable');
  const isBelowRightColumn = useBreakpoint('rightColumn');
  const withRightColumn = !isMobile && !isBelowRightColumn;
  const hasMobileMenu = useBreakpoint('mobileMenu');

  const { accountId } = useIdentity();
  const shouldFocusToggleButtonRef = useRef(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useStorageState<boolean>(
    `navigation-sidebar-collapsed${singleColumn ? '' : '-multi-column'}`,
    singleColumn ? false : true,
    { prefix: accountId },
  );
  const toggleIsCollapsed = useCallback(() => {
    shouldFocusToggleButtonRef.current = true;
    setIsSidebarCollapsed(!isSidebarCollapsed);
  }, [isSidebarCollapsed, setIsSidebarCollapsed]);

  const multiColScrollSensor = useScrollSensor();

  // Whippy Edition: in the single-column layout the composer is no popup.
  // With the right-hand column it always shows there, under the search field;
  // without it, it opens in the sidebar, which expands if it was collapsed.
  // A draft begun in the right-hand column never opens the composer, so the
  // sidebar also opens it for a draft when the window narrows; it can only be
  // closed by discarding the draft, which clears it. Phones and the
  // multi-column layout keep the popup. "Phones" means the widths where the
  // bottom navigation bar replaces the sidebar, not the wider `openable` one.
  const isComposerOpen = useAppSelector(
    (state) => state.composer.displayState !== 'hidden',
  );
  const isComposerChanged = useAppSelector(selectComposerIsChanged);
  const isSidebarComposerOpen =
    !hasMobileMenu && !withRightColumn && (isComposerOpen || isComposerChanged);
  const isSingleColumnSidebarCollapsed =
    isSidebarCollapsed && !isSidebarComposerOpen;

  if (minimalShell) {
    return (
      <div ref={ref} className={classNames(classes.root, classes.rootMinimal)}>
        {isMobile && <MobileNavigation />}
        <div className={classes.main}>
          <div>{children}</div>

          <Footer />
        </div>
      </div>
    );
  }

  if (singleColumn) {
    return (
      <div
        ref={ref}
        className={classes.root}
        data-collapsed={isSingleColumnSidebarCollapsed}
      >
        <div className={classes.navigationWrapper}>
          <NavigationPanel
            collapsed={isSingleColumnSidebarCollapsed}
            onToggleCollapsed={toggleIsCollapsed}
            shouldFocusToggleButtonRef={shouldFocusToggleButtonRef}
            withRightColumn={withRightColumn}
            composer={isSidebarComposerOpen ? <ComposePanel /> : undefined}
          />
        </div>
        {isMobile && <MobileNavigation />}

        <main className={classes.main}>{children}</main>

        {/* Whippy Edition: the search field and the server links in a
            right-hand column, as in the 4.x layout. On narrower screens they
            go back into the sidebar. */}
        {withRightColumn && (
          <aside className={classes.sidebar}>
            <Search singleColumn context='sidebar' />
            <ComposePanel permanent className={classes.sidebarComposer} />
            <footer className={classes.sidebarFooter}>
              <FooterLinks />
            </footer>
          </aside>
        )}
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={multiColClasses.root}
      data-collapsed={isSidebarCollapsed}
    >
      <div
        className={multiColClasses.navigationWrapper}
        data-is-scrolled={!multiColScrollSensor.isInViewport}
      >
        <NavigationPanel
          multiColumn
          collapsed={isSidebarCollapsed}
          onToggleCollapsed={toggleIsCollapsed}
          shouldFocusToggleButtonRef={shouldFocusToggleButtonRef}
        />
      </div>
      <ComposeButton />
      <main className={multiColClasses.main}>
        {multiColScrollSensor.sensor}
        <MultiColumnContent>{children}</MultiColumnContent>
      </main>
    </div>
  );
};
