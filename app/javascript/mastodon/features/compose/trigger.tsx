import {
  addTransitionType,
  startTransition,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  ViewTransition,
} from 'react';

import { FormattedMessage } from 'react-intl';

import classNames from 'classnames';
import { useRouteMatch } from 'react-router';

import { PenNibIcon, ReadCvLogoIcon } from '@phosphor-icons/react';

import type { IconButtonProps } from '@/mastodon/components/button';
import { IconButton } from '@/mastodon/components/button';
import { useBodyScrollLock } from '@/mastodon/hooks/useBodyScrollLock';
import { useCloseOnHistoryBack } from '@/mastodon/hooks/useCloseOnHistoryBack';
import { useConfirmBeforePageClose } from '@/mastodon/hooks/useConfirmBeforePageClose';
import { useViewportSize } from '@/mastodon/hooks/useViewportSize';
import { useIdentity } from '@/mastodon/identity_context';
import {
  closeOrMinimizeComposer,
  minimizeComposerToggle,
  openNewComposer,
  selectComposerIsChanged,
  showComposer,
} from '@/mastodon/reducers/slices/composer';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';
import { invokeVirtualIosKeyboard } from '@/mastodon/utils/invoke_virtual_ios_keyboard';
import { includeMultiColumnPaths } from '@/mastodon/utils/react_router';

import { BREAKPOINTS, useBreakpoint } from '../ui/hooks/useBreakpoint';

import { ComposeFormHeader } from './components/header';
import { ComposeForm } from './form';
import classes from './trigger.module.scss';

const NARROW_HEIGHT = 500;

// Whippy Edition: about what a phone on its side has left above the keyboard,
// too little to pin the composer's header and footer.
const SHORT_HEIGHT = 300;

const MINIMIZE: Keyframe[] = [
  { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0 },
  { opacity: 1, offset: 0.7 },
  { transform: 'translate(25%, 25%) scale(0.5)', opacity: 0, offset: 1 },
];

const EXPAND: Keyframe[] = [
  { transform: 'translate(0, 0) scale(1)', opacity: 1, offset: 0 },
  { opacity: 1, offset: 0.7 },
  { transform: 'translate(-50%, -50%) scale(2)', opacity: 0, offset: 1 },
];

const disableAnimation =
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  document.documentElement.classList.contains('reduce-motion');

export const ComposeButton: React.FC<{
  /**
   * Render the button in regular document flow instead of fixed positioning for mobile layout
   */
  inline?: boolean;
}> = ({ inline = false }) => {
  const displayState = useAppSelector((state) => state.composer.displayState);
  const isMobile = useBreakpoint('openable');
  const hasMobileMenu = useBreakpoint('mobileMenu');
  const isComposerChanged = useAppSelector(selectComposerIsChanged);

  const hasMobileFloatingActionButton = useHasMobileFloatingActionButton({
    isMobile,
  });

  const viewport = useViewportSize();

  const dispatch = useAppDispatch();
  const handleComposerOpen: React.MouseEventHandler<HTMLButtonElement> =
    useCallback(() => {
      dispatch(openNewComposer({ type: 'post' }));
    }, [dispatch]);

  // Whippy Edition: a draft begun in the sidebar or right-hand column leaves
  // the composer 'hidden', so when the window narrows to the phone layout the
  // draft would fold away behind the New Post button. Open it instead, once,
  // when this layout is entered; a composer the user minimised or closed here
  // keeps its state.
  const hadMobileMenuRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (
      inline &&
      hasMobileMenu &&
      hadMobileMenuRef.current !== true &&
      displayState === 'hidden' &&
      isComposerChanged
    ) {
      dispatch(showComposer());
    }
    hadMobileMenuRef.current = hasMobileMenu;
    // Only entering the phone layout should open it, not later changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMobileMenu]);

  const handleDraftOpen = useCallback(() => {
    // Whippy Edition: the text field only appears once the transition is over,
    // too late for iOS to bring up the keyboard for it.
    invokeVirtualIosKeyboard();
    dispatch(minimizeComposerToggle());
  }, [dispatch]);

  // Sync minimized React state to Redux, as it's required for ViewTransitions.
  const isShowing = displayState === 'showing';
  const [isMinimized, setMinimized] = useState(displayState === 'minimized');
  if (displayState === 'hidden' && isMinimized) {
    setMinimized(false);
  } else if (
    // When animation is disabled, just change state without the transition.
    disableAnimation &&
    isMinimized !== (displayState === 'minimized')
  ) {
    setMinimized(displayState === 'minimized');
  }

  // Update the state in a transition when it changes.
  useEffect(() => {
    if (disableAnimation) {
      return;
    }

    if (isMinimized !== (displayState === 'minimized')) {
      startTransition(() => {
        addTransitionType(
          displayState === 'showing' ? 'composer-expand' : 'composer-minimize',
        );
        setMinimized(!isMinimized);
      });
    }
  }, [displayState, isMinimized]);

  // Set the correct animation.
  const handleViewTransitionUpdate: NonNullable<
    React.ViewTransitionProps['onUpdate']
  > = useCallback(
    (instance) => {
      const animation = document.documentElement.animate(
        isMinimized ? MINIMIZE : EXPAND,
        {
          duration: 100,
          easing: 'ease-out',
          pseudoElement: `::view-transition-old(${instance.name})`,
        },
      );
      return () => {
        animation.cancel();
      };
    },
    [isMinimized],
  );

  const handleMinimizedTextClick: React.MouseEventHandler<HTMLDivElement> =
    useCallback(
      (event) => {
        if (
          isMinimized &&
          event.target instanceof HTMLElement &&
          !event.target.closest('button')
        ) {
          dispatch(minimizeComposerToggle());
        }
      },
      [dispatch, isMinimized],
    );

  useConfirmBeforePageClose(isComposerChanged && displayState !== 'hidden');
  // Whippy Edition: see the `inline && !hasMobileMenu` check below.
  const isPopupShowing = isShowing && (!inline || hasMobileMenu);
  useBodyScrollLock(isPopupShowing);

  const rootRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const nodes = rootRef.current?.parentElement?.childNodes;
    if (!nodes) {
      return;
    }

    let inert = false;
    if (isPopupShowing) {
      inert = true;
    }

    for (const node of nodes) {
      if (
        node !== rootRef.current &&
        node instanceof HTMLElement &&
        !node.dataset.noInert
      ) {
        node.inert = inert;
      }
    }

    return () => {
      for (const node of nodes) {
        if (node instanceof HTMLElement) {
          node.inert = false;
        }
      }
    };
  }, [isPopupShowing]);

  const handleOverlayClick = useCallback(() => {
    dispatch(closeOrMinimizeComposer());
  }, [dispatch]);

  // Whippy Edition: on a phone the composer looks like a page of its own, so
  // going back puts it away rather than leaving the page behind it.
  useCloseOnHistoryBack(isPopupShowing && isMobile, handleOverlayClick);

  const { signedIn } = useIdentity();
  if (!signedIn) {
    return null;
  }

  // Whippy Edition: the bottom navigation bar this button sits in is hidden
  // while the sidebar is still on screen, and the composer opens in the
  // sidebar there (ui/components/columns_area). Showing the popup as well
  // would lock the page behind an overlay nobody can see.
  if (inline && !hasMobileMenu) {
    return null;
  }

  if (isMobile) {
    const floatingButtonProps = {
      inline,
      hidden: !hasMobileFloatingActionButton,
    } as const;

    if (isMinimized) {
      return (
        <FloatingActionButton
          icon={ReadCvLogoIcon}
          onClick={handleDraftOpen}
          {...floatingButtonProps}
          hidden={false} // never hide minimized composer button
        >
          <FormattedMessage
            id='compose.expand'
            defaultMessage='Expand composer'
          />
        </FloatingActionButton>
      );
    } else if (displayState === 'hidden') {
      return (
        <FloatingActionButton
          icon={PenNibIcon}
          onClick={handleComposerOpen}
          {...floatingButtonProps}
        >
          <FormattedMessage id='tabs_bar.publish' defaultMessage='New Post' />
        </FloatingActionButton>
      );
    }
  }

  if (displayState === 'hidden') {
    return null;
  }

  // Pass the viewport height as a CSS variable so it's only used for mobile.
  const style = {
    '--viewport-height': `${viewport.height}px`,
  } as React.CSSProperties;
  const isFullscreen =
    viewport.height < NARROW_HEIGHT || viewport.width < BREAKPOINTS.openable;

  return (
    <>
      {/* eslint-disable jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <ViewTransition
        name='COMPOSER'
        default='none'
        update={{
          'composer-expand': 'auto',
          'composer-minimize': 'auto',
          default: 'none',
        }}
        onUpdate={handleViewTransitionUpdate}
      >
        <div
          data-fullscreen={isFullscreen}
          style={style}
          ref={rootRef}
          className={classNames(
            isMinimized ? classes.composerMinimized : classes.composer,
            isMinimized &&
              typeof document.startViewTransition !== 'function' &&
              classes.noTransitions,
          )}
          onClick={handleMinimizedTextClick}
        >
          {!isMinimized ? (
            <ComposeForm
              className={classes.composeForm}
              withThread={isFullscreen}
              isShort={viewport.height < SHORT_HEIGHT}
            />
          ) : (
            <ComposeFormHeader />
          )}
        </div>
      </ViewTransition>
      <div
        onClick={handleOverlayClick}
        className={classNames(
          classes.modalBackground,
          isFullscreen && classes.isMobile,
          isMinimized && classes.minimized,
        )}
        data-no-inert
      />
      {/* eslint-enable */}
    </>
  );
};

const FloatingActionButton: React.FC<
  {
    inline: boolean;
    hidden: boolean;
  } & IconButtonProps
> = ({ inline, hidden, ...otherProps }) => {
  return (
    // This component uses a wrapper element to prevent its
    // CSS transitions from messing with the button's own transitions
    <div
      className={classNames(
        classes.buttonWrapper,
        inline && classes.buttonWrapperInline,
        hidden && classes.buttonWrapperHidden,
      )}
      inert={hidden}
    >
      <IconButton variant='solid' color='accent' size='lg' {...otherProps} />
    </div>
  );
};

const MOBILE_COMPOSE_BUTTON_ALLOW_ROUTES = includeMultiColumnPaths([
  '/home',
  '/public',
  '/lists',
  '/tags',
]);
const MOBILE_COMPOSE_BUTTON_BLOCK_ROUTES = includeMultiColumnPaths([
  '/lists/new',
]);

function useHasMobileFloatingActionButton({ isMobile }: { isMobile: boolean }) {
  const isRouteWithMobileComposeButton = !!useRouteMatch({
    path: MOBILE_COMPOSE_BUTTON_ALLOW_ROUTES,
    exact: false,
  });

  const isRouteWithoutMobileComposeButton = !!useRouteMatch({
    path: MOBILE_COMPOSE_BUTTON_BLOCK_ROUTES,
    exact: true,
  });

  const shouldHideMobileComposeButton =
    !isMobile ||
    !isRouteWithMobileComposeButton ||
    isRouteWithoutMobileComposeButton;

  return !shouldHideMobileComposeButton;
}
