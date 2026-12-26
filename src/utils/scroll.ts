/**
 * Immediately jumps both the document viewport and any locked inner scroll container
 * back to y=0 across desktop and mobile browsers/WebViews.
 */
export function scrollToTopInstant(): void {
  if (typeof window === 'undefined') return;
  try {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  } catch {
    window.scrollTo(0, 0);
  }
  if (document.scrollingElement) {
    document.scrollingElement.scrollTop = 0;
  }
  if (document.documentElement) {
    document.documentElement.scrollTop = 0;
  }
  if (document.body) {
    document.body.scrollTop = 0;
  }
  const containers = document.querySelectorAll<HTMLElement>('[data-scroll-container]');
  containers.forEach((el) => {
    el.scrollTop = 0;
  });
}
