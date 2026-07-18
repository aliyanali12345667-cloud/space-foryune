/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Award, Zap, Coins } from 'lucide-react';

interface BigWinOverlayProps {
  winAmount: number;
  totalBet: number;
  onComplete: () => void;
  triggerKey: number; // Increment this to trigger a new celebration
}

interface CoinParticle {
  x: number;
  y: number;
  radius: number;
  angle: number;
  vAngle: number;
  vx: number;
  vy: number;
  opacity: number;
  color: string;
  shineAngle: number;
}

export const BigWinOverlay: React.FC<BigWinOverlayProps> = ({
  winAmount,
  totalBet,
  onComplete,
  triggerKey,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [show, setShow] = useState(false);
  const [winTier, setWinTier] = useState<'BIG' | 'MEGA' | 'SUPER' | 'WIN' | 'NONE'>('NONE');
  const [counterValue, setCounterValue] = useState(0);
  const [localWinAmount, setLocalWinAmount] = useState(0);

  const lastTriggerKeyRef = useRef<number>(0);
  const autoDismissTimerRef = useRef<any>(null);
  const animFrameIdRef = useRef<number | null>(null);

  // Determine win tier
  useEffect(() => {
    // Only trigger a new celebration if triggerKey has changed AND is greater than 0
    if (triggerKey === 0 || triggerKey === lastTriggerKeyRef.current) {
      return;
    }

    // Keep track of the last processed triggerKey
    lastTriggerKeyRef.current = triggerKey;

    if (winAmount <= 0 || totalBet <= 0) {
      setShow(false);
      return;
    }

    const multiplier = winAmount / totalBet;
    let tier: 'BIG' | 'MEGA' | 'SUPER' | 'WIN' | 'NONE' = 'NONE';
    if (multiplier >= 50) {
      tier = 'SUPER';
    } else if (multiplier >= 25) {
      tier = 'MEGA';
    } else if (multiplier >= 8) {
      tier = 'BIG';
    } else if (multiplier > 0) {
      tier = 'WIN';
    }

    if (tier !== 'NONE') {
      setWinTier(tier);
      setLocalWinAmount(winAmount);
      setShow(true);
      setCounterValue(0);

      // Cancel any existing animation
      if (animFrameIdRef.current !== null) {
        cancelAnimationFrame(animFrameIdRef.current);
      }

      // Count up win amount using the local captured amount
      const duration = 1800; // ms
      const startTime = performance.now();

      const anim = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing out quadratic
        const ease = 1 - (1 - progress) * (1 - progress);
        setCounterValue(Math.floor(ease * winAmount));

        if (progress < 1) {
          animFrameIdRef.current = requestAnimationFrame(anim);
        } else {
          setCounterValue(winAmount);
        }
      };
      animFrameIdRef.current = requestAnimationFrame(anim);

      // Cancel any existing auto dismiss timer
      if (autoDismissTimerRef.current !== null) {
        clearTimeout(autoDismissTimerRef.current);
      }

      // Auto dismiss after 5 seconds
      autoDismissTimerRef.current = setTimeout(() => {
        setShow(false);
        onComplete();
      }, 5000);

      return () => {
        if (autoDismissTimerRef.current !== null) {
          clearTimeout(autoDismissTimerRef.current);
        }
        if (animFrameIdRef.current !== null) {
          cancelAnimationFrame(animFrameIdRef.current);
        }
      };
    } else {
      setShow(false);
    }
  }, [triggerKey]); // Only depend on triggerKey to freeze initial props values during animation

  // Coin Rain Canvas Simulation
  useEffect(() => {
    if (!show) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: CoinParticle[] = [];

    const resizeCanvas = () => {
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Initialize particles
    const particleCount = winTier === 'SUPER' ? 120 : winTier === 'MEGA' ? 70 : winTier === 'BIG' ? 40 : 18;
    
    const colors = [
      '#ffe082', // light gold
      '#ffca28', // gold
      '#ffb300', // amber gold
      '#ff8f00', // dark gold
      '#ffb300',
    ];

    for (let i = 0; i < particleCount; i++) {
      // Spawn at the bottom center or scatter from top
      const fromCenter = Math.random() > 0.4;
      particles.push({
        x: fromCenter ? canvas.width / 2 + (Math.random() * 60 - 30) : Math.random() * canvas.width,
        y: fromCenter ? canvas.height + 20 : -50 - Math.random() * 200,
        radius: Math.random() * 8 + 6,
        angle: Math.random() * Math.PI * 2,
        vAngle: (Math.random() * 0.15 - 0.075) * 1.5,
        vx: fromCenter ? (Math.random() * 16 - 8) : (Math.random() * 4 - 2),
        vy: fromCenter ? -(Math.random() * 15 + 10) : (Math.random() * 3 + 2), // upward explosion vs. downward waterfall
        opacity: Math.random() * 0.3 + 0.7,
        color: colors[Math.floor(Math.random() * colors.length)],
        shineAngle: Math.random() * Math.PI,
      });
    }

    const gravity = 0.4;
    const wind = 0.05;

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p, idx) => {
        // Apply Physics
        p.vy += gravity;
        p.vx += (Math.random() * 0.2 - 0.1) * wind;
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.vAngle;
        p.shineAngle += 0.05;

        // Draw 3D gold coin
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(Math.sin(p.shineAngle), 1.0); // Simulate rotation in 3D

        ctx.globalAlpha = p.opacity;

        // Outer Golden Circle
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        
        // Shadow offset for 3D feel
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetY = 2;
        ctx.fill();
        ctx.shadowColor = 'transparent'; // Reset

        // Outer golden rim
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = '#fffde7';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Inner circle
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.65, 0, Math.PI * 2);
        ctx.fillStyle = '#ff8f00';
        ctx.fill();

        // Rupee Sign "₹" / Star in center
        ctx.fillStyle = '#ffeb3b';
        ctx.font = `bold ${p.radius * 0.8}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('₹', 0, 0);

        ctx.restore();

        // Respawn if off screen from top or bottom
        if (p.y > canvas.height + 40 && Math.random() > 0.05) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
          p.vy = Math.random() * 4 + 2;
          p.vx = Math.random() * 4 - 2;
        }
      });

      animationFrameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [show, winTier]);

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-40 pointer-events-none select-none flex items-center justify-center">
          {/* Overlay Fullscreen Canvas */}
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />

          {/* Glowing Ambient Light Backdrops */}
          <div className="absolute inset-0 bg-black/45 pointer-events-none" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-yellow-500/10 blur-[120px]" />

          {/* Banner Box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5, y: -50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 50 }}
            transition={{ type: 'spring', damping: 15, stiffness: 200 }}
            className="relative pointer-events-auto max-w-md w-full mx-4 rounded-3xl border border-yellow-500/50 bg-stone-950/90 p-8 text-center shadow-[0_0_50px_rgba(234,179,8,0.2)]"
          >
            {/* Top decorative badge */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 rounded-full border-2 border-yellow-400 bg-stone-900 p-4 shadow-lg shadow-yellow-500/20">
              <Award className="h-10 w-10 text-yellow-400 animate-float" />
            </div>

            <div className="mt-6 space-y-4">
              {/* Heading Tier */}
              {winTier === 'SUPER' && (
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-red-500 animate-pulse">ANCIENT MIRACLE</span>
                  <h1 className="font-serif text-4xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-400 to-red-500 drop-shadow-[0_4px_6px_rgba(0,0,0,0.8)]">
                    SUPER WIN!
                  </h1>
                </div>
              )}
              {winTier === 'MEGA' && (
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-amber-500">TEMPLE BLESSING</span>
                  <h1 className="font-serif text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-100 drop-shadow-[0_4px_6px_rgba(0,0,0,0.8)]">
                    MEGA WIN!
                  </h1>
                </div>
              )}
              {winTier === 'BIG' && (
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-widest font-bold text-stone-400">ROUND WINNER</span>
                  <h1 className="font-serif text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-yellow-400 to-yellow-600 drop-shadow-[0_4px_6px_rgba(0,0,0,0.8)]">
                    BIG WIN!
                  </h1>
                </div>
              )}
              {winTier === 'WIN' && (
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-widest font-bold text-emerald-400">SPIN WINNER</span>
                  <h1 className="font-serif text-3xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-emerald-100 via-emerald-400 to-emerald-600 drop-shadow-[0_4px_6px_rgba(0,0,0,0.8)]">
                    YOU WIN!
                  </h1>
                </div>
              )}

              {/* Dynamic Win Numbers */}
              <div className="py-4">
                <div className="inline-flex items-center justify-center gap-2 rounded-2xl border border-yellow-500/20 bg-stone-900/60 px-6 py-3 shadow-inner">
                  <Coins className="h-6 w-6 text-yellow-400" />
                  <span className="font-digital text-3xl font-black tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-500">
                    ₹{counterValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {/* Congratulatory subtext */}
              <p className="text-xs text-stone-500">
                {winTier === 'SUPER' 
                  ? 'The celestial nodes aligned to unleash the sacred gold vault!' 
                  : winTier === 'MEGA' 
                  ? 'Ancient fortune multipliers loaded with high-energy gemstones!'
                  : winTier === 'BIG'
                  ? 'A spectacular spin outcome loaded with gold multipliers!'
                  : 'A successful line match! Keep spinning to unlock massive multipliers!'}
              </p>

              {/* Action button to continue */}
              <button
                onClick={() => {
                  if (autoDismissTimerRef.current !== null) {
                    clearTimeout(autoDismissTimerRef.current);
                    autoDismissTimerRef.current = null;
                  }
                  if (animFrameIdRef.current !== null) {
                    cancelAnimationFrame(animFrameIdRef.current);
                    animFrameIdRef.current = null;
                  }
                  setShow(false);
                  onComplete();
                }}
                className="mt-2 w-full rounded-xl bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-600 py-3 text-sm font-bold text-black shadow-md shadow-yellow-500/10 hover:brightness-110 active:scale-95 transition-all duration-150 cursor-pointer"
              >
                COLLECT RUPEES
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
