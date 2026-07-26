import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let lenis: Lenis | null = null;

/** Lenis smooth scroll ishga tushirish */
export function initLenis(): Lenis {
  lenis = new Lenis({
    duration: 1.4,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis?.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  return lenis;
}

/** Scrollni vaqtincha to'xtatish (intro sahifalar uchun) */
export function stopScroll(): void {
  lenis?.stop();
  document.body.style.overflow = 'hidden';
}

/** Scrollni qayta yoqish */
export function startScroll(): void {
  lenis?.start();
  document.body.style.overflow = '';
}

/** Lenis instansini olish */
export function getLenis(): Lenis | null {
  return lenis;
}

/** Lenis ni yo'q qilish */
export function destroyLenis(): void {
  lenis?.destroy();
  lenis = null;
}
