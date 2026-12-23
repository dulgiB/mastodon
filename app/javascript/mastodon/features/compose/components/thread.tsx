import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

import { useLocation } from 'react-router';

import { fetchStatus, revealStatus } from '@/mastodon/actions/statuses';
import { Status } from '@/mastodon/components/status';
import { minimizeComposer } from '@/mastodon/reducers/slices/composer';
import { getAncestorsIds } from '@/mastodon/selectors/contexts';
import { useAppDispatch, useAppSelector } from '@/mastodon/store';

import classes from '../styles.module.scss';

const noop = () => undefined;

/**
 * Whippy Edition: the conversation above the reply being written, from its
 * first post down to the one replied to, each in full. It takes the place of
 * the two-line quote (./reply.tsx) where the composer fills the screen.
 */
export const ComposeThread: React.FC<{ replyId: string }> = ({ replyId }) => {
  const dispatch = useAppDispatch();

  // Includes the post replied to, as the last one.
  const statusIds = useAppSelector((state) => getAncestorsIds(state, replyId));

  // Coming from a timeline, the posts further up are not loaded yet.
  const isComplete = useAppSelector((state) => {
    const firstId = statusIds[0] ?? replyId;
    return (
      state.statuses.has(firstId) &&
      !state.statuses.getIn([firstId, 'in_reply_to_id'])
    );
  });
  useEffect(() => {
    if (!isComplete) {
      dispatch(fetchStatus(replyId, { alsoFetchContext: true }));
    }
    // Once per post: a deleted or hidden parent never completes the thread.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, replyId]);

  // Replying to a post means having it in view, content warning or not. The
  // warning's own button can still fold it again.
  const hasStatus = useAppSelector((state) => state.statuses.has(replyId));
  useEffect(() => {
    if (hasStatus) {
      dispatch(revealStatus(replyId));
    }
  }, [dispatch, replyId, hasStatus]);

  // The composer covers the page, so a link followed from the thread would
  // open out of sight. Keep the draft and step aside.
  const { pathname } = useLocation();
  const initialPathname = useRef(pathname);
  useEffect(() => {
    if (pathname !== initialPathname.current) {
      dispatch(minimizeComposer());
    }
  }, [dispatch, pathname]);

  const contentRef = useKeepReplyInView(statusIds.length);

  return (
    <div className={classes.thread}>
      <div ref={contentRef}>
        {statusIds.map((statusId, index) => (
          <Status
            key={statusId}
            id={statusId}
            rootId={replyId}
            contextType='thread'
            previousId={statusIds[index - 1]}
            nextId={statusIds[index + 1]}
            onOpen={noop}
            showActions={false}
            showFullContent
            unfocusable
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Opens the thread at its end, the post replied to, and holds that place while
 * earlier posts load in above, the on-screen keyboard comes and goes or the
 * text area below grows.
 */
function useKeepReplyInView(postCount: number) {
  const contentRef = useRef<HTMLDivElement>(null);
  // How far down the thread the lower edge of the visible part is, or null for
  // its end until the reader touches it. The scroll position can't stand in for
  // this: the browser caps it while the keyboard is away and more posts fit.
  const readTo = useRef<number | null>(null);
  const appliedScroll = useRef(0);
  const scrollerHeight = useRef(0);
  const threadHeight = useRef(0);

  const getScroller = useCallback(() => {
    let node = contentRef.current?.parentElement;
    while (node && !/auto|scroll/.test(getComputedStyle(node).overflowY)) {
      node = node.parentElement;
    }
    return node;
  }, []);

  const applyScroll = useCallback((scroller: HTMLElement) => {
    scrollerHeight.current = scroller.clientHeight;
    scroller.scrollTop =
      (readTo.current ?? scroller.scrollHeight) - scroller.clientHeight;
    appliedScroll.current = scroller.scrollTop;
  }, []);

  useLayoutEffect(() => {
    const scroller = getScroller();
    const height = contentRef.current?.offsetHeight ?? 0;
    if (readTo.current !== null) {
      readTo.current += height - threadHeight.current;
    }
    if (scroller) {
      applyScroll(scroller);
    }
    threadHeight.current = height;
  }, [applyScroll, getScroller, postCount]);

  useEffect(() => {
    const content = contentRef.current;
    const scroller = getScroller();
    if (!content || !scroller) {
      return;
    }

    const observer = new ResizeObserver(() => {
      applyScroll(scroller);
      threadHeight.current = content.offsetHeight;
    });
    observer.observe(content);
    observer.observe(scroller);

    const handleTouch = () => {
      readTo.current ??= scroller.scrollTop + scroller.clientHeight;
    };
    const handleScroll = () => {
      // Leave out the browser's own adjustment to a new height and ours.
      if (
        scroller.clientHeight !== scrollerHeight.current ||
        Math.abs(scroller.scrollTop - appliedScroll.current) < 1
      ) {
        return;
      }
      readTo.current = scroller.scrollTop + scroller.clientHeight;
      appliedScroll.current = scroller.scrollTop;
    };
    const events = ['pointerdown', 'wheel', 'keydown'] as const;
    for (const event of events) {
      scroller.addEventListener(event, handleTouch, { passive: true });
    }
    scroller.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      for (const event of events) {
        scroller.removeEventListener(event, handleTouch);
      }
      scroller.removeEventListener('scroll', handleScroll);
    };
  }, [applyScroll, getScroller]);

  return contentRef;
}
