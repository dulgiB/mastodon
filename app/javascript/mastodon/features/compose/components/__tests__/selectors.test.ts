import { fromJS } from 'immutable';

import type { RootState } from '@/mastodon/store';

import { selectPrivateReplyWayBack } from '../selectors';

const wayBack = (
  parentVisibility: string | null,
  compose: Record<string, unknown> = {},
) =>
  selectPrivateReplyWayBack({
    compose: fromJS({
      id: null,
      in_reply_to: '1',
      privacy: 'direct',
      default_privacy: 'public',
      ...compose,
    }),
    statuses: fromJS(
      parentVisibility ? { 1: { id: '1', visibility: parentVisibility } } : {},
    ),
  } as unknown as RootState);

describe('selectPrivateReplyWayBack', () => {
  it.each([
    ['public', 'unlisted'],
    ['unlisted', 'unlisted'],
    ['private', 'private'],
    ['direct', null],
    [null, null],
  ])('for a reply to a %s post is %s', (parentVisibility, expected) => {
    expect(wayBack(parentVisibility)).toBe(expected);
  });

  it('keeps to followers when that is the default', () => {
    expect(wayBack('public', { default_privacy: 'private' })).toBe('private');
  });

  it('is null for a published reply', () => {
    expect(wayBack('public', { id: '2' })).toBeNull();
  });

  it('is null for a new message', () => {
    expect(wayBack('public', { in_reply_to: null })).toBeNull();
  });

  it('is null when the reply is not private', () => {
    expect(wayBack('public', { privacy: 'unlisted' })).toBeNull();
  });
});
