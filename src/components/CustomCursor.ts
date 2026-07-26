import gsap from 'gsap';
import { $, $$ } from '../animations/utils';

/** Maxsus animatsiyali kursor */
export class CustomCursor {
  private dot: HTMLElement;
  private ring: HTMLElement;
  private mouseX = 0;
  private mouseY = 0;
  private ringX = 0;
  private ringY = 0;
  private rafId: number | null = null;

  constructor() {
    const dot = $('#cursor');
    const ring = $('#cursor-ring');

    if (!dot || !ring) {
      throw new Error('Cursor elements not found');
    }

    this.dot = dot;
    this.ring = ring;

    if (window.matchMedia('(pointer: coarse)').matches) return;

    this.bindEvents();
    this.animate();
  }

  private bindEvents(): void {
    document.addEventListener('mousemove', (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
    });

    // Magnetic hover elements
    const interactive = $$('a, button, .magnetic-btn, [data-magnetic]');
    interactive.forEach((el) => {
      el.addEventListener('mouseenter', () => {
        this.dot.classList.add('hover');
        this.ring.classList.add('hover');
      });
      el.addEventListener('mouseleave', () => {
        this.dot.classList.remove('hover');
        this.ring.classList.remove('hover');
      });
    });
  }

  private animate(): void {
    this.ringX += (this.mouseX - this.ringX) * 0.12;
    this.ringY += (this.mouseY - this.ringY) * 0.12;

    gsap.set(this.dot, { x: this.mouseX, y: this.mouseY, xPercent: -50, yPercent: -50 });
    gsap.set(this.ring, { x: this.ringX, y: this.ringY, xPercent: -50, yPercent: -50 });

    this.rafId = requestAnimationFrame(() => this.animate());
  }

  destroy(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }
}

/** Magnetic tugma effekti */
export function initMagneticButtons(): void {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  $$('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e as MouseEvent).clientX - rect.left - rect.width / 2;
      const y = (e as MouseEvent).clientY - rect.top - rect.height / 2;

      gsap.to(btn, {
        x: x * 0.3,
        y: y * 0.3,
        duration: 0.4,
        ease: 'power2.out',
      });
    });

    btn.addEventListener('mouseleave', () => {
      gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' });
    });
  });
}
