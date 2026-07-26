import { config } from '../config';
import {
  animateBismillah,
  animateHeroNames,
  animateEnvelopeOpen,
  transitionToMainContent,
  gsap,
} from '../animations/gsapAnimations';
import { splitIntoChars, $ } from '../animations/utils';
import { stopScroll, startScroll } from '../animations/smoothScroll';
import { EnvelopeScene } from '../effects/EnvelopeScene';
import { ParticleEffect, createCSSParticles } from '../effects/ParticleEffect';

type IntroPhase = 'bismillah' | 'envelope' | 'hero' | 'complete';

/** Intro sahifalar boshqaruvchisi */
export class IntroManager {
  private phase: IntroPhase = 'bismillah';
  private envelopeScene: EnvelopeScene | null = null;
  private heroParticles: ParticleEffect | null = null;
  private onComplete?: () => void;
  private onEnvelopeOpen?: () => void;

  constructor(onComplete?: () => void, onEnvelopeOpen?: () => void) {
    this.onComplete = onComplete;
    this.onEnvelopeOpen = onEnvelopeOpen;
    stopScroll();
    this.setupContent();
  }

  private setupContent(): void {
    const { couple, texts } = config;

    // Hero names
    const groomEl = $('#hero-groom');
    const brideEl = $('#hero-bride');
    if (groomEl) groomEl.innerHTML = splitIntoChars(couple.groom);
    if (brideEl) brideEl.innerHTML = splitIntoChars(couple.bride);

    const invitationEl = $('#hero-invitation');
    if (invitationEl) invitationEl.textContent = texts.invitation;

    // Envelope button
    const btn = $('#open-envelope-btn');
    const btnText = btn?.querySelector('.btn-text');
    if (btnText) btnText.textContent = texts.openInvitation;
  }

  /** Intro ketma-ketligini boshlash */
  start(): void {
    this.playBismillah();
  }

  private playBismillah(): void {
    const scene = $('#scene-bismillah');
    const textEl = $('#bismillah-text');
    if (!scene || !textEl) return;

    const tl = gsap.timeline();

    tl.add(animateBismillah(config.texts.bismillah, textEl));
    tl.to({}, { duration: 2 }); // Pause to read
    tl.to(scene, {
      opacity: 0,
      duration: 1.5,
      ease: 'power4.inOut',
      onComplete: () => {
        scene.style.visibility = 'hidden';
        this.showEnvelope();
      },
    });
  }

  private showEnvelope(): void {
    this.phase = 'envelope';
    const scene = $('#scene-envelope');
    if (!scene) return;

    gsap.set(scene, { visibility: 'visible' });
    gsap.to(scene, { opacity: 1, duration: 1.2, ease: 'power3.out' });

    // Init Three.js envelope
    const canvas = document.getElementById('envelope-canvas') as HTMLCanvasElement;
    if (canvas) {
      this.envelopeScene = new EnvelopeScene(canvas);
    }

    // CSS particles
    const particlesContainer = $('#envelope-particles');
    if (particlesContainer) createCSSParticles(particlesContainer);

    // Show open button
    gsap.to('#open-envelope-btn', {
      opacity: 1,
      y: 0,
      duration: 1,
      delay: 0.8,
      ease: 'power3.out',
    });

    // Bind open button
    const btn = $('#open-envelope-btn');
    btn?.addEventListener('click', () => this.openEnvelope());
  }

  private async openEnvelope(): Promise<void> {
    const btn = $('#open-envelope-btn');
    if (btn) btn.style.pointerEvents = 'none';

    const envelopeScene = $('#scene-envelope');
    if (envelopeScene) envelopeScene.classList.add('opened');

    this.onEnvelopeOpen?.();

    if (this.envelopeScene) {
      await this.envelopeScene.open();
    }

    animateEnvelopeOpen(() => {
      this.envelopeScene?.destroy();
      this.envelopeScene = null;
    });

    this.showHero();
  }

  private showHero(): void {
    this.phase = 'hero';
    const envelopeScene = $('#scene-envelope');
    const heroScene = $('#scene-hero');

    if (envelopeScene) {
      envelopeScene.style.visibility = 'hidden';
    }

    if (!heroScene) return;

    gsap.set(heroScene, { visibility: 'visible' });
    gsap.to(heroScene, { opacity: 1, duration: 1.5, ease: 'power4.inOut' });

    // Hero particle effects
    const heroCanvas = document.getElementById('hero-canvas') as HTMLCanvasElement;
    if (heroCanvas) {
      this.heroParticles = new ParticleEffect(heroCanvas, 'petals');
    }

    animateHeroNames();

    // Auto transition after delay or on scroll
    setTimeout(() => this.completeIntro(), 15000);

    // Also allow click/tap to continue
    heroScene.addEventListener('click', () => this.completeIntro(), { once: true });

    // Show scroll hint
    window.addEventListener(
      'wheel',
      () => this.completeIntro(),
      { once: true, passive: true }
    );
  }

  private completeIntro(): void {
    if (this.phase === 'complete') return;
    this.phase = 'complete';

    transitionToMainContent().eventCallback('onComplete', () => {
      this.heroParticles?.destroy();
      startScroll();
      this.onComplete?.();
    });
  }
}
