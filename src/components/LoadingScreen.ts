import gsap from 'gsap';
import { $ } from '../animations/utils';

/** Luxury loading ekrani */
export class LoadingScreen {
  private screen: HTMLElement;
  private progressFill: HTMLElement;
  private progressRing: SVGCircleElement | null;
  private progress = 0;
  private onComplete?: () => void;

  constructor(onComplete?: () => void) {
    const screen = $('#loading-screen');
    if (!screen) throw new Error('Loading screen not found');

    this.screen = screen;
    this.progressFill = screen.querySelector('.loading-progress-fill') as HTMLElement;
    this.progressRing = screen.querySelector('.loading-ring-progress');
    this.onComplete = onComplete;

    this.simulateProgress();
  }

  private simulateProgress(): void {
    const targets = [15, 35, 55, 75, 90, 100];
    let index = 0;

    const tick = () => {
      if (index >= targets.length) {
        this.complete();
        return;
      }

      const target = targets[index];
      gsap.to(this, {
        progress: target,
        duration: 0.6 + Math.random() * 0.4,
        ease: 'power2.inOut',
        onUpdate: () => this.updateVisuals(),
        onComplete: () => {
          index++;
          setTimeout(tick, 100 + Math.random() * 200);
        },
      });
    };

    tick();
  }

  private updateVisuals(): void {
    if (this.progressFill) {
      this.progressFill.style.width = `${this.progress}%`;
    }
    if (this.progressRing) {
      const circumference = 339.292;
      const offset = circumference - (this.progress / 100) * circumference;
      this.progressRing.style.strokeDashoffset = String(offset);
    }
  }

  private complete(): void {
    gsap.to(this.screen, {
      opacity: 0,
      duration: 1.2,
      delay: 0.3,
      ease: 'power4.inOut',
      onComplete: () => {
        this.screen.classList.add('hidden');
        this.onComplete?.();
      },
    });
  }

  /** Haqiqiy yuklash progressi (ixtiyoriy) */
  setProgress(value: number): void {
    this.progress = Math.min(100, Math.max(0, value));
    this.updateVisuals();
  }
}
