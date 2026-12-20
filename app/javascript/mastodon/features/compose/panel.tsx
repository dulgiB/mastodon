import { useCallback } from 'react';

import classNames from 'classnames';

import { useBreakpoint } from '@/mastodon/features/ui/hooks/useBreakpoint';

import { useConfirmBeforePageClose } from '@/mastodon/hooks/useConfirmBeforePageClose';
import { useIdentity } from '@/mastodon/identity_context';
import {
  openNewComposer,
  requestComposerFocus,
  selectComposerIsChanged,
} from '@/mastodon/reducers/slices/composer';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';

import { ComposeForm } from './form';
import classes from './styles.module.scss';

/**
 * Whippy Edition: the composer laid into the page instead of the popup, so
 * the timeline stays in view while writing. It shows in the right-hand
 * column of the three-panel layout, as in 4.x, and in the sidebar of the
 * two-panel layout once a post or reply is started. The reply preview,
 * the title and the close button come with the form as in the popup.
 */
export const ComposePanel: React.FC<{
  className?: string;
  /** The right-hand column, where the composer is always shown. */
  permanent?: boolean;
}> = ({ className, permanent }) => {
  const { signedIn } = useIdentity();
  const isComposerChanged = useAppSelector(selectComposerIsChanged);

  useConfirmBeforePageClose(signedIn && isComposerChanged);

  if (!signedIn) {
    return null;
  }

  return (
    <ComposeForm
      inline
      noMinimize
      closeOnlyToCancel={permanent}
      className={classNames(classes.panel, className)}
    />
  );
};

/**
 * Whippy Edition: the New Post buttons of the sidebar. With the right-hand
 * column the composer is always on screen, so a draft in it is in view
 * already; New Post then moves the focus to it rather than asking whether
 * to discard it.
 */
export const useOpenNewPost = (multiColumn?: boolean) => {
  const dispatch = useAppDispatch();
  const isMobile = useBreakpoint('openable');
  const isBelowRightColumn = useBreakpoint('rightColumn');
  const withRightColumnComposer =
    !multiColumn && !isMobile && !isBelowRightColumn;
  const isComposerChanged = useAppSelector(selectComposerIsChanged);

  return useCallback(() => {
    if (withRightColumnComposer && isComposerChanged) {
      dispatch(requestComposerFocus());
    } else {
      dispatch(openNewComposer({ type: 'post' }));
    }
  }, [dispatch, withRightColumnComposer, isComposerChanged]);
};
