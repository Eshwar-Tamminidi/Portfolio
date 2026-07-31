import { useEffect, useRef, useState } from 'react';

interface Particle {
  x: number;
  y: number;
  originX: number;
  originY: number;
  radius: number;
  angle: number;
  speed: number;
  size: number;
  color: string;
  alpha: number;
  baseAlpha: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
  armIndex: number;
}

export default function ParticleEffectForHero() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches;
    setIsMobile(checkMobile);
    if (checkMobile) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse tracking
    const mouse = {
      x: width / 2,
      y: height / 2,
      targetX: width / 2,
      targetY: height / 2,
      radius: 180,
      active: false,
      down: false,
    };

    // Cosmic shockwaves array on click
    const shockwaves: { x: number; y: number; radius: number; maxRadius: number; alpha: number }[] = [];

    // Resize handler
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initGalaxy();
    };

    window.addEventListener('resize', handleResize);

    const isMobile = window.innerWidth <= 768 || window.matchMedia('(pointer: coarse)').matches;

    // Pointer event handlers
    const handlePointerMove = (e: PointerEvent) => {
      if (isMobile) return;
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.active = true;
    };

    const handlePointerLeave = () => {
      mouse.active = false;
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (isMobile) return;
      mouse.down = true;
      shockwaves.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        maxRadius: 280,
        alpha: 0.85,
      });
    };

    const handlePointerUp = () => {
      mouse.down = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });

    // Particle collection & colors
    let particles: Particle[] = [];
    const NUM_PARTICLES = isMobile
      ? Math.min(120, Math.floor((width * height) / 4500))
      : Math.min(650, Math.floor((width * height) / 2200));
    const NUM_ARMS = 4;
    const GALAXY_RADIUS = Math.min(width, height) * 0.45;

    // Cosmic color palette
    const colors = [
      'hsl(250, 90%, 75%)', // Vivid Indigo
      'hsl(270, 95%, 72%)', // Purple Starlight
      'hsl(190, 95%, 70%)', // Cyan Nebula
      'hsl(320, 90%, 75%)', // Electric Magenta
      'hsl(45, 100%, 82%)',  // Golden Stellar Core
      'hsl(210, 100%, 88%)', // Ice Blue
    ];

    function initGalaxy() {
      particles = [];
      const centerX = width / 2;
      const centerY = height / 2;

      for (let i = 0; i < NUM_PARTICLES; i++) {
        const isCore = Math.random() < 0.25;
        const armIndex = i % NUM_ARMS;

        let radius: number;
        let angle: number;

        if (isCore) {
          radius = Math.random() * (GALAXY_RADIUS * 0.22);
          angle = Math.random() * Math.PI * 2;
        } else {
          const armOffset = (armIndex * (Math.PI * 2)) / NUM_ARMS;
          const distanceRatio = Math.pow(Math.random(), 1.2);
          radius = distanceRatio * GALAXY_RADIUS;
          angle = armOffset + distanceRatio * Math.PI * 2.5 + (Math.random() - 0.5) * 0.65;
        }

        const size = Math.random() < 0.15 ? Math.random() * 2.5 + 1.2 : Math.random() * 1.5 + 0.5;
        const speed = (0.0005 + (1 - radius / GALAXY_RADIUS) * 0.001);
        const baseAlpha = Math.random() * 0.65 + 0.35;
        const color = isCore
          ? (Math.random() < 0.5 ? 'hsl(45, 100%, 85%)' : 'hsl(210, 100%, 90%)')
          : colors[Math.floor(Math.random() * colors.length)];

        particles.push({
          x: centerX + Math.cos(angle) * radius,
          y: centerY + Math.sin(angle) * radius,
          originX: centerX,
          originY: centerY,
          radius,
          angle,
          speed,
          size,
          color,
          alpha: baseAlpha,
          baseAlpha,
          twinkleSpeed: Math.random() * 0.03 + 0.01,
          vx: 0,
          vy: 0,
          armIndex,
        });
      }
    }

    initGalaxy();

    let isVisible = true;

    // IntersectionObserver to pause RAF when canvas is offscreen
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = entry.isIntersecting;
        if (isVisible && !animationFrameId) {
          render();
        } else if (!isVisible && animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = 0;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    // Render Loop
    function render() {
      if (!ctx || !isVisible) {
        animationFrameId = 0;
        return;
      }

      // Smooth lerp for mouse position
      if (mouse.active) {
        mouse.x += (mouse.targetX - mouse.x) * 0.08;
        mouse.y += (mouse.targetY - mouse.y) * 0.08;
      }

      ctx.clearRect(0, 0, width, height);

      // 1. Draw Nebular Background Glow Orbs
      const time = Date.now() * 0.0005;
      const coreX = width / 2 + Math.sin(time) * 30;
      const coreY = height / 3 + Math.cos(time * 0.8) * 30;

      // Galaxy Core Gradient
      const coreGrad = ctx.createRadialGradient(coreX, coreY, 0, coreX, coreY, GALAXY_RADIUS * 0.9);
      coreGrad.addColorStop(0, 'rgba(99, 102, 241, 0.22)');
      coreGrad.addColorStop(0.35, 'rgba(168, 85, 247, 0.14)');
      coreGrad.addColorStop(0.7, 'rgba(6, 182, 212, 0.08)');
      coreGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = coreGrad;
      ctx.fillRect(0, 0, width, height);

      // Interactive Cursor Gravitational Glow
      if (mouse.active && !isMobile) {
        const mouseGrad = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, mouse.radius * 1.5);
        mouseGrad.addColorStop(0, 'rgba(168, 85, 247, 0.28)');
        mouseGrad.addColorStop(0.4, 'rgba(99, 102, 241, 0.14)');
        mouseGrad.addColorStop(1, 'transparent');
        ctx.fillStyle = mouseGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Render & Update Shockwaves
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        const sw = shockwaves[i];
        sw.radius += 8;
        sw.alpha *= 0.94;

        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(168, 85, 247, ${sw.alpha})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        if (sw.alpha < 0.02 || sw.radius > sw.maxRadius) {
          shockwaves.splice(i, 1);
        }
      }

      // 3. Render Particles
      const centerX = width / 2;
      const centerY = height / 2;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Orbit update around center
        p.angle += p.speed;
        const targetX = centerX + Math.cos(p.angle) * p.radius;
        const targetY = centerY + Math.sin(p.angle) * p.radius;

        // Mouse Gravitational Swirl Physics
        if (mouse.active && !isMobile) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < mouse.radius) {
            const force = 1 - dist / mouse.radius;
            const angleToMouse = Math.atan2(dy, dx);
            const swirlAngle = angleToMouse + Math.PI / 2;

            p.vx += Math.cos(swirlAngle) * force * 1.2 - (dx / dist) * force * 0.6;
            p.vy += Math.sin(swirlAngle) * force * 1.2 - (dy / dist) * force * 0.6;
            p.alpha = Math.min(1, p.baseAlpha + force * 0.4);
          } else {
            p.alpha += (p.baseAlpha - p.alpha) * 0.05;
          }
        }

        // Apply velocities with damping
        p.vx *= 0.92;
        p.vy *= 0.92;

        p.x += (targetX - p.x) * 0.04 + p.vx;
        p.y += (targetY - p.y) * 0.04 + p.vy;

        // Twinkle
        const twinkle = Math.sin(Date.now() * p.twinkleSpeed) * 0.2;
        const currentAlpha = Math.max(0.1, Math.min(1, p.alpha + twinkle));

        // Draw particle star
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = currentAlpha;
        if (!isMobile) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.size > 1.8 ? 8 : 2;
        }
        ctx.fill();
        ctx.globalAlpha = 1;
        if (!isMobile) {
          ctx.shadowBlur = 0;
        }

        // Connect nearby particles in mouse vicinity for constellation effect
        if (mouse.active && !isMobile && i % 4 === 0) {
          const dx = mouse.x - p.x;
          const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            for (let j = i + 1; j < particles.length; j += 6) {
              const p2 = particles[j];
              const pdx = p.x - p2.x;
              const pdy = p.y - p2.y;
              const pdist = Math.sqrt(pdx * pdx + pdy * pdy);
              if (pdist < 70) {
                ctx.beginPath();
                ctx.moveTo(p.x, p.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = p.color;
                ctx.globalAlpha = (1 - pdist / 70) * 0.25 * currentAlpha;
                ctx.lineWidth = 0.8;
                ctx.stroke();
                ctx.globalAlpha = 1;
              }
            }
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    }

    render();

    return () => {
      observer.disconnect();
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  if (isMobile) {
    return (
      <div
        className="galaxy-canvas-container"
        aria-hidden="true"
        style={{
          background: 'radial-gradient(ellipse at 50% 25%, rgba(99, 102, 241, 0.16) 0%, rgba(168, 85, 247, 0.08) 45%, transparent 70%)',
        }}
      />
    );
  }

  return (
    <div className="galaxy-canvas-container" aria-hidden="true">
      <canvas ref={canvasRef} className="galaxy-canvas" />
    </div>
  );
}
