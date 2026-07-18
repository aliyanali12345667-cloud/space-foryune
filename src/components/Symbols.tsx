/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { SymbolId } from '../types';

interface SymbolRendererProps {
  id: SymbolId;
  className?: string;
  isBlurred?: boolean;
}

export const SymbolRenderer: React.FC<SymbolRendererProps> = ({ id, className = '', isBlurred = false }) => {
  const blurClass = isBlurred ? 'blur-[3px] scale-y-110 opacity-85' : 'transition-transform duration-300';

  if (isBlurred) {
    // Highly optimized lightweight mock-up for motion-blurred space symbols during spins.
    let content = null;
    let bgGradient = '';
    let borderStyle = '';

    switch (id) {
      case 'WG': // WILD Supernova
        bgGradient = 'from-violet-950 via-fuchsia-800 to-indigo-950';
        borderStyle = 'border-fuchsia-400/80 shadow-[0_0_15px_rgba(240,46,170,0.6)]';
        content = (
          <div className="flex flex-col items-center justify-center scale-y-125">
            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-pink-500 to-yellow-400 blur-[2px] animate-pulse" />
            <span className="text-yellow-100 font-sans font-black text-xs tracking-wider mt-1">WILD</span>
          </div>
        );
        break;
      case 'Ruby': // Mars
        bgGradient = 'from-orange-950 via-red-800 to-amber-950';
        borderStyle = 'border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.5)]';
        content = (
          <div className="w-9 h-9 rounded-full bg-red-500 border border-red-300 scale-y-125 shadow-[0_0_8px_rgba(239,68,68,0.6)]" />
        );
        break;
      case 'Emerald': // Neptune
        bgGradient = 'from-emerald-950 via-teal-800 to-slate-950';
        borderStyle = 'border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.5)]';
        content = (
          <div className="w-9 h-9 rounded-full bg-emerald-400 border border-emerald-200 scale-y-125 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
        );
        break;
      case 'Sapphire': // Earth
        bgGradient = 'from-blue-950 via-cyan-800 to-sky-950';
        borderStyle = 'border-blue-500/50 shadow-[0_0_10px_rgba(59,130,246,0.5)]';
        content = (
          <div className="w-9 h-9 rounded-full bg-cyan-400 border border-cyan-200 scale-y-125 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
        );
        break;
      case 'A': // Rocket Ship
        bgGradient = 'from-slate-900 via-zinc-800 to-slate-950';
        borderStyle = 'border-yellow-500/40';
        content = (
          <div className="flex flex-col items-center justify-center scale-y-125">
            <span className="text-2xl">🚀</span>
          </div>
        );
        break;
      case 'K': // Astronaut
        bgGradient = 'from-slate-900 via-indigo-950 to-slate-950';
        borderStyle = 'border-purple-500/30';
        content = (
          <div className="flex flex-col items-center justify-center scale-y-125">
            <span className="text-2xl">👩‍🚀</span>
          </div>
        );
        break;
      case 'Q': // UFO
        bgGradient = 'from-slate-900 via-teal-950 to-slate-950';
        borderStyle = 'border-teal-500/30';
        content = (
          <div className="flex flex-col items-center justify-center scale-y-125">
            <span className="text-2xl">🛸</span>
          </div>
        );
        break;
      case 'J': // Meteor
        bgGradient = 'from-slate-900 via-amber-950 to-slate-950';
        borderStyle = 'border-amber-700/30';
        content = (
          <div className="flex flex-col items-center justify-center scale-y-125">
            <span className="text-2xl">☄️</span>
          </div>
        );
        break;
    }

    return (
      <div
        className={`w-full h-full rounded-xl bg-gradient-to-b ${bgGradient} border ${borderStyle} flex items-center justify-center p-1 blur-[0.5px] scale-y-110 opacity-80 ${className}`}
      >
        {content}
      </div>
    );
  }

  switch (id) {
    case 'WG': // WILD Supernova (Cosmic black hole/supernova)
      return (
        <svg
          viewBox="0 0 120 120"
          className={`w-full h-full rounded-xl border border-fuchsia-500/40 shadow-lg bg-[#03020c] ${blurClass} ${className}`}
        >
          <defs>
            <radialGradient id="supernovaBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2e104d" />
              <stop offset="60%" stopColor="#0f0728" />
              <stop offset="100%" stopColor="#02000a" />
            </radialGradient>
            <linearGradient id="cyberBorderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f472b6" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            <radialGradient id="vortexCore" cx="50%" cy="50%" r="45%">
              <stop offset="0%" stopColor="#000000" />
              <stop offset="25%" stopColor="#1e1b4b" />
              <stop offset="55%" stopColor="#db2777" />
              <stop offset="85%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#eab308" />
            </radialGradient>
            <linearGradient id="wildTextSpaceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fbcfe8" />
              <stop offset="50%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          
          {/* Base backing */}
          <rect width="120" height="120" rx="12" fill="url(#supernovaBg)" />
          
          {/* Glowing Accretion Disk / Cosmic Vortex */}
          <circle cx="60" cy="54" r="42" fill="url(#vortexCore)" />
          
          {/* Swirling energy spiral arms */}
          <path d="M 60,18 C 85,20 98,38 92,54 C 86,70 65,82 50,70 C 35,58 42,35 60,32 C 78,30 84,48 76,56" fill="none" stroke="#f472b6" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
          <path d="M 60,90 C 35,88 22,70 28,54 C 34,38 55,26 70,38 C 85,50 78,73 60,76 C 42,78 36,60 44,52" fill="none" stroke="#fcd34d" strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
          
          {/* Singularity center */}
          <circle cx="60" cy="54" r="14" fill="#000000" stroke="#f43f5e" strokeWidth="1" />
          <circle cx="60" cy="54" r="8" fill="#000000" />

          {/* Sparkles / Stars */}
          <polygon points="22,22 24,25 27,25 25,27 26,30 23,28 20,30 21,27 19,25 22,25" fill="#fff" opacity="0.9" />
          <polygon points="98,22 100,25 103,25 101,27 102,30 99,28 96,30 97,27 95,25 98,25" fill="#fff" opacity="0.9" />

          {/* Glowing cyber banner at bottom */}
          <g transform="translate(0, 94)">
            <rect x="22" y="2" width="76" height="16" rx="6" fill="#1e1b4b" stroke="url(#cyberBorderGrad)" strokeWidth="1.8" />
            <rect x="24" y="4" width="72" height="12" rx="4" fill="#03001e" />
            
            <text
              x="60"
              y="13"
              fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
              fontWeight="900"
              fontSize="9"
              fill="#000000"
              textAnchor="middle"
              style={{ letterSpacing: '1.2px' }}
            >
              WILD
            </text>
            <text
              x="60"
              y="12"
              fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
              fontWeight="900"
              fontSize="9"
              fill="url(#wildTextSpaceGrad)"
              textAnchor="middle"
              style={{ letterSpacing: '1.2px' }}
            >
              WILD
            </text>
          </g>
        </svg>
      );

    case 'Ruby': // Mars (Red Planet)
      return (
        <svg
          viewBox="0 0 120 120"
          className={`w-full h-full rounded-xl border border-red-500/30 shadow-lg bg-[#070104] ${blurClass} ${className}`}
        >
          <defs>
            <linearGradient id="marsBack" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1e0508" />
              <stop offset="100%" stopColor="#050002" />
            </linearGradient>
            <radialGradient id="marsBody" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="45%" stopColor="#dc2626" />
              <stop offset="85%" stopColor="#7f1d1d" />
              <stop offset="100%" stopColor="#450a0a" />
            </radialGradient>
            <linearGradient id="cyberFrameRuby" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </linearGradient>
          </defs>

          {/* Backing plate */}
          <rect width="120" height="120" rx="12" fill="url(#marsBack)" />
          
          {/* Cybernetic Frame */}
          <rect x="12" y="12" width="96" height="96" rx="8" fill="none" stroke="url(#cyberFrameRuby)" strokeWidth="2.5" />
          
          {/* Small background stars */}
          <circle cx="30" cy="30" r="0.8" fill="#fff" opacity="0.6" />
          <circle cx="90" cy="32" r="1.2" fill="#fff" opacity="0.8" />
          <circle cx="34" cy="88" r="1" fill="#fff" opacity="0.4" />
          <circle cx="88" cy="84" r="0.7" fill="#fff" opacity="0.5" />

          {/* Mars Sphere */}
          <g transform="translate(60, 54)">
            {/* Soft atmospheric glow */}
            <circle cx="0" cy="0" r="30" fill="none" stroke="#fca5a5" strokeWidth="2.5" opacity="0.35" />
            
            {/* Planet sphere */}
            <circle cx="0" cy="0" r="28" fill="url(#marsBody)" />
            
            {/* Crater & surface detailing */}
            <path d="M -15,-10 A 6,6 0 0,0 -5,-10" fill="none" stroke="#991b1b" strokeWidth="1.5" opacity="0.7" />
            <path d="M 5,8 A 8,8 0 0,1 18,3" fill="none" stroke="#991b1b" strokeWidth="1.5" opacity="0.7" />
            <circle cx="-6" cy="12" r="2.5" fill="#991b1b" opacity="0.5" />
            <circle cx="10" cy="-12" r="3.5" fill="#7f1d1d" opacity="0.6" />
            
            {/* Planet Shading Overlay */}
            <circle cx="0" cy="0" r="28" fill="none" stroke="#450a0a" strokeWidth="0.8" />
            
            {/* High-contrast orbital dust ring */}
            <ellipse cx="0" cy="0" rx="40" ry="8" fill="none" stroke="#fca5a5" strokeWidth="1.8" transform="rotate(-15)" opacity="0.45" />
          </g>

          <text
            x="60"
            y="104"
            fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
            fontWeight="700"
            fontSize="8"
            fill="#fca5a5"
            textAnchor="middle"
            style={{ letterSpacing: '0.5px' }}
          >
            MARS
          </text>
        </svg>
      );

    case 'Emerald': // Neptune (Green Planet)
      return (
        <svg
          viewBox="0 0 120 120"
          className={`w-full h-full rounded-xl border border-emerald-500/30 shadow-lg bg-[#000504] ${blurClass} ${className}`}
        >
          <defs>
            <linearGradient id="neptuneBack" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#011c10" />
              <stop offset="100%" stopColor="#000703" />
            </linearGradient>
            <radialGradient id="neptuneBody" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#a7f3d0" />
              <stop offset="45%" stopColor="#10b981" />
              <stop offset="80%" stopColor="#047857" />
              <stop offset="100%" stopColor="#064e3b" />
            </radialGradient>
            <linearGradient id="cyberFrameEmerald" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#064e3b" />
            </linearGradient>
          </defs>

          {/* Backing slate */}
          <rect width="120" height="120" rx="12" fill="url(#neptuneBack)" />
          
          {/* Cybernetic Frame */}
          <circle cx="60" cy="54" r="48" fill="none" stroke="url(#cyberFrameEmerald)" strokeWidth="2.5" />

          {/* Small background stars */}
          <circle cx="25" cy="25" r="1" fill="#fff" opacity="0.8" />
          <circle cx="95" cy="28" r="0.8" fill="#fff" opacity="0.5" />
          <circle cx="28" cy="85" r="1.2" fill="#fff" opacity="0.6" />
          
          {/* Neptune planet */}
          <g transform="translate(60, 54)">
            {/* Green glowing halo aura */}
            <circle cx="0" cy="0" r="29" fill="none" stroke="#a7f3d0" strokeWidth="3" opacity="0.25" />
            
            {/* Planet sphere */}
            <circle cx="0" cy="0" r="26" fill="url(#neptuneBody)" />
            
            {/* Planet Banding Lines */}
            <path d="M -25,-6 Q 0,-10 25,-6" fill="none" stroke="#047857" strokeWidth="1.5" opacity="0.8" />
            <path d="M -26,6 Q 0,2 26,6" fill="none" stroke="#047857" strokeWidth="1.2" opacity="0.8" />
            <path d="M -22,14 Q 0,10 22,14" fill="none" stroke="#064e3b" strokeWidth="1" opacity="0.6" />

            {/* Glowing planetary concentric ring system */}
            <ellipse cx="0" cy="0" rx="42" ry="10" fill="none" stroke="#a7f3d0" strokeWidth="2" transform="rotate(-25)" opacity="0.55" />
            <ellipse cx="0" cy="0" rx="36" ry="7" fill="none" stroke="#10b981" strokeWidth="1" transform="rotate(-25)" opacity="0.4" />
          </g>

          <text
            x="60"
            y="111"
            fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
            fontWeight="700"
            fontSize="8"
            fill="#a7f3d0"
            textAnchor="middle"
            style={{ letterSpacing: '0.5px' }}
          >
            NEPTUNE
          </text>
        </svg>
      );

    case 'Sapphire': // Earth (Blue/Sapphire Planet)
      return (
        <svg
          viewBox="0 0 120 120"
          className={`w-full h-full rounded-xl border border-blue-500/30 shadow-lg bg-[#02051c] ${blurClass} ${className}`}
        >
          <defs>
            <linearGradient id="earthBack" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#031135" />
              <stop offset="100%" stopColor="#010312" />
            </linearGradient>
            <radialGradient id="earthBody" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#93c5fd" />
              <stop offset="45%" stopColor="#2563eb" />
              <stop offset="85%" stopColor="#1e3a8a" />
              <stop offset="100%" stopColor="#0f172a" />
            </radialGradient>
            <linearGradient id="cyberFrameEarth" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
          </defs>

          {/* Backing plate */}
          <rect width="120" height="120" rx="12" fill="url(#earthBack)" />
          
          {/* Cybernetic Octagonal Border */}
          <polygon points="60,12 108,60 60,108 12,60" fill="none" stroke="url(#cyberFrameEarth)" strokeWidth="2.5" />

          {/* Background stars */}
          <circle cx="34" cy="25" r="1.5" fill="#fff" opacity="0.8" />
          <circle cx="86" cy="25" r="0.7" fill="#fff" opacity="0.5" />
          <circle cx="22" cy="85" r="1" fill="#fff" opacity="0.4" />
          <circle cx="98" cy="82" r="1.2" fill="#fff" opacity="0.7" />

          {/* Earth planet */}
          <g transform="translate(60, 54)">
            {/* Atmospheric Blue Halo */}
            <circle cx="0" cy="0" r="28" fill="none" stroke="#60a5fa" strokeWidth="2.5" opacity="0.35" />
            
            {/* Blue Ocean Planet sphere */}
            <circle cx="0" cy="0" r="25" fill="url(#earthBody)" />
            
            {/* Swirling land masses (abstract vector shapes) */}
            <path d="M -15,-5 C -18,-15 -5,-20 2,-12 C 8,-5 18,-12 15,-3 C 12,5 -5,12 -15,-5 Z" fill="#60a5fa" opacity="0.45" />
            <path d="M -2,-2 C 5,8 15,14 18,2 C 12,-4 5,2 -2,-2 Z" fill="#93c5fd" opacity="0.5" />
            <path d="M -16,10 C -12,18 2,16 -2,10 C -5,5 -10,6 -16,10 Z" fill="#3b82f6" opacity="0.35" />

            {/* Orbiting Moon with dotted line path */}
            <circle cx="0" cy="0" r="36" fill="none" stroke="#60a5fa" strokeWidth="0.7" strokeDasharray="3,3" opacity="0.4" />
            <circle cx="25" cy="-25" r="3" fill="#e2e8f0" stroke="#1e293b" strokeWidth="0.4" />
          </g>

          <text
            x="60"
            y="104"
            fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
            fontWeight="700"
            fontSize="8"
            fill="#93c5fd"
            textAnchor="middle"
            style={{ letterSpacing: '0.5px' }}
          >
            EARTH
          </text>
        </svg>
      );

    case 'A': // Space Rocket Ship
      return (
        <svg
          viewBox="0 0 120 120"
          className={`w-full h-full rounded-xl border border-yellow-500/25 shadow-lg bg-[#040612] ${blurClass} ${className}`}
        >
          <defs>
            <linearGradient id="rocketBack" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#111827" />
              <stop offset="100%" stopColor="#030712" />
            </linearGradient>
            <linearGradient id="rocketBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f8fafc" />
              <stop offset="60%" stopColor="#cbd5e1" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id="flameGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="50%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#ef4444" />
            </linearGradient>
            <linearGradient id="cyberFrameGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ca8a04" />
              <stop offset="100%" stopColor="#fef08a" />
            </linearGradient>
          </defs>

          {/* Rocket Space background */}
          <rect width="120" height="120" rx="12" fill="url(#rocketBack)" />
          
          {/* Cybernetic Frame */}
          <rect x="10" y="10" width="100" height="100" rx="8" fill="none" stroke="url(#cyberFrameGold)" strokeWidth="1.8" />

          {/* Background stardust particles */}
          <circle cx="24" cy="40" r="1.2" fill="#fff" opacity="0.5" />
          <circle cx="94" cy="30" r="1" fill="#fff" opacity="0.6" />
          <circle cx="90" cy="85" r="1.5" fill="#fff" opacity="0.4" />
          <circle cx="28" cy="90" r="0.8" fill="#fff" opacity="0.5" />

          {/* The Rocket Ship design */}
          <g transform="translate(60, 52)">
            {/* Rocket Thruster Flame (fiery orange-yellow) */}
            <path d="M -6,14 L 0,36 L 6,14 Z" fill="url(#flameGrad)" stroke="#f97316" strokeWidth="0.8" />
            <path d="M -3,14 L 0,26 L 3,14 Z" fill="#fffbeb" opacity="0.8" />

            {/* Booster trail exhaust rings */}
            <ellipse cx="0" cy="22" rx="4" ry="1.5" fill="none" stroke="#f97316" strokeWidth="1" opacity="0.6" />
            <ellipse cx="0" cy="30" rx="7" ry="2.2" fill="none" stroke="#ef4444" strokeWidth="0.8" opacity="0.4" />

            {/* Left & Right Wing Boosters / Fins */}
            <path d="M -6,4 L -18,16 L -6,14 Z" fill="#334155" stroke="#1e293b" strokeWidth="0.8" />
            <path d="M 6,4 L 18,16 L 6,14 Z" fill="#334155" stroke="#1e293b" strokeWidth="0.8" />

            {/* Rocket Main Body Column */}
            <path d="M -7,-24 L 0,-38 L 7,-24 L 7,14 L -7,14 Z" fill="url(#rocketBodyGrad)" stroke="#1e293b" strokeWidth="1" />

            {/* Red Nose Cone Tip */}
            <path d="M -7,-24 L 0,-38 L 7,-24 Z" fill="#ef4444" stroke="#b91c1c" strokeWidth="0.5" />

            {/* Glowing cyan viewport window */}
            <circle cx="0" cy="-10" r="4.5" fill="#22d3ee" stroke="#1e293b" strokeWidth="1" />
            <circle cx="-1" cy="-11" r="1.5" fill="#fff" opacity="0.7" />

            {/* Horizontal body plate lines */}
            <line x1="-7" y1="-2" x2="7" y2="-2" stroke="#475569" strokeWidth="1" />
            <line x1="-7" y1="6" x2="7" y2="6" stroke="#475569" strokeWidth="1" />
          </g>

          <text
            x="60"
            y="105"
            fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
            fontWeight="700"
            fontSize="8"
            fill="#fef08a"
            textAnchor="middle"
            style={{ letterSpacing: '0.8px' }}
          >
            ROCKET
          </text>
        </svg>
      );

    case 'K': // Astronaut (Space explorer helm)
      return (
        <svg
          viewBox="0 0 120 120"
          className={`w-full h-full rounded-xl border border-purple-500/25 shadow-lg bg-[#06040c] ${blurClass} ${className}`}
        >
          <defs>
            <linearGradient id="astroBack" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e1b4b" />
              <stop offset="50%" stopColor="#0f0728" />
              <stop offset="100%" stopColor="#02000a" />
            </linearGradient>
            <linearGradient id="visorGold" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="35%" stopColor="#fbbf24" />
              <stop offset="70%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#701a75" />
            </linearGradient>
            <linearGradient id="cyberFramePurple" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#4a044e" />
            </linearGradient>
          </defs>

          {/* Slate stone block backing */}
          <rect width="120" height="120" rx="12" fill="url(#astroBack)" />
          
          {/* Cybernetic Frame border */}
          <rect x="10" y="10" width="100" height="100" rx="8" fill="none" stroke="url(#cyberFramePurple)" strokeWidth="1.8" />

          {/* Background grid stars */}
          <g opacity="0.15" stroke="#9333ea" strokeWidth="1" fill="none">
            <circle cx="60" cy="54" r="35" />
            <line x1="10" y1="54" x2="110" y2="54" />
          </g>

          {/* Astronaut Helmet */}
          <g transform="translate(60, 52)">
            {/* Backpack / Support Frame Behind */}
            <rect x="-18" y="-12" width="36" height="34" rx="4" fill="#475569" stroke="#1e293b" strokeWidth="1" />
            
            {/* Main White Helmet Shell */}
            <circle cx="0" cy="-4" r="23" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
            
            {/* Cyber Visor Shield (Reflective Gold-Sunset) */}
            <path d="M -15,-10 C -15,-18 15,-18 15,-10 C 15,-2 13,4 0,4 C -13,4 -15,-2 -15,-10 Z" fill="url(#visorGold)" stroke="#1e293b" strokeWidth="1.2" />
            
            {/* Visor Glare Shine */}
            <path d="M -11,-12 Q 0,-15 11,-12 C 9,-14 -9,-14 -11,-12 Z" fill="#ffffff" opacity="0.65" />
            <circle cx="8" cy="-5" r="1.5" fill="#ffffff" opacity="0.5" />

            {/* Helmet base collar & joints */}
            <rect x="-16" y="15" width="32" height="6" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
            <circle cx="-16" cy="18" r="2" fill="#3b82f6" />
            <circle cx="16" cy="18" r="2" fill="#3b82f6" />

            {/* Antenna with tiny glowing tip */}
            <path d="M -16,-14 L -23,-24" stroke="#475569" strokeWidth="1.5" />
            <circle cx="-23" cy="-24" r="2.5" fill="#ef4444" className="animate-ping" />
            <circle cx="-23" cy="-24" r="1.8" fill="#ef4444" />
          </g>

          <text
            x="60"
            y="105"
            fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
            fontWeight="700"
            fontSize="8"
            fill="#c084fc"
            textAnchor="middle"
            style={{ letterSpacing: '0.8px' }}
          >
            ASTRONAUT
          </text>
        </svg>
      );

    case 'Q': // UFO (Flying Saucer)
      return (
        <svg
          viewBox="0 0 120 120"
          className={`w-full h-full rounded-xl border border-teal-500/25 shadow-lg bg-[#010608] ${blurClass} ${className}`}
        >
          <defs>
            <linearGradient id="ufoBack" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#042f2e" />
              <stop offset="50%" stopColor="#02141a" />
              <stop offset="100%" stopColor="#000000" />
            </linearGradient>
            <linearGradient id="ufoMetal" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="40%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>
            <linearGradient id="beamGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2dd4bf" opacity="0.6" />
              <stop offset="100%" stopColor="#115e59" opacity="0.0" />
            </linearGradient>
            <linearGradient id="cyberFrameTeal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2dd4bf" />
              <stop offset="100%" stopColor="#0f766e" />
            </linearGradient>
          </defs>

          {/* Slate block backing */}
          <rect width="120" height="120" rx="12" fill="url(#ufoBack)" />
          
          {/* Cybernetic Frame */}
          <rect x="10" y="10" width="100" height="100" rx="8" fill="none" stroke="url(#cyberFrameTeal)" strokeWidth="1.8" />

          {/* Background stars */}
          <circle cx="20" cy="30" r="0.8" fill="#fff" opacity="0.4" />
          <circle cx="102" cy="40" r="1.5" fill="#fff" opacity="0.7" />

          {/* UFO design */}
          <g transform="translate(60, 48)">
            {/* Glowing neon green tractor beam */}
            <polygon points="-8,4 8,4 32,54 -32,54" fill="url(#beamGrad)" />

            {/* Glowing green indicator circle on ground */}
            <ellipse cx="0" cy="52" rx="16" ry="3.5" fill="none" stroke="#2dd4bf" strokeWidth="1" opacity="0.5" />

            {/* Upper Glass Dome (containing little alien slot) */}
            <path d="M -12,-4 C -12,-18 12,-18 12,-4 Z" fill="#2dd4bf" opacity="0.45" stroke="#0f766e" strokeWidth="0.8" />
            <ellipse cx="0" cy="-8" rx="8" ry="4" fill="#a7f3d0" opacity="0.5" />

            {/* Lower Metallic Flying Disc saucer */}
            <ellipse cx="0" cy="0" rx="28" ry="8" fill="url(#ufoMetal)" stroke="#0f172a" strokeWidth="1" />
            
            {/* Navigation hull lights */}
            <circle cx="-18" cy="0" r="1.8" fill="#fb7185" />
            <circle cx="-9" cy="2.2" r="1.8" fill="#38bdf8" />
            <circle cx="0" cy="3.2" r="2.2" fill="#a3e635" />
            <circle cx="9" cy="2.2" r="1.8" fill="#38bdf8" />
            <circle cx="18" cy="0" r="1.8" fill="#fb7185" />
          </g>

          <text
            x="60"
            y="110"
            fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
            fontWeight="700"
            fontSize="8"
            fill="#2dd4bf"
            textAnchor="middle"
            style={{ letterSpacing: '0.8px' }}
          >
            U.F.O.
          </text>
        </svg>
      );

    case 'J': // Meteor (Burning Asteroid)
      return (
        <svg
          viewBox="0 0 120 120"
          className={`w-full h-full rounded-xl border border-amber-500/25 shadow-lg bg-[#080402] ${blurClass} ${className}`}
        >
          <defs>
            <linearGradient id="meteorBack" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2c1505" />
              <stop offset="100%" stopColor="#050201" />
            </linearGradient>
            <linearGradient id="meteorFlame" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="50%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
            <radialGradient id="meteorBodyGrad" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#d97706" />
              <stop offset="55%" stopColor="#78350f" />
              <stop offset="100%" stopColor="#451a03" />
            </radialGradient>
            <linearGradient id="cyberFrameMeteor" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#78350f" />
            </linearGradient>
          </defs>

          {/* Slate backing */}
          <rect width="120" height="120" rx="12" fill="url(#meteorBack)" />
          
          {/* Cybernetic Frame */}
          <rect x="10" y="10" width="100" height="100" rx="8" fill="none" stroke="url(#cyberFrameMeteor)" strokeWidth="1.8" />

          {/* Burning Meteor Asteroid */}
          <g transform="translate(56, 50)">
            {/* Trailing fiery space plasma tail */}
            <path d="M -18,-18 Q -38,-38 -45,-45 Q -25,-25 -15,-15 Z" fill="url(#meteorFlame)" opacity="0.85" />
            <path d="M -10,-18 Q -44,-42 -35,-32 Q -22,-22 -18,-10 Z" fill="#ef4444" opacity="0.7" />
            <path d="M -22,-8 Q -48,-18 -42,-12 Q -30,-5 -14,-4 Z" fill="#f59e0b" opacity="0.6" />
            
            {/* Star sparks ejecting */}
            <circle cx="-38" cy="-18" r="1" fill="#fff" />
            <circle cx="-28" cy="-35" r="1.5" fill="#f59e0b" />
            <circle cx="-42" cy="-42" r="0.8" fill="#fff" />

            {/* Jagged rocky meteoroid core */}
            <path d="M -18,-5 L -5,-18 L 12,-15 L 20,4 L 10,18 L -12,15 Z" fill="url(#meteorBodyGrad)" stroke="#451a03" strokeWidth="1.5" />
            
            {/* Crater pockets */}
            <circle cx="-4" cy="2" r="3.2" fill="#451a03" opacity="0.65" />
            <circle cx="8" cy="-6" r="2.5" fill="#451a03" opacity="0.65" />
            <circle cx="5" cy="8" r="4" fill="#3f1a04" opacity="0.75" />
            
            {/* Rocky ridge line highlights */}
            <path d="M -16,-2 L -5,-15 L 10,-12 M 10,0 L -10,12" stroke="#fef08a" strokeWidth="0.8" opacity="0.4" />
          </g>

          <text
            x="60"
            y="105"
            fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
            fontWeight="700"
            fontSize="8"
            fill="#f59e0b"
            textAnchor="middle"
            style={{ letterSpacing: '0.8px' }}
          >
            METEOR
          </text>
        </svg>
      );

    default:
      return null;
  }
};

interface MultiplierRendererProps {
  val: number | string;
  isBlurred?: boolean;
  className?: string;
}

export const MultiplierRenderer: React.FC<MultiplierRendererProps> = ({ val, isBlurred = false, className = '' }) => {
  const blurClass = isBlurred ? 'blur-[3px] scale-y-110 opacity-85' : 'transition-transform duration-300';
  
  const vNum = typeof val === 'number' ? val : parseInt(val as string, 10);
  
  if (vNum > 15) {
    return null;
  }

  // Determine cosmic colors and planetary stardust flare gradients
  let rubyColor = '#cfd8dc';
  let rubyGlow = 'rgba(207, 216, 220, 0.4)';
  let gemGradLeft = 'url(#silverGemLeft)';
  let gemGradRight = 'url(#silverGemRight)';

  if (vNum === 1) {
    rubyColor = '#e2e8f0'; // Silver Cosmic Core
    rubyGlow = 'rgba(226, 232, 240, 0.4)';
    gemGradLeft = 'url(#silverGemLeft)';
    gemGradRight = 'url(#silverGemRight)';
  } else if (vNum === 2) {
    rubyColor = '#10b981'; // Emerald Cosmic Core
    rubyGlow = 'rgba(16, 185, 129, 0.4)';
    gemGradLeft = 'url(#greenGemLeft)';
    gemGradRight = 'url(#greenGemRight)';
  } else if (vNum === 3) {
    rubyColor = '#22d3ee'; // Teal Cosmic Core
    rubyGlow = 'rgba(34, 211, 238, 0.4)';
    gemGradLeft = 'url(#tealGemLeft)';
    gemGradRight = 'url(#tealGemRight)';
  } else if (vNum === 5) {
    rubyColor = '#3b82f6'; // Blue Cosmic Core
    rubyGlow = 'rgba(59, 130, 246, 0.4)';
    gemGradLeft = 'url(#blueGemLeft)';
    gemGradRight = 'url(#blueGemRight)';
  } else if (vNum === 10) {
    rubyColor = '#a855f7'; // Purple Cosmic Core
    rubyGlow = 'rgba(168, 85, 247, 0.4)';
    gemGradLeft = 'url(#purpleGemLeft)';
    gemGradRight = 'url(#purpleGemRight)';
  } else if (vNum === 15) {
    rubyColor = '#f43f5e'; // Red Solar Core
    rubyGlow = 'rgba(244, 63, 94, 0.4)';
    gemGradLeft = 'url(#redGemLeft)';
    gemGradRight = 'url(#redGemRight)';
  }

  if (isBlurred) {
    // High-performance light blurred multiplier
    return (
      <svg
        viewBox="0 0 100 100"
        className={`w-full h-full blur-[0.5px] scale-y-110 opacity-80 ${className}`}
        aria-label={`Multiplier ${val}`}
      >
        <defs>
          <radialGradient id="blurMulStone" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="65%" stopColor="#0f0728" />
            <stop offset="100%" stopColor="#02000a" />
          </radialGradient>
          <linearGradient id="blurGoldText" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#fcd34d" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="44" fill="url(#blurMulStone)" stroke="url(#goldBorderGrad)" strokeWidth="3.2" />
        <circle cx="50" cy="50" r="32" fill={rubyColor} opacity="0.65" />
        <text
          x="50"
          y="58"
          fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
          fontWeight="900"
          fontSize="24"
          fill="url(#blurGoldText)"
          stroke="#451a03"
          strokeWidth="1.2"
          textAnchor="middle"
          style={{ letterSpacing: '-0.5px' }}
        >
          {`${vNum}x`}
        </text>
      </svg>
    );
  }

  // Create 12 outer planetary rays and 12 inner flare petals to represent starbursts
  const outerPetals = Array.from({ length: 12 }).map((_, i) => {
    const angle = (i * 360) / 12;
    return (
      <g key={`outer-${i}`} transform={`rotate(${angle}, 50, 50)`}>
        <path d="M 50,50 C 41,32 43,15 50,12 Z" fill={gemGradLeft} stroke="rgba(255,255,255,0.12)" strokeWidth="0.3" />
        <path d="M 50,50 C 59,32 57,15 50,12 Z" fill={gemGradRight} stroke="rgba(0,0,0,0.18)" strokeWidth="0.3" />
      </g>
    );
  });

  const innerPetals = Array.from({ length: 12 }).map((_, i) => {
    const angle = (i * 360) / 12 + 15;
    return (
      <g key={`inner-${i}`} transform={`rotate(${angle}, 50, 50)`}>
        <path d="M 50,50 C 44,36 45,23 50,20 Z" fill={gemGradLeft} stroke="rgba(255,255,255,0.15)" strokeWidth="0.3" />
        <path d="M 50,50 C 56,36 55,23 50,20 Z" fill={gemGradRight} stroke="rgba(0,0,0,0.22)" strokeWidth="0.3" />
      </g>
    );
  });

  // Render 24 small power stars around the outer perimeter of the space coin
  const goldStuds = Array.from({ length: 24 }).map((_, i) => {
    const angle = (i * 360) / 24;
    return (
      <circle
        key={`stud-${i}`}
        cx="50"
        cy="7.5"
        r="1.2"
        fill="url(#goldText)"
        stroke="#1e1b4b"
        strokeWidth="0.3"
        transform={`rotate(${angle}, 50, 50)`}
      />
    );
  });

  const rubyPositions: Record<number, { x: number; y: number }[]> = {
    1:  [{ x: 38, y: 44 }, { x: 38, y: 56 }, { x: 57, y: 46 }, { x: 61, y: 54 }],
    2:  [{ x: 37, y: 43 }, { x: 44, y: 48 }, { x: 39, y: 56 }, { x: 57, y: 46 }, { x: 61, y: 54 }],
    3:  [{ x: 36, y: 42 }, { x: 44, y: 46 }, { x: 40, y: 54 }, { x: 57, y: 46 }, { x: 61, y: 54 }],
    5:  [{ x: 43, y: 41 }, { x: 36, y: 47 }, { x: 43, y: 53 }, { x: 58, y: 46 }, { x: 62, y: 54 }],
    10: [{ x: 30, y: 44 }, { x: 30, y: 56 }, { x: 42, y: 42 }, { x: 42, y: 55 }, { x: 61, y: 46 }, { x: 65, y: 54 }],
    15: [{ x: 28, y: 44 }, { x: 28, y: 56 }, { x: 40, y: 42 }, { x: 40, y: 55 }, { x: 63, y: 46 }, { x: 67, y: 54 }],
  };

  const activePositions = rubyPositions[vNum] || [{ x: 50, y: 44 }, { x: 50, y: 54 }];

  return (
    <svg
      viewBox="0 0 100 100"
      className={`w-full h-full ${blurClass} ${className}`}
      aria-label={`Multiplier ${val}`}
    >
      <defs>
        {/* Dark cosmic black hole backing */}
        <radialGradient id="multiplierStone" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1e1b4b" />
          <stop offset="55%" stopColor="#0f0728" />
          <stop offset="100%" stopColor="#02000a" />
        </radialGradient>

        {/* Golden outer border bezel gradient */}
        <linearGradient id="goldBorderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#fcd34d" />
          <stop offset="70%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#7c2d12" />
        </linearGradient>

        {/* Shiny Premium 3D Metallic Gold Letters */}
        <linearGradient id="goldText" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#fcd34d" />
          <stop offset="70%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#c2410c" />
        </linearGradient>

        {/* Faceted gradients */}
        <linearGradient id="silverGemLeft" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="silverGemRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>

        <linearGradient id="greenGemLeft" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
        <linearGradient id="greenGemRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#047857" />
          <stop offset="100%" stopColor="#064e3b" />
        </linearGradient>

        <linearGradient id="tealGemLeft" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="100%" stopColor="#0891b2" />
        </linearGradient>
        <linearGradient id="tealGemRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0e7490" />
          <stop offset="100%" stopColor="#164e63" />
        </linearGradient>

        <linearGradient id="blueGemLeft" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id="blueGemRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>

        <linearGradient id="purpleGemLeft" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#9333ea" />
        </linearGradient>
        <linearGradient id="purpleGemRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7e22ce" />
          <stop offset="100%" stopColor="#581c87" />
        </linearGradient>

        <linearGradient id="redGemLeft" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <linearGradient id="redGemRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>

        {/* Text outer gold glow filter */}
        <filter id="glowGold" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Circle Medallion backing */}
      <circle cx="50" cy="50" r="44" fill="url(#multiplierStone)" />

      {/* Double layer of beautiful cosmic rays */}
      <g id="gem-flower-outer">
        {outerPetals}
      </g>
      <g id="gem-flower-inner">
        {innerPetals}
      </g>

      {/* Center core bezel divider */}
      <circle cx="50" cy="50" r="26" fill="none" stroke="rgba(251, 146, 60, 0.25)" strokeWidth="0.8" />

      {/* Golden outer coin rim bezel */}
      <circle cx="50" cy="50" r="44" fill="none" stroke="url(#goldBorderGrad)" strokeWidth="3.2" />

      {/* Gold studs along outer rim border */}
      <g id="gold-perimeter-studs">
        {goldStuds}
      </g>

      {/* Centered Golden Embossed Text */}
      <g filter="url(#glowGold)">
        <text
          x="50"
          y="58"
          fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
          fontWeight="900"
          fontSize="22"
          fill="#000000"
          textAnchor="middle"
          style={{ letterSpacing: '-0.5px' }}
        >
          {`${vNum}x`}
        </text>
        <text
          x="50"
          y="57"
          fontFamily="'Space Grotesk', 'Inter', 'Trebuchet MS', sans-serif"
          fontWeight="900"
          fontSize="22"
          fill="url(#goldText)"
          stroke="#311005"
          strokeWidth="0.8"
          textAnchor="middle"
          style={{ letterSpacing: '-0.5px' }}
        >
          {`${vNum}x`}
        </text>
      </g>

      {/* Small stars encrusting the numbers */}
      <g id="rubies-on-text">
        {activePositions.map((pos, idx) => (
          <g key={`ruby-text-${idx}`} transform={`translate(${pos.x}, ${pos.y})`}>
            <circle cx="0" cy="0" r="2.5" fill={rubyColor} opacity="0.3" />
            <polygon
              points="0,-1.6 1.6,0 0,1.6 -1.6,0"
              fill={rubyColor}
              stroke="#ffffff"
              strokeWidth="0.3"
            />
          </g>
        ))}
      </g>
    </svg>
  );
};
