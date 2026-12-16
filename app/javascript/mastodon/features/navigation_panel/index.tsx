import { defineMessages, FormattedMessage, useIntl } from 'react-intl';

import {
  BookmarkSimpleIcon,
  InfoIcon,
  GavelIcon,
  ShieldStarIcon,
  CompassIcon,
  MagnifyingGlassIcon,
  UserPlusIcon,
  ArchiveIcon,
  HouseIcon,
  BellIcon,
  ChatCircleDotsIcon,
  HeartIcon,
  CirclesFourIcon,
  GearIcon,
} from '@phosphor-icons/react';

import { Callout } from '@/mastodon/components/callout/redesign';
import { FOCUS_TARGET } from '@/mastodon/components/navigation_focus_target';
import { useAccount } from '@/mastodon/hooks/useAccount';
import { useScrollSensor } from '@/mastodon/hooks/useScrollSensor';
import { useIdentity } from '@/mastodon/identity_context';
import { disabledAccountId, trendsEnabled } from '@/mastodon/initial_state';
import { transientSingleColumn } from '@/mastodon/is_mobile';
import {
  canManageReports,
  canViewAdminDashboard,
} from '@/mastodon/permissions';
import { invokeVirtualIosKeyboard } from '@/mastodon/utils/invoke_virtual_ios_keyboard';

import { CollapsedNavigationPanel } from './collapsed';
import { FooterLinks } from './footer_links';
import { NavigationHeader } from './header';
import {
  useFollowRequestsCount,
  useNotificationsCount,
  usePublicFeedsLink,
} from './hooks';
import { DisabledAccountBanner, LoggedOutInfo } from './logged_out_info';
import { NavigationLink } from './navigation_link';
import { SidebarMoreLink } from './sidebar_account';
import classes from './styles.module.scss';

const messages = defineMessages({
  main: {
    id: 'navigation_bar.main',
    defaultMessage: 'Main',
    description:
      'Label for the main navigation; should not contain the word "navigation".',
  },
});

interface NavigationPanelProps {
  siteName?: string;
  /**
   * In 'slide-out' mode (used on mobile), some menu items
   * are hidden and the design is tweaked slightly
   */
  mode?: 'static' | 'slide-out';
  multiColumn?: boolean;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
  shouldFocusToggleButtonRef?: React.RefObject<boolean>;
  /**
   * Whippy Edition: the search field and the server links are shown in a
   * column on the right instead, so the sidebar leaves them out.
   */
  withRightColumn?: boolean;
}

export const NavigationPanel: React.FC<NavigationPanelProps> = (props) => {
  const {
    mode = 'static',
    multiColumn,
    collapsed,
    onToggleCollapsed,
    shouldFocusToggleButtonRef,
  } = props;

  if (mode === 'static' && collapsed) {
    return (
      <CollapsedNavigationPanel
        multiColumn={multiColumn}
        onToggleCollapsed={onToggleCollapsed}
        shouldFocusToggleButtonRef={shouldFocusToggleButtonRef}
      />
    );
  } else {
    return <ExpandedNavigationPanel {...props} />;
  }
};

const ExpandedNavigationPanel: React.FC<NavigationPanelProps> = ({
  siteName,
  mode = 'static',
  multiColumn,
  onToggleCollapsed,
  shouldFocusToggleButtonRef,
  withRightColumn = false,
}) => {
  const intl = useIntl();
  const { signedIn, permissions, accountId } = useIdentity();
  const account = useAccount(accountId);

  const isManager = canManageReports(permissions);
  const isAdmin = canViewAdminDashboard(permissions);
  const followRequestsCount = useFollowRequestsCount({ fetch: signedIn });
  const notificationsCount = useNotificationsCount();

  const { sensor: topSensor, isInViewport: isScrolledToTop } = useScrollSensor({
    placement: 'top',
    tolerance: 2,
  });
  const { sensor: bottomSensor, isInViewport: isScrolledToBottom } =
    useScrollSensor({
      placement: 'bottom',
    });

  const explore = trendsEnabled ? (
    <NavigationLink to='/explore' icon={CompassIcon}>
      <FormattedMessage id='tabs_bar.explore' defaultMessage='Explore' />
    </NavigationLink>
  ) : null;

  const archiveLink = (
    <NavigationLink to='/archive' icon={ArchiveIcon}>
      <FormattedMessage id='navigation_bar.archive' defaultMessage='Archive' />
    </NavigationLink>
  );

  const savedPostsLink = (
    <NavigationLink to='/bookmarks' icon={BookmarkSimpleIcon}>
      <FormattedMessage
        id='navigation_bar.saved_posts'
        defaultMessage='Saved Posts'
      />
    </NavigationLink>
  );

  const followRequestsLink = followRequestsCount > 0 && (
    <NavigationLink
      to='/follow_requests'
      icon={UserPlusIcon}
      badgeCount={followRequestsCount}
    >
      <FormattedMessage
        id='navigation_bar.follow_requests'
        defaultMessage='Follow Requests'
      />
    </NavigationLink>
  );

  const publicFeedsLink = usePublicFeedsLink();
  const publicFeeds = publicFeedsLink && (
    <NavigationLink
      to={publicFeedsLink.link}
      icon={publicFeedsLink.icon}
      isActive={publicFeedsLink.isActive}
    >
      {publicFeedsLink.label}
    </NavigationLink>
  );

  return (
    <nav
      className={classes.root}
      data-mode={mode}
      data-scrollable={!isScrolledToTop || !isScrolledToBottom}
      aria-label={intl.formatMessage(messages.main)}
    >
      {topSensor}
      <NavigationHeader
        multiColumn={multiColumn}
        siteName={siteName}
        isStuck={!isScrolledToTop}
        onToggleCollapsed={onToggleCollapsed}
        shouldFocusToggleButtonRef={shouldFocusToggleButtonRef}
        mode={mode}
        showSearch={!withRightColumn}
      />
      {signedIn && (
        <>
          {transientSingleColumn && <TransientSingleColumnCallout />}
          <ul className={classes.list}>
            {/* Whippy Edition: the sidebar is laid out as in 4.x, with every
                place as a full menu item rather than icons and an account
                menu. The mobile bottom bar and its own account menu already
                carry most of them, so the slide-out menu keeps its short list. */}
            {mode === 'static' ? (
              <>
                <NavigationLink to='/home' icon={HouseIcon}>
                  <FormattedMessage id='tabs_bar.home' defaultMessage='Home' />
                </NavigationLink>
                <NavigationLink
                  to='/notifications'
                  icon={BellIcon}
                  badgeCount={notificationsCount}
                >
                  <FormattedMessage
                    id='tabs_bar.notifications'
                    defaultMessage='Notifications'
                  />
                </NavigationLink>
                <NavigationLink to='/conversations' icon={ChatCircleDotsIcon}>
                  <FormattedMessage
                    id='tabs_bar.messages'
                    defaultMessage='Messages'
                    description='Message refers to a direct message. For languages where this is confusing, "chat" or "direct message" can be used.'
                  />
                </NavigationLink>
                {followRequestsLink}

                <NavigationLink withDivider to='/favourites' icon={HeartIcon}>
                  <FormattedMessage
                    id='navigation_bar.liked_posts'
                    defaultMessage='Liked Posts'
                  />
                </NavigationLink>
                {savedPostsLink}
                {account && (
                  <NavigationLink
                    to={`/@${account.acct}/collections`}
                    icon={CirclesFourIcon}
                  >
                    <FormattedMessage
                      id='navigation_bar.collections'
                      defaultMessage='Collections'
                    />
                  </NavigationLink>
                )}
                {archiveLink}

                <NavigationLink
                  withDivider
                  as='a'
                  href='/settings/preferences'
                  icon={GearIcon}
                >
                  <FormattedMessage
                    id='tabs_bar.settings'
                    defaultMessage='Settings'
                  />
                </NavigationLink>
                <SidebarMoreLink />
              </>
            ) : (
              <>
                {/* Whippy Edition: no trending or live feeds; episodes live in the archive */}
                {archiveLink}
                {savedPostsLink}
                {followRequestsLink}
              </>
            )}

            {isManager && (
              <NavigationLink
                withDivider
                as='a'
                href='/admin/reports'
                icon={ShieldStarIcon}
              >
                <FormattedMessage
                  id='navigation_bar.moderation'
                  defaultMessage='Moderation'
                />
              </NavigationLink>
            )}

            {isAdmin && (
              <NavigationLink
                withDivider={!isManager}
                as='a'
                href='/admin/dashboard'
                icon={GavelIcon}
              >
                <FormattedMessage
                  id='navigation_bar.administration'
                  defaultMessage='Administration'
                />
              </NavigationLink>
            )}
          </ul>

          {!withRightColumn && (
            <footer className={classes.footer}>
              <FooterLinks multiColumn={multiColumn} />
            </footer>
          )}
        </>
      )}
      {!signedIn && (
        <>
          <ul className={classes.list}>
            <NavigationLink to='/about' icon={InfoIcon}>
              <FormattedMessage
                id='footer.about_this_server'
                defaultMessage='About'
              />
            </NavigationLink>
            {explore ?? (
              <NavigationLink
                to={{
                  pathname: '/search',
                  state: { focusTarget: FOCUS_TARGET.SEARCH },
                }}
                icon={MagnifyingGlassIcon}
                onClick={handleSearchLinkClick}
              >
                <FormattedMessage
                  id='tabs_bar.search'
                  defaultMessage='Search'
                />
              </NavigationLink>
            )}
            {publicFeeds}
          </ul>
          <div className={classes.loggedOutContent}>
            {disabledAccountId ? <DisabledAccountBanner /> : <LoggedOutInfo />}
          </div>
          {!withRightColumn && (
            <footer className={classes.footer}>
              <FooterLinks multiColumn={multiColumn} />
            </footer>
          )}
        </>
      )}
      <div
        className={classes.bottomScrollFade}
        data-stuck={!isScrolledToBottom}
      />
      {bottomSensor}
    </nav>
  );
};

const TransientSingleColumnCallout: React.FC = () => (
  <Callout className={classes.callout}>
    <FormattedMessage
      id='navigation_bar.opened_in_single_column_layout'
      defaultMessage='Posts, profiles, and other pages are opened in the single-column layout by default.'
    />
    <br />
    <a href={`/deck${location.pathname}`}>
      <FormattedMessage
        id='navigation_bar.advanced_interface'
        defaultMessage='Open in advanced web interface'
      />
    </a>
  </Callout>
);

export function handleSearchLinkClick() {
  const mainSearchInput = document.querySelector<HTMLInputElement>(
    '[data-column-root] input[data-main-search]',
  );

  // Focus the main search input if we're already on the search page
  if (mainSearchInput) {
    mainSearchInput.focus();
    return;
  }

  // Otherwise, the search element is not on screen yet and
  // the page needs to be rendered first. In this case, we use
  // `invokeVirtualIosKeyboard` to work around an iOS quirk that
  // prevents the virtual keyboard from opening when an element wasn't
  // focused synchronously.
  invokeVirtualIosKeyboard();
}
