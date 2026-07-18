/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Zap, Play, Square, Info, RefreshCw, Trophy, Sparkles, Coins } from 'lucide-react';
import { SymbolId, SpinResult, Payline } from './types';
import { SymbolRenderer, MultiplierRenderer } from './components/Symbols';
import { SlotReel } from './components/SlotReel';
import { BigWinOverlay } from './components/BigWinOverlay';
import { sounds } from './lib/sounds';

// Standard 5 paylines
const paylines: Payline[] = [
  { id: 1, name: 'Line 1 (Middle Row)', coords: [[0, 1], [1, 1], [2, 1]], color: '#ffb300' },
  { id: 2, name: 'Line 2 (Top Row)', coords: [[0, 0], [1, 0], [2, 0]], color: '#ff1744' },
  { id: 3, name: 'Line 3 (Bottom Row)', coords: [[0, 2], [1, 2], [2, 2]], color: '#2979ff' },
  { id: 4, name: 'Line 4 (Main Diagonal)', coords: [[0, 0], [1, 1], [2, 2]], color: '#00e676' },
  { id: 5, name: 'Line 5 (Reverse Diagonal)', coords: [[0, 2], [1, 1], [2, 0]], color: '#e040fb' },
];

export default function App() {
  // Game States
  const [balance, setBalance] = useState<number>(() => {
    const saved = localStorage.getItem('fortune_gems_balance');
    return saved ? parseFloat(saved) : 10000.00;
  });
  const [betMultiplier, setBetMultiplier] = useState<number>(10); // defaults to 10x
  const [winAmount, setWinAmount] = useState<number>(0);
  const [displayWinAmount, setDisplayWinAmount] = useState<number>(0);

  // Reels States (Columns x Rows)
  const [grid, setGrid] = useState<SymbolId[][]>([
    ['Ruby', 'A', 'J'],
    ['Emerald', 'WG', 'K'],
    ['Sapphire', 'Q', 'Ruby']
  ]);
  const [multipliers, setMultipliers] = useState<number[]>([1, 3, 1]); // Center index [1] is the landed one
  const [isSpinning, setIsSpinning] = useState<boolean[]>([false, false, false, false]);

  // Winning feedback
  const [winningLines, setWinningLines] = useState<number[]>([]);
  const [activeWinResult, setActiveWinResult] = useState<SpinResult | null>(null);
  const [isBigWinCelebration, setIsBigWinCelebration] = useState<boolean>(false);
  const [celebrationKey, setCelebrationKey] = useState<number>(0);

  // Configuration States
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(0.25);
  const [autoMode, setAutoMode] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [floatingCoins, setFloatingCoins] = useState<{ id: number; left: number }[]>([]);

  // Progressive Jackpot States
  const [jackpots, setJackpots] = useState({
    grand: 468133632.00,
    major: 74334202.63,
    minor: 200.00,
    mini: 100.00,
  });

  // UI Refs and timers
  const spinIntervals = useRef<(NodeJS.Timeout | null)[]>([null, null, null, null]);
  const autoSpinTimeout = useRef<NodeJS.Timeout | null>(null);
  const isCurrentlySpinningRef = useRef<boolean>(false);
  const activeSpinningSoundRef = useRef<{ stop: () => void } | null>(null);

  // Save balance
  useEffect(() => {
    localStorage.setItem('fortune_gems_balance', balance.toString());
  }, [balance]);

  // Sound enablement sync
  useEffect(() => {
    sounds.setEnabled(soundEnabled);
    sounds.setVolume(volume);
  }, [soundEnabled, volume]);

  // Jackpot ticker effect
  useEffect(() => {
    const interval = setInterval(() => {
      setJackpots(prev => ({
        grand: prev.grand + (Math.random() * 2.50 + 0.50),
        major: prev.major + (Math.random() * 0.45 + 0.10),
        minor: prev.minor + (Math.random() * 0.02),
        mini: prev.mini + (Math.random() * 0.01),
      }));
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  // Win amount display count up animation
  useEffect(() => {
    if (winAmount === 0) {
      setDisplayWinAmount(0);
      return;
    }
    
    let start = displayWinAmount;
    const end = winAmount;
    if (start === end) return;

    const duration = 1200; // smooth tick duration
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress); // smooth exponential ease out
      const val = start + (end - start) * ease;
      
      setDisplayWinAmount(Math.round(val * 100) / 100);

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  }, [winAmount]);

  // Handle Autoplay trigger loop
  useEffect(() => {
    if (autoMode && !isSpinning.some(Boolean) && !isCurrentlySpinningRef.current) {
      // Clear previous timer to avoid double-triggers
      if (autoSpinTimeout.current) clearTimeout(autoSpinTimeout.current);

      const delay = winAmount > 0 
        ? (winAmount / (betMultiplier * 10) >= 8 ? 5500 : 2200) // longer wait if huge win celebration is playing
        : 800;

      autoSpinTimeout.current = setTimeout(() => {
        if (autoMode && !isCurrentlySpinningRef.current) {
          triggerSpin();
        }
      }, delay);
    }
    return () => {
      if (autoSpinTimeout.current) clearTimeout(autoSpinTimeout.current);
    };
  }, [autoMode, isSpinning, winAmount]);

  const getRandomSymbol = (): SymbolId => {
    const symbolsList: SymbolId[] = ['WG', 'Ruby', 'Emerald', 'Sapphire', 'A', 'K', 'Q', 'J'];
    const weights = [35, 105, 125, 145, 145, 145, 150, 150];

    const sum = weights.reduce((a, b) => a + b, 0);
    let rand = Math.random() * sum;
    for (let i = 0; i < weights.length; i++) {
      if (rand < weights[i]) return symbolsList[i];
      rand -= weights[i];
    }
    return 'J';
  };

  const getRandomMultiplier = (): number => {
    const multipliersList = [1, 2, 3, 5, 10, 15];
    const weights = [40, 25, 18, 10, 5, 2];

    const sum = weights.reduce((a, b) => a + b, 0);
    let rand = Math.random() * sum;
    for (let i = 0; i < weights.length; i++) {
      if (rand < weights[i]) return multipliersList[i];
      rand -= weights[i];
    }
    return 1;
  };

  const evaluateSpin = (finalGrid: SymbolId[][], finalMultiplier: number, currentTotalBet: number): SpinResult => {
    const winLinesResult: any[] = [];
    let baseWin = 0;

    const paytable: Record<SymbolId, number> = {
      'WG': 8.0,
      'Ruby': 4.0,       // red ruby
      'Emerald': 2.0,    // green ruby (user requested: "2x for green rubby")
      'Sapphire': 3.0,   // blue ruby (user requested: "3x fro blue ruby")
      'A': 1.6,          // A (user requested: "1.6x for a")
      'K': 1.2,          // K (user requested: "1.2x for k")
      'Q': 0.5,          // Q (user requested: "0.5x for q")
      'J': 0.4,          // J (user requested: "0.4 winning of the bet amount for j")
    };

    paylines.forEach(line => {
      // Extract symbols along the path
      const s0 = finalGrid[0][line.coords[0][1]];
      const s1 = finalGrid[1][line.coords[1][1]];
      const s2 = finalGrid[2][line.coords[2][1]];
      const symbolsOnLine = [s0, s1, s2];

      const nonWilds = symbolsOnLine.filter(s => s !== 'WG');
      let winningSymbol: SymbolId | null = null;

      if (nonWilds.length === 0) {
        winningSymbol = 'WG';
      } else {
        const firstNonWild = nonWilds[0];
        const allSame = nonWilds.every(s => s === firstNonWild);
        if (allSame) {
          winningSymbol = firstNonWild;
        }
      }

      if (winningSymbol) {
        const payoutRate = paytable[winningSymbol];
        const amount = payoutRate * currentTotalBet; // Direct winning ratio of the total bet amount!
        baseWin += amount;
        winLinesResult.push({
          payline: line,
          symbol: winningSymbol,
          payout: payoutRate,
          amount,
        });
      }
    });

    const totalWin = baseWin * finalMultiplier;

    return {
      grid: finalGrid,
      multiplier: finalMultiplier,
      winLines: winLinesResult,
      totalWin,
      baseWin,
    };
  };

  const triggerSpin = () => {
    if (isCurrentlySpinningRef.current || isSpinning.some(Boolean)) return;

    // Calculate total bet based on betMultiplier
    const totalBet = betMultiplier;

    if (balance < totalBet) {
      sounds.playClick();
      setAutoMode(false);
      alert("Treasury low! Tap the gold gear icon in the top right to replenish ₹10,000.00 instantly!");
      return;
    }

    // Initialize Spin State
    sounds.playClick();
    isCurrentlySpinningRef.current = true;
    setWinAmount(0);
    setWinningLines([]);
    setActiveWinResult(null);
    setIsBigWinCelebration(false);

    // Deduct Balance
    setBalance(prev => Math.max(0, prev - totalBet));

    // Start synthesized hum
    activeSpinningSoundRef.current = sounds.startSpinningSound();

    // Pre-calculate final result to lock in immediately so SlotReels know target symbols
    const finalGrid = [
      [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()],
      [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()],
      [getRandomSymbol(), getRandomSymbol(), getRandomSymbol()]
    ];
    const finalMultiplier = getRandomMultiplier();
    const finalMultipliersList = [getRandomMultiplier(), finalMultiplier, getRandomMultiplier()];

    const spinOutcome = evaluateSpin(finalGrid, finalMultiplier, totalBet);

    // Apply final locked values to states immediately, SlotReel component handles the animation
    setGrid(finalGrid);
    setMultipliers(finalMultipliersList);

    // Start UI spinner cycles (fast randomizing)
    setIsSpinning([true, true, true, true]);

    // Set stop timings (Normal is smooth staggered)
    const timings = [2400, 3000, 3600, 4200];

    // Trigger sequential stopping of each reel
    timings.forEach((delay, reelIdx) => {
      setTimeout(() => {
        // Play authentic stop thud
        sounds.playReelStop(reelIdx);

        // Turn off spinning state for this reel
        setIsSpinning(prev => {
          const next = [...prev];
          next[reelIdx] = false;
          return next;
        });

        // If this is the final multiplier reel stopping, finish the spin cycle
        if (reelIdx === 3) {
          finishSpinCycle(spinOutcome);
        }
      }, delay);
    });
  };

  const finishSpinCycle = (outcome: SpinResult) => {
    // Stop spin hum
    if (activeSpinningSoundRef.current) {
      activeSpinningSoundRef.current.stop();
      activeSpinningSoundRef.current = null;
    }

    isCurrentlySpinningRef.current = false;
    setActiveWinResult(outcome);

    if (outcome.totalWin > 0) {
      setWinAmount(outcome.totalWin);
      setBalance(prev => prev + outcome.totalWin);

      // Spawn beautiful floating coins above the balance box
      const newCoins = Array.from({ length: 15 }).map((_, i) => ({
        id: Date.now() + i,
        left: 15 + Math.random() * 70,
      }));
      setFloatingCoins(newCoins);
      
      // Clean up coins after flight animation completes
      setTimeout(() => {
        setFloatingCoins([]);
      }, 2500);

      // Highlight winning paths
      const lineIds = outcome.winLines.map(wl => wl.payline.id);
      setWinningLines(lineIds);

      // Trigger the celebration popup for ANY win > 0
      setCelebrationKey(prev => prev + 1);
      setIsBigWinCelebration(true);

      // Check win ratio vs. base bet for audio feedback
      const ratio = outcome.totalWin / betMultiplier;

      if (ratio >= 8) {
        // Play epic jackpot fanfare + canvas coin rain
        sounds.playBigWin();
      } else {
        // Play light pleasant chime arpeggio
        sounds.playWinLine();
      }
    } else {
      setWinAmount(0);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#020308] text-stone-100 flex items-center justify-center p-0 md:p-6 select-none font-sans overflow-x-hidden relative">
      
      {/* ----------------- HIGH-FIDELITY PROCEDURAL DESKTOP BACKGROUND ----------------- */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden z-0">
        
        {/* Deep Space Ambiance */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#020008] via-[#09051d] to-[#010410]" />
        
        {/* Sparkling starfield background */}
        <svg className="absolute inset-0 w-full h-full opacity-70" viewBox="0 0 1000 1000" preserveAspectRatio="none">
          <circle cx="80" cy="90" r="1" fill="#fff" opacity="0.6" />
          <circle cx="210" cy="140" r="1.5" fill="#fff" opacity="0.8" />
          <circle cx="340" cy="70" r="1" fill="#fff" opacity="0.5" />
          <circle cx="480" cy="220" r="2" fill="#fff" opacity="0.9" />
          <circle cx="650" cy="110" r="1.2" fill="#fff" opacity="0.7" />
          <circle cx="820" cy="180" r="1.8" fill="#fff" opacity="0.9" />
          <circle cx="950" cy="90" r="1" fill="#fff" opacity="0.4" />
          <circle cx="150" cy="340" r="1.5" fill="#fff" opacity="0.8" />
          <circle cx="880" cy="310" r="1.2" fill="#fff" opacity="0.6" />
          <circle cx="50" cy="600" r="1.8" fill="#fff" opacity="0.8" />
          <circle cx="920" cy="550" r="1.5" fill="#fff" opacity="0.7" />
          <circle cx="280" cy="750" r="1" fill="#fff" opacity="0.5" />
          <circle cx="750" cy="720" r="2.2" fill="#fff" opacity="0.9" />
          
          {/* Glowing stardust clusters / constellations */}
          <path d="M 120,150 L 170,180 L 220,160" fill="none" stroke="#a7f3d0" strokeWidth="0.5" opacity="0.25" />
          <circle cx="120" cy="150" r="2" fill="#a7f3d0" opacity="0.7" />
          <circle cx="170" cy="180" r="2" fill="#a7f3d0" opacity="0.7" />
          <circle cx="220" cy="160" r="2" fill="#a7f3d0" opacity="0.7" />

          <path d="M 800,100 L 840,150 L 890,130 L 910,200" fill="none" stroke="#c084fc" strokeWidth="0.5" opacity="0.25" />
          <circle cx="800" cy="100" r="2" fill="#c084fc" opacity="0.7" />
          <circle cx="840" cy="150" r="2" fill="#c084fc" opacity="0.7" />
          <circle cx="890" cy="130" r="2" fill="#c084fc" opacity="0.7" />
          <circle cx="910" cy="200" r="2" fill="#c084fc" opacity="0.7" />
        </svg>

        {/* Slowly rotating Spiral Galaxy Nebula */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 80, ease: 'linear' }}
          className="absolute top-[32%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] h-[720px] opacity-[0.35]"
        >
          <svg className="w-full h-full" viewBox="0 0 500 500">
            <defs>
              <radialGradient id="nebulaCore" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ec4899" stopOpacity="0.4" />
                <stop offset="35%" stopColor="#8b5cf6" stopOpacity="0.2" />
                <stop offset="70%" stopColor="#3b82f6" stopOpacity="0.05" />
                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="nebulaArm1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#a855f7" />
                <stop offset="50%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
              <linearGradient id="nebulaArm2" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#06b6d4" />
                <stop offset="50%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="transparent" />
              </linearGradient>
            </defs>

            {/* Glowing core */}
            <circle cx="250" cy="250" r="250" fill="url(#nebulaCore)" />
            <circle cx="250" cy="250" r="45" fill="#ffffff" opacity="0.15" />
            
            {/* Spiral Arm 1 */}
            <path d="M 250,250 Q 320,180 340,110 T 260,30 Q 150,50 180,150 T 240,230" fill="none" stroke="url(#nebulaArm1)" strokeWidth="18" strokeLinecap="round" opacity="0.45" style={{ filter: 'blur(8px)' }} />
            
            {/* Spiral Arm 2 */}
            <path d="M 250,250 Q 180,320 160,390 T 240,470 Q 350,450 320,350 T 260,270" fill="none" stroke="url(#nebulaArm2)" strokeWidth="18" strokeLinecap="round" opacity="0.45" style={{ filter: 'blur(8px)' }} />
            
            {/* Core rings */}
            <circle cx="250" cy="250" r="180" fill="none" stroke="#c084fc" strokeWidth="0.8" strokeDasharray="5 15" opacity="0.4" />
            <circle cx="250" cy="250" r="120" fill="none" stroke="#22d3ee" strokeWidth="1" strokeDasharray="12 8" opacity="0.3" />
          </svg>
        </motion.div>

        {/* Space Station HUD Orbit Indicators */}
        <div className="absolute top-[32%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] opacity-[0.25] flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 500 500">
            <circle cx="250" cy="250" r="220" fill="none" stroke="#06b6d4" strokeWidth="1" strokeDasharray="3 6" />
            <circle cx="250" cy="250" r="190" fill="none" stroke="#8b5cf6" strokeWidth="1.5" />
            
            {/* Crosshairs & tick marks */}
            <line x1="250" y1="10" x2="250" y2="490" stroke="#06b6d4" strokeWidth="0.8" strokeDasharray="4 8" />
            <line x1="10" y1="250" x2="490" y2="250" stroke="#06b6d4" strokeWidth="0.8" strokeDasharray="4 8" />
            
            {/* Ring markers */}
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 360) / 12;
              return (
                <text
                  key={`hud-tick-${i}`}
                  x="250" y="25"
                  fill="#06b6d4"
                  fontSize="7"
                  fontWeight="bold"
                  fontFamily="monospace"
                  textAnchor="middle"
                  transform={`rotate(${angle}, 250, 250)`}
                  opacity="0.8"
                >
                  {`${Math.round(angle)}°`}
                </text>
              );
            })}
          </svg>
        </div>

      </div>

      {/* Decorative nebula clusters framing the console */}
      <div className="absolute -left-32 top-10 w-96 h-96 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-fuchsia-900/15 via-transparent to-transparent blur-3xl pointer-events-none" />
      <div className="absolute -right-32 bottom-10 w-96 h-96 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/15 via-transparent to-transparent blur-3xl pointer-events-none" />

      {/* Main Premium Mobile Console Enclosure */}
      <div 
        id="fortune-gems-phone-container"
        className="relative w-full max-w-[540px] h-screen md:h-[840px] bg-gradient-to-b from-[#010307] via-[#091129] to-[#010307] border-0 md:border-2 border-amber-500/35 md:shadow-[0_0_120px_rgba(245,158,11,0.22)] rounded-none md:rounded-[32px] overflow-hidden flex flex-col justify-between"
        style={{
          boxShadow: '0 0 100px rgba(0,0,0,0.95)'
        }}
      >
        {/* Procedural Mobile Background embedded directly behind cabinet reels */}
        <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-[#020510] via-[#0e1732] to-[#140b05]" />
          
          {/* Sunrise Glow */}
          <div className="absolute top-[32%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[160%] aspect-square rounded-full bg-gradient-to-b from-amber-500/15 via-orange-800/5 to-transparent blur-3xl" />
          
          <svg className="absolute inset-0 w-full h-full opacity-35" preserveAspectRatio="none" viewBox="0 0 500 800">
            <defs>
              <linearGradient id="mobileBgGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff7ed" />
                <stop offset="45%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#78350f" />
              </linearGradient>
            </defs>
            {/* Sunrise radial rays */}
            <g transform="translate(250, 280)" stroke="#f59e0b" strokeWidth="0.8" opacity="0.12">
              {Array.from({ length: 20 }).map((_, i) => {
                const angle = (i * 360) / 20;
                return (
                  <line
                    key={`mobile-ray-${i}`}
                    x1="0" y1="0" x2="800" y2="0"
                    transform={`rotate(${angle})`}
                  />
                );
              })}
            </g>
            
            {/* Mayan Ancient Relief Geometric Grid Borders */}
            <g stroke="url(#mobileBgGold)" strokeWidth="0.85" fill="none" opacity="0.25">
              <rect x="12" y="12" width="476" height="776" rx="22" />
              <rect x="18" y="18" width="464" height="764" rx="18" />
              
              {/* Corner intricate Aztec crosshairs */}
              <path d="M 12,50 L 50,50 L 50,12" />
              <path d="M 488,50 L 450,50 L 450,12" />
              <path d="M 12,750 L 50,750 L 50,788" />
              <path d="M 488,750 L 450,750 L 450,788" />
              
              <circle cx="50" cy="50" r="4" fill="url(#mobileBgGold)" />
              <circle cx="450" cy="50" r="4" fill="url(#mobileBgGold)" />
              <circle cx="50" cy="750" r="4" fill="url(#mobileBgGold)" />
              <circle cx="450" cy="750" r="4" fill="url(#mobileBgGold)" />
            </g>
          </svg>
        </div>

        {/* 1. TOP PREMIUM CENTERED HEADER BAR */}
        <div className="relative z-20 flex items-center justify-center px-6 pt-7 pb-4 border-b-2 border-fuchsia-500/20 bg-gradient-to-b from-[#020008] via-[#050110]/90 to-transparent shadow-[0_5px_15px_rgba(0,0,0,0.5)]">
          {/* Centered Logo text matching Space theme with extreme 3D neon style */}
          <div className="flex flex-col items-center text-center">
            <h1 className="font-sans text-3xl font-black tracking-[0.15em] text-transparent bg-clip-text bg-gradient-to-b from-[#ffffff] via-[#ec4899] to-[#4c1d95] drop-shadow-[0_3px_5px_rgba(0,0,0,0.95)] leading-none">
              COSMIC GEMS
            </h1>
            <div className="h-[2.5px] w-48 mt-1.5 rounded-full bg-gradient-to-r from-transparent via-fuchsia-500 to-transparent relative overflow-hidden">
              <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/40 to-transparent animate-sweep" style={{ animationDuration: '2.5s' }} />
            </div>
          </div>
        </div>

        {/* 2. MAIN SLOT MACHINE REEL GRID CABINET */}
        <div className="relative flex-1 flex items-center justify-center p-4 py-3 z-20">
          
          {/* 3D SOLID SPACE CABIN CABINET FRAME */}
          <div className="relative w-full max-w-[515px] rounded-2xl border-2 border-indigo-500/35 bg-stone-950/98 p-3 shadow-[0_15px_50px_rgba(0,0,0,0.95)]">
            
            {/* --- UPPER ORNATE ARCHWAY CORNER BRACKETS WITH GEMS --- */}
            {/* Left Corner Medallion */}
            <div className="absolute -left-2.5 -top-2.5 w-7 h-7 z-30">
              <svg viewBox="0 0 30 30" className="w-full h-full">
                <circle cx="15" cy="15" r="13" fill="#0f172a" stroke="#d946ef" strokeWidth="1.2" />
                <polygon points="15,6 18,12 24,15 18,18 15,24 12,18 6,15 12,12" fill="#e879f9" stroke="#701a75" strokeWidth="0.8" />
                <circle cx="15" cy="15" r="3.5" fill="#ffffff" />
              </svg>
            </div>
            {/* Right Corner Medallion */}
            <div className="absolute -right-2.5 -top-2.5 w-7 h-7 z-30">
              <svg viewBox="0 0 30 30" className="w-full h-full">
                <circle cx="15" cy="15" r="13" fill="#0f172a" stroke="#2dd4bf" strokeWidth="1.2" />
                <polygon points="15,6 18,12 24,15 18,18 15,24 12,18 6,15 12,12" fill="#2dd4bf" stroke="#0f766e" strokeWidth="0.8" />
                <circle cx="15" cy="15" r="3.5" fill="#ffffff" />
              </svg>
            </div>

            {/* --- 3D GLOWING NEON CYBER PILLARS --- */}
            {/* Left Cyber Pillar */}
            <div className="absolute -left-2.5 top-2 bottom-2 w-3.5 rounded-l-md border-r border-fuchsia-500/30 z-10 overflow-hidden shadow-md" style={{ background: 'linear-gradient(90deg, #4a044e 0%, #d946ef 25%, #f472b6 60%, #4a044e 100%)' }}>
              <div className="h-full w-full flex flex-col justify-between py-6">
                {Array.from({ length: 14 }).map((_, i) => (
                  <div key={i} className="h-1 bg-[#4a044e] w-full border-b border-fuchsia-300/20" />
                ))}
              </div>
            </div>
            {/* Right Cyber Pillar */}
            <div className="absolute -right-2.5 top-2 bottom-2 w-3.5 rounded-r-md border-l border-teal-500/30 z-10 overflow-hidden shadow-md" style={{ background: 'linear-gradient(90deg, #042f2e 0%, #2dd4bf 40%, #a7f3d0 75%, #042f2e 100%)' }}>
              <div className="h-full w-full flex flex-col justify-between py-6">
                {Array.from({ length: 14 }).map((_, i) => (
                  <div key={i} className="h-1 bg-[#042f2e] w-full border-b border-teal-300/20" />
                ))}
              </div>
            </div>

            {/* Top Ornate Cyber Arch */}
            <div className="absolute left-0 right-0 -top-2.5 h-3.5 bg-gradient-to-r from-[#d946ef] via-[#2dd4bf] to-[#d946ef] rounded-t border-b border-fuchsia-400/30 z-10 flex justify-center items-center">
              <div className="h-1 w-32 bg-indigo-950/70 rounded-full animate-pulse" />
            </div>
            {/* Bottom Cyber Arch */}
            <div className="absolute left-0 right-0 -bottom-2.5 h-3.5 bg-gradient-to-r from-[#d946ef] via-[#2dd4bf] to-[#d946ef] rounded-b border-t border-fuchsia-400/30 z-10 flex justify-center items-center">
              <div className="h-1 w-32 bg-indigo-950/70 rounded-full animate-pulse" />
            </div>

            {/* Inner Grid Play Area (Slight space neon background border) */}
            <div className="relative grid grid-cols-4 gap-1.5 rounded-xl overflow-hidden bg-gradient-to-b from-[#010105] via-[#05030f] to-[#010105] p-1.5 border border-indigo-500/40 shadow-[inset_0_0_20px_rgba(0,0,0,0.95)]">
              
              {/* Payline Lines Overlay (Rendered as glowing absolute SVGs) */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-30">
                <AnimatePresence>
                  {winningLines.map(lineId => {
                    const line = paylines.find(p => p.id === lineId);
                    if (!line) return null;

                    // Calculate point coordinate paths based on 4-column layout width
                    // Width is split into 4 columns. 
                    // Let's locate center coords dynamically.
                    const widthFrac = 100 / 4;
                    const heightFrac = 100 / 3;

                    const getPoint = (c: number, r: number) => {
                      const x = widthFrac * c + widthFrac / 2;
                      const y = heightFrac * r + heightFrac / 2;
                      return `${x}% ${y}%`;
                    };

                    const points = line.coords.map(([c, r]) => getPoint(c, r)).join(' L ');
                    const pathD = `M ${getPoint(line.coords[0][0], line.coords[0][1])} L ${line.coords.slice(1).map(([c, r]) => getPoint(c, r)).join(' L ')}`;

                    return (
                      <g key={lineId}>
                        {/* Laser Beam path */}
                        <motion.path
                          d={pathD}
                          stroke={line.color}
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ 
                            pathLength: [0, 1, 1], 
                            opacity: [0.3, 1, 0.4],
                            strokeWidth: [4, 7, 4]
                          }}
                          exit={{ opacity: 0 }}
                          transition={{ 
                            duration: 1.5, 
                            repeat: Infinity,
                            repeatType: 'reverse'
                          }}
                          style={{
                            filter: `drop-shadow(0px 0px 10px ${line.color})`
                          }}
                        />
                        {/* Inner white-hot laser core */}
                        <motion.path
                          d={pathD}
                          stroke="#ffffff"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          fill="none"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.5 }}
                        />
                      </g>
                    );
                  })}
                </AnimatePresence>
              </svg>

              {/* Core 3x3 Slots (Cols 0, 1, 2) */}
              {[0, 1, 2].map((colIdx) => (
                <div 
                  key={colIdx} 
                  className="relative flex flex-col gap-1.5"
                >
                  <SlotReel
                    colIdx={colIdx}
                    isSpinning={isSpinning[colIdx]}
                    symbols={grid[colIdx]}
                    winningLines={winningLines}
                    paylines={paylines}
                    winAmount={winAmount}
                    boosterActive={false}
                    getRandomSymbol={getRandomSymbol}
                    getRandomMultiplier={getRandomMultiplier}
                  />
                </div>
              ))}

              {/* Ornate Cyber Segmented Separator Pillar */}
              <div className="absolute left-[73.5%] top-0 bottom-0 w-[5px] bg-gradient-to-r from-fuchsia-800 via-cyan-400 to-indigo-950 z-10 border-x border-[#010105]" />

              {/* 4th Column: Payout Multiplier Reel */}
              <div className="relative flex flex-col gap-1.5 pl-1.5">
                <SlotReel
                  colIdx={3}
                  isSpinning={isSpinning[3]}
                  multipliers={multipliers}
                  winningLines={winningLines}
                  paylines={paylines}
                  winAmount={winAmount}
                  boosterActive={false}
                  getRandomSymbol={getRandomSymbol}
                  getRandomMultiplier={getRandomMultiplier}
                />
              </div>

            </div>
          </div>
        </div>

        {/* 5. INTERMEDIATE STATUS BAR: CREDIT COINS, WIN DISPLAY */}
        <div className="relative px-4 py-2.5 z-20 flex items-center justify-between gap-3 bg-gradient-to-t from-[#020008] via-[#09051e]/50 to-transparent">
          
          {/* Balance rupees box */}
          <div className="flex-1 flex items-center gap-2 rounded-xl border border-fuchsia-500/15 bg-[#020008]/95 px-3 py-2 shadow-inner shadow-black relative overflow-visible">
            
            {/* Dynamic floating coins burst when winning */}
            <AnimatePresence>
              {floatingCoins.map(coin => (
                <motion.div
                  key={coin.id}
                  initial={{ y: 0, x: 0, opacity: 0, scale: 0.5, rotate: 0 }}
                  animate={{ 
                    y: -110 - Math.random() * 40, 
                    x: (Math.random() - 0.5) * 60,
                    opacity: [0, 1, 1, 0],
                    scale: [0.5, 1.2, 1, 0.6],
                    rotate: 360 + Math.random() * 360
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.6, ease: "easeOut" }}
                  className="absolute pointer-events-none z-50 text-fuchsia-400"
                  style={{ left: `${coin.left}%`, bottom: '24px' }}
                >
                  <Coins size={13} className="fill-fuchsia-400 stroke-fuchsia-200 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Premium 3D Cosmic Coin Animation */}
            <div className="relative w-5 h-5 flex items-center justify-center">
              <motion.div
                animate={{ rotateY: 360 }}
                transition={{ repeat: Infinity, duration: 2.0, ease: "linear" }}
                className="w-full h-full rounded-full bg-gradient-to-b from-cyan-300 via-indigo-400 to-purple-600 border border-cyan-200 shadow-md flex items-center justify-center relative"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div className="absolute inset-0.5 rounded-full border border-indigo-500/40 flex items-center justify-center">
                  <span className="text-[9px] font-black text-indigo-950">₹</span>
                </div>
              </motion.div>
            </div>
            
            <div className="min-w-0">
              <span className="text-[8px] font-black tracking-wider text-fuchsia-400/80 uppercase leading-none block">Balance</span>
              <span className="font-digital text-xs font-black tracking-wide text-indigo-100 truncate block mt-0.5">
                ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Luxurious WIN AMOUNT Display Box */}
          <div className="flex-1 flex items-center justify-center gap-2 rounded-xl border-2 border-fuchsia-500/40 bg-gradient-to-b from-[#14051e] to-[#020008] px-3 py-2 relative shadow-[0_0_15px_rgba(236,72,153,0.2)]">
            {/* Shine bar */}
            <div className="absolute top-0 left-0 h-0.5 w-full bg-gradient-to-r from-fuchsia-500 via-pink-300 to-fuchsia-500" />
            <div className="rounded-full bg-gradient-to-b from-pink-300 to-fuchsia-600 p-1.5 text-white shadow-md shadow-black/40">
              <Trophy size={14} className="text-white" />
            </div>
            <div className="text-center min-w-0">
              <span className="text-[8px] font-black tracking-wider text-fuchsia-400 uppercase leading-none block">WIN AMOUNT</span>
              <span className="font-digital text-sm font-black tracking-wide text-pink-300 block mt-0.5">
                ₹{displayWinAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          {/* Paylines Active Indicator */}
          <div className="rounded-xl border border-fuchsia-500/15 bg-[#020008]/95 px-3 py-2 text-center shrink-0 min-w-[70px] shadow-inner shadow-black">
            <span className="text-[8px] font-black tracking-wider text-fuchsia-400/80 uppercase leading-none block">Paylines</span>
            <span className="text-xs font-sans font-black text-indigo-400 block mt-0.5">
              5 LINES
            </span>
          </div>

        </div>

        {/* 6. REDESIGNED PREMIUM BOTTOM CONTROL PANEL */}
        <div 
          id="premium-control-panel"
          className="relative z-20 bg-gradient-to-b from-slate-950 to-black border-t-2 border-fuchsia-500/20 px-4 pt-4 pb-6 space-y-4 shadow-[0_-10px_35px_rgba(2,6,23,0.9)]"
        >
          {/* Main Control Controls Layout */}
          <div className="flex items-center justify-between gap-3">
            
            {/* Left Control Column: Bet Settings & Multipliers */}
            <div className="flex flex-col gap-1.5 w-[120px]">
              <div className="flex items-center justify-between rounded-lg bg-stone-950 border border-stone-850 p-1">
                {/* Decrement */}
                <button
                  onClick={() => {
                    sounds.playClick();
                    const multipliersList = [1, 2, 5, 10, 20, 50, 100];
                    const idx = multipliersList.indexOf(betMultiplier);
                    if (idx > 0) setBetMultiplier(multipliersList[idx - 1]);
                  }}
                  disabled={isSpinning.some(Boolean)}
                  className="w-7 h-7 rounded bg-stone-900 border border-stone-800 hover:bg-stone-800 text-stone-300 font-bold transition-all disabled:opacity-40"
                >
                  -
                </button>
                {/* Indicator */}
                <span className="font-digital text-xs font-black text-fuchsia-300">
                  {betMultiplier}x
                </span>
                {/* Increment */}
                <button
                  onClick={() => {
                    sounds.playClick();
                    const multipliersList = [1, 2, 5, 10, 20, 50, 100];
                    const idx = multipliersList.indexOf(betMultiplier);
                    if (idx < multipliersList.length - 1) setBetMultiplier(multipliersList[idx + 1]);
                  }}
                  disabled={isSpinning.some(Boolean)}
                  className="w-7 h-7 rounded bg-stone-900 border border-stone-800 hover:bg-stone-800 text-stone-300 font-bold transition-all disabled:opacity-40"
                >
                  +
                </button>
              </div>

              {/* Total Bet Rupees Indicator */}
              <div className="text-center rounded-lg bg-stone-950/80 border border-stone-900 py-1 px-1.5">
                <span className="text-[8px] font-semibold text-stone-500 uppercase tracking-widest block leading-none">Stake</span>
                <span className="font-digital text-xs font-bold text-stone-300 mt-0.5 block">
                  ₹{betMultiplier.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Center Column: Circular 3D Ruby SPIN Button */}
            <div className="flex items-center justify-center">
              <motion.button
                id="spin-button"
                onClick={triggerSpin}
                disabled={isSpinning.some(Boolean)}
                whileHover={!isSpinning.some(Boolean) ? { scale: 1.05 } : {}}
                whileTap={!isSpinning.some(Boolean) ? { scale: 0.92 } : {}}
                className="relative h-20 w-20 rounded-full flex items-center justify-center cursor-pointer transition-all disabled:opacity-80 overflow-hidden"
                style={{
                  boxShadow: '0 8px 16px rgba(0,0,0,0.7), 0 0 25px rgba(236,72,153,0.5)',
                  border: '4px solid #ec4899' // neon fuchsia bezel border
                }}
              >
                {/* Crisp Vector Ruby Gem background */}
                <div className={`absolute inset-0 w-full h-full p-1.5 transition-all duration-300 ${isSpinning.some(Boolean) ? 'brightness-75 saturate-150 scale-95' : 'brightness-110'}`}>
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    <defs>
                      <radialGradient id="rubyGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#ff4d6d" />
                        <stop offset="50%" stopColor="#ff1744" />
                        <stop offset="85%" stopColor="#c2002b" />
                        <stop offset="100%" stopColor="#5a0011" />
                      </radialGradient>
                      <linearGradient id="facetHighlight" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor="#ffccd5" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#ff1744" stopOpacity="0.1" />
                      </linearGradient>
                    </defs>
                    {/* Outer dark bevel base */}
                    <circle cx="50" cy="50" r="46" fill="#3a0008" stroke="#ec4899" strokeWidth="1" />
                    <circle cx="50" cy="50" r="44" fill="url(#rubyGlow)" />
                    
                    {/* Faceted gemstone paths */}
                    <polygon points="50,22 70,32 70,54 50,64 30,54 30,32" fill="url(#facetHighlight)" stroke="#ff85a1" strokeWidth="1" />
                    <polygon points="50,6 70,32 50,22" fill="#ff4d6d" opacity="0.75" stroke="#ff85a1" strokeWidth="0.7" />
                    <polygon points="50,6 30,32 50,22" fill="#ff758f" opacity="0.65" stroke="#ff85a1" strokeWidth="0.7" />
                    <polygon points="50,6 84,24 70,32" fill="#ff1744" opacity="0.8" stroke="#ff85a1" strokeWidth="0.7" />
                    <polygon points="50,6 16,24 30,32" fill="#d0002f" opacity="0.8" stroke="#ff85a1" strokeWidth="0.7" />
                    <polygon points="84,24 94,48 70,54 70,32" fill="#ff4d6d" opacity="0.7" stroke="#ff85a1" strokeWidth="0.7" />
                    <polygon points="16,24 6,48 30,54 30,32" fill="#a30022" opacity="0.7" stroke="#ff85a1" strokeWidth="0.7" />
                    <polygon points="94,48 70,54 50,64 50,90 84,76" fill="#a30022" opacity="0.9" stroke="#ff5252" strokeWidth="0.7" />
                    <polygon points="6,48 30,54 50,64 50,90 16,76" fill="#5a0011" opacity="0.9" stroke="#ff5252" strokeWidth="0.7" />
                    <polygon points="50,90 84,76 94,48" fill="#3a0008" opacity="0.95" stroke="#ff5252" strokeWidth="0.7" />
                    <polygon points="50,90 16,76 6,48" fill="#1f0004" opacity="0.95" stroke="#ff5252" strokeWidth="0.7" />
                  </svg>
                </div>

                {/* Cyber ring inner bevel overlay */}
                <div className="absolute inset-0 border-2 border-fuchsia-400/30 rounded-full pointer-events-none" />
                
                {/* Shimmer glaze overlay */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none" />

                {/* Spinning vector circular indicator */}
                <motion.div
                  animate={isSpinning.some(Boolean) ? { rotate: -360 } : { rotate: 0 }}
                  transition={isSpinning.some(Boolean) ? { repeat: Infinity, duration: 2.0, ease: 'linear' } : { duration: 0.3 }}
                  className="z-10 bg-black/40 p-2 rounded-full backdrop-blur-[1px] border border-red-500/20"
                >
                  <RefreshCw 
                    size={20} 
                    className="text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" 
                    strokeWidth={3}
                  />
                </motion.div>

                {/* Spin Text Banner */}
                <span className="absolute bottom-1.5 text-[9px] font-black text-white tracking-widest z-10 drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)] uppercase">
                  {isSpinning.some(Boolean) ? 'SPINNING' : 'SPIN'}
                </span>
              </motion.button>
            </div>

            {/* Right Column: Speedy Controls & Auto Indicators (Removed Booster & Turbo) */}
            <div className="flex flex-col gap-1.5 w-[120px] justify-center">
              {/* Sounds Toggle Button */}
              <button
                onClick={() => {
                  sounds.playClick();
                  setSoundEnabled(!soundEnabled);
                }}
                className={`py-2 rounded-xl border text-[10px] font-black tracking-wider flex items-center justify-center gap-1.5 transition-all duration-300 cursor-pointer ${
                  soundEnabled 
                    ? 'border-fuchsia-500/50 bg-gradient-to-b from-fuchsia-500/20 to-fuchsia-600/10 text-fuchsia-400 shadow-[0_0_12px_rgba(236,72,153,0.15)]' 
                    : 'border-stone-850 bg-stone-950 text-stone-400 hover:border-stone-800'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 size={11} className="text-fuchsia-400 animate-pulse" />
                ) : (
                  <VolumeX size={11} className="text-stone-500" />
                )}
                SOUND: {soundEnabled ? 'ON' : 'OFF'}
              </button>

              {/* Auto Play Toggler */}
              <button
                onClick={() => {
                  sounds.playClick();
                  setAutoMode(!autoMode);
                }}
                className={`py-2 rounded-xl border text-[10px] font-black tracking-wider flex items-center justify-center gap-1 transition-all duration-300 cursor-pointer ${
                  autoMode 
                    ? 'border-emerald-500/50 bg-gradient-to-b from-emerald-500/20 to-emerald-600/10 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.2)]' 
                    : 'border-stone-850 bg-stone-950 text-stone-400 hover:border-stone-800'
                }`}
              >
                <Play size={11} className={autoMode ? 'text-emerald-400 fill-emerald-400' : 'text-stone-500'} />
                AUTO PLAY
              </button>
            </div>

          </div>
        </div>

      </div>

      {/* 7. REVOLUTIONARY OVERLAYS AND MODALS */}
      
      {/* big/mega/super win celebration coin rain overlay */}
      <BigWinOverlay
        winAmount={winAmount}
        totalBet={betMultiplier}
        triggerKey={celebrationKey}
        onComplete={() => setIsBigWinCelebration(false)}
      />

    </div>
  );
}

// Custom speed controls toggler wrapper inside App
function onToggleTurbo(prev: boolean) {
  // handled locally in state
}
