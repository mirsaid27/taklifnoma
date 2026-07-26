import * as THREE from 'three';
import { onResize } from '../animations/utils';

type ParticleEffectType = 'petals' | 'dust' | 'hearts' | 'fireflies';

interface ParticleConfig {
  count: number;
  color: number;
  size: number;
  speed: number;
  spread: { x: number; y: number; z: number };
}

const PRESETS: Record<ParticleEffectType, ParticleConfig> = {
  petals: {
    count: 60,
    color: 0xe6c89c,
    size: 0.08,
    speed: 0.008,
    spread: { x: 10, y: 8, z: 4 },
  },
  dust: {
    count: 200,
    color: 0xd4af37,
    size: 0.03,
    speed: 0.003,
    spread: { x: 12, y: 8, z: 6 },
  },
  hearts: {
    count: 30,
    color: 0xd4af37,
    size: 0.06,
    speed: 0.005,
    spread: { x: 8, y: 6, z: 3 },
  },
  fireflies: {
    count: 40,
    color: 0xd4af37,
    size: 0.05,
    speed: 0.004,
    spread: { x: 10, y: 6, z: 4 },
  },
};

/** Universal particle effect system */
export class ParticleEffect {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private particles: THREE.Points;
  private config: ParticleConfig;
  private velocities: Float32Array;
  private rafId: number | null = null;
  private cleanupResize: (() => void) | null = null;
  private type: ParticleEffectType;

  constructor(canvas: HTMLCanvasElement, type: ParticleEffectType = 'dust') {
    this.canvas = canvas;
    this.type = type;
    this.config = PRESETS[type];

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    this.camera.position.z = 5;

    const { geometry, velocities } = this.createParticles();
    this.velocities = velocities;

    const material = new THREE.PointsMaterial({
      color: this.config.color,
      size: this.config.size,
      transparent: true,
      opacity: type === 'fireflies' ? 0.8 : 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);

    this.resize();
    this.cleanupResize = onResize(() => this.resize());
    this.animate();
  }

  private createParticles(): { geometry: THREE.BufferGeometry; velocities: Float32Array } {
    const { count, spread } = this.config;
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * spread.x;
      positions[i * 3 + 1] = (Math.random() - 0.5) * spread.y;
      positions[i * 3 + 2] = (Math.random() - 0.5) * spread.z;

      velocities[i * 3] = (Math.random() - 0.5) * this.config.speed;
      velocities[i * 3 + 1] = -Math.random() * this.config.speed * 2;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * this.config.speed;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return { geometry, velocities };
  }

  private resize(): void {
    const parent = this.canvas.parentElement || this.canvas;
    const { clientWidth, clientHeight } = parent;
    if (clientWidth === 0 || clientHeight === 0) return;
    this.renderer.setSize(clientWidth, clientHeight);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
  }

  private animate(): void {
    this.rafId = requestAnimationFrame(() => this.animate());

    const positions = this.particles.geometry.attributes.position.array as Float32Array;
    const { spread } = this.config;
    const time = Date.now() * 0.001;

    for (let i = 0; i < positions.length / 3; i++) {
      const i3 = i * 3;

      if (this.type === 'petals') {
        positions[i3] += this.velocities[i3] + Math.sin(time + i) * 0.002;
        positions[i3 + 1] += this.velocities[i3 + 1];
        positions[i3 + 2] += Math.cos(time * 0.5 + i) * 0.001;
      } else if (this.type === 'fireflies') {
        positions[i3] += Math.sin(time * 2 + i * 0.5) * 0.003;
        positions[i3 + 1] += Math.cos(time * 1.5 + i) * 0.003;
        positions[i3 + 2] += this.velocities[i3 + 2];
      } else {
        positions[i3] += this.velocities[i3];
        positions[i3 + 1] += this.velocities[i3 + 1];
        positions[i3 + 2] += this.velocities[i3 + 2];
      }

      // Reset particles that fall off screen
      if (positions[i3 + 1] < -spread.y / 2) {
        positions[i3 + 1] = spread.y / 2;
        positions[i3] = (Math.random() - 0.5) * spread.x;
      }
      if (Math.abs(positions[i3]) > spread.x / 2) {
        this.velocities[i3] *= -1;
      }
    }

    this.particles.geometry.attributes.position.needsUpdate = true;

    // Firefly flicker
    if (this.type === 'fireflies') {
      const mat = this.particles.material as THREE.PointsMaterial;
      mat.opacity = 0.4 + Math.sin(time * 3) * 0.3;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.cleanupResize?.();
    this.particles.geometry.dispose();
    (this.particles.material as THREE.Material).dispose();
    this.renderer.dispose();
  }
}

/** CSS-based floating particles for envelope overlay */
export function createCSSParticles(container: HTMLElement, count = 30): void {
  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.className = 'css-particle';
    particle.style.cssText = `
      position: absolute;
      width: ${2 + Math.random() * 3}px;
      height: ${2 + Math.random() * 3}px;
      background: rgba(212, 175, 55, ${0.2 + Math.random() * 0.4});
      border-radius: 50%;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      pointer-events: none;
      animation: floatParticle ${4 + Math.random() * 4}s ease-in-out infinite;
      animation-delay: ${Math.random() * 4}s;
    `;
    container.appendChild(particle);
  }

  if (!document.getElementById('particle-keyframes')) {
    const style = document.createElement('style');
    style.id = 'particle-keyframes';
    style.textContent = `
      @keyframes floatParticle {
        0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.3; }
        25% { transform: translate(10px, -20px) scale(1.2); opacity: 0.8; }
        50% { transform: translate(-5px, -40px) scale(0.8); opacity: 0.5; }
        75% { transform: translate(15px, -25px) scale(1.1); opacity: 0.7; }
      }
    `;
    document.head.appendChild(style);
  }
}
