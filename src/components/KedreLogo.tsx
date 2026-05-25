import React from 'react';

interface KedreLogoProps {
  className?: string;
  size?: number;
  glow?: boolean;
}

export default function KedreLogo({ className = '', size = 32, glow = true }: KedreLogoProps) {
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      {/* Glow effect */}
      {glow && (
        <div className="absolute inset-0 bg-[#16c47f]/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      )}
      
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer glass glow styling */}
        <defs>
          <filter id="logo-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          
          <linearGradient id="bulbGradient" x1="50" y1="16" x2="50" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22c55e" />
            <stop offset="50%" stopColor="#16c47f" />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
        </defs>

        {/* Outer Glass Contour */}
        <path
          d="M36 74C29 68 21 57 21 43C21 27 34 14 50 14C66 14 79 27 79 43C79 57 71 68 64 74"
          stroke="url(#bulbGradient)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-300"
        />

        {/* Bulb Base Metal Threads */}
        <path
          d="M36 74C36 74 38 79 50 79C62 79 64 74 64 74"
          stroke="url(#bulbGradient)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M39 82C39 82 41 87 50 87C59 87 61 82 61 82"
          stroke="url(#bulbGradient)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M44 90C44 90 45 93 50 93C55 93 56 90 56 90"
          stroke="url(#bulbGradient)"
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Interior Circuit filament shaped as "K" */}
        {/* Vertical line (stem of K) */}
        <path
          d="M41 64V36"
          stroke="url(#bulbGradient)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        {/* Node at top of stem */}
        <circle
          cx="41"
          cy="30"
          r="4.5"
          fill="url(#bulbGradient)"
          className="animate-pulse"
        />

        {/* Upper diagonal arm */}
        <path
          d="M41 49L53 37"
          stroke="url(#bulbGradient)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        {/* Node at end of upper arm */}
        <circle
          cx="57.5"
          cy="32.5"
          r="4.5"
          fill="url(#bulbGradient)"
        />

        {/* Lower diagonal arm */}
        <path
          d="M41 49L55 63"
          stroke="url(#bulbGradient)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        {/* Extra horizontal node element to signify circuit block at the junction */}
        <circle
          cx="41"
          cy="49"
          r="2.5"
          fill="url(#bulbGradient)"
        />
      </svg>
    </div>
  );
}
