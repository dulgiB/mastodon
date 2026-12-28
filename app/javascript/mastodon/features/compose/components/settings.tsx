import { useCallback, useId, useState } from 'react';

import { FormattedMessage } from 'react-intl';

import { CaretLeftIcon, GearIcon } from '@phosphor-icons/react';

import { setComposeQuotePolicy } from '@/mastodon/actions/compose_typed';
import type { ApiQuotePolicy } from '@/mastodon/api_types/quotes';
import { IconButton } from '@/mastodon/components/button';
import {
  Menu,
  MenuItem,
  MenuItemDivider,
  MenuItemRadio,
  MenuList,
  MenuTrigger,
} from '@/mastodon/components/menu';
import { useToggle } from '@/mastodon/hooks/useToggle';
import {
  useAppDispatch,
  useAppSelector,
} from '@/mastodon/store/typed_functions';

import classes from '../styles.module.scss';

import { LanguageMenuItem, LanguagePopover } from './language';
import { selectComposePrivacy, selectComposeQuotePolicy } from './selectors';
import { ComposeSettingRow } from './setting_row';
import {
  ComposeLeavePrivateReplyItem,
  ComposeSwitchToMessageItem,
  ComposeVisibilityButtonText,
  ComposeVisibilityMenuItems,
} from './visibility';

type Page = 'visibility' | 'quote';

/**
 * Whippy Edition: visibility and language are in here too, as they are rarely
 * changed on this server and took a row of the composer. The menu lists what is
 * set; visibility and quoting open a page of choices in its place.
 */
export const ComposeSettingsMenu: React.FC = () => {
  const [page, setPage] = useState<Page | null>(null);
  // The row to put the focus back on after returning from its page.
  const [lastPage, setLastPage] = useState<Page | null>(null);
  const [isLanguageOpen, { onTrue: openLanguage, onFalse: closeLanguage }] =
    useToggle(false);

  const reset = useCallback(() => {
    setPage(null);
    setLastPage(null);
  }, []);
  const openVisibility = useCallback(() => {
    setPage('visibility');
  }, []);
  const openQuotePolicy = useCallback(() => {
    setPage('quote');
  }, []);
  const goBack = useCallback(() => {
    setLastPage(page);
    setPage(null);
  }, [page]);

  return (
    <Menu onOpen={reset}>
      <MenuTrigger as={IconButton} icon={GearIcon} size='sm' noActiveHighlight>
        <FormattedMessage id='compose.settings' defaultMessage='Settings' />
      </MenuTrigger>

      <MenuList maxWidth={310} placement='top-end' strategy='fixed'>
        {page === null && (
          <SettingsOverview
            focusOn={lastPage}
            onVisibility={openVisibility}
            onQuotePolicy={openQuotePolicy}
            onLanguage={openLanguage}
          />
        )}

        {page === 'visibility' && (
          <SettingsPage title={visibilityTitle} onBack={goBack}>
            <ComposeVisibilityMenuItems />
          </SettingsPage>
        )}

        {page === 'quote' && (
          <SettingsPage title={quotePolicyTitle} onBack={goBack}>
            <ComposeQuotePolicyMenuItems />
          </SettingsPage>
        )}
      </MenuList>

      <LanguagePopover isOpen={isLanguageOpen} onClose={closeLanguage} />
    </Menu>
  );
};

const visibilityTitle = (
  <FormattedMessage id='compose.visibility.title' defaultMessage='Visibility' />
);

const quotePolicyTitle = (
  <FormattedMessage
    id='compose.visibility.quote_policy'
    defaultMessage='Who can quote'
  />
);

const SettingsOverview: React.FC<{
  focusOn: Page | null;
  onVisibility: () => void;
  onQuotePolicy: () => void;
  onLanguage: () => void;
}> = ({ focusOn, onVisibility, onQuotePolicy, onLanguage }) => {
  const privacy = useAppSelector(selectComposePrivacy);
  const quotePolicy = useAppSelector(selectComposeQuotePolicy);

  if (privacy === 'direct') {
    return (
      <>
        <LanguageMenuItem onOpen={onLanguage} />

        <ComposeLeavePrivateReplyItem />
      </>
    );
  }

  return (
    <>
      <ComposeSettingRow
        autoFocus={focusOn === 'visibility'}
        keepMenuOpenOnClick
        onClick={onVisibility}
        value={
          privacy === 'private' ? (
            <FormattedMessage
              id='compose.visibility.quote_policy.followers'
              defaultMessage='Followers'
            />
          ) : (
            <ComposeVisibilityButtonText privacy={privacy} />
          )
        }
      >
        {visibilityTitle}
      </ComposeSettingRow>

      <ComposeSettingRow
        autoFocus={focusOn === 'quote'}
        keepMenuOpenOnClick
        onClick={onQuotePolicy}
        value={<QuotePolicyText policy={quotePolicy} />}
      >
        {quotePolicyTitle}
      </ComposeSettingRow>

      <LanguageMenuItem onOpen={onLanguage} />

      <ComposeSwitchToMessageItem />
    </>
  );
};

const SettingsPage: React.FC<{
  title: React.ReactNode;
  onBack: () => void;
  children: React.ReactNode;
}> = ({ title, onBack, children }) => {
  const titleId = useId();

  return (
    <div role='group' aria-labelledby={titleId}>
      <MenuItem
        autoFocus
        icon={CaretLeftIcon}
        className={classes.settingBack}
        keepMenuOpenOnClick
        onClick={onBack}
      >
        <span className='sr-only'>
          <FormattedMessage
            id='compose.switch_modal.back'
            defaultMessage='Back'
          />
        </span>
        <span id={titleId}>{title}</span>
      </MenuItem>
      <MenuItemDivider />

      {children}
    </div>
  );
};

const QuotePolicyText: React.FC<{ policy: ApiQuotePolicy }> = ({ policy }) => {
  switch (policy) {
    case 'public':
      return (
        <FormattedMessage
          id='visibility_modal.quote_public'
          defaultMessage='Anyone'
        />
      );
    case 'followers':
      return (
        <FormattedMessage
          id='compose.visibility.quote_policy.followers'
          defaultMessage='Followers'
        />
      );
    default:
      return (
        <FormattedMessage
          id='visibility_modal.quote_nobody'
          defaultMessage='Just me'
        />
      );
  }
};

const ComposeQuotePolicyMenuItems: React.FC = () => {
  // Quote policy
  const quotePolicy = useAppSelector(selectComposeQuotePolicy);
  const privacy = useAppSelector(selectComposePrivacy);
  const disablePublicQuotes = privacy === 'private';

  const dispatch = useAppDispatch();
  const onQuotePolicyChange = useCallback(
    ({ value }: { value: string }) => {
      let newQuotePolicy: ApiQuotePolicy = 'nobody';
      switch (value) {
        case 'public':
          newQuotePolicy = 'public';
          break;
        case 'followers':
          newQuotePolicy = 'followers';
          break;
      }
      dispatch(setComposeQuotePolicy(newQuotePolicy));
    },
    [dispatch],
  );

  return (
    <>
      <MenuItemRadio
        name='quote_policy'
        value='public'
        checked={quotePolicy === 'public'}
        onChange={onQuotePolicyChange}
        disabled={disablePublicQuotes}
        keepMenuOpenOnClick
      >
        <QuotePolicyText policy='public' />
      </MenuItemRadio>

      <MenuItemRadio
        name='quote_policy'
        value='followers'
        checked={quotePolicy === 'followers'}
        onChange={onQuotePolicyChange}
        disabled={disablePublicQuotes}
        keepMenuOpenOnClick
      >
        <QuotePolicyText policy='followers' />
      </MenuItemRadio>

      <MenuItemRadio
        name='quote_policy'
        value='nobody'
        checked={quotePolicy === 'nobody'}
        onChange={onQuotePolicyChange}
        description={
          disablePublicQuotes && (
            <FormattedMessage
              id='compose.visibility.quote_policy.only_me_hint'
              defaultMessage="When your post's visibility is set to Followers, it can only be quoted by you."
            />
          )
        }
        keepMenuOpenOnClick
      >
        <QuotePolicyText policy='nobody' />
      </MenuItemRadio>
    </>
  );
};
