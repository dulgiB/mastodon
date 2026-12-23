import type React from 'react';
import { useCallback, useEffect, useId } from 'react';

import classNames from 'classnames';

import { insertEmojiCompose } from '@/mastodon/actions/compose';
import type { OnEmojiPick } from '@/mastodon/components/emoji/picker';
import { normalizeKey } from '@/mastodon/components/hotkeys/utils';
import {
  closeOrMinimizeComposer,
  getComposerTextarea,
  submitComposer,
} from '@/mastodon/reducers/slices/composer';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';

import { ComposeAttachments } from './components/attachments';
import { ComposeFooter } from './components/footer';
import { ComposeFormHeader } from './components/header';
import { ComposeHints } from './components/hints';
import { LanguageButton } from './components/language';
import { ComposeReply } from './components/reply';
import { selectComposePrivacy } from './components/selectors';
import { ComposeSensitiveField } from './components/sensitive';
import { ComposeSettingsMenu } from './components/settings';
import { ComposeTextarea } from './components/textarea';
import { ComposeThread } from './components/thread';
import { ComposeVisibility } from './components/visibility';
import classes from './styles.module.scss';

interface ComposeFormProps {
  autoFocus?: boolean;
  headless?: boolean;
  className?: string;
  noMinimize?: boolean;
  redirectOnSuccess?: boolean;
  /**
   * Whippy Edition: the form sits in the page (a sidebar or the right-hand
   * column) rather than in a popup, so it is no dialog and Escape leaves it be.
   */
  inline?: boolean;
  /** Whippy Edition: see ComposeFormHeader. */
  closeOnlyToCancel?: boolean;
  /** Whippy Edition: for a reply, show the whole conversation above the text. */
  withThread?: boolean;
  /** Whippy Edition: with a thread, scroll the whole form rather than the thread alone. */
  isShort?: boolean;
}

export const ComposeForm: React.FC<
  ComposeFormProps & React.ComponentPropsWithRef<'form'>
> = ({
  autoFocus,
  headless,
  className,
  noMinimize,
  redirectOnSuccess,
  inline,
  closeOnlyToCancel,
  withThread,
  isShort,
  ...props
}) => {
  const replyId = useAppSelector(
    (state) => state.compose.get('in_reply_to') as null | string,
  );
  const threadId = withThread ? replyId : null;
  const visibility = useAppSelector(selectComposePrivacy);

  const { onEmojiPick, onSubmit } = useComposeHandlers({
    redirectOnSuccess,
    closeOnEscape: !inline,
  });

  const titleId = useId();
  const hintsId = useId();

  return (
    <form
      {...props}
      role={inline ? undefined : 'dialog'}
      onSubmit={onSubmit}
      aria-labelledby={titleId}
      className={classNames(
        className,
        classes.root,
        headless && classes.headless,
        threadId && classes.withThread,
        threadId && isShort && classes.isShort,
        visibility === 'direct' && classes.background,
      )}
    >
      {!headless && (
        <ComposeFormHeader
          id={titleId}
          noMinimize={noMinimize}
          closeOnlyToCancel={closeOnlyToCancel}
        />
      )}

      {threadId && (
        // What scrolls depends on isShort, so start over when it changes.
        <ComposeThread key={`${threadId}-${isShort}`} replyId={threadId} />
      )}

      <div className={classes.toolbar}>
        <ComposeVisibility className={classes.flexGrowWrap} />

        <LanguageButton />

        <ComposeSettingsMenu />
      </div>

      <ComposeTextarea
        autoFocus={autoFocus}
        aria-describedby={hintsId}
        beforeTextArea={
          <>
            {!threadId && <ComposeReply />}

            <ComposeSensitiveField />
          </>
        }
      >
        <ComposeAttachments className={classes.attachments} />
      </ComposeTextarea>

      <ComposeHints id={hintsId} />

      <ComposeFooter onEmojiPick={onEmojiPick} />
    </form>
  );
};

const allowedAroundShortCode =
  '><\u0085\u0020\u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u202f\u205f\u3000\u2028\u2029\u0009\u000a\u000b\u000c\u000d';

function useComposeHandlers({
  redirectOnSuccess,
  closeOnEscape = true,
}: {
  redirectOnSuccess?: boolean;
  closeOnEscape?: boolean;
}) {
  const text = useAppSelector((state) => state.compose.get('text') as string);

  const dispatch = useAppDispatch();

  const isModalOpen = useAppSelector((state) => state.modal.stack.size > 0);
  useEffect(() => {
    if (!closeOnEscape) {
      return;
    }

    function escapeComposer(event: KeyboardEvent) {
      const key = normalizeKey(event.key);
      if (key !== 'escape' || isModalOpen) {
        return;
      }

      if (!event.defaultPrevented) {
        dispatch(closeOrMinimizeComposer());
      }
    }

    document.addEventListener('keydown', escapeComposer);
    return () => {
      document.removeEventListener('keydown', escapeComposer);
    };
  }, [dispatch, isModalOpen, closeOnEscape]);

  const onEmojiPick: OnEmojiPick = useCallback(
    (emoji) => {
      const position = getComposerTextarea()?.selectionStart ?? 0;
      const beforePosition = text[position - 1];
      const needsSpace =
        'custom' in emoji &&
        !!emoji.custom &&
        !!beforePosition &&
        !allowedAroundShortCode.includes(beforePosition);
      dispatch(insertEmojiCompose(position, emoji, needsSpace));
    },
    [dispatch, text],
  );

  // Submit status
  const onSubmit = useCallback(
    (event?: React.SubmitEvent) => {
      if (event?.defaultPrevented) {
        return false;
      }
      dispatch(
        submitComposer({
          redirectOnSuccess,
        }),
      );

      event?.preventDefault();
      return false;
    },
    [dispatch, redirectOnSuccess],
  );

  return {
    onSubmit,
    onEmojiPick,
  };
}
