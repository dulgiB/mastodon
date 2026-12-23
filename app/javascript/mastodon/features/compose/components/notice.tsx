import { useCallback } from 'react';

import { FormattedMessage } from 'react-intl';

import { InfoIcon, WarningIcon } from '@phosphor-icons/react';

import { Icon } from '@/mastodon/components/icon';
import { Tooltip } from '@/mastodon/components/tooltip';
import { selectAccountStatus } from '@/mastodon/selectors/statuses';
import { createAppSelector, useAppSelector } from '@/mastodon/store';

import classes from '../styles.module.scss';

import { selectComposePrivacy } from './selectors';

const selectIsFollowersReply = createAppSelector(
  [
    (state) =>
      selectAccountStatus(
        state,
        state.compose.get('in_reply_to') as null | string,
      ),
    (state) => state.meta.get('me') as string | null,
  ],
  (status, me) =>
    status?.visibility === 'private' && status.account.id !== me
      ? status.account.acct
      : null,
);

/**
 * Whippy Edition: who will see the post, where that needs saying, as an icon
 * that explains itself on hover or tap instead of a block of text.
 */
export const ComposeNotice: React.FC = () => {
  const isDirect = useAppSelector(selectComposePrivacy) === 'direct';
  const replyFollowersHandle = useAppSelector(selectIsFollowersReply);

  // Leave the focus, and with it a phone's keyboard, in the text field.
  const keepFocus: React.MouseEventHandler = useCallback((event) => {
    event.preventDefault();
  }, []);

  if (!isDirect && !replyFollowersHandle) {
    return null;
  }

  return (
    <Tooltip
      // Start over when the notice changes, so an open one doesn't linger.
      key={isDirect ? 'direct' : replyFollowersHandle}
      renderTextWhenClosed
      openOnClick
      placement='top-end'
      className={classes.noticeText}
      text={
        isDirect ? (
          <FormattedMessage
            id='compose.privacy.direct.hint'
            defaultMessage='Visible to mentions, including people you reply to. Not encrypted.'
          />
        ) : (
          <FormattedMessage
            id='compose.hints.followers-reply'
            defaultMessage="You're replying to a followers-only post. People not following {user} might see your reply without the context of what you’re replying to."
            values={{ user: `@${replyFollowersHandle}` }}
          />
        )
      }
    >
      {({ getTooltipProps, tooltipId }) => (
        <button
          {...getTooltipProps({ onMouseDown: keepFocus })}
          type='button'
          aria-labelledby={tooltipId}
          className={classes.notice}
          data-warning={!isDirect}
        >
          <Icon icon={isDirect ? InfoIcon : WarningIcon} />
        </button>
      )}
    </Tooltip>
  );
};
