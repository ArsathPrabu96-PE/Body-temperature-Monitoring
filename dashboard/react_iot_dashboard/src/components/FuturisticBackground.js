/**
 * NEXT-GENERATION FUTURISTIC BACKGROUND ENGINE
 * Multi-layer animated background system for AI medical IoT dashboard
 * Features: Aurora waves, 3D particles, cyberpunk grid, neon floor, scanning lines, parallax
 */

import React, { useMemo, useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';

// ============================================================================
// COLOR SYSTEM - Futuristic AI Palette
// ============================================================================
const COLORS = {
  primary: '#0ea5e9',
  secondary: '#8b5cf6',
  accent: '#f472b6',
  backgroundDark: '#030712',
  backgroundMedium: '#0f172a',
  backgroundLight: '#1e293b',
  neon: '#22d3ee',
  warm: '#fb923c',
};

// ============================================================================
// CSS KEYFRAME ANIMATIONS (injected into document)
// ============================================================================
const injectAnimations = () => {
  if (typeof document !== 'undefined' && !document.getElementById('futuristic-bg-styles')) {
    const style = document.createElement('style');
    style.id = 'futuristic-bg-styles';
    style.textContent = `
      @keyframes auroraWave1 {
        0%, 100% { transform: translateX(-20%) translateY(0); opacity: 0.15; }
        50% { transform: translateX(20%) translateY(-20px); opacity: 0.25; }
      }
      @keyframes auroraWave2 {
        0%, 100% { transform: translateX(-15%) translateY(0); opacity: 0.12; }
        50% { transform: translateX(25%) translateY(-15px); opacity: 0.22; }
      }
      @keyframes auroraWave3 {
        0%, 100% { transform: translateX(-25%) translateY(0); opacity: 0.1; }
        50% { transform: translateX(15%) translateY(-25px); opacity: 0.2; }
      }
      @keyframes floatOrb1 {
        0%, 100% { transform: translate(0, 0) scale(0.8); }
        50% { transform: translate(80px, -120px) scale(1.1); }
      }
      @keyframes floatOrb2 {
        0%, 100% { transform: translate(0, 0) scale(1); }
        50% { transform: translate(-60px, -100px) scale(0.9); }
      }
      @keyframes floatOrb3 {
        0%, 100% { transform: translate(0, 0) scale(0.7); }
        50% { transform: translate(100px, -80px) scale(1); }
      }
      @keyframes scanHorizontal {
        0% { top: -10%; opacity: 0; }
        10% { opacity: 0.2; }
        90% { opacity: 0.2; }
        100% { top: 110%; opacity: 0; }
      }
      @keyframes scanVertical {
        0% { left: -10%; opacity: 0; }
        10% { opacity: 0.2; }
        90% { opacity: 0.2; }
        100% { left: 110%; opacity: 0; }
      }
      .aurora-wave-1 { animation: auroraWave1 25s ease-in-out infinite; }
      .aurora-wave-2 { animation: auroraWave2 28s ease-in-out infinite; }
      .aurora-wave-3 { animation: auroraWave3 22s ease-in-out infinite; }
      .glow-orb-1 { animation: floatOrb1 18s ease-in-out infinite; }
      .glow-orb-2 { animation: floatOrb2 22s ease-in-out infinite; }
      .glow-orb-3 { animation: floatOrb3 20s ease-in-out infinite; }
      .scan-h-1 { animation: scanHorizontal 8s linear infinite; }
      .scan-h-2 { animation: scanHorizontal 10s linear infinite; animation-delay: 3s; }
      .scan-h-3 { animation: scanHorizontal 12s linear infinite; animation-delay: 6s; }
      .scan-v-1 { animation: scanVertical 9s linear infinite; animation-delay: 1s; }
      .scan-v-2 { animation: scanVertical 11s linear infinite; animation-delay: 5s; }
    `;
    document.head.appendChild(style);
  }
};

// ============================================================================
// LAYER 1: DEEP FUTURISTIC BASE
// ============================================================================
const DeepGradientBase = () => (
  <Box
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: `
        radial-gradient(ellipse at 20% 20%, rgba(14, 165, 233, 0.15) 0%, transparent 50%),
        radial-gradient(ellipse at 80% 80%, rgba(139, 92, 246, 0.15) 0%, transparent 50%),
        radial-gradient(ellipse at 50% 50%, rgba(244, 114, 182, 0.08) 0%, transparent 60%),
        linear-gradient(180deg, ${COLORS.backgroundDark} 0%, ${COLORS.backgroundMedium} 50%, ${COLORS.backgroundDark} 100%)
      `,
    }}
  />
);

// ============================================================================
// LAYER 2: AURORA GRADIENT WAVES
// ============================================================================
const AuroraWave = ({ delay, position, color, size, className }) => (
  <div
    className={className}
    style={{
      position: 'absolute',
      top: position.top,
      left: '-20%',
      width: '150%',
      height: size,
      background: `radial-gradient(ellipse at center, ${color} 0%, transparent 70%)`,
      filter: 'blur(60px)',
      pointerEvents: 'none',
      animationDelay: `${delay}s`,
    }}
  />
);

const AuroraLayer = () => (
  <Box
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      overflow: 'hidden',
    }}
  >
    <AuroraWave delay={0} position={{ top: '5%' }} color={COLORS.primary} size="400px" className="aurora-wave-1" />
    <AuroraWave delay={8} position={{ top: '30%' }} color={COLORS.secondary} size="350px" className="aurora-wave-2" />
    <AuroraWave delay={16} position={{ top: '60%' }} color={COLORS.accent} size="300px" className="aurora-wave-3" />
  </Box>
);

// ============================================================================
// LAYER 3: FLOATING GLOW ORBS
// ============================================================================
const GlowOrb = ({ size, color, delay, className }) => (
  <div
    className={className}
    style={{
      position: 'absolute',
      width: size,
      height: size,
      borderRadius: '50%',
      background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
      filter: 'blur(30px)',
      pointerEvents: 'none',
      animationDelay: `${delay}s`,
    }}
  />
);

const GlowOrbsLayer = () => {
  const orbs = useMemo(() => 
    [
      { id: 1, size: '250px', color: COLORS.primary, delay: 0, className: 'glow-orb-1', pos: { top: '10%', left: '15%' } },
      { id: 2, size: '200px', color: COLORS.secondary, delay: 2, className: 'glow-orb-2', pos: { top: '60%', left: '70%' } },
      { id: 3, size: '180px', color: COLORS.accent, delay: 4, className: 'glow-orb-3', pos: { top: '40%', left: '40%' } },
      { id: 4, size: '220px', color: COLORS.secondary, delay: 1, className: 'glow-orb-1', pos: { top: '75%', left: '20%' } },
      { id: 5, size: '160px', color: COLORS.accent, delay: 3, className: 'glow-orb-2', pos: { top: '25%', left: '80%' } },
      { id: 6, size: '200px', color: COLORS.primary, delay: 5, className: 'glow-orb-3', pos: { top: '55%', left: '5%' } },
      { id: 7, size: '180px', color: COLORS.accent, delay: 2, className: 'glow-orb-1', pos: { top: '80%', left: '60%' } },
      { id: 8, size: '240px', color: COLORS.primary, delay: 4, className: 'glow-orb-2', pos: { top: '5%', left: '55%' } },
    ], []
  );

  return (
    <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}>
      {orbs.map((orb) => (
        <div key={orb.id} style={{ position: 'absolute', ...orb.pos }}>
          <GlowOrb {...orb} />
        </div>
      ))}
    </Box>
  );
};

// ============================================================================
// LAYER 4: FUTURISTIC TECH GRID
// ============================================================================
const TechGridLayer = () => (
  <Box
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundImage: `
        linear-gradient(${COLORS.primary}06 1px, transparent 1px),
        linear-gradient(90deg, ${COLORS.primary}06 1px, transparent 1px)
      `,
      backgroundSize: '80px 80px',
      opacity: 0.6,
      pointerEvents: 'none',
    }}
  />
);

// ============================================================================
// LAYER 5: NEON CYBERPUNK FLOOR GRID
// ============================================================================
const CyberpunkFloor = () => (
  <Box
    sx={{
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: '35%',
      overflow: 'hidden',
      pointerEvents: 'none',
    }}
  >
    {/* Floor gradient */}
    <Box
      sx={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '100%',
        background: `
          linear-gradient(180deg, transparent 0%, ${COLORS.backgroundDark}40 100%)
        `,
      }}
    />
    
    {/* Perspective grid lines - horizontal */}
    {[0, 20, 40, 60, 80, 100].map((pos, i) => (
      <Box
        key={`h-${i}`}
        sx={{
          position: 'absolute',
          bottom: `${pos}%`,
          left: '-50%',
          right: '-50%',
          height: '1px',
          background: `linear-gradient(90deg, transparent, ${COLORS.primary}40, ${COLORS.accent}40, transparent)`,
          transform: 'perspective(500px) rotateX(60deg)',
          filter: 'blur(1px)',
        }}
      />
    ))}
    
    {/* Perspective grid lines - vertical with perspective */}
    {Array.from({ length: 20 }, (_, i) => (
      <Box
        key={`v-${i}`}
        sx={{
          position: 'absolute',
          bottom: 0,
          left: `${i * 6}%`,
          width: '1px',
          height: '80%',
          background: `linear-gradient(180deg, transparent, ${COLORS.primary}30, transparent)`,
          transform: 'perspective(500px) rotateX(60deg)',
          filter: 'blur(1px)',
        }}
      />
    ))}
    
    {/* Glow line at horizon */}
    <Box
      sx={{
        position: 'absolute',
        bottom: '20%',
        left: 0,
        right: 0,
        height: '2px',
        background: `linear-gradient(90deg, transparent, ${COLORS.primary}60, ${COLORS.accent}60, transparent)`,
        filter: 'blur(3px)',
      }}
    />
  </Box>
);

// ============================================================================
// LAYER 6: 3D PARTICLE SYSTEM (CANVAS)
// ============================================================================
const Particle3D = () => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [particleCount, setParticleCount] = useState(150);

  useEffect(() => {
    // Responsive particle count
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 600) setParticleCount(50);
      else if (width < 960) setParticleCount(100);
      else setParticleCount(200);
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    let particles = [];
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    
    resize();
    window.addEventListener('resize', resize);
    
    // Initialize particles
    const initParticles = () => {
      particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        z: Math.random() * canvas.width,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        vz: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 1,
        color: [COLORS.primary, COLORS.secondary, COLORS.accent][Math.floor(Math.random() * 3)],
        alpha: Math.random() * 0.5 + 0.2,
      }));
    };
    
    initParticles();
    
    const animate = () => {
      // Ensure canvas dimensions are valid before drawing
      if (!canvas.width || !canvas.height || canvas.width <= 0 || canvas.height <= 0) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }
      
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((p) => {
        // Update position
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;
        
        // Wrap around
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        
        // 3D perspective with validation
        const zDepth = p.z + canvas.width;
        if (zDepth <= 0) return; // Skip if z-depth is invalid
        
        const scale = canvas.width / zDepth;
        if (scale <= 0 || !isFinite(scale)) return; // Skip invalid scale
        
        const x2d = p.x * scale + (1 - scale) * canvas.width / 2;
        const y2d = p.y * scale + (1 - scale) * canvas.height / 2;
        
        // Calculate size with validation
        let size = p.size * scale * 3;
        if (!isFinite(size) || size <= 0) size = 1;
        
        // Draw glow - ensure radius is always positive
        const radius = Math.max(1, Math.abs(size) * 2);
        const alphaHex = Math.floor(Math.min(255, Math.max(0, p.alpha * 255))).toString(16).padStart(2, '0');
        
        // Validate coordinates before drawing
        if (!isFinite(x2d) || !isFinite(y2d) || !isFinite(radius)) return;
        
        try {
          const gradient = ctx.createRadialGradient(x2d, y2d, 0, x2d, y2d, radius);
          gradient.addColorStop(0, p.color + alphaHex);
          gradient.addColorStop(1, 'transparent');
          
          ctx.beginPath();
          ctx.arc(x2d, y2d, Math.abs(size) * 2, 0, Math.PI * 2);
          ctx.fillStyle = gradient;
          ctx.fill();
          
          // Draw core
          ctx.beginPath();
          ctx.arc(x2d, y2d, Math.abs(size), 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        } catch (e) {
          // Skip drawing if gradient creation fails
        }
      });
      
      animationRef.current = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [particleCount]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity: 0.8,
      }}
    />
  );
};

// ============================================================================
// LAYER 7: AI SCANNING LINES
// ============================================================================
const ScanningLine = ({ delay, direction = 'horizontal', className }) => (
  <div
    className={className}
    style={{
      position: 'absolute',
      left: direction === 'vertical' ? `${(delay * 12) % 100}%` : 0,
      top: direction === 'horizontal' ? 0 : `${(delay * 15) % 100}%`,
      width: direction === 'vertical' ? '1px' : '100%',
      height: direction === 'horizontal' ? '1px' : '100%',
      background: `linear-gradient(${direction === 'horizontal' ? '90deg' : '180deg'}, transparent, ${COLORS.primary}30, ${COLORS.secondary}30, transparent)`,
      filter: 'blur(1px)',
      pointerEvents: 'none',
    }}
  />
);

const ScanningLinesLayer = () => (
  <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' }}>
    <ScanningLine delay={0} direction="horizontal" className="scan-h-1" />
    <ScanningLine delay={3} direction="horizontal" className="scan-h-2" />
    <ScanningLine delay={6} direction="horizontal" className="scan-h-3" />
    <ScanningLine delay={1} direction="vertical" className="scan-v-1" />
    <ScanningLine delay={5} direction="vertical" className="scan-v-2" />
  </Box>
);

// ============================================================================
// LAYER 8: GLASSMORPHISM LIGHTING
// ============================================================================
const GlassmorphismLights = () => (
  <Box
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: `
        radial-gradient(circle at 15% 25%, rgba(14, 165, 233, 0.12) 0%, transparent 35%),
        radial-gradient(circle at 85% 75%, rgba(139, 92, 246, 0.12) 0%, transparent 30%),
        radial-gradient(circle at 75% 15%, rgba(244, 114, 182, 0.08) 0%, transparent 25%),
        radial-gradient(circle at 50% 50%, rgba(34, 211, 238, 0.06) 0%, transparent 40%)
      `,
      pointerEvents: 'none',
    }}
  />
);

// ============================================================================
// PARALLAX EFFECT HOOK
// ============================================================================
const useParallax = (depth = 0.1) => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * depth * 100;
      const y = (e.clientY / window.innerHeight - 0.5) * depth * 100;
      setMousePosition({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [depth]);

  return mousePosition;
};

// ============================================================================
// PARALLAX LAYER WRAPPER
// ============================================================================
const ParallaxLayer = ({ children, depth = 0.1 }) => {
  const { x, y } = useParallax(depth);
  
  return (
    <Box
      sx={{
        transform: `translate(${x}px, ${y}px)`,
        willChange: 'transform',
      }}
    >
      {children}
    </Box>
  );
};

// ============================================================================
// NOISE OVERLAY
// ============================================================================
const NoiseOverlay = () => (
  <Box
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      opacity: 0.025,
      background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
      pointerEvents: 'none',
    }}
  />
);

// ============================================================================
// VIGNETTE EFFECT
// ============================================================================
const VignetteEffect = () => (
  <Box
    sx={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: `
        radial-gradient(ellipse at center, transparent 0%, ${COLORS.backgroundDark}80 100%),
        radial-gradient(circle at 30% 70%, rgba(139, 92, 246, 0.05) 0%, transparent 30%)
      `,
      pointerEvents: 'none',
    }}
  />
);

// ============================================================================
// MAIN BACKGROUND ENGINE
// ============================================================================
const FuturisticBackground = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Inject CSS animations
    injectAnimations();

    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 600);
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: -1,
        overflow: 'hidden',
        background: COLORS.backgroundDark,
      }}
    >
      {/* Layer 1: Deep Gradient Base */}
      <DeepGradientBase />
      
      {/* Layer 2: Aurora Waves */}
      {!isMobile && (
        <ParallaxLayer depth={0.02}>
          <AuroraLayer />
        </ParallaxLayer>
      )}
      
      {/* Layer 3: Floating Glow Orbs */}
      {!isMobile && (
        <ParallaxLayer depth={0.05}>
          <GlowOrbsLayer />
        </ParallaxLayer>
      )}
      
      {/* Layer 4: Tech Grid */}
      <TechGridLayer />
      
      {/* Layer 5: Cyberpunk Floor Grid */}
      {!isMobile && <CyberpunkFloor />}
      
      {/* Layer 6: 3D Particle System */}
      {!isMobile && <Particle3D />}
      
      {/* Layer 7: AI Scanning Lines */}
      <ScanningLinesLayer />
      
      {/* Layer 8: Glassmorphism Lighting */}
      <GlassmorphismLights />
      
      {/* Noise Overlay */}
      <NoiseOverlay />
      
      {/* Vignette Effect */}
      <VignetteEffect />
    </Box>
  );
};

export default FuturisticBackground;
