import { useCallback } from 'react';

import { defineMessages, FormattedMessage, useIntl } from 'react-intl';

import { MinusIcon, XIcon, ArrowSquareUpLeftIcon } from '@phosphor-icons/react';

import { IconButton } from '@/mastodon/components/button';
import {
  closeComposer,
  minimizeComposerToggle,
  selectComposerIsChanged,
  selectIsMinimized,
} from '@/mastodon/reducers/slices/composer';
import {
  createAppSelector,
  useAppDispatch,
  useAppSelector,
} from '@/mastodon/store';

import classes from '../styles.module.scss';

import { selectComposeType } from './selectors';

const messages = defineMessages({
  postNew: {
    id: 'compose.post.title.new',
    defaultMessage: 'New post',
  },
  postEdit: {
    id: 'compose.post.title.edit',
    defaultMessage: 'Edit post',
  },
  replyNew: {
    id: 'compose.reply.title.new',
    defaultMessage: 'New reply',
  },
  replyEdit: {
    id: 'compose.reply.title.edit',
    defaultMessage: 'Edit reply',
  },
  replyPrivateNew: {
    id: 'compose.reply_private.title.new',
    defaultMessage: 'New private reply',
  },
  replyPrivateEdit: {
    id: 'compose.reply_private.title.edit',
    defaultMessage: 'Edit private reply',
  },
  messageNew: {
    id: 'compose_form.message.title.new',
    defaultMessage: 'New message',
    description:
      'Message refers to a direct message. For languages where this is confusing, "chat" or "direct message" can be used.',
  },
  messageEdit: {
    id: 'compose_form.message.title.edit',
    defaultMessage: 'Edit message',
    description:
      'Message refers to a direct message. For languages where this is confusing, "chat" or "direct message" can be used.',
  },
});

const selectComposeFormTitle = createAppSelector(
  [selectComposeType, (state) => state.compose.get('id') as null | string],
  (type, id) => {
    return messages[`${type}${id ? 'Edit' : 'New'}`];
  },
);

export const ComposeFormHeader: React.FC<{
  id?: string;
  noMinimize?: boolean;
  /**
   * Whippy Edition: the composer stays in the page (the right-hand column),
   * so there is nothing to close for a new post. The button is only shown
   * to back out of a reply, an edit or a message.
   */
  closeOnlyToCancel?: boolean;
}> = ({ id, noMinimize, closeOnlyToCancel }) => {
  const intl = useIntl();
  const dispatch = useAppDispatch();
  const titleMessage = useAppSelector(selectComposeFormTitle);
  const isMinimized = useAppSelector(selectIsMinimized);
  // Whippy Edition: minimizing keeps a draft at hand. With nothing written
  // yet it would only do what the close button does, so it is left out.
  const isChanged = useAppSelector(selectComposerIsChanged);
  const showMinimize = !noMinimize && (isMinimized || isChanged);
  const isNewPost = useAppSelector(
    (state) => selectComposeType(state) === 'post' && !state.compose.get('id'),
  );
  const showClose = !closeOnlyToCancel || !isNewPost;

  const onClose = useCallback(() => {
    dispatch(closeComposer());
  }, [dispatch]);

  const onMinimize = useCallback(() => {
    dispatch(minimizeComposerToggle());
  }, [dispatch]);

  // In the column, a new post needs no title row: the card's place on the
  // page says what it is. The title stays for screen readers, as the form's
  // label, and the row comes back for a reply, an edit or a message.
  if (noMinimize && !showClose) {
    return (
      <h2 id={id} className='sr-only'>
        {intl.formatMessage(titleMessage)}
      </h2>
    );
  }

  return (
    <header className={classes.header}>
      <h2 id={id}>{intl.formatMessage(titleMessage)}</h2>

      {showMinimize && (
        <IconButton
          size='sm'
          variant='ghost'
          icon={isMinimized ? ArrowSquareUpLeftIcon : MinusIcon}
          onClick={onMinimize}
          tooltipPlacement='top'
        >
          {isMinimized ? (
            <FormattedMessage
              id='compose.expand'
              defaultMessage='Expand composer'
            />
          ) : (
            <FormattedMessage
              id='compose.minimize'
              defaultMessage='Minimize composer'
            />
          )}
        </IconButton>
      )}

      {showClose && (
        <IconButton
          icon={XIcon}
          variant='ghost'
          size='sm'
          onClick={onClose}
          tooltipPlacement='top'
        >
          <FormattedMessage id='lightbox.close' defaultMessage='Close' />
        </IconButton>
      )}
    </header>
  );
};
