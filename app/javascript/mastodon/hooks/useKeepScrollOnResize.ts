import { useEffect, useRef } from 'react';

/**
 * Whippy Edition: brings an element back to where it was scrolled to when it
 * grows and shrinks again, as it does when a phone's on-screen keyboard goes
 * away and returns. The browser caps the scroll position while more of the
 * content fits and doesn't undo that. Any other change of position, such as
 * the browser following the cursor, is left alone.
 */
export function useKeepScrollOnResize<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    let height = element.clientHeight;
    let wanted = element.scrollTop;
    let current = wanted;

    const handleScroll = () => {
      // A change of height is dealt with below.
      if (
        element.clientHeight === height &&
        Math.abs(element.scrollTop - current) >= 1
      ) {
        wanted = element.scrollTop;
        current = wanted;
      }
    };

    const observer = new ResizeObserver(() => {
      const isCapped =
        element.scrollTop < wanted &&
        element.scrollTop + element.clientHeight >= element.scrollHeight - 1;
      const isUnmoved = Math.abs(element.scrollTop - current) < 1;

      height = element.clientHeight;
      if (isCapped || isUnmoved) {
        element.scrollTop = wanted;
      } else {
        wanted = element.scrollTop;
      }
      current = element.scrollTop;
    });

    element.addEventListener('scroll', handleScroll, { passive: true });
    observer.observe(element);

    return () => {
      element.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  return ref;
}
