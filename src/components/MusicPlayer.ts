import { config } from '../config';
import { $ } from '../animations/utils';
import { Volume2, VolumeX } from 'lucide';
import { iconToHtml } from './icons';

/** Fon musiqasi boshqaruvchisi */
export class MusicPlayer {
  private audio: HTMLAudioElement;
  private toggleBtn: HTMLButtonElement;
  private iconContainer: HTMLElement;
  private visualizer: HTMLElement;
  private player: HTMLElement;
  private isPlaying = false;

  constructor() {
    const audio = $('#bg-music') as HTMLAudioElement;
    const toggleBtn = $('#music-toggle') as HTMLButtonElement;
    const iconContainer = $('#music-icon') as HTMLElement;
    const visualizer = $('#music-visualizer') as HTMLElement;
    const player = $('#music-player') as HTMLElement;

    if (!audio || !toggleBtn || !iconContainer || !player) {
      throw new Error('Music player elements not found');
    }

    this.audio = audio;
    this.toggleBtn = toggleBtn;
    this.iconContainer = iconContainer;
    this.visualizer = visualizer;
    this.player = player;

    this.init();
  }

  private init(): void {
    const { music, texts } = config;

    this.audio.src = music.src;
    this.audio.muted = music.defaultMuted;
    this.audio.volume = 0.4;
    this.audio.loop = true;

    const titleEl = $('#music-title');
    if (titleEl) titleEl.textContent = music.title;

    this.updateIcon();
    this.toggleBtn.setAttribute('aria-label', music.defaultMuted ? texts.musicOn : texts.musicOff);
    this.toggleBtn.addEventListener('click', () => this.toggle());

    // Audio yuklanmagan bo'lsa xatolikni yashirish
    this.audio.addEventListener('error', () => {
      this.player.style.display = 'none';
    });
  }

  /** Musiqani yoqish (intro dan keyin) */
  show(): void {
    this.player.classList.add('visible');
  }

  private toggle(): void {
    if (this.isPlaying) {
      this.pause();
    } else {
      this.play();
    }
  }

  private async play(): Promise<void> {
    try {
      this.audio.muted = false;
      await this.audio.play();
      this.isPlaying = true;
      this.toggleBtn.classList.add('playing');
      this.visualizer.classList.add('active');
      this.toggleBtn.setAttribute('aria-label', config.texts.musicOff);
      this.updateIcon();
    } catch {
      // Autoplay blocked — foydalanuvchi qayta bosadi
    }
  }

  private pause(): void {
    this.audio.pause();
    this.isPlaying = false;
    this.toggleBtn.classList.remove('playing');
    this.visualizer.classList.remove('active');
    this.toggleBtn.setAttribute('aria-label', config.texts.musicOn);
    this.updateIcon();
  }

  private updateIcon(): void {
    const Icon = this.isPlaying ? Volume2 : VolumeX;
    this.iconContainer.innerHTML = iconToHtml(Icon, {
      'stroke-width': 1.5,
      width: 18,
      height: 18,
    });
  }

  /** Intro boshlanganda piano musiqasini tayyorlash */
  prepareForIntro(): void {
    this.audio.load();
  }

  /** Foydalanuvchi konvertni ochganda musiqa boshlanadi */
  public async start(): Promise<void> {
    await this.play();
  }
}
