import './styles/main.css';
import { config } from './config';
import { LoadingScreen } from './components/LoadingScreen';
import { CustomCursor, initMagneticButtons } from './components/CustomCursor';
import { IntroManager } from './components/IntroManager';
import { initScrollSections } from './components/ScrollSections';
import { MusicPlayer } from './components/MusicPlayer';
import { initLenis, stopScroll } from './animations/smoothScroll';
import { ParticleEffect } from './effects/ParticleEffect';
import { $, prefersReducedMotion } from './animations/utils';

/** Taklifnoma — asosiy kirish nuqtasi */
class TaklifnomaApp {
  private cursor: CustomCursor | null = null;
  private musicPlayer: MusicPlayer | null = null;
  private footerParticles: ParticleEffect | null = null;

  constructor() {
    this.setMeta();
    this.init();
    // Используем переменные, чтобы TS не ругался
    void this.cursor;
    void this.footerParticles;
  }

  /** SEO meta ma'lumotlarini yangilash */
  private setMeta(): void {
    document.title = config.meta.title;

    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', config.meta.description);

    const loadingText = document.querySelector('.loading-text');
    if (loadingText) loadingText.textContent = config.texts.loading;
  }

  private async init(): Promise<void> {
    // Reduced motion — intro ni o'tkazib yuborish
    if (prefersReducedMotion()) {
      this.initReducedMotion();
      return;
    }

    // Custom cursor
    try {
      this.cursor = new CustomCursor();
    } catch {
      // Touch qurilmalar
    }

    initMagneticButtons();
    stopScroll();

    // Loading ekrani
    new LoadingScreen(() => {
      this.startExperience();
    });
  }

  private startExperience(): void {
    // Lenis smooth scroll (intro tugaguncha to'xtatilgan)
    initLenis();

    // Musiqa pleer
    try {
      this.musicPlayer = new MusicPlayer();
      this.musicPlayer.prepareForIntro();
    } catch {
      // Music player optional
    }

    // Scroll bo'limlar
    initScrollSections();

    // Footer particle effektlari
    const footerCanvas = document.getElementById('footer-canvas') as HTMLCanvasElement;
    if (footerCanvas) {
      this.footerParticles = new ParticleEffect(footerCanvas, 'hearts');
    }

    // Intro ketma-ketligi
    const intro = new IntroManager(
      () => {
        this.musicPlayer?.show();
      },
      () => {
        this.musicPlayer?.show();
        void this.musicPlayer?.start();
      }
    );

    intro.start();
  }

  /** Accessibility: reduced motion rejimi */
  private initReducedMotion(): void {
    const intro = $('#intro-container');
    const main = $('#main-content');
    const loading = $('#loading-screen');

    if (loading) loading.classList.add('hidden');
    if (intro) intro.style.display = 'none';
    if (main) {
      main.classList.add('visible');
      main.style.opacity = '1';
      main.style.pointerEvents = 'all';
    }

    initLenis();
    initScrollSections();
    initMagneticButtons();

    try {
      this.musicPlayer = new MusicPlayer();
      this.musicPlayer.show();
    } catch {
      // optional
    }
  }
}

// DOM tayyor bo'lganda ishga tushirish
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new TaklifnomaApp());
} else {
  new TaklifnomaApp();
}
