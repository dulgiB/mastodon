import { useCallback, useEffect, useRef } from 'react';

import { defineMessages, FormattedMessage, useIntl } from 'react-intl';

import classNames from 'classnames';

import {
  BookmarkSimpleIcon,
  CaretLineRightIcon,
  MagnifyingGlassIcon,
  PenNibIcon,
  CaretLineLeftIcon,
  UserPlusIcon,
  GavelIcon,
  ShieldStarIcon,
  ArchiveIcon,
} from '@phosphor-icons/react';

import { IconButton } from '@/mastodon/components/button';
import { FOCUS_TARGET } from '@/mastodon/components/navigation_focus_target';
import { useIdentity } from '@/mastodon/identity_context';
import {
  canManageReports,
  canViewAdminDashboard,
} from '@/mastodon/permissions';
import { openNewComposer } from '@/mastodon/reducers/slices/composer';
import { useAppDispatch } from '@/mastodon/store';

import { getNavigationSkipLinkId } from '../ui/components/skip_links';

import { handleSearchLinkClick } from '.';
import classes from './collapsed.module.scss';
import { useFollowRequestsCount } from './hooks';
import {
  MiniAccountLink,
  MiniHomeLink,
  MiniMessagesLink,
  MiniNotificationsLink,
} from './mini_nav';
import type { MiniNavigationLinkProps } from './navigation_link';
import { MiniNavigationLink } from './navigation_link';

const messages = defineMessages({
  main: {
    id: 'navigation_bar.main',
    defaultMessage: 'Main',
    description:
      'Label for the main navigation; should not contain the word "navigation".',
  },
});

export const CollapsedNavigationPanel: React.FC<{
  multiColumn?: boolean;
  onToggleCollapsed?: () => void;
  shouldFocusToggleButtonRef?: React.RefObject<boolean>;
}> = ({ multiColumn, onToggleCollapsed, shouldFocusToggleButtonRef }) => {
  const intl = useIntl();
  const { signedIn, permissions } = useIdentity();
  const dispatch = useAppDispatch();
  const isManager = canManageReports(permissions);
  const isAdmin = canViewAdminDashboard(permissions);
  const followRequestsCount = useFollowRequestsCount({ fetch: signedIn });
  const hasFollowRequests = followRequestsCount > 0;

  const openComposer = useCallback(() => {
    dispatch(openNewComposer({ type: 'post' }));
  }, [dispatch]);

  const toggleButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (shouldFocusToggleButtonRef?.current) {
      toggleButtonRef.current?.focus();
      shouldFocusToggleButtonRef.current = false;
    }
  }, [shouldFocusToggleButtonRef]);

  const tooltipPlacement = 'right';

  return (
    <nav
      className={classes.root}
      aria-label={intl.formatMessage(messages.main)}
    >
      <IconButton
        icon={multiColumn ? CaretLineRightIcon : CaretLineLeftIcon}
        size='sm'
        tooltipPlacement={tooltipPlacement}
        onClick={onToggleCollapsed}
        className={classNames(classes.expandButton, 'rtl-flip')}
        id={getNavigationSkipLinkId()}
        ref={toggleButtonRef}
      >
        <FormattedMessage
          id='navigation_bar.expand'
          defaultMessage='Expand Menu'
        />
      </IconButton>
      <ul className={classes.list}>
        <li>
          <MiniHomeLink tooltipPlacement={tooltipPlacement} />
        </li>
        <li>
          <MiniNavigationLink
            to={{
              pathname: '/search',
              state: { focusTarget: FOCUS_TARGET.SEARCH },
            }}
            onClick={handleSearchLinkClick}
            icon={MagnifyingGlassIcon}
            tooltipPlacement={tooltipPlacement}
          >
            <FormattedMessage id='tabs_bar.search' defaultMessage='Search' />
          </MiniNavigationLink>
        </li>
        <li>
          <MiniMessagesLink tooltipPlacement={tooltipPlacement} />
        </li>
        <li>
          <MiniNotificationsLink
            tooltipPlacement={tooltipPlacement}
            badgeType='dot'
          />
        </li>
        <li className={classes.itemWithBottomBorder}>
          <MiniAccountLink
            tooltipPlacement={tooltipPlacement}
            menuPlacement='right-start'
          />
        </li>

        <li className={classes.itemWithBottomBorder}>
          <IconButton
            icon={PenNibIcon}
            onClick={openComposer}
            variant='solid'
            color='accent'
            size='md'
            tooltipPlacement={tooltipPlacement}
          >
            <FormattedMessage id='tabs_bar.publish' defaultMessage='New Post' />
          </IconButton>
        </li>

        {/* Whippy Edition: no trending or live feeds; episodes live in the archive */}
        <li>
          <MiniNavigationLink
            to='/archive'
            icon={ArchiveIcon}
            tooltipPlacement={tooltipPlacement}
          >
            <FormattedMessage
              id='navigation_bar.archive'
              defaultMessage='Archive'
            />
          </MiniNavigationLink>
        </li>
        <li
          className={
            hasFollowRequests || !(isManager || isAdmin)
              ? ''
              : classes.itemWithBottomBorder
          }
        >
          <MiniNavigationLink
            to='/bookmarks'
            icon={BookmarkSimpleIcon}
            tooltipPlacement={tooltipPlacement}
          >
            <FormattedMessage
              id='navigation_bar.saved_posts'
              defaultMessage='Saved Posts'
            />
          </MiniNavigationLink>
        </li>
        {hasFollowRequests && (
          <li
            className={isManager || isAdmin ? classes.itemWithBottomBorder : ''}
          >
            <MiniNavigationLink
              to='/follow_requests'
              icon={UserPlusIcon}
              badgeCount={followRequestsCount}
              badgeType='dot'
              tooltipPlacement={tooltipPlacement}
            >
              <FormattedMessage
                id='navigation_bar.follow_requests'
                defaultMessage='Follow Requests'
              />
            </MiniNavigationLink>
          </li>
        )}

        {isManager && (
          <li>
            <MiniNavigationLink
              as='a'
              href='/admin/reports'
              icon={ShieldStarIcon}
              tooltipPlacement={tooltipPlacement}
            >
              <FormattedMessage
                id='navigation_bar.moderation'
                defaultMessage='Moderation'
              />
            </MiniNavigationLink>
          </li>
        )}

        {isAdmin && (
          <li>
            <MiniNavigationLink
              as='a'
              href='/admin/dashboard'
              icon={GavelIcon}
              tooltipPlacement={tooltipPlacement}
            >
              <FormattedMessage
                id='navigation_bar.administration'
                defaultMessage='Administration'
              />
            </MiniNavigationLink>
          </li>
        )}
      </ul>
    </nav>
  );
};

interface AccountButton
  extends
    React.ComponentPropsWithRef<'button'>,
    Pick<MiniNavigationLinkProps, 'icon'> {}

export const MiniNavigationLinkAsMenuButton: React.FC<AccountButton> = ({
  children,
  ...otherProps
}) => {
  return (
    <MiniNavigationLink
      as='button'
      withMenuIndicator
      tooltipPlacement='right'
      {...otherProps}
    >
      {children}
    </MiniNavigationLink>
  );
};
