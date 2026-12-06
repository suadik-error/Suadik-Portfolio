import { useEffect, useRef } from "react";

const revealTargets = [
  ".studio-work__item",
  ".project-list > .project-card",
  ".studio-capability",
  ".service-grid > .service-card",
  ".studio-founder",
].join(", ");

export function useScrollMotion(page) {
  const contentRef = useRef(null);
  const progressRef = useRef(null);

  useEffect(() => {
    const content = contentRef.current;
    const progress = progressRef.current;
    const scroller = document.scrollingElement;
    if (!content || !progress || !scroller) return;

    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets = Array.from(content.querySelectorAll(revealTargets));
    let frame = 0;
    let revealObserver;
    let sizeObserver;

    const updateProgress = () => {
      frame = 0;
      const distance = scroller.scrollHeight - scroller.clientHeight;
      const position = distance > 0 ? scroller.scrollTop / distance : 0;
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, position))})`;
    };

    const requestProgressUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateProgress);
    };

    const stop = () => {
      window.removeEventListener("scroll", requestProgressUpdate);
      window.removeEventListener("resize", requestProgressUpdate);
      window.cancelAnimationFrame(frame);
      frame = 0;
      revealObserver?.disconnect();
      sizeObserver?.disconnect();
    };

    const configure = () => {
      stop();
      if (preference.matches) {
        progress.style.transform = "";
        return;
      }

      updateProgress();
      window.addEventListener("scroll", requestProgressUpdate, { passive: true });
      window.addEventListener("resize", requestProgressUpdate);

      if (typeof ResizeObserver === "function") {
        sizeObserver = new ResizeObserver(requestProgressUpdate);
        sizeObserver.observe(document.body);
      }

      if (typeof IntersectionObserver === "function") {
        revealObserver = new IntersectionObserver((entries, observer) => {
          if (preference.matches) return;
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add("is-scroll-revealed");
            observer.unobserve(entry.target);
          }
        }, { threshold: 0.12 });
        for (const target of targets) {
          if (!target.classList.contains("is-scroll-revealed")) revealObserver.observe(target);
        }
      }
    };

    configure();
    preference.addEventListener("change", configure);
    return () => {
      stop();
      preference.removeEventListener("change", configure);
      targets.forEach((target) => target.classList.remove("is-scroll-revealed"));
    };
  }, [page]);

  return { contentRef, progressRef };
}
