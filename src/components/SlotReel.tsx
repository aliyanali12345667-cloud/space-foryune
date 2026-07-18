/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { SymbolId, Payline } from '../types';
import { SymbolRenderer, MultiplierRenderer } from './Symbols';

interface SlotReelProps {
  colIdx: number;
  isSpinning: boolean;
  symbols?: SymbolId[];       // Used for symbol reels (colIdx 0, 1, 2)
  multipliers?: number[];     // Used for multiplier reel (colIdx 3)
  winningLines?: number[];
  paylines?: Payline[];
  winAmount?: number;
  boosterActive: boolean;
  getRandomSymbol: () => SymbolId;
  getRandomMultiplier: () => number;
}

export const SlotReel: React.FC<SlotReelProps> = ({
  colIdx,
  isSpinning,
  symbols = [],
  multipliers = [],
  winningLines = [],
  paylines = [],
  winAmount = 0,
  boosterActive,
  getRandomSymbol,
  getRandomMultiplier
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerHeight, setContainerHeight] = useState<number>(240); // Ballpark fallback height to prevent 0px calculations on initial mount
  
  // Keep track of previous symbols/multipliers to establish seamless starting point
  const prevSymbolsRef = useRef<SymbolId[]>(['Ruby', 'A', 'J']);
  const prevMultipliersRef = useRef<number[]>([1, 1, 1]);

  const N = 18; // 18 items in the rolling strip for extremely fast and immersive spinning momentum with low DOM size!
  const isMultiplier = colIdx === 3;

  // Initialize strip synchronously with fallback content so it is NEVER empty on first mount
  const [strip, setStrip] = useState<(SymbolId | number)[]>(() => {
    const tempStrip: (SymbolId | number)[] = [];
    if (isMultiplier) {
      tempStrip.push(...prevMultipliersRef.current);
      for (let i = 3; i < N - 3; i++) {
        tempStrip.push(getRandomMultiplier());
      }
      tempStrip.push(...multipliers);
    } else {
      tempStrip.push(...prevSymbolsRef.current);
      for (let i = 3; i < N - 3; i++) {
        tempStrip.push(getRandomSymbol());
      }
      tempStrip.push(...symbols);
    }
    return tempStrip;
  });

  const [isAnimating, setIsAnimating] = useState(false);
  const [isSlammed, setIsSlammed] = useState(false);

  // ResizeObserver to handle fluid sizes
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.height > 0) {
          setContainerHeight(entry.contentRect.height);
        }
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const lastSpinningRef = useRef(false);

  // Synchronously build/update the strip when a spin starts so that there is absolutely zero lag
  if (isSpinning && !lastSpinningRef.current) {
    lastSpinningRef.current = true;
    setIsAnimating(true);

    const tempStrip: (SymbolId | number)[] = [];
    if (isMultiplier) {
      tempStrip.push(...prevMultipliersRef.current);
      for (let i = 3; i < N - 3; i++) {
        tempStrip.push(getRandomMultiplier());
      }
      tempStrip.push(...multipliers);
    } else {
      tempStrip.push(...prevSymbolsRef.current);
      for (let i = 3; i < N - 3; i++) {
        tempStrip.push(getRandomSymbol());
      }
      tempStrip.push(...symbols);
    }
    setStrip(tempStrip);
  } else if (!isSpinning && lastSpinningRef.current) {
    lastSpinningRef.current = false;
  }

  const gap = 6; // gap-1.5 in tailwind is 6px
  const itemHeightWithGap = (containerHeight + gap) / 3;
  const initialOffset = -((N - 3) * itemHeightWithGap);

  // Custom animation configuration for beautiful casino weight and thud stopping
  // Match animation duration exactly to the reel stopping delay for a perfectly smooth decel
  const delay = [2400, 3000, 3600, 4200][colIdx];
  const duration = delay / 1000;

  const transitionConfig = {
    type: 'tween',
    // Unique double-ease cubic-bezier which has a slight upward wind-up, ultra-fast middle spin, and organic back-bounce overshoot!
    ease: [0.25, -0.22, 0.05, 1.15],
    duration: duration,
  };

  return (
    <div
      ref={containerRef}
      className="relative flex-1 w-full h-full overflow-hidden"
    >
      {/* Invisible responsive spacer column to maintain structure aspect ratio at all times */}
      <div className="flex flex-col gap-1.5 opacity-0 pointer-events-none w-full">
        <div className="aspect-[2/3] w-full" />
        <div className="aspect-[2/3] w-full" />
        <div className="aspect-[2/3] w-full" />
      </div>

      {/* Actual Content Wrapper positioned absolutely */}
      <div className="absolute inset-0 w-full h-full">
        {/* If spinning, animate the strip. Otherwise, just show final values statically with squash/stretch */}
        {!isSpinning && !isAnimating ? (
          <motion.div
            animate={isSlammed ? { scaleY: [1, 0.90, 1.04, 1], originY: 1 } : { scaleY: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="flex flex-col gap-1.5 h-full w-full"
          >
            {!isMultiplier ? (
              symbols.map((sym, rowIdx) => {
                const isWinningCell = winningLines.some((lineId) => {
                  const line = paylines.find((p) => p.id === lineId);
                  return line?.coords.some(([c, r]) => c === colIdx && r === rowIdx);
                });

                return (
                  <motion.div
                    key={`${colIdx}-${rowIdx}`}
                    animate={
                      isWinningCell
                        ? { scale: [1, 1.08, 1], rotate: [0, 1, -1, 0] }
                        : { scale: 1 }
                    }
                    transition={
                      isWinningCell
                        ? { repeat: Infinity, duration: 0.8, repeatType: 'reverse' }
                        : { duration: 0.2 }
                    }
                    className={`aspect-[2/3] w-full rounded-xl bg-stone-950/95 border flex items-center justify-center p-1 relative overflow-hidden shadow-inner ${
                      isWinningCell
                        ? 'border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.4)] z-10'
                        : 'border-stone-850 shadow-black'
                    }`}
                  >
                    <SymbolRenderer id={sym} isBlurred={false} className="scale-[1.12]" />
                    {isWinningCell && (
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full animate-[shimmer_1.5s_infinite] pointer-events-none" />
                    )}
                  </motion.div>
                );
              })
            ) : (
              <div className="relative flex flex-col gap-1.5 h-full w-full">
                {/* Gold frame surrounding center multiplier */}
                <div className="absolute left-0.5 right-0.5 top-[34.5%] bottom-[34.5%] border-2 border-yellow-400 bg-yellow-500/5 rounded-xl z-25 pointer-events-none shadow-[0_0_12px_rgba(250,204,21,0.3)] animate-pulse" />
                {multipliers.map((mVal, rIdx) => {
                  const isHighlightedCenter = rIdx === 1;
                  return (
                    <motion.div
                      key={`mul-${rIdx}`}
                      animate={
                        isHighlightedCenter && winAmount > 0
                          ? { scale: [1, 1.12, 1] }
                          : { scale: 1 }
                      }
                      transition={
                        isHighlightedCenter && winAmount > 0
                          ? { repeat: Infinity, duration: 1, repeatType: 'reverse' }
                          : { duration: 0.2 }
                      }
                      className={`aspect-[2/3] w-full rounded-xl flex items-center justify-center p-1 relative bg-stone-950 border ${
                        isHighlightedCenter
                          ? 'border-amber-400/80 shadow-[inset_0_0_10px_rgba(250,204,21,0.2)] z-10'
                          : 'border-stone-900 opacity-60'
                      }`}
                    >
                      <MultiplierRenderer val={mVal} isBlurred={false} className="scale-[1.12]" />
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : (
          /* Smooth vertical scrolling strip with Framer Motion GPU accelerated transforms */
          <motion.div
            className="absolute left-0 right-0 flex flex-col gap-1.5"
            initial={{ y: 0 }}
            animate={{ y: initialOffset }}
            transition={transitionConfig}
            onAnimationComplete={() => {
              setIsAnimating(false);
              setIsSlammed(true);
              setTimeout(() => setIsSlammed(false), 350);
              // Save settled state for the next spin's starting position
              if (isMultiplier) {
                prevMultipliersRef.current = multipliers;
              } else {
                prevSymbolsRef.current = symbols;
              }
            }}
          >
            {strip.map((item, idx) => {
              // Apply motion blur effect during the rapid spinning phase
              const isBlurred = isSpinning && idx >= 3 && idx < N - 3;
              
              if (isMultiplier) {
                const isHighlightedCenter = idx === N - 2;
                return (
                  <div
                    key={`strip-mul-${idx}`}
                    className={`aspect-[2/3] w-full rounded-xl flex items-center justify-center p-1 bg-stone-950 border ${
                      isHighlightedCenter
                        ? 'border-amber-400/80 shadow-[inset_0_0_10px_rgba(250,204,21,0.2)]'
                        : 'border-stone-900 opacity-65'
                    }`}
                  >
                    <MultiplierRenderer val={item as number} isBlurred={isBlurred} className="scale-[1.12]" />
                  </div>
                );
              } else {
                return (
                  <div
                    key={`strip-sym-${idx}`}
                    className="aspect-[2/3] w-full rounded-xl bg-stone-950/95 border border-stone-850/80 flex items-center justify-center p-1"
                  >
                    <SymbolRenderer id={item as SymbolId} isBlurred={isBlurred} className="scale-[1.12]" />
                  </div>
                );
              }
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
};
