import { useCallback } from 'react';

import { FormattedMessage } from 'react-intl';

import {
  UserIcon,
  GearIcon,
  CirclesFourIcon,
  HeartIcon,
  BookmarkSimpleIcon,
  UsersThreeIcon,
  ProhibitIcon,
  SignOutIcon,
  BellSlashIcon,
  HandWavingIcon,
  UserPlusIcon,
  ArchiveIcon,
  PlusIcon,
} from '@phosphor-icons/react';

import { openModal } from '@/mastodon/actions/modal';
import { Avatar } from '@/mastodon/components/avatar';
import { Badge } from '@/mastodon/components/badge';
import { DisplayName } from '@/mastodon/components/display_name';
import { useAccountHandle } from '@/mastodon/components/display_name/default';
import { LockupContent, LockupWrapper } from '@/mastodon/components/lockup';
import {
  MenuItem,
  MenuItemDivider,
  MenuItemGroup,
  MenuItemLink,
} from '@/mastodon/components/menu';
import { useAccount } from '@/mastodon/hooks/useAccount';
import { useSessionUnreadCounts } from '@/mastodon/hooks/useSessionUnreadCounts';
import { useIdentity } from '@/mastodon/identity_context';
import { domain, sessionAccountIds } from '@/mastodon/initial_state';
import { canManageArchives } from '@/mastodon/permissions';
import { useAppDispatch } from '@/mastodon/store';
import { switchAccount } from '@/mastodon/utils/switch_account';

import { AnnualReportMenuItem } from '../annual_report/nav_item';

import classes from './account_menu_items.module.scss';

export const AccountMenuItems: React.FC<{
  context?: 'default' | 'mobile';
  followRequestsCount?: number;
}> = ({ context = 'default', followRequestsCount = 0 }) => {
  const dispatch = useAppDispatch();
  const { accountId, permissions } = useIdentity();
  const account = useAccount(accountId);

  const confirmLogout = useCallback(() => {
    dispatch(openModal({ modalType: 'CONFIRM_LOG_OUT', modalProps: {} }));
  }, [dispatch]);

  if (!accountId) {
    return null;
  }

  const accountBasePath = `/@${account?.acct}`;

  return (
    <>
      <ProfileMenuItem />

      <MenuItemLink to={accountBasePath} exact icon={UserIcon}>
        <FormattedMessage
          id='account.view_profile'
          defaultMessage='View Profile'
        />
      </MenuItemLink>

      <MenuItemLink as='a' href='/settings/preferences' icon={GearIcon}>
        <FormattedMessage id='tabs_bar.settings' defaultMessage='Settings' />
      </MenuItemLink>

      <MenuItemDivider />

      <AnnualReportMenuItem />

      <MenuItemLink
        to={`${accountBasePath}/collections`}
        icon={CirclesFourIcon}
      >
        <FormattedMessage
          id='navigation_bar.collections'
          defaultMessage='Collections'
        />
      </MenuItemLink>

      <MenuItemLink to='/favourites' icon={HeartIcon}>
        <FormattedMessage
          id='navigation_bar.liked_posts'
          defaultMessage='Liked Posts'
        />
      </MenuItemLink>

      {context === 'mobile' && (
        <>
          <MenuItemLink to='/bookmarks' icon={BookmarkSimpleIcon}>
            <FormattedMessage
              id='navigation_bar.saved_posts'
              defaultMessage='Saved Posts'
            />
          </MenuItemLink>
          {followRequestsCount > 0 && (
            <MenuItemLink
              to='/follow_requests'
              icon={UserPlusIcon}
              trailingContent={
                <Badge variant='accent' label={followRequestsCount} />
              }
            >
              <FormattedMessage
                id='navigation_bar.follow_requests'
                defaultMessage='Follow Requests'
              />
            </MenuItemLink>
          )}
        </>
      )}

      <MenuItemDivider />

      <MenuItemGroup
        label={
          <FormattedMessage
            id='navigation_bar.relationships'
            defaultMessage='Relationships'
          />
        }
      >
        <MenuItemLink to={`${accountBasePath}/followers`} icon={HandWavingIcon}>
          <FormattedMessage
            id='navigation_bar.followers'
            defaultMessage='Followers'
          />
        </MenuItemLink>

        <MenuItemLink to={`${accountBasePath}/following`} icon={UsersThreeIcon}>
          <FormattedMessage
            id='navigation_bar.following'
            defaultMessage='Following'
          />
        </MenuItemLink>

        <MenuItemLink to='/mutes' icon={BellSlashIcon}>
          <FormattedMessage id='navigation_bar.muted' defaultMessage='Muted' />
        </MenuItemLink>

        <MenuItemLink to='/blocks' icon={ProhibitIcon}>
          <FormattedMessage
            id='navigation_bar.blocked'
            defaultMessage='Blocked'
          />
        </MenuItemLink>
      </MenuItemGroup>

      {canManageArchives(permissions) && (
        <>
          <MenuItemDivider />

          {/* Episodes get added often enough that going through the
              dashboard every time is a detour. */}
          <MenuItemLink as='a' href='/admin/archives' icon={ArchiveIcon}>
            <FormattedMessage
              id='navigation_bar.manage_archives'
              defaultMessage='Manage archives'
            />
          </MenuItemLink>
        </>
      )}

      <MenuItemDivider />

      <AccountSwitcherItems />

      <MenuItemDivider />

      <MenuItem onClick={confirmLogout} icon={SignOutIcon}>
        <FormattedMessage
          id='navigation_bar.sign_out'
          defaultMessage='Sign Out'
        />
      </MenuItem>
    </>
  );
};

// Whippy Edition: the sidebar lists profile, settings, liked and saved posts
// as menu items of its own, so its "More" menu holds only the rest
// (collections included, which see little use here).
export const SidebarMoreMenuItems: React.FC = () => {
  const dispatch = useAppDispatch();
  const { accountId, permissions } = useIdentity();
  const account = useAccount(accountId);

  const confirmLogout = useCallback(() => {
    dispatch(openModal({ modalType: 'CONFIRM_LOG_OUT', modalProps: {} }));
  }, [dispatch]);

  if (!accountId) {
    return null;
  }

  const accountBasePath = `/@${account?.acct}`;

  return (
    <>
      <AnnualReportMenuItem />

      <MenuItemLink
        to={`${accountBasePath}/collections`}
        icon={CirclesFourIcon}
      >
        <FormattedMessage
          id='navigation_bar.collections'
          defaultMessage='Collections'
        />
      </MenuItemLink>

      <MenuItemDivider />

      <MenuItemGroup
        label={
          <FormattedMessage
            id='navigation_bar.relationships'
            defaultMessage='Relationships'
          />
        }
      >
        <MenuItemLink to={`${accountBasePath}/followers`} icon={HandWavingIcon}>
          <FormattedMessage
            id='navigation_bar.followers'
            defaultMessage='Followers'
          />
        </MenuItemLink>

        <MenuItemLink to={`${accountBasePath}/following`} icon={UsersThreeIcon}>
          <FormattedMessage
            id='navigation_bar.following'
            defaultMessage='Following'
          />
        </MenuItemLink>

        <MenuItemLink to='/mutes' icon={BellSlashIcon}>
          <FormattedMessage id='navigation_bar.muted' defaultMessage='Muted' />
        </MenuItemLink>

        <MenuItemLink to='/blocks' icon={ProhibitIcon}>
          <FormattedMessage
            id='navigation_bar.blocked'
            defaultMessage='Blocked'
          />
        </MenuItemLink>
      </MenuItemGroup>

      {canManageArchives(permissions) && (
        <>
          <MenuItemDivider />

          <MenuItemLink as='a' href='/admin/archives' icon={ArchiveIcon}>
            <FormattedMessage
              id='navigation_bar.manage_archives'
              defaultMessage='Manage archives'
            />
          </MenuItemLink>
        </>
      )}

      <MenuItemDivider />

      <AccountSwitcherItems />

      <MenuItemDivider />

      <MenuItem onClick={confirmLogout} icon={SignOutIcon}>
        <FormattedMessage
          id='navigation_bar.sign_out'
          defaultMessage='Sign Out'
        />
      </MenuItem>
    </>
  );
};

const disableActiveLinkState = () => false;

const ProfileMenuItem: React.FC = () => {
  const { accountId } = useIdentity();
  const account = useAccount(accountId);
  const handle = useAccountHandle(account, domain);

  if (!accountId) {
    return null;
  }

  const accountBasePath = `/@${account?.acct}`;

  return (
    <MenuItemLink to={accountBasePath} isActive={disableActiveLinkState}>
      <LockupWrapper
        icon={<Avatar account={account} size={40} />}
        className={classes.profileMenuItem}
      >
        <LockupContent
          subtitle={
            <span className={classes.profileMenuSubtitle}>{handle}</span>
          }
        >
          <DisplayName variant='simple' account={account} />
        </LockupContent>
      </LockupWrapper>
    </MenuItemLink>
  );
};

// Whippy Edition: a browser can hold sessions for several accounts. List the
// others here, each with its unread notifications, and offer to add one.
const AccountSwitcherItems: React.FC = () => {
  const { accountId } = useIdentity();
  const [unreadCounts] = useSessionUnreadCounts();

  return (
    <>
      {sessionAccountIds
        .filter((id) => id !== accountId)
        .map((id) => (
          <SwitcherAccountItem
            key={id}
            accountId={id}
            unreadCount={unreadCounts[id] ?? 0}
          />
        ))}

      {/* Signing in takes over this tab, the way switching between accounts
          already does. */}
      <MenuItemLink
        as='a'
        href='/auth/sign_in?add_account=1'
        target='_self'
        icon={PlusIcon}
      >
        <FormattedMessage
          id='navigation_bar.add_account'
          defaultMessage='Add another account'
        />
      </MenuItemLink>
    </>
  );
};

const SwitcherAccountItem: React.FC<{
  accountId: string;
  unreadCount: number;
}> = ({ accountId, unreadCount }) => {
  const account = useAccount(accountId);
  const handle = useAccountHandle(account, domain);

  const handleClick = useCallback(() => {
    void switchAccount(accountId);
  }, [accountId]);

  if (!account) {
    return null;
  }

  return (
    <MenuItem
      onClick={handleClick}
      trailingContent={
        unreadCount > 0 ? (
          <Badge variant='accent' label={unreadCount} />
        ) : undefined
      }
    >
      <LockupWrapper
        icon={<Avatar account={account} size={24} />}
        className={classes.profileMenuItem}
      >
        <LockupContent
          subtitle={
            <span className={classes.profileMenuSubtitle}>{handle}</span>
          }
        >
          <DisplayName variant='simple' account={account} />
        </LockupContent>
      </LockupWrapper>
    </MenuItem>
  );
};
