import { useCallback, useEffect, useId, useRef } from 'react';

import type { LocationState } from '@/mastodon/components/router';
import { useAppHistory } from '@/mastodon/components/router';

/**
 * Whippy Edition: while `isActive`, makes going back in the browser (a phone's
 * back button or gesture) call `onBack` instead of leaving the page.
 *
 * It works like the modals (components/modal_root.jsx), by adding a history
 * entry for the same page, and shares the history with them: a modal opened on
 * top adds its own entry and takes it away again some time after it closes, so
 * this waits for that before touching the history.
 */
export function useCloseOnHistoryBack(isActive: boolean, onBack: () => void) {
  const id = useId();
  const history = useAppHistory();

  const isActiveRef = useRef(false);
  const onBackRef = useRef(onBack);
  useEffect(() => {
    onBackRef.current = onBack;
  }, [onBack]);

  // Whether our entry is in the history, and whether we asked to go back from
  // it and have yet to get there.
  const hasEntry = useRef(false);
  const isLeaving = useRef(false);

  const sync = useCallback(() => {
    const { pathname, search, hash, state } = history.location;
    if (isLeaving.current || state?.mastodonModalKey) {
      return;
    }

    const isOnEntry = state?.closeOnBackId === id;
    if (isActiveRef.current && !hasEntry.current) {
      hasEntry.current = true;
      // The rest of the state stays as it is, focusTarget above all: a change
      // there counts as a navigation, which moves the focus to the page.
      const newState: LocationState = { ...state, closeOnBackId: id };
      history.push({ pathname, search, hash }, newState);
    } else if (!isActiveRef.current) {
      hasEntry.current = false;
      if (isOnEntry) {
        isLeaving.current = true;
        history.goBack();
      }
    }
  }, [history, id]);

  useEffect(
    () =>
      history.listen(({ state }, action) => {
        if (action !== 'POP') {
          return;
        }

        const wasLeaving = isLeaving.current;
        isLeaving.current = false;

        if (
          !wasLeaving &&
          isActiveRef.current &&
          hasEntry.current &&
          !state?.mastodonModalKey &&
          state?.closeOnBackId !== id
        ) {
          hasEntry.current = false;
          isActiveRef.current = false;
          onBackRef.current();
          return;
        }

        sync();
      }),
    [history, id, sync],
  );

  useEffect(() => {
    if (!isActive) {
      return;
    }

    isActiveRef.current = true;
    sync();

    return () => {
      isActiveRef.current = false;
      sync();
    };
  }, [isActive, sync]);
}
