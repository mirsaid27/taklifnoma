import * as THREE from 'three';
import gsap from 'gsap';
import { onResize } from '../animations/utils';

/** Three.js 3D konvert sahna */
export class EnvelopeScene {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envelopeGroup: THREE.Group;
  private particles: THREE.Points | null = null;
  private mouseX = 0;
  private mouseY = 0;
  private rafId: number | null = null;
  private isOpen = false;
  private cleanupResize: (() => void) | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    this.camera.position.set(0, 0, 8);

    this.envelopeGroup = new THREE.Group();
    this.scene.add(this.envelopeGroup);

    this.setupLights();
    this.createEnvelope();
    this.createParticles();
    this.bindEvents();
    this.resize();
    this.cleanupResize = onResize(() => this.resize());
    this.animate();
  }

  private setupLights(): void {
    const ambient = new THREE.AmbientLight(0xf6f3ee, 0.4);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xd4af37, 1.2);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe6c89c, 0.5);
    fillLight.position.set(-5, 3, 3);
    this.scene.add(fillLight);

    const rimLight = new THREE.PointLight(0xd4af37, 0.8, 20);
    rimLight.position.set(0, -2, 4);
    this.scene.add(rimLight);
  }

  private createEnvelope(): void {
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.9,
      roughness: 0.15,
    });

    const ivoryMat = new THREE.MeshStandardMaterial({
      color: 0xf7f1e6,
      metalness: 0.05,
      roughness: 0.65,
    });

    const creamMat = new THREE.MeshStandardMaterial({
      color: 0xf4ead7,
      metalness: 0.03,
      roughness: 0.75,
    });

    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x2f2a26,
      metalness: 0.4,
      roughness: 0.6,
    });

    // Envelope body
    const bodyGeo = new THREE.BoxGeometry(5.2, 3.4, 0.08);
    const body = new THREE.Mesh(bodyGeo, creamMat);
    body.position.z = -0.05;
    body.receiveShadow = true;
    this.envelopeGroup.add(body);

    // Front plate
    const frontGeo = new THREE.PlaneGeometry(5, 3.2);
    const front = new THREE.Mesh(frontGeo, ivoryMat);
    front.position.set(0, 0, 0.05);
    front.castShadow = true;
    this.envelopeGroup.add(front);

    // Top flap shape
    const flapShape = new THREE.Shape();
    flapShape.moveTo(-2.6, 0);
    flapShape.lineTo(2.6, 0);
    flapShape.lineTo(0, 1.6);
    flapShape.closePath();

    const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    const flap = new THREE.Mesh(flapGeo, creamMat);
    flap.name = 'flap';
    flap.position.set(0, 1.85, 0.04);
    flap.rotation.x = Math.PI;
    flap.castShadow = true;
    this.envelopeGroup.add(flap);

    // Decorative edge
    const trimGeo = new THREE.BoxGeometry(5.35, 0.05, 0.08);
    const trim = new THREE.Mesh(trimGeo, goldMat);
    trim.position.set(0, -1.7, 0.05);
    this.envelopeGroup.add(trim);

    // Wax seal
    const sealGeo = new THREE.CylinderGeometry(0.4, 0.45, 0.12, 36);
    const seal = new THREE.Mesh(sealGeo, darkMat);
    seal.name = 'seal';
    seal.rotation.x = Math.PI / 2;
    seal.position.set(0, 0.3, 0.15);
    seal.castShadow = true;
    this.envelopeGroup.add(seal);

    const ringGeo = new THREE.TorusGeometry(0.32, 0.04, 16, 60);
    const ring = new THREE.Mesh(ringGeo, goldMat);
    ring.name = 'seal-ring';
    ring.position.set(0, 0.3, 0.22);
    ring.rotation.x = Math.PI / 2;
    this.envelopeGroup.add(ring);

    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.25);
    heartShape.bezierCurveTo(-0.18, 0.5, -0.5, 0.4, -0.5, 0.1);
    heartShape.bezierCurveTo(-0.5, -0.2, -0.15, -0.35, 0, -0.5);
    heartShape.bezierCurveTo(0.15, -0.35, 0.5, -0.2, 0.5, 0.1);
    heartShape.bezierCurveTo(0.5, 0.4, 0.18, 0.5, 0, 0.25);

    const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.05, bevelEnabled: false });
    const heart = new THREE.Mesh(heartGeo, goldMat);
    heart.name = 'seal-heart';
    heart.scale.set(0.7, 0.7, 0.7);
    heart.position.set(-0.05, 0.28, 0.25);
    this.envelopeGroup.add(heart);

    // Invitation card inside
    const cardGeo = new THREE.BoxGeometry(4.4, 3.0, 0.04);
    const card = new THREE.Mesh(cardGeo, ivoryMat);
    card.name = 'card';
    card.position.set(0, 0, -0.1);
    card.visible = false;
    card.castShadow = true;
    this.envelopeGroup.add(card);

    const borderGeo = new THREE.BoxGeometry(3.8, 0.04, 0.02);
    const borderTop = new THREE.Mesh(borderGeo, goldMat);
    borderTop.position.set(0, 1.3, 0.03);
    card.add(borderTop);

    const borderSideGeo = new THREE.BoxGeometry(0.04, 2.6, 0.02);
    const borderLeft = new THREE.Mesh(borderSideGeo, goldMat);
    borderLeft.position.set(-1.9, -0.05, 0.03);
    card.add(borderLeft);

    const borderRight = borderLeft.clone();
    borderRight.position.set(1.9, -0.05, 0.03);
    card.add(borderRight);

    const borderBottom = new THREE.Mesh(borderGeo, goldMat);
    borderBottom.position.set(0, -1.3, 0.03);
    card.add(borderBottom);

    // Floating animation
    gsap.to(this.envelopeGroup.position, {
      y: 0.1,
      duration: 2.5,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });

    gsap.to(this.envelopeGroup.rotation, {
      y: 0.08,
      duration: 3.8,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  private createParticles(): void {
    const count = 150;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6;
      sizes[i] = Math.random() * 2 + 0.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
      color: 0xd4af37,
      size: 0.04,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  private bindEvents(): void {
    document.addEventListener('mousemove', (e) => {
      this.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      this.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });
  }

  /** Konvertni ochish animatsiyasi */
  open(): Promise<void> {
    if (this.isOpen) return Promise.resolve();
    this.isOpen = true;

    return new Promise((resolve) => {
      const flap = this.envelopeGroup.getObjectByName('flap');
      const seal = this.envelopeGroup.getObjectByName('seal');
      const sealRing = this.envelopeGroup.getObjectByName('seal-ring');
      const sealHeart = this.envelopeGroup.getObjectByName('seal-heart');
      const card = this.envelopeGroup.getObjectByName('card');

      const tl = gsap.timeline({ onComplete: resolve });

      // Break seal
      if (seal) {
        tl.to(seal.scale, { x: 1.15, y: 1.15, z: 0.35, duration: 0.18, ease: 'power2.out' }, 0);
        tl.to(seal.position, { z: 0.42, duration: 0.22, ease: 'power2.out' }, 0);
        tl.to(seal.scale, { x: 0, y: 0, z: 0, duration: 0.2 }, 0.22);
      }
      if (sealRing) tl.to(sealRing.scale, { x: 0, y: 0, z: 0, duration: 0.2 }, 0.2);
      if (sealHeart) tl.to(sealHeart.scale, { x: 0, y: 0, z: 0, duration: 0.2 }, 0.2);

      // Open flap
      if (flap) {
        tl.to(flap.rotation, { x: -Math.PI * 0.85, duration: 0.7, ease: 'power3.inOut' }, 0.1);
      }

      // Show and slide card
      if (card) {
        tl.add(() => {
          card.visible = true;
        }, 0.4);
        tl.to(card.position, { y: 2.5, z: 0.5, duration: 0.6, ease: 'power3.out' }, 0.4);
      }

      // Camera zoom
      tl.to(this.camera.position, { z: 5.2, y: 0.45, duration: 0.75, ease: 'power3.inOut' }, 0.2);

      // Envelope tilt for exit
      tl.to(this.envelopeGroup.rotation, { x: -0.25, duration: 0.8, ease: 'power2.inOut' }, 0.2);
    });
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.canvas.parentElement || this.canvas;
    this.renderer.setSize(clientWidth, clientHeight);
    this.camera.aspect = clientWidth / clientHeight;
    this.camera.updateProjectionMatrix();
  }

  private animate(): void {
    this.rafId = requestAnimationFrame(() => this.animate());

    // Parallax
    this.envelopeGroup.rotation.y += (this.mouseX * 0.15 - this.envelopeGroup.rotation.y) * 0.05;
    this.envelopeGroup.rotation.x += (-this.mouseY * 0.1 - this.envelopeGroup.rotation.x) * 0.05;

    // Particles float
    if (this.particles) {
      this.particles.rotation.y += 0.001;
      const positions = this.particles.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += Math.sin(Date.now() * 0.001 + i) * 0.001;
      }
      this.particles.geometry.attributes.position.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.cleanupResize?.();
    this.renderer.dispose();
  }
}
