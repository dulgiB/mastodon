import { useCallback, useRef } from 'react';

import { defineMessages, useIntl } from 'react-intl';

import { EyeSlashIcon, PlusIcon } from '@phosphor-icons/react';

import { changeComposeSpoilerText } from '@/mastodon/actions/compose';
import { TextArea } from '@/mastodon/components/form_fields';
import { normalizeKey } from '@/mastodon/components/hotkeys/utils';
import { Icon } from '@/mastodon/components/icon';
import { useToggle } from '@/mastodon/hooks/useToggle';
import { clearComposerErrors } from '@/mastodon/reducers/slices/composer';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';
import { isKeyComposing } from '@/mastodon/utils/events';

import classes from '../styles.module.scss';

import { ComposeNotice } from './notice';
import { selectComposeSensitive } from './selectors';
import { ComposeSettingsMenu } from './settings';

const messages = defineMessages({
  placeholder: {
    id: 'compose.sensitive.placeholder',
    defaultMessage: 'Add content warning…',
  },
  sensitiveMissing: {
    id: 'form_error.blank',
    defaultMessage: 'Field cannot be blank.',
  },
});

// Whippy Edition: a text area rather than an input, as content warnings here
// double as calculations that take several lines. Enter breaks the line, and
// the field grows with the text.
export const ComposeSensitiveField: React.FC = () => {
  const { sensitive, sensitiveText } = useAppSelector(selectComposeSensitive);

  const intl = useIntl();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const dispatch = useAppDispatch();

  const onChange: React.ChangeEventHandler<HTMLTextAreaElement> = useCallback(
    (event) => {
      dispatch(changeComposeSpoilerText(event.target.value));
      if (event.target.value) {
        dispatch(clearComposerErrors(['empty']));
      }
    },
    [dispatch],
  );
  const onKeyDown: React.KeyboardEventHandler<HTMLTextAreaElement> =
    useCallback((event) => {
      if (isKeyComposing(event)) {
        return;
      }

      const key = normalizeKey(event.key);
      if (key === 'escape') {
        event.preventDefault();
        inputRef.current?.blur();
        return false;
      }
      return;
    }, []);

  const onWrapperClick: React.MouseEventHandler = useCallback((event) => {
    if (event.target instanceof HTMLTextAreaElement) {
      return;
    }
    inputRef.current?.focus();
  }, []);

  const [focused, { onTrue: onFocus, onFalse: onBlur }] = useToggle();

  return (
    <div className={classes.sensitiveRow}>
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions */}
      <div
        className={classes.sensitiveWrapper}
        data-contents={!!sensitiveText}
        onClick={onWrapperClick}
      >
        <Icon icon={focused || sensitive ? EyeSlashIcon : PlusIcon} />
        <TextArea
          autoSize
          dir='auto'
          ref={inputRef}
          aria-required='true'
          value={sensitiveText}
          onChange={onChange}
          onKeyDown={onKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          className={classes.sensitive}
          placeholder={intl.formatMessage(messages.placeholder)}
        />
      </div>

      <div className={classes.sensitiveActions}>
        <ComposeNotice />
        <ComposeSettingsMenu />
      </div>
    </div>
  );
};
