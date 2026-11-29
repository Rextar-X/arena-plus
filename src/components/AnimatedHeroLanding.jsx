// src/components/AnimatedHeroLanding.jsx
// Premium 3D WebGL Pinned-Artifact Hero Landing Page for ARENA+
// Inspired by high-end creative technology editorial design

import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import Lenis from 'lenis';
import { 
  ArrowRight, Sparkles, BookOpen, Compass, FolderOpen, 
  Layers, Zap, RefreshCw, Eye, CheckCircle2, ChevronDown 
} from 'lucide-react';

// Color themes
const THEMES = {
  obsidian: {
    name: 'Obsidian',
    bg: '#0a0a0d',
    textPrimary: '#f4f3ef',
    textSecondary: '#8a8880',
    accent: '#38bdf8', // Electric Cyan
    accentGlow: 'rgba(56, 189, 248, 0.35)',
    cardBg: 'rgba(255, 255, 255, 0.04)',
    cardBorder: 'rgba(255, 255, 255, 0.1)',
    pillBg: '#f4f3ef',
    pillText: '#0a0a0d',
    coreColor: 0x38bdf8,
    attenuationColor: 0x0ea5e9,
    lightIntensity: 2.2,
  },
  alabaster: {
    name: 'Alabaster',
    bg: '#f6f4ee',
    textPrimary: '#121214',
    textSecondary: '#63615a',
    accent: '#d97706', // Warm Amber
    accentGlow: 'rgba(217, 119, 6, 0.35)',
    cardBg: 'rgba(0, 0, 0, 0.03)',
    cardBorder: 'rgba(0, 0, 0, 0.08)',
    pillBg: '#121214',
    pillText: '#f6f4ee',
    coreColor: 0xf59e0b,
    attenuationColor: 0xd97706,
    lightIntensity: 1.8,
  }
};

export default function AnimatedHeroLanding({ onEnterApp, onNavigateSection }) {
  const mountRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const [themeKey, setThemeKey] = useState('obsidian');
  const [isWiping, setIsWiping] = useState(false);
  const [activeSection, setActiveSection] = useState(0);
  const theme = THEMES[themeKey];

  // Canvas textures generator
  const createEtchedTexture = useCallback((isDark) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1536;
    const ctx = canvas.getContext('2d');

    // Background
    ctx.clearRect(0, 0, 1024, 1536);

    // Grid crosshairs
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 1.5;
    
    // Outer border guide
    ctx.strokeRect(40, 40, 944, 1456);
    
    // Cross marks in corners
    const drawCross = (x, y) => {
      ctx.beginPath();
      ctx.moveTo(x - 12, y);
      ctx.lineTo(x + 12, y);
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x, y + 12);
      ctx.stroke();
    };
    drawCross(60, 60);
    drawCross(964, 60);
    drawCross(60, 1476);
    drawCross(964, 1476);

    // Editorial text markings
    ctx.fillStyle = isDark ? '#ffffff' : '#111111';
    ctx.font = 'bold 36px "Space Grotesk", sans-serif';
    ctx.fillText('ARENA+ // HYPER-BLOCK', 70, 130);

    ctx.font = '500 20px "Space Grotesk", monospace';
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.7)';
    ctx.fillText('NODE_ID: 0x8F4E2 · LATENT GRAPH', 70, 170);

    // Middle technical coordinate scale
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.4)';
    for (let i = 0; i < 20; i++) {
      const y = 300 + i * 45;
      ctx.fillRect(70, y, i % 5 === 0 ? 30 : 12, 1.5);
      if (i % 5 === 0) {
        ctx.font = '14px monospace';
        ctx.fillText(`+${i * 5}`, 110, y + 4);
      }
    }

    // Centered glyph
    ctx.fillStyle = isDark ? '#38bdf8' : '#d97706';
    ctx.font = '900 140px "Anton", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+', 512, 800);

    // Bottom block metadata
    ctx.textAlign = 'left';
    ctx.font = 'bold 18px "Space Grotesk", monospace';
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.85)';
    ctx.fillText('STATUS: SYNAPTIC_CONNECTED', 70, 1380);
    ctx.font = '14px "Space Grotesk", monospace';
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
    ctx.fillText('CHANNELS: 14 // MUTUAL CONNECTIONS: 38', 70, 1410);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Card textures for floating objects
  const createCardTexture = useCallback((title, subtitle, tag, isDark, type) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');

    // Rounded card background
    ctx.fillStyle = isDark ? '#141418' : '#ffffff';
    ctx.beginPath();
    ctx.roundRect(4, 4, 504, 352, 20);
    ctx.fill();

    // Border
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.12)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Tag Pill
    ctx.fillStyle = isDark ? 'rgba(56,189,248,0.18)' : 'rgba(217,119,6,0.12)';
    ctx.beginPath();
    ctx.roundRect(30, 30, 140, 32, 16);
    ctx.fill();

    ctx.fillStyle = isDark ? '#38bdf8' : '#d97706';
    ctx.font = 'bold 13px "Space Grotesk", sans-serif';
    ctx.fillText(tag.toUpperCase(), 46, 51);

    // Title
    ctx.fillStyle = isDark ? '#ffffff' : '#0f0f11';
    ctx.font = 'bold 24px "Space Grotesk", sans-serif';
    ctx.fillText(title, 32, 115);

    // Subtitle body text
    ctx.fillStyle = isDark ? '#9ca3af' : '#4b5563';
    ctx.font = '15px "Newsreader", serif';
    ctx.fillText(subtitle, 32, 160);

    // Footer decoration
    ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(32, 280, 448, 1);

    ctx.fillStyle = isDark ? '#6b7280' : '#9ca3af';
    ctx.font = '12px monospace';
    ctx.fillText('ARENA+ BLOCK // SYNCED', 32, 312);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Soft drop shadow texture
  const createShadowTexture = useCallback(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 240);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.7)');
    grad.addColorStop(0.3, 'rgba(0, 0, 0, 0.4)');
    grad.addColorStop(0.7, 'rgba(0, 0, 0, 0.1)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  // Main Three.js Scene Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(
      32,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 11);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.4);
    dirLight1.position.set(5, 8, 6);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 1.4);
    dirLight2.position.set(-6, -4, 4);
    scene.add(dirLight2);

    // Central Monolith Group (Pinned Knowledge Block)
    const monolithGroup = new THREE.Group();
    scene.add(monolithGroup);

    // 1. Outer Refractive Glass Shell
    const isDark = themeKey === 'obsidian';
    const glassGeometry = new THREE.BoxGeometry(2.4, 3.6, 0.95);
    const etchedTexture = createEtchedTexture(isDark);

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 0.94,
      opacity: 1,
      transparent: true,
      roughness: 0.05,
      ior: 1.52,
      thickness: 1.8,
      specularIntensity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      attenuationColor: isDark ? 0x0284c7 : 0xd97706,
      attenuationDistance: 2.2,
      map: etchedTexture,
    });

    const glassMesh = new THREE.Mesh(glassGeometry, glassMaterial);
    monolithGroup.add(glassMesh);

    // 2. Inner Refractive / Neural Core
    const coreGeometry = new THREE.OctahedronGeometry(0.75, 1);
    const coreMaterial = new THREE.MeshStandardMaterial({
      color: isDark ? 0x38bdf8 : 0xf59e0b,
      emissive: isDark ? 0x0284c7 : 0xd97706,
      emissiveIntensity: 0.65,
      roughness: 0.2,
      metalness: 0.5,
      wireframe: true,
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    monolithGroup.add(coreMesh);

    // 3. Glowing Synaptic Nodes inside the Glass
    const nodesGroup = new THREE.Group();
    const nodeSpheres = [];
    const nodeGeo = new THREE.SphereGeometry(0.045, 16, 16);
    const nodeMat = new THREE.MeshBasicMaterial({
      color: isDark ? 0x7dd3fc : 0xfbbf24,
    });

    const nodePositions = [
      [-0.7, 1.0, 0.1],
      [0.6, 0.9, -0.1],
      [-0.4, 0.2, -0.2],
      [0.5, -0.3, 0.2],
      [-0.6, -1.0, 0.1],
      [0.4, -1.1, -0.1],
      [0.0, 0.0, 0.25],
    ];

    nodePositions.forEach((pos) => {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      node.position.set(pos[0], pos[1], pos[2]);
      nodesGroup.add(node);
      nodeSpheres.push(node);
    });

    // Connecting Synaptic Lines
    const lineMat = new THREE.LineBasicMaterial({
      color: isDark ? 0x0284c7 : 0xf59e0b,
      transparent: true,
      opacity: 0.45,
    });
    const linePoints = [];
    for (let i = 0; i < nodePositions.length - 1; i++) {
      linePoints.push(new THREE.Vector3(...nodePositions[i]));
      linePoints.push(new THREE.Vector3(...nodePositions[i + 1]));
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(linePoints);
    const lineMesh = new THREE.LineSegments(lineGeo, lineMat);
    nodesGroup.add(lineMesh);
    monolithGroup.add(nodesGroup);

    // 4. Soft Shadow underneath
    const shadowGeo = new THREE.PlaneGeometry(3.6, 3.6);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createShadowTexture(),
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -2.4, 0);
    monolithGroup.add(shadowMesh);

    // 5. Floating Orbital Blocks (Are.na Idea Cards)
    const floatingCardsGroup = new THREE.Group();
    scene.add(floatingCardsGroup);

    const cardsData = [
      {
        title: 'Network Graph',
        sub: 'Ideas exist in webs, not silos.',
        tag: 'Channel',
        pos: [-4.2, 1.5, -1.8],
        rot: [0.1, 0.25, -0.05],
      },
      {
        title: 'Spaced Recall',
        sub: 'SM-2 algorithmic mastery.',
        tag: 'Studio',
        pos: [4.4, 0.8, -1.2],
        rot: [-0.15, -0.3, 0.08],
      },
      {
        title: 'Grounded AI',
        sub: 'Zero hallucinations. True sources.',
        tag: 'Research',
        pos: [-3.8, -2.2, -2.0],
        rot: [0.08, 0.18, 0.05],
      },
      {
        title: 'Multi-Connect',
        sub: '1 block in 10 channels. Live.',
        tag: 'Connection',
        pos: [4.0, -2.0, -1.6],
        rot: [-0.05, -0.22, -0.06],
      },
    ];

    const cardMeshes = [];
    cardsData.forEach((c) => {
      const cardTex = createCardTexture(c.title, c.sub, c.tag, isDark);
      const cardGeo = new THREE.PlaneGeometry(2.2, 1.5);
      const cardMat = new THREE.MeshBasicMaterial({
        map: cardTex,
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
      });
      const cardMesh = new THREE.Mesh(cardGeo, cardMat);
      cardMesh.position.set(...c.pos);
      cardMesh.rotation.set(...c.rot);
      floatingCardsGroup.add(cardMesh);
      cardMeshes.push({ mesh: cardMesh, basePos: [...c.pos], baseRot: [...c.rot] });
    });

    // Lenis Smooth Scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let currentScroll = 0;
    let targetScroll = 0;
    let maxScroll = 1;

    const handleScroll = (e) => {
      targetScroll = e.scroll;
    };
    lenis.on('scroll', handleScroll);

    // Animation Loop
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Lenis step
      lenis.raf(performance.now());
      currentScroll = THREE.MathUtils.lerp(currentScroll, targetScroll, 0.08);

      const vh = window.innerHeight || 800;
      const scrollProgress = currentScroll / (vh * 3); // 4 sections = 3 vh scroll range
      const clampedProgress = Math.max(0, Math.min(scrollProgress, 1));

      // Active section calculation
      const sec = Math.min(3, Math.floor(scrollProgress * 4 + 0.1));
      setActiveSection(sec);

      // Scroll-driven Monolith Pose
      // Section 0 -> 1 -> 2 -> 3
      const idleTilt = Math.sin(elapsedTime * 0.8) * 0.04;
      const idleFloat = Math.cos(elapsedTime * 1.1) * 0.06;

      // Pitch (X), Yaw (Y), Roll (Z)
      monolithGroup.rotation.y = 0.25 + clampedProgress * Math.PI * 1.4;
      monolithGroup.rotation.x = -0.1 + clampedProgress * 0.35 + idleTilt;
      monolithGroup.rotation.z = Math.sin(clampedProgress * Math.PI) * 0.15;
      monolithGroup.position.y = idleFloat - clampedProgress * 0.25;

      // Core rotation
      coreMesh.rotation.x = elapsedTime * 0.4;
      coreMesh.rotation.y = elapsedTime * 0.6;
      coreMesh.scale.setScalar(0.9 + Math.sin(elapsedTime * 2.0) * 0.08);

      // Floating card parallax & orbital hover
      cardMeshes.forEach((item, idx) => {
        const floatDelta = Math.sin(elapsedTime * 0.9 + idx * 1.5) * 0.12;
        const scrollDelta = (currentScroll * 0.002) * (idx % 2 === 0 ? 1 : -1);
        item.mesh.position.y = item.basePos[1] + floatDelta - scrollDelta * 0.5;
        item.mesh.rotation.y = item.baseRot[1] + Math.sin(elapsedTime * 0.5 + idx) * 0.04;
      });

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      lenis.destroy();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [themeKey, createEtchedTexture, createCardTexture, createShadowTexture]);

  // Mode Switcher Handler
  const toggleTheme = () => {
    setIsWiping(true);
    setTimeout(() => {
      setThemeKey((prev) => (prev === 'obsidian' ? 'alabaster' : 'obsidian'));
    }, 400);
    setTimeout(() => {
      setIsWiping(false);
    }, 900);
  };

  return (
    <div 
      className="relative w-full select-none overflow-x-hidden transition-colors duration-700"
      style={{ backgroundColor: theme.bg, color: theme.textPrimary }}
    >
      {/* 3D WebGL Canvas Layer (Fixed Background) */}
      <div 
        ref={mountRef} 
        className="fixed inset-0 pointer-events-none z-0"
        style={{ opacity: isWiping ? 0.3 : 1, transition: 'opacity 0.4s ease' }}
      />

      {/* Wipe Overlay for Liquid Flavor Transition */}
      <div 
        className={`fixed inset-0 z-50 pointer-events-none transition-all duration-700 ${
          isWiping 
            ? 'opacity-100 backdrop-blur-md bg-opacity-30' 
            : 'opacity-0 backdrop-blur-none bg-opacity-0'
        }`}
        style={{
          background: `radial-gradient(circle at center, ${theme.accentGlow}, transparent 70%)`
        }}
      />

      {/* Floating Sticky Top Bar */}
      <header 
        className="fixed top-0 left-0 right-0 z-40 px-6 sm:px-12 py-5 flex items-center justify-between backdrop-blur-md border-b transition-colors duration-500"
        style={{ borderColor: theme.cardBorder }}
      >
        {/* Brand Logo */}
        <div className="flex items-center gap-3">
          <div 
            className="w-8 h-8 rounded-sm flex items-center justify-center font-bold text-sm tracking-wider"
            style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
          >
            A+
          </div>
          <span className="font-bold text-lg sm:text-xl tracking-[0.16em] uppercase">
            ARENA<span style={{ color: theme.accent }}>+</span>
          </span>
        </div>

        {/* Center Nav Links (Hidden on small mobile) */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-[0.18em] uppercase">
          <a 
            href="#hero" 
            className={`transition-colors hover:text-white ${activeSection === 0 ? 'text-white underline underline-offset-8' : 'text-gray-400'}`}
          >
            Overview
          </a>
          <a 
            href="#philosophy" 
            className={`transition-colors hover:text-white ${activeSection === 1 ? 'text-white underline underline-offset-8' : 'text-gray-400'}`}
          >
            Philosophy
          </a>
          <a 
            href="#connections" 
            className={`transition-colors hover:text-white ${activeSection === 2 ? 'text-white underline underline-offset-8' : 'text-gray-400'}`}
          >
            Connections
          </a>
          <a 
            href="#studio" 
            className={`transition-colors hover:text-white ${activeSection === 3 ? 'text-white underline underline-offset-8' : 'text-gray-400'}`}
          >
            Research Studio
          </a>
        </nav>

        {/* Right CTA Actions */}
        <div className="flex items-center gap-3">
          {/* Theme switcher pill */}
          <button
            onClick={toggleTheme}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide border flex items-center gap-1.5 transition-all hover:scale-105"
            style={{ 
              borderColor: theme.cardBorder, 
              backgroundColor: theme.cardBg,
              color: theme.textPrimary 
            }}
            title="Switch aesthetic mode"
          >
            <Sparkles size={12} style={{ color: theme.accent }} />
            <span className="capitalize">{themeKey}</span>
          </button>

          {/* Enter Workspace Pill */}
          <button
            onClick={onEnterApp}
            className="px-5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 hover:opacity-90 hover:scale-105 flex items-center gap-1.5 shadow-lg"
            style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
          >
            <span>Enter App</span>
            <ArrowRight size={13} />
          </button>
        </div>
      </header>

      {/* SECTION 0: HERO — THE MONOLITH OF KNOWLEDGE */}
      <section 
        id="hero" 
        className="relative min-h-screen flex flex-col items-center justify-between px-6 sm:px-12 pt-32 pb-16 z-10"
      >
        {/* Giant Editorial Wordmark Behind Artifact */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
          <h1 
            className="text-[18vw] sm:text-[22vw] font-black tracking-[-0.04em] leading-none opacity-20 transition-all duration-700"
            style={{
              fontFamily: "'Anton', sans-serif",
              color: themeKey === 'obsidian' ? '#ffffff' : '#000000',
              WebkitTextStroke: themeKey === 'obsidian' ? '2px rgba(255,255,255,0.4)' : '2px rgba(0,0,0,0.4)',
            }}
          >
            ARENA+
          </h1>
        </div>

        {/* Top Hero Tagline */}
        <div className="text-center max-w-xl z-10">
          <div 
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11px] font-semibold tracking-[0.2em] uppercase border mb-4"
            style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: theme.accent }} />
            <span>AI Knowledge & Research Platform</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-light tracking-tight">
            Collect ideas. Connect knowledge. <br />
            <span className="font-semibold italic font-serif">Discover something new.</span>
          </h2>
        </div>

        {/* Bottom Hero Callout & Quick Launch */}
        <div className="w-full max-w-4xl flex flex-col sm:flex-row items-center justify-between gap-6 z-10">
          <div className="text-left max-w-md">
            <p className="text-xs sm:text-sm tracking-wide leading-relaxed" style={{ color: theme.textSecondary }}>
              An editorial, distraction-free environment for visual thinkers and deep researchers. Inspired by Are.na, elevated by intelligent synthesis.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={onEnterApp}
              className="px-6 py-3 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-200 hover:scale-105 flex items-center gap-2 shadow-xl"
              style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
            >
              <span>Explore Workspace</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-[11px] tracking-[0.2em] uppercase text-gray-500 animate-bounce">
          <span>Scroll</span>
          <ChevronDown size={14} />
        </div>
      </section>

      {/* SECTION 1: PHILOSOPHY OF THE BLOCK */}
      <section 
        id="philosophy" 
        className="relative min-h-screen flex flex-col justify-center px-6 sm:px-16 lg:px-24 py-28 z-10"
      >
        <div className="max-w-2xl">
          <p 
            className="text-xs font-bold tracking-[0.25em] uppercase mb-4"
            style={{ color: theme.accent }}
          >
            01 / The Thought Block
          </p>

          <h2 
            className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight leading-[0.95] mb-8"
            style={{ fontFamily: "'Anton', sans-serif" }}
          >
            COLLECT EVERYTHING.<br />
            <span 
              className="italic font-serif font-light text-3xl sm:text-5xl tracking-normal normal-case block mt-2"
              style={{ color: theme.textSecondary }}
            >
              Without algorithmic noise.
            </span>
          </h2>

          <p className="text-base sm:text-lg leading-relaxed mb-8 font-light" style={{ color: theme.textSecondary }}>
            The web was conceived as a decentralized tapestry of human curiosity. ARENA+ discards endless dopamine feeds and predictive ranking in favor of the pure <strong className="font-semibold text-white">Block</strong>: quotes, articles, visuals, PDFs, and notes kept in their uncorrupted context.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div 
              className="p-4 rounded-xl border backdrop-blur-sm"
              style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
            >
              <h4 className="font-bold text-sm mb-1">0% Algorithms</h4>
              <p className="text-xs" style={{ color: theme.textSecondary }}>No ads, no clickbait, no engagement farming.</p>
            </div>
            <div 
              className="p-4 rounded-xl border backdrop-blur-sm"
              style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
            >
              <h4 className="font-bold text-sm mb-1">Local-First</h4>
              <p className="text-xs" style={{ color: theme.textSecondary }}>Your thoughts remain in your private local storage.</p>
            </div>
            <div 
              className="p-4 rounded-xl border backdrop-blur-sm"
              style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
            >
              <h4 className="font-bold text-sm mb-1">Pure Editorial</h4>
              <p className="text-xs" style={{ color: theme.textSecondary }}>Warm cream, sharp black, refined typography.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: THE CONNECTION GRAPH */}
      <section 
        id="connections" 
        className="relative min-h-screen flex flex-col justify-center items-end px-6 sm:px-16 lg:px-24 py-28 z-10 text-right"
      >
        <div className="max-w-2xl">
          <p 
            className="text-xs font-bold tracking-[0.25em] uppercase mb-4"
            style={{ color: theme.accent }}
          >
            02 / The Network Graph
          </p>

          <h2 
            className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight leading-[0.95] mb-8"
            style={{ fontFamily: "'Anton', sans-serif" }}
          >
            ONE BLOCK.<br />
            MANY CHANNELS.<br />
            <span 
              className="italic font-serif font-light text-3xl sm:text-5xl tracking-normal normal-case block mt-2"
              style={{ color: theme.textSecondary }}
            >
              Zero data duplication.
            </span>
          </h2>

          <p className="text-base sm:text-lg leading-relaxed mb-8 font-light" style={{ color: theme.textSecondary }}>
            In traditional tools, duplicating a note creates disconnected copies. In ARENA+, blocks connect into channels like synaptic paths in a brain. One block can belong to 10 channels simultaneously—updating in one updates across all.
          </p>

          {/* Interactive Channel Pill Badges */}
          <div className="flex flex-wrap justify-end gap-2.5 mb-8">
            {['#spatial-audio', '#cognitive-science', '#architecture-2026', '#generative-systems', '#editorial-design'].map((tag) => (
              <span
                key={tag}
                className="px-3 py-1.5 rounded-full text-xs font-mono border backdrop-blur-sm transition-all hover:scale-105"
                style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
              >
                {tag}
              </span>
            ))}
          </div>

          <div>
            <button
              onClick={onEnterApp}
              className="px-6 py-2.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-200 hover:scale-105 inline-flex items-center gap-2"
              style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
            >
              <span>Explore Public Channels</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 3: RESEARCH STUDIO SHOWCASE */}
      <section 
        id="studio" 
        className="relative min-h-screen flex flex-col justify-center px-6 sm:px-16 lg:px-24 py-28 z-10"
      >
        <div className="max-w-3xl">
          <p 
            className="text-xs font-bold tracking-[0.25em] uppercase mb-4"
            style={{ color: theme.accent }}
          >
            03 / Research Studio
          </p>

          <h2 
            className="text-4xl sm:text-6xl md:text-7xl font-black uppercase tracking-tight leading-[0.95] mb-6"
            style={{ fontFamily: "'Anton', sans-serif" }}
          >
            FROM COLLECTING<br />
            TO MASTERING.
          </h2>

          <p className="text-base sm:text-lg leading-relaxed mb-10 font-light" style={{ color: theme.textSecondary }}>
            ARENA+ features a built-in research and memory engine designed around cognitive retention and honest AI synthesis.
          </p>

          {/* 3 Pillar Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
            <div 
              className="p-5 rounded-2xl border backdrop-blur-md flex flex-col justify-between"
              style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
            >
              <div>
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                  style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}
                >
                  <BookOpen size={16} />
                </div>
                <h4 className="font-bold text-sm mb-1.5">Spaced Repetition</h4>
                <p className="text-xs leading-relaxed" style={{ color: theme.textSecondary }}>
                  5 card formats with SM-2 spaced repetition grading and interactive quiz simulations.
                </p>
              </div>
            </div>

            <div 
              className="p-5 rounded-2xl border backdrop-blur-md flex flex-col justify-between"
              style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
            >
              <div>
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                  style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}
                >
                  <Sparkles size={16} />
                </div>
                <h4 className="font-bold text-sm mb-1.5">Grounded AI</h4>
                <p className="text-xs leading-relaxed" style={{ color: theme.textSecondary }}>
                  Project-scoped AI query engine cited strictly from your verified sources—never hallucinating.
                </p>
              </div>
            </div>

            <div 
              className="p-5 rounded-2xl border backdrop-blur-md flex flex-col justify-between"
              style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
            >
              <div>
                <div 
                  className="w-8 h-8 rounded-lg flex items-center justify-center mb-3"
                  style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}
                >
                  <Layers size={16} />
                </div>
                <h4 className="font-bold text-sm mb-1.5">Synthesis Matrix</h4>
                <p className="text-xs leading-relaxed" style={{ color: theme.textSecondary }}>
                  Compare sources side-by-side, map conflicting claims, and export modular markdown reports.
                </p>
              </div>
            </div>
          </div>

          <div>
            <button
              onClick={onEnterApp}
              className="px-6 py-3 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-200 hover:scale-105 inline-flex items-center gap-2 shadow-lg"
              style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
            >
              <span>Launch Research Studio</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 4: CALL TO ACTION FOOTER */}
      <section 
        className="relative min-h-[70vh] flex flex-col items-center justify-center text-center px-6 sm:px-12 py-24 z-10 border-t"
        style={{ borderColor: theme.cardBorder }}
      >
        <div className="max-w-2xl">
          <p 
            className="text-xs font-bold tracking-[0.25em] uppercase mb-4"
            style={{ color: theme.accent }}
          >
            Your Creative Residence
          </p>

          <h2 
            className="text-5xl sm:text-7xl font-black uppercase tracking-tight mb-6"
            style={{ fontFamily: "'Anton', sans-serif" }}
          >
            BEGIN YOUR RESEARCH ARCHIVE.
          </h2>

          <p className="text-sm sm:text-base leading-relaxed mb-10 font-light" style={{ color: theme.textSecondary }}>
            Free, private, and running 100% locally in your browser. Build your channels, link your discoveries, and master new subjects.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onEnterApp}
              className="w-full sm:w-auto px-8 py-4 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300 hover:scale-105 flex items-center justify-center gap-2 shadow-2xl"
              style={{ backgroundColor: theme.pillBg, color: theme.pillText }}
            >
              <span>Open ARENA+ Workspace</span>
              <ArrowRight size={15} />
            </button>

            <button
              onClick={toggleTheme}
              className="w-full sm:w-auto px-6 py-4 rounded-full text-xs font-semibold tracking-wider uppercase border transition-all hover:scale-105 flex items-center justify-center gap-2"
              style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}
            >
              <RefreshCw size={14} />
              <span>Toggle Mode ({themeKey === 'obsidian' ? 'Alabaster' : 'Obsidian'})</span>
            </button>
          </div>
        </div>

        {/* Footer Meta */}
        <div 
          className="mt-20 pt-8 w-full max-w-5xl flex flex-col sm:flex-row items-center justify-between text-xs font-mono border-t"
          style={{ borderColor: theme.cardBorder, color: theme.textSecondary }}
        >
          <span>ARENA+ © 2026 // OPEN RESEARCH STUDIO</span>
          <span className="mt-2 sm:mt-0">REACT · THREE.JS · TAILWIND · LOCALSTORAGE</span>
        </div>
      </section>
    </div>
  );
}
