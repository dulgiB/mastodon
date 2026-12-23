import { CaretRightIcon } from '@phosphor-icons/react';

import { Icon } from '@/mastodon/components/icon';
import { MenuItem } from '@/mastodon/components/menu';

import classes from '../styles.module.scss';

/** Whippy Edition: an item of the settings menu that shows its current value. */
export const ComposeSettingRow: React.FC<
  Omit<React.ComponentProps<typeof MenuItem>, 'trailingContent' | 'value'> & {
    value: React.ReactNode;
  }
> = ({ value, ...props }) => (
  <MenuItem
    {...props}
    trailingContent={
      <span className={classes.settingValue}>
        {value}
        <Icon icon={CaretRightIcon} />
      </span>
    }
  />
);
