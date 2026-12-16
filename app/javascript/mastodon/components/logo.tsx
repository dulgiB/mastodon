import type React from 'react';

import classNames from 'classnames';

import IconLogoSvg from '@/images/logo-symbol-icon.svg?react';
import wordmark from '@/images/logos/wordmark_dark.png';

export const WordmarkLogo: React.FC = () => (
  <img src={wordmark} alt='Whippy Edition' className='logo logo--wordmark' />
);

export const IconLogo: React.FC<React.ComponentPropsWithRef<'svg'>> = ({
  className,
  role = 'img',
  ...otherProps
}) => (
  <IconLogoSvg
    viewBox='0 0 79 79'
    className={classNames('logo logo--icon', className)}
    role={role}
    aria-label={role !== 'presentation' ? 'Mastodon' : undefined}
    {...otherProps}
  />
);

export const SymbolLogo: React.FC = () => (
  <span
    role='img'
    aria-label='Whippy Edition'
    className='logo logo--icon logo--icon-themed'
  />
);
