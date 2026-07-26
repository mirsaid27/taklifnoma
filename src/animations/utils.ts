import gsap from 'gsap';

/** DOM elementni xavfsiz tanlash */
export function $(selector: string, parent: ParentNode = document): HTMLElement | null {
  return parent.querySelector(selector);
}

export function $$(selector: string, parent: ParentNode = document): HTMLElement[] {
  return Array.from(parent.querySelectorAll(selector));
}

/** Matnni harflarga ajratish */
export function splitIntoLetters(text: string, className = 'letter'): string {
  return text
    .split('')
    .map((char) =>
      char === ' '
        ? '<span class="space">&nbsp;</span>'
        : `<span class="${className}">${char}</span>`
    )
    .join('');
}

/** Matnni belgilarga ajratish */
export function splitIntoChars(text: string, className = 'char'): string {
  return text
    .split('')
    .map((char) =>
      char === ' '
        ? '<span class="space">&nbsp;</span>'
        : `<span class="${className}">${char}</span>`
    )
    .join('');
}

/** Rasm lazy loading */
export function lazyLoadImage(img: HTMLImageElement): void {
  if ('loading' in HTMLImageElement.prototype) {
    img.loading = 'lazy';
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLImageElement;
            if (el.dataset.src) {
              el.src = el.dataset.src;
              delete el.dataset.src;
            }
            observer.unobserve(el);
          }
        });
      },
      { rootMargin: '200px' }
    );
    observer.observe(img);
  }
}

/** Prefetch resurslar */
export function prefetch(url: string): void {
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = url;
  document.head.appendChild(link);
}

/** GSAP fade utility */
export function fadeOut(element: HTMLElement, duration = 1): gsap.core.Tween {
  return gsap.to(element, { opacity: 0, duration, ease: 'power2.inOut' });
}

export function fadeIn(element: HTMLElement, duration = 1): gsap.core.Tween {
  return gsap.fromTo(element, { opacity: 0 }, { opacity: 1, duration, ease: 'power2.inOut' });
}

/** Resize observer debounce */
export function onResize(callback: () => void, delay = 200): () => void {
  let timeout: ReturnType<typeof setTimeout>;
  const handler = () => {
    clearTimeout(timeout);
    timeout = setTimeout(callback, delay);
  };
  window.addEventListener('resize', handler);
  return () => window.removeEventListener('resize', handler);
}

/** Prefers reduced motion */
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Asset path helper for dev/prod */
export function assetPath(path: string): string {
  const base = import.meta.env.BASE_URL;
  return path.startsWith('/') ? `${base}${path.slice(1)}` : `${base}${path}`;
}
