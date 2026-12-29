import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Code2,
  PenTool,
  Cloud,
  GraduationCap,
  Palette,
  Wrench,
  Megaphone,
} from 'lucide-react';
import { APP_IMAGES } from '../assets/images';
import { useTheme } from '../context/ThemeContext';

interface OrbitIconSpec {
  id: string;
  label: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  angleOffset: number;
  orbitRadiusX: number; // fraction of stage width
  orbitRadiusY: number; // fraction of stage height
  tiltDeg: number;
  speed: number;
}

// 7 department icons requested to orbit smoothly around the globe behind the logo
const ORBIT_ICONS: OrbitIconSpec[] = [
  { id: 'coding', label: 'Coding', Icon: Code2, angleOffset: 0, orbitRadiusX: 0.44, orbitRadiusY: 0.25, tiltDeg: -10, speed: 0.0042 },
  { id: 'design', label: 'Design', Icon: PenTool, angleOffset: (Math.PI * 2) / 7, orbitRadiusX: 0.46, orbitRadiusY: 0.28, tiltDeg: -10, speed: 0.0042 },
  { id: 'cloud', label: 'Cloud', Icon: Cloud, angleOffset: (Math.PI * 4) / 7, orbitRadiusX: 0.44, orbitRadiusY: 0.25, tiltDeg: -10, speed: 0.0042 },
  { id: 'tutoring', label: 'Tutoring', Icon: GraduationCap, angleOffset: (Math.PI * 6) / 7, orbitRadiusX: 0.46, orbitRadiusY: 0.28, tiltDeg: -10, speed: 0.0042 },
  { id: 'graphic-design', label: 'Graphic Design', Icon: Palette, angleOffset: (Math.PI * 8) / 7, orbitRadiusX: 0.44, orbitRadiusY: 0.25, tiltDeg: -10, speed: 0.0042 },
  { id: 'hardware-repairs', label: 'Hardware Repairs', Icon: Wrench, angleOffset: (Math.PI * 10) / 7, orbitRadiusX: 0.46, orbitRadiusY: 0.28, tiltDeg: -10, speed: 0.0042 },
  { id: 'social-marketing', label: 'Social Marketing', Icon: Megaphone, angleOffset: (Math.PI * 12) / 7, orbitRadiusX: 0.45, orbitRadiusY: 0.26, tiltDeg: -10, speed: 0.0042 },
];

/**
 * Full-bleed luminous royal-blue holographic stage inspired by the reference screenshot:
 * - Curved diagonal sweep overlay on the left for high-contrast editorial typography
 * - Giant rotating dotted holographic wireframe globe BEHIND the borderless logo
 * - 7 translucent glass department icon orbs orbiting around the globe BEHIND the logo
 * - Illuminated multi-tiered neon-blue 3D circular pedestal directly underneath the logo
 * - Borderless, background-free PETZEUSTECH LTD logo levitating crisply in front
 */
export const GlobalLogoHero: React.FC = () => {
  const { isDark } = useTheme();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const orbRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rotY = 0.5;
    let time = 0;
    let orbitPhase = 0;

    // Generate dense Fibonacci sphere dots for luminous holographic globe texture
    const sphereDots: { lat: number; lon: number; isBright: boolean; phase: number }[] = [];
    const totalDots = 460;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < totalDots; i++) {
      const y = 1 - (i / (totalDots - 1)) * 2;
      const lat = Math.asin(Math.max(-1, Math.min(1, y)));
      const lon = goldenAngle * i;
      // Pseudo-continent density modulation so clusters look like digital continents
      const continentMask =
        Math.sin(lat * 2.4 + 0.5) * Math.cos(lon * 2.1 - 0.3) +
        0.55 * Math.sin(lat * 4.2 - lon * 1.7) +
        0.4 * Math.cos(lat * 3.1 + lon * 3.0);
      if (continentMask > -0.18) {
        sphereDots.push({
          lat,
          lon,
          isBright: continentMask > 0.65,
          phase: i * 0.37,
        });
      }
    }

    // Floating cyber dust / bokeh sparks across the blue stage
    const sparks: { x: number; y: number; r: number; vx: number; vy: number; a: number; p: number; gold: boolean }[] = [];
    const initSparks = () => {
      sparks.length = 0;
      const count = Math.min(Math.floor((width * height) / 11000), 90);
      for (let i = 0; i < count; i++) {
        sparks.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 2.4 + 0.7,
          vx: (Math.random() - 0.5) * 0.22,
          vy: -Math.random() * 0.28 - 0.06,
          a: Math.random() * 0.65 + 0.2,
          p: Math.random() * Math.PI * 2,
          gold: Math.random() > 0.86,
        });
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = stage.clientWidth;
      height = stage.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initSparks();
    };

    const project = (lat: number, lon: number, r: number, cx: number, cy: number, tilt: number) => {
      const a = lon + rotY;
      const x0 = Math.cos(lat) * Math.sin(a);
      const y0 = -Math.sin(lat);
      const z0 = Math.cos(lat) * Math.cos(a);
      const y1 = y0 * Math.cos(tilt) - z0 * Math.sin(tilt);
      const z1 = y0 * Math.sin(tilt) + z0 * Math.cos(tilt);
      return { x: cx + x0 * r, y: cy + y1 * r, z: z1 };
    };

    const updateOrbs = (cx: number, cy: number, stageW: number, stageH: number) => {
      const isDesktop = width >= 768;
      const rxBase = isDesktop ? Math.min(stageW * 0.43, 300) : Math.min(stageW * 0.44, 195);
      const ryBase = isDesktop ? Math.min(stageH * 0.21, 128) : Math.min(stageH * 0.22, 92);
      const tiltRad = (-9 * Math.PI) / 180;

      ORBIT_ICONS.forEach((spec, idx) => {
        const el = orbRefs.current[idx];
        if (!el) return;

        const theta = orbitPhase + spec.angleOffset;
        // Local elliptical position
        const lx = Math.cos(theta) * rxBase * (spec.orbitRadiusX / 0.45);
        const ly = Math.sin(theta) * ryBase * (spec.orbitRadiusY / 0.26);
        // Vertical gentle drift
        const bob = Math.sin(time * 1.9 + idx * 1.15) * 6;

        // Slight tilt rotation around center
        const x = cx + lx * Math.cos(tiltRad) - ly * Math.sin(tiltRad);
        const y = cy + lx * Math.sin(tiltRad) + ly * Math.cos(tiltRad) + bob;

        // Depth: sin(theta) in [-1, 1]; -1 = back edge, +1 = side/front edge (still behind logo!)
        const depth = (Math.sin(theta) + 1) / 2;
        const scale = 0.72 + depth * 0.34;
        const opacity = 0.55 + depth * 0.45;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
      });
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      const isDesktop = width >= 768;
      // Right-half holographic stage on both mobile (matching st2_89258560) and desktop (matching st_aac29f25)
      const cx = isDesktop ? width * 0.745 : width * 0.72;
      const cy = isDesktop ? height * 0.44 : height * 0.45;
      const radius = isDesktop
        ? Math.min(height * 0.43, width * 0.24, 275)
        : Math.min(height * 0.42, width * 0.35, 195);

      // 1. Soft vertical light streaks on far right/left of stage
      const streakRgb = isDark ? '167,139,250' : '125,211,252';
      for (const sx of [0.58, 0.65, 0.87, 0.94]) {
        const lx = width * sx;
        const beamGrad = ctx.createLinearGradient(lx, 0, lx, height);
        beamGrad.addColorStop(0, `rgba(${streakRgb}, 0)`);
        beamGrad.addColorStop(0.5, `rgba(${streakRgb}, 0.08)`);
        beamGrad.addColorStop(1, `rgba(${streakRgb}, 0)`);
        ctx.fillStyle = beamGrad;
        ctx.fillRect(lx - 18, 0, 36, height);
      }

      // 2. Luminous radial aura behind globe (synchronized with site theme)
      const aura = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.65);
      if (isDark) {
        aura.addColorStop(0, 'rgba(139, 92, 246, 0.42)');
        aura.addColorStop(0.45, 'rgba(79, 70, 229, 0.34)');
        aura.addColorStop(0.8, 'rgba(14, 165, 233, 0.14)');
        aura.addColorStop(1, 'rgba(7, 8, 23, 0)');
      } else {
        aura.addColorStop(0, 'rgba(99, 102, 241, 0.42)');
        aura.addColorStop(0.45, 'rgba(37, 99, 235, 0.35)');
        aura.addColorStop(0.8, 'rgba(56, 189, 248, 0.14)');
        aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
      }
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // 3. Glowing holographic sphere base fill & bright rim
      const sphereFill = ctx.createRadialGradient(cx - radius * 0.25, cy - radius * 0.25, radius * 0.1, cx, cy, radius);
      if (isDark) {
        sphereFill.addColorStop(0, 'rgba(167, 139, 250, 0.30)');
        sphereFill.addColorStop(0.55, 'rgba(79, 70, 229, 0.24)');
        sphereFill.addColorStop(1, 'rgba(56, 189, 248, 0.40)');
      } else {
        sphereFill.addColorStop(0, 'rgba(129, 140, 248, 0.34)');
        sphereFill.addColorStop(0.55, 'rgba(37, 99, 235, 0.24)');
        sphereFill.addColorStop(1, 'rgba(56, 189, 248, 0.42)');
      }
      ctx.fillStyle = sphereFill;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Outer rim ring
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(196, 181, 253, 0.72)' : 'rgba(125, 211, 252, 0.74)';
      ctx.lineWidth = 2;
      ctx.shadowColor = isDark ? '#8B5CF6' : '#38BDF8';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 4. Wireframe latitudes & longitudes
      const tilt = 0.22;
      ctx.save();
      ctx.lineWidth = 0.85;
      for (let latDeg = -60; latDeg <= 60; latDeg += 30) {
        const lat = (latDeg * Math.PI) / 180;
        ctx.beginPath();
        let active = false;
        for (let lonDeg = -180; lonDeg <= 180; lonDeg += 8) {
          const p = project(lat, (lonDeg * Math.PI) / 180, radius, cx, cy, tilt);
          if (p.z > -0.1) {
            if (!active) { ctx.moveTo(p.x, p.y); active = true; }
            else ctx.lineTo(p.x, p.y);
          } else {
            active = false;
          }
        }
        ctx.strokeStyle = latDeg === 0 ? 'rgba(186, 230, 253, 0.42)' : 'rgba(125, 211, 252, 0.2)';
        ctx.stroke();
      }
      for (let lonDeg = 0; lonDeg < 360; lonDeg += 30) {
        const lon = (lonDeg * Math.PI) / 180;
        ctx.beginPath();
        let active = false;
        for (let latDeg = -85; latDeg <= 85; latDeg += 8) {
          const p = project((latDeg * Math.PI) / 180, lon, radius, cx, cy, tilt);
          if (p.z > -0.1) {
            if (!active) { ctx.moveTo(p.x, p.y); active = true; }
            else ctx.lineTo(p.x, p.y);
          } else {
            active = false;
          }
        }
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.18)';
        ctx.stroke();
      }
      ctx.restore();

      // 5. Dense glowing dotted continents on the holographic globe
      for (const dot of sphereDots) {
        const p = project(dot.lat, dot.lon, radius * 0.99, cx, cy, tilt);
        if (p.z < -0.15) continue;
        const vis = Math.max(0.15, (p.z + 0.15) / 1.15);
        const twinkle = 0.78 + 0.22 * Math.sin(time * 2.4 + dot.phase);
        const sz = dot.isBright ? 1.9 : 1.25;
        ctx.fillStyle = dot.isBright
          ? `rgba(224, 242, 254, ${(0.88 * vis * twinkle).toFixed(3)})`
          : `rgba(125, 211, 252, ${(0.58 * vis * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz, 0, Math.PI * 2);
        ctx.fill();
      }

      // 6. Sweeping tilted orbital energy rings around the globe with glowing traveling comets
      const ringSpecs = [
        {
          rx: radius * 1.48,
          ry: radius * 0.42,
          tiltRad: -0.22,
          speed: 0.55,
          color: isDark ? 'rgba(167, 139, 250, 0.56)' : 'rgba(125, 211, 252, 0.58)',
          cometColor: '#FFFFFF',
        },
        {
          rx: radius * 1.32,
          ry: radius * 0.36,
          tiltRad: 0.18,
          speed: -0.42,
          color: isDark ? 'rgba(56, 189, 248, 0.48)' : 'rgba(129, 140, 248, 0.52)',
          cometColor: '#F6C945',
        },
      ];
      for (const ring of ringSpecs) {
        ctx.save();
        ctx.translate(cx, cy + radius * 0.08);
        ctx.rotate(ring.tiltRad);
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 1.6;
        ctx.shadowColor = isDark ? '#8B5CF6' : '#38BDF8';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.ellipse(0, 0, ring.rx, ring.ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Traveling glowing spark along each ring
        const a = time * ring.speed;
        const px = Math.cos(a) * ring.rx;
        const py = Math.sin(a) * ring.ry;
        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = ring.cometColor;
        ctx.shadowColor = ring.cometColor;
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.restore();
      }

      // 7. Ambient rising bokeh / glowing sparks across the right stage
      for (const sp of sparks) {
        if (!prefersReducedMotion) {
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.p += 0.03;
          if (sp.y < -10) {
            sp.y = height + 10;
            sp.x = Math.random() * width;
          }
        }
        const twinkle = 0.6 + 0.4 * Math.sin(sp.p);
        ctx.fillStyle = sp.gold
          ? `rgba(246, 201, 69, ${(sp.a * twinkle * 0.9).toFixed(3)})`
          : `rgba(186, 230, 253, ${(sp.a * twinkle).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update the 7 floating department icon orbs orbiting around the globe behind the logo
      updateOrbs(cx, cy, isDesktop ? width * 0.52 : width * 0.58, height);

      if (!prefersReducedMotion) {
        rotY += 0.0042;
        time += 0.016;
        orbitPhase += 0.0042;
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    resize();
    drawFrame();

    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [prefersReducedMotion, isDark]);

  return (
    <div
      ref={stageRef}
      className={`pointer-events-none absolute inset-0 z-0 isolate overflow-hidden transition-colors duration-300 ${
        isDark ? 'bg-[#070817]' : 'bg-[#1E3A8A]'
      }`}
      aria-hidden="true"
    >
      {/* Theme-Synchronized Holographic Backdrop */}
      {isDark ? (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_45%,#4F46E5_0%,#312E81_32%,#1E1B4B_62%,#070817_100%)] md:bg-[radial-gradient(circle_at_74%_44%,#4F46E5_0%,#312E81_32%,#1E1B4B_62%,#070817_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_72%_90%,rgba(139,92,246,0.42),transparent_72%)] md:bg-[radial-gradient(ellipse_55%_40%_at_75%_88%,rgba(56,189,248,0.34),transparent_72%)]" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_72%_45%,#3B82F6_0%,#2563EB_32%,#1D4ED8_58%,#1E1B4B_100%)] md:bg-[radial-gradient(circle_at_74%_44%,#3B82F6_0%,#2563EB_32%,#1D4ED8_58%,#1E1B4B_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_40%_at_72%_90%,rgba(129,140,248,0.5),transparent_72%)] md:bg-[radial-gradient(ellipse_55%_40%_at_75%_88%,rgba(56,189,248,0.48),transparent_72%)]" />
        </>
      )}

      {/* Subtle ambient cyber depth grid at the bottom */}
      <div
        className="absolute inset-x-0 bottom-0 h-[42%] opacity-25"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(125,211,252,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,211,252,0.35) 1px, transparent 1px)',
          backgroundSize: '46px 46px',
          transform: 'perspective(480px) rotateX(68deg)',
          transformOrigin: 'bottom center',
        }}
      />

      {/* Live 60fps Holographic Wireframe Globe + Dotted Continents + Orbital Energy Rings */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-[2]" />

      {/* 7 Floating Translucent Glass Department Icon Orbs (orbiting around the globe BEHIND the logo) */}
      <div className="absolute inset-0 z-[5] overflow-hidden">
        {ORBIT_ICONS.map(({ id, label, Icon }, idx) => (
          <div
            key={id}
            ref={(el) => {
              orbRefs.current[idx] = el;
            }}
            title={label}
            aria-label={label}
            className={`absolute top-0 left-0 w-10 h-10 sm:w-11 sm:h-11 lg:w-12 lg:h-12 rounded-full flex items-center justify-center backdrop-blur-md border will-change-transform ${
              isDark
                ? 'bg-purple-400/18 border-purple-200/60 shadow-[0_0_24px_rgba(139,92,246,0.58),inset_0_0_12px_rgba(196,181,253,0.3)]'
                : 'bg-sky-300/18 border-sky-200/65 shadow-[0_0_24px_rgba(56,189,248,0.58),inset_0_0_12px_rgba(186,230,253,0.35)]'
            }`}
          >
            <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white drop-shadow-[0_0_8px_rgba(186,230,253,0.95)]" strokeWidth={1.8} />
          </div>
        ))}
      </div>

      {/* Illuminated Multi-Tiered 3D Circular Pedestal directly underneath the Logo */}
      <div className="absolute inset-0 z-[8] flex items-end justify-end">
        <div className="relative w-[58%] sm:w-[56%] md:w-[51%] h-full flex items-end justify-center">
          <div className="relative w-[240px] sm:w-[320px] md:w-[390px] lg:w-[460px] xl:w-[520px] h-[105px] sm:h-[130px] md:h-[155px] lg:h-[170px] mb-0">
            <svg viewBox="0 0 540 180" className="w-full h-full overflow-visible" aria-hidden="true">
              <defs>
                <radialGradient id="pedestalFloorGlow" cx="50%" cy="62%" r="50%">
                  <stop offset="0%" stopColor={isDark ? '#A78BFA' : '#7DD3FC'} stopOpacity="0.82" />
                  <stop offset="45%" stopColor={isDark ? '#4F46E5' : '#2563EB'} stopOpacity="0.45" />
                  <stop offset="100%" stopColor={isDark ? '#070817' : '#1E1B4B'} stopOpacity="0" />
                </radialGradient>
                <linearGradient id="tierTop" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={isDark ? '#1E1B4B' : '#1E3A8A'} />
                  <stop offset="35%" stopColor={isDark ? '#6366F1' : '#0EA5E9'} />
                  <stop offset="50%" stopColor={isDark ? '#EDE9FE' : '#E0F2FE'} />
                  <stop offset="65%" stopColor={isDark ? '#38BDF8' : '#6366F1'} />
                  <stop offset="100%" stopColor={isDark ? '#1E1B4B' : '#1E3A8A'} />
                </linearGradient>
                <linearGradient id="tierBody" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor={isDark ? '#4F46E5' : '#0284C7'} stopOpacity="0.9" />
                  <stop offset="100%" stopColor={isDark ? '#0E0B2E' : '#1E1B4B'} stopOpacity="0.95" />
                </linearGradient>
              </defs>

              {/* Soft floor bloom */}
              <ellipse cx="270" cy="148" rx="268" ry="42" fill="url(#pedestalFloorGlow)" />

              {/* Outer sweeping thin neon rings */}
              <ellipse cx="270" cy="150" rx="252" ry="34" fill="none" stroke={isDark ? '#A78BFA' : '#38BDF8'} strokeOpacity="0.45" strokeWidth="1.5" />
              <ellipse cx="270" cy="146" rx="228" ry="30" fill="none" stroke={isDark ? '#7DD3FC' : '#93C5FD'} strokeOpacity="0.65" strokeWidth="2" />

              {/* Bottom tier cylinder */}
              <path d="M 65 126 L 65 144 A 205 26 0 0 0 475 144 L 475 126 Z" fill="url(#tierBody)" />
              <ellipse cx="270" cy="144" rx="205" ry="26" fill="none" stroke={isDark ? '#C4B5FD' : '#BAE6FD'} strokeWidth="3.5" strokeOpacity="0.88" />
              <ellipse cx="270" cy="126" rx="205" ry="26" fill="url(#tierTop)" stroke="#E0F2FE" strokeWidth="2" />

              {/* Middle tier cylinder */}
              <path d="M 110 103 L 110 121 A 160 21 0 0 0 430 121 L 430 103 Z" fill="url(#tierBody)" />
              <ellipse cx="270" cy="121" rx="160" ry="21" fill="none" stroke={isDark ? '#7DD3FC' : '#93C5FD'} strokeWidth="3" strokeOpacity="0.9" />
              <ellipse cx="270" cy="103" rx="160" ry="21" fill="url(#tierTop)" stroke="#E0F2FE" strokeWidth="2" />

              {/* Top glowing stage ring directly beneath logo */}
              <path d="M 155 83 L 155 98 A 115 15 0 0 0 385 98 L 385 83 Z" fill="url(#tierBody)" />
              <ellipse cx="270" cy="98" rx="115" ry="15" fill="none" stroke="#E0F2FE" strokeWidth="3" strokeOpacity="0.95" />
              <ellipse cx="270" cy="83" rx="115" ry="15" fill={isDark ? '#1E1B4B' : '#1E3A8A'} stroke={isDark ? '#C4B5FD' : '#BAE6FD'} strokeWidth="2.5" />
              <ellipse cx="270" cy="83" rx="86" ry="10" fill="none" stroke="#F6C945" strokeOpacity="0.78" strokeWidth="1.5" />

              {/* Center specular light bar */}
              <rect x="200" y="141" width="140" height="6" rx="3" fill={isDark ? '#EDE9FE' : '#E0F2FE'} opacity="0.9" />
            </svg>
          </div>
        </div>
      </div>

      {/* Borderless, Background-Free Official PETZEUSTECH LTD Logo floating IN FRONT of the globe & icons */}
      <div className="absolute inset-0 z-[12] flex items-center justify-end">
        <div className="relative flex items-center justify-center w-[58%] sm:w-[56%] md:w-[51%] h-full -translate-y-4 md:-translate-y-6 lg:-translate-y-7">
          {/* Soft ambient illumination behind logo */}
          <motion.div
            animate={prefersReducedMotion ? undefined : { scale: [1, 1.08, 1], opacity: [0.55, 0.85, 0.55] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className={`absolute w-[150px] h-[150px] sm:w-[185px] sm:h-[185px] md:w-[210px] md:h-[210px] lg:w-[250px] lg:h-[250px] rounded-full blur-2xl ${
              isDark
                ? 'bg-[radial-gradient(circle,rgba(255,255,255,0.2)_0%,rgba(139,92,246,0.3)_45%,transparent_72%)]'
                : 'bg-[radial-gradient(circle,rgba(255,255,255,0.24)_0%,rgba(99,102,241,0.3)_45%,transparent_72%)]'
            }`}
          />

          <motion.img
            src={APP_IMAGES.ptLogo}
            alt="PETZEUSTECH LTD Logo"
            referrerPolicy="no-referrer"
            animate={prefersReducedMotion ? undefined : { y: [-6, 6, -6] }}
            transition={{ duration: 5.8, repeat: Infinity, ease: 'easeInOut' }}
            className={`relative w-[138px] sm:w-[175px] md:w-[195px] lg:w-[235px] xl:w-[265px] max-h-[48%] h-auto object-contain select-none ${
              isDark
                ? 'drop-shadow-[0_14px_28px_rgba(7,8,23,0.72)] drop-shadow-[0_0_22px_rgba(139,92,246,0.52)]'
                : 'drop-shadow-[0_14px_28px_rgba(15,23,42,0.58)] drop-shadow-[0_0_22px_rgba(56,189,248,0.48)]'
            }`}
          />
        </div>
      </div>

      {/* Mobile subtle left-edge contrast wash for ultra-crisp white copy */}
      <div className={`md:hidden absolute inset-0 z-[14] bg-gradient-to-r ${
        isDark
          ? 'from-[#070817]/55 via-[#070817]/22 to-transparent'
          : 'from-[#0F172A]/45 via-[#0F172A]/18 to-transparent'
      }`} />

      {/* Mobile Signature Translucent Curved Wave Overlay (exact match to st2_89258560.png!) */}
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        className="md:hidden absolute inset-0 z-[15] w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <path
          d="M 0,0 L 1060,0 C 890,260 510,500 0,590 Z"
          fill={isDark ? 'rgba(7,8,23,0.72)' : 'rgba(15,23,42,0.56)'}
        />
      </svg>

      {/* Desktop Signature Curved Diagonal Wave Overlay (exact match to st_aac29f25.png, synced to #FFFFFF / #070817!) */}
      <svg
        viewBox="0 0 1440 720"
        preserveAspectRatio="none"
        className="hidden md:block absolute inset-0 z-[15] w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="curveFeatherLight" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="78%" stopColor="#FFFFFF" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="curveFeatherDark" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#070817" stopOpacity="1" />
            <stop offset="78%" stopColor="#070817" stopOpacity="0.98" />
            <stop offset="100%" stopColor="#070817" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Subtle feathered glow right beneath the sharp wave */}
        <path
          d="M 0,0 L 860,0 C 780,185 720,455 625,720 L 0,720 Z"
          fill={isDark ? 'url(#curveFeatherDark)' : 'url(#curveFeatherLight)'}
          opacity="0.72"
        />
        {/* Crisp organic sweeping wave separating left typography from holographic stage */}
        <path
          d="M 0,0 L 835,0 C 750,190 680,450 580,720 L 0,720 Z"
          fill={isDark ? '#070817' : '#FFFFFF'}
        />
      </svg>
    </div>
  );
};
