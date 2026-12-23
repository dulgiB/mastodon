import type React from 'react';
import { useCallback, useId, useMemo, useState } from 'react';

import { defineMessages, FormattedMessage, useIntl } from 'react-intl';

import { MagnifyingGlassIcon } from '@phosphor-icons/react';

import { changeComposeLanguage } from '@/mastodon/actions/compose';
import { saveSettings } from '@/mastodon/actions/settings';
import { Combobox } from '@/mastodon/components/form_fields';
import { ComboboxMenuItem } from '@/mastodon/components/form_fields/combobox_field';
import { useMenuContext } from '@/mastodon/components/menu';
import { PopoverMenuCard } from '@/mastodon/components/menu/card';
import { languages as initialStateLanguages } from '@/mastodon/initial_state';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';

import classes from '../styles.module.scss';

import { useLanguageList } from './hooks';
import { ComposeSettingRow } from './setting_row';

const messages = defineMessages({
  searchPlaceholder: {
    id: 'compose.language.search',
    defaultMessage: 'Search languages...',
  },
});

function getLanguageNameFromCode(code: string) {
  const language = initialStateLanguages?.find(
    ([languageCode]) => code === languageCode,
  );
  return language ? language[1] : undefined;
}

/** Whippy Edition: an item of the settings menu rather than a button of its own. */
export const LanguageMenuItem: React.FC<{ onOpen: () => void }> = ({
  onOpen,
}) => {
  const langCode = useAppSelector(
    (state) => state.compose.get('language') as string,
  );

  return (
    <ComposeSettingRow
      onClick={onOpen}
      value={getLanguageNameFromCode(langCode) ?? langCode}
    >
      <FormattedMessage id='about.language_label' defaultMessage='Language' />
    </ComposeSettingRow>
  );
};

/** Must be inside the <Menu> whose trigger the list is to open from. */
export const LanguagePopover: React.FC<{
  isOpen: boolean;
  onClose: () => void;
}> = ({ isOpen, onClose }) => {
  const { popover } = useMenuContext();
  const { openMenu } = popover;

  // Back to the menu, as the other settings stay in it after a choice too.
  const handleSelected = useCallback(() => {
    onClose();
    openMenu();
  }, [onClose, openMenu]);

  return (
    <PopoverMenuCard
      isOpen={isOpen}
      placement='top-end'
      strategy='fixed'
      reference={popover.reference}
      container={null}
      className={classes.languageMenu}
      maxWidth={280}
      onClose={onClose}
    >
      <LanguageDropdown onClose={handleSelected} />
    </PopoverMenuCard>
  );
};

interface LanguageObject {
  id: string;
  code: string;
  name: string;
  localName: string;
}

export const LanguageDropdown: React.FC<{ onClose: () => void }> = ({
  onClose,
}) => {
  const intl = useIntl();
  const dispatch = useAppDispatch();

  const [inputValue, setInputValue] = useState('');
  const { languages, onSearch } = useLanguageList();

  const handleSearch: React.ChangeEventHandler<HTMLInputElement> = useCallback(
    (event) => {
      setInputValue(event.target.value);
      onSearch(event.target.value);
    },
    [onSearch],
  );
  const handleSelectLanguage = useCallback(
    ({ code }: LanguageObject) => {
      if (code) {
        dispatch(changeComposeLanguage(code));
        dispatch(saveSettings());
        onClose();
      }
    },
    [dispatch, onClose],
  );

  const uniqueId = useId();
  const languageObjects = useMemo(
    () =>
      languages.map(([code, name, localName]) => ({
        id: `${uniqueId}-${code}`,
        code,
        name,
        localName,
      })),
    [languages, uniqueId],
  );

  return (
    <Combobox
      autoFocus
      listBoxType='in-place'
      value={inputValue}
      onChange={handleSearch}
      placeholder={intl.formatMessage(messages.searchPlaceholder)}
      icon={MagnifyingGlassIcon}
      items={languageObjects}
      renderItem={renderLanguageItem}
      onSelectItem={handleSelectLanguage}
      wrapperClassName={classes.languageComboboxWrapper}
      listBoxClassName={classes.languageListBox}
    />
  );
};

function renderLanguageItem({ code, name, localName }: LanguageObject) {
  return (
    <ComboboxMenuItem>
      <span>
        <strong lang={code}>{localName}</strong> ({name})
      </span>
    </ComboboxMenuItem>
  );
}
