export function onceInView(element: Element, callback: () => void, signal?: AbortSignal): void {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.at(-1)?.isIntersecting) return;
      observer.disconnect();
      callback();
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  observer.observe(element);
  signal?.addEventListener('abort', () => observer.disconnect());
}
