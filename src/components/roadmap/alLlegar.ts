/**
 * Calls «llega» once, when the piece comes into view from further down the page. Nothing to wait for if
 * it is already on screen or behind, or with reduced motion: then it returns nothing.
 * It returns how to stop waiting.
 */
export function alLlegar(pieza: HTMLElement, llega: () => void): (() => void) | undefined {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (pieza.getBoundingClientRect().top < window.innerHeight) return;
  const vigia = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada.isIntersecting) return;
      vigia.disconnect();
      llega();
    },
    // Well inside the screen, so the beginning is not missed.
    { rootMargin: "-25% 0px" },
  );
  vigia.observe(pieza);
  return () => vigia.disconnect();
}
