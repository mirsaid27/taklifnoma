import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { splitIntoLetters, splitIntoChars, $, $$ } from './utils';

gsap.registerPlugin(ScrollTrigger);

const LUXURY_EASE = 'power3.out';
const CINEMATIC_EASE = 'power4.inOut';

/** Bismillah harflar animatsiyasi */
export function animateBismillah(text: string, container: HTMLElement): gsap.core.Timeline {
  container.innerHTML = splitIntoLetters(text);
  const letters = container.querySelectorAll('.letter');

  return gsap.timeline().fromTo(
    letters,
    { opacity: 0, y: 40, rotateX: -90 },
    {
      opacity: 1,
      y: 0,
      rotateX: 0,
      duration: 0.8,
      stagger: 0.04,
      ease: LUXURY_EASE,
    }
  );
}

/** Hero ismlar animatsiyasi */
export function animateHeroNames(): gsap.core.Timeline {
  const tl = gsap.timeline();

  const groomChars = $$('#hero-groom .char');
  const brideChars = $$('#hero-bride .char');
  const heart = document.querySelector('.hero-heart');
  const invitation = $('#hero-invitation');
  const scrollIndicator = document.querySelector('.scroll-indicator');

  tl.fromTo(
    groomChars,
    { opacity: 0, y: '100%' },
    { opacity: 1, y: '0%', duration: 1.2, stagger: 0.03, ease: CINEMATIC_EASE },
    0
  );

  if (heart) {
    tl.fromTo(
      heart,
      { opacity: 0, scale: 0, rotation: -180 },
      { opacity: 1, scale: 1, rotation: 0, duration: 1, ease: 'back.out(2)' },
      0.6
    );
  }

  tl.fromTo(
    brideChars,
    { opacity: 0, y: '100%' },
    { opacity: 1, y: '0%', duration: 1.2, stagger: 0.03, ease: CINEMATIC_EASE },
    0.8
  );

  if (invitation) {
    tl.fromTo(
      invitation,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1, ease: LUXURY_EASE },
      1.6
    );
  }

  if (scrollIndicator) {
    tl.fromTo(
      scrollIndicator,
      { opacity: 0 },
      { opacity: 1, duration: 0.8 },
      2.2
    );
  }

  return tl;
}

/** Scroll-triggered section animatsiyalari */
export function initScrollAnimations(): void {
  // Info cards
  $$('[data-animate="fade-up"]').forEach((el, i) => {
    gsap.fromTo(
      el,
      { opacity: 0, y: 60 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        delay: i * 0.15,
        ease: LUXURY_EASE,
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );
  });

  // Section titles
  $$('.section-title').forEach((title) => {
    gsap.fromTo(
      title,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 1.2,
        ease: CINEMATIC_EASE,
        scrollTrigger: {
          trigger: title,
          start: 'top 85%',
          toggleActions: 'play none none none',
        },
      }
    );
  });

  // Footer text
  const footerText = $('#footer-text');
  if (footerText) {
    gsap.fromTo(
      footerText,
      { opacity: 0, y: 40, scale: 0.95 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1.5,
        ease: CINEMATIC_EASE,
        scrollTrigger: {
          trigger: footerText,
          start: 'top 80%',
          toggleActions: 'play none none none',
        },
      }
    );
  }
}

/** Countdown flip animatsiyasi */
export function flipNumber(element: HTMLElement, newValue: string): void {
  if (element.textContent === newValue) return;
  element.classList.add('flip-animate');
  element.textContent = newValue;
  setTimeout(() => element.classList.remove('flip-animate'), 600);
}

/** Envelope ochilish animatsiyasi */
export function animateEnvelopeOpen(onComplete: () => void): gsap.core.Timeline {
  const tl = gsap.timeline({ onComplete });

  tl.to('#open-envelope-btn', { opacity: 0, y: -20, duration: 0.3 }, 0);
  tl.to('.scene-envelope', { opacity: 0, duration: 0.6, ease: CINEMATIC_EASE }, 0.15);

  return tl;
}

/** Intro dan main content ga o'tish */
export function transitionToMainContent(): gsap.core.Timeline {
  const tl = gsap.timeline();

  tl.to('#intro-container', {
    opacity: 0,
    duration: 1,
    ease: CINEMATIC_EASE,
    onComplete: () => {
      const intro = $('#intro-container');
      if (intro) {
        intro.style.display = 'none';
      }
    },
  });

  tl.to(
    '#main-content',
    {
      opacity: 1,
      pointerEvents: 'all',
      duration: 0.01,
    },
    0.5
  );

  tl.add(() => {
    const main = $('#main-content');
    if (main) main.classList.add('visible');
  }, 0.5);

  tl.to('#music-player', { opacity: 1, y: 0, duration: 0.8 }, 0.8);

  return tl;
}

export { gsap, ScrollTrigger, splitIntoLetters, splitIntoChars };
