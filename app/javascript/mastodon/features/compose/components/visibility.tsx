import { useCallback } from 'react';

import { FormattedMessage } from 'react-intl';

import { ChatCircleDotsIcon, GlobeIcon, LockIcon } from '@phosphor-icons/react';

import { changeComposeVisibility } from '@/mastodon/actions/compose_typed';
import type { StatusVisibility } from '@/mastodon/api_types/statuses';
import { MenuItem, MenuItemRadio } from '@/mastodon/components/menu';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';

import { selectComposePrivacy, selectPrivateReplyWayBack } from './selectors';

export const ComposeVisibilityButtonText: React.FC<{
  privacy: StatusVisibility;
}> = ({ privacy }) => {
  // Whippy Edition: quiet public is the only public there is (see the menu
  // below), so it is labelled plainly as Public, like the menu item.
  if (privacy === 'public' || privacy === 'unlisted') {
    return (
      <FormattedMessage id='privacy.public.short' defaultMessage='Public' />
    );
  } else if (privacy === 'private') {
    return (
      <FormattedMessage
        id='compose.privacy.followers'
        defaultMessage='Followers (+ mentions)'
      />
    );
  }

  return '-';
};

/** Whippy Edition: a page of the settings menu rather than a menu of its own. */
export const ComposeVisibilityMenuItems: React.FC = () => {
  const privacy = useAppSelector(selectComposePrivacy);

  const isPublic = privacy === 'public' || privacy === 'unlisted';
  const isEditing = useAppSelector((state) => !!state.compose.get('id'));
  const editingHint = isEditing && (
    <FormattedMessage
      id='compose.privacy.editing'
      defaultMessage='Visibility can’t be edited after a post has been published.'
    />
  );

  const dispatch = useAppDispatch();
  const handlePrivacyChange = useCallback(
    ({ value }: { value: string }) => {
      if (value === 'private' && privacy !== 'private') {
        dispatch(changeComposeVisibility(value));
      } else if (value === 'public' && privacy !== 'unlisted') {
        // Whippy Edition: posts are never listed in search or the live
        // feeds, so "Public" always means quiet public.
        dispatch(changeComposeVisibility('unlisted'));
      }
    },
    [dispatch, privacy],
  );

  return (
    <>
      <MenuItemRadio
        name='visibility'
        value='public'
        checked={isPublic}
        onChange={handlePrivacyChange}
        disabled={isEditing}
        description={isPublic && editingHint}
        keepMenuOpenOnClick
      >
        <FormattedMessage id='privacy.public.short' defaultMessage='Public' />
      </MenuItemRadio>

      <MenuItemRadio
        name='visibility'
        value='private'
        checked={privacy === 'private'}
        onChange={handlePrivacyChange}
        disabled={isEditing}
        description={privacy === 'private' && editingHint}
        keepMenuOpenOnClick
      >
        <FormattedMessage
          id='compose.privacy.followers'
          defaultMessage='Followers (+ mentions)'
        />
      </MenuItemRadio>
    </>
  );
};

export const ComposeSwitchToMessageItem: React.FC = () => {
  const isEditing = useAppSelector((state) => !!state.compose.get('id'));
  const isReply = useAppSelector((state) => !!state.compose.get('in_reply_to'));

  const dispatch = useAppDispatch();
  const handleSwitchToMessage: React.MouseEventHandler<HTMLButtonElement> =
    useCallback(() => {
      dispatch(changeComposeVisibility('direct'));
    }, [dispatch]);

  if (isEditing) {
    return null;
  }

  return (
    <MenuItem icon={ChatCircleDotsIcon} onClick={handleSwitchToMessage}>
      {isReply ? (
        <FormattedMessage
          id='compose.post.to_private_reply'
          defaultMessage='Reply privately instead'
        />
      ) : (
        <FormattedMessage
          id='compose.post.to_message'
          defaultMessage='Convert to private message'
          description='Message refers to a direct message. For languages where this is confusing, "chat" or "direct message" can be used.'
        />
      )}
    </MenuItem>
  );
};

/** Whippy Edition: undoes "Reply privately instead", which had no way back. */
export const ComposeLeavePrivateReplyItem: React.FC = () => {
  const visibility = useAppSelector(selectPrivateReplyWayBack);

  const dispatch = useAppDispatch();
  const handleLeavePrivateReply = useCallback(() => {
    if (visibility) {
      dispatch(changeComposeVisibility(visibility));
    }
  }, [dispatch, visibility]);

  if (!visibility) {
    return null;
  }

  return (
    <MenuItem
      icon={visibility === 'private' ? LockIcon : GlobeIcon}
      onClick={handleLeavePrivateReply}
    >
      {visibility === 'private' ? (
        <FormattedMessage
          id='compose.post.to_followers_reply'
          defaultMessage='Reply to followers instead'
        />
      ) : (
        <FormattedMessage
          id='compose.post.to_public_reply'
          defaultMessage='Reply publicly instead'
        />
      )}
    </MenuItem>
  );
};
