import { useEffect, RefObject } from 'react';

interface UseInfiniteScrollOptions {
  /** A ref to the element that will trigger the callback when it enters the viewport. */
  targetRef: RefObject<Element>;
  /** The callback function to execute when the target is intersecting. */
  onIntersect: () => void;
  /** A boolean to enable or disable the observer. Useful for stopping when there's no more data. */
  enabled?: boolean;
  /** Intersection Observer options (root, rootMargin, threshold). */
  options?: IntersectionObserverInit;
}

/**
 * A custom hook to implement infinite scrolling. It uses the Intersection Observer API
 * to detect when a target element is visible in the viewport and triggers a callback.
 *
 * @param {UseInfiniteScrollOptions} params - The options for the infinite scroll hook.
 */
export const useInfiniteScroll = ({
  targetRef,
  onIntersect,
  enabled = true,
  options = { root: null, rootMargin: '0px', threshold: 0.1 },
}: UseInfiniteScrollOptions) => {
  useEffect(() => {
    if (!enabled) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onIntersect();
    }, options);

    const target = targetRef.current;
    if (target) observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [targetRef, enabled, options, onIntersect]);
};