import { FormattedMessage } from 'react-intl';

import { Link } from 'react-router-dom';

import { DotsThreeCircleIcon } from '@phosphor-icons/react';

import { Avatar } from '@/mastodon/components/avatar';
import { DisplayName } from '@/mastodon/components/display_name';
import { useAccountHandle } from '@/mastodon/components/display_name/default';
import { LockupContent, LockupWrapper } from '@/mastodon/components/lockup';
import { Menu, MenuList, MenuTrigger } from '@/mastodon/components/menu';
import { useAccount } from '@/mastodon/hooks/useAccount';
import {
  hasUnreadInOtherSessions,
  useSessionUnreadCounts,
} from '@/mastodon/hooks/useSessionUnreadCounts';
import { useIdentity } from '@/mastodon/identity_context';
import { domain } from '@/mastodon/initial_state';

import { SidebarMoreMenuItems } from './account_menu_items';
import { NavigationLink } from './navigation_link';
import classes from './sidebar_account.module.scss';

/**
 * Whippy Edition: the signed-in account at the top of the sidebar, as in the
 * 4.x layout, in place of the avatar button that opened a menu.
 */
export const SidebarProfileCard: React.FC = () => {
  const { accountId } = useIdentity();
  const account = useAccount(accountId);
  const handle = useAccountHandle(account, domain);

  if (!accountId || !account) {
    return null;
  }

  return (
    <Link to={`/@${account.acct}`} className={classes.profileCard}>
      <LockupWrapper
        icon={<Avatar account={account} size={40} />}
        className={classes.lockup}
      >
        <LockupContent
          subtitle={<span className={classes.subtitle}>{handle}</span>}
        >
          <DisplayName variant='simple' account={account} />
        </LockupContent>
      </LockupWrapper>
    </Link>
  );
};

const MoreButton: React.FC<
  React.ComponentPropsWithRef<'button'> & { badgeCount?: number }
> = ({ children, ...otherProps }) => (
  <NavigationLink as='button' icon={DotsThreeCircleIcon} {...otherProps}>
    {children}
  </NavigationLink>
);

/**
 * Whippy Edition: the rest of the account menu, behind a "More" item in the
 * sidebar list. It carries a dot when another signed-in account has unread
 * notifications, since the account switcher lives inside.
 */
export const SidebarMoreLink: React.FC = () => {
  const [unreadCounts] = useSessionUnreadCounts();
  const hasUnreadElsewhere = hasUnreadInOtherSessions(unreadCounts);

  return (
    <Menu type='navigation'>
      <MenuTrigger as={MoreButton} badgeCount={hasUnreadElsewhere ? 1 : 0}>
        <FormattedMessage id='navigation_bar.more' defaultMessage='More' />
      </MenuTrigger>
      <MenuList placement='top-start' offset={8} maxWidth={260}>
        <SidebarMoreMenuItems />
      </MenuList>
    </Menu>
  );
};
