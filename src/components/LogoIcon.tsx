import React from "react";
import { cn } from "./ui/utils";

interface LogoIconProps {
  className?: string;
}

export const LogoIcon: React.FC<LogoIconProps> = ({ className }) => (
  <svg
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn("w-12 h-12", className)}
    role="img"
    aria-label="ID Card Generator Logo"
  >
    <defs>
      <linearGradient
        id="cardGradient"
        x1="15"
        y1="20"
        x2="85"
        y2="80"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#3B82F6" />
        <stop offset="100%" stopColor="#1D4ED8" />
      </linearGradient>
      <filter id="dropShadow" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
        <feOffset dx="2" dy="2" result="offsetblur" />
        <feComponentTransfer>
          <feFuncA type="linear" slope="0.3" />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    <rect
      x="25"
      y="15"
      width="60"
      height="70"
      rx="8"
      fill="#93C5FD"
      transform="rotate(10 55 50)"
      opacity="0.5"
    />

    <g filter="url(#dropShadow)">
      <rect
        x="20"
        y="15"
        width="60"
        height="70"
        rx="6"
        fill="url(#cardGradient)"
        stroke="white"
        strokeWidth="2"
      />

      <path
        d="M45 15V12C45 10.8954 45.8954 10 47 10H53C54.1046 10 55 10.8954 55 12V15"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
      />

      <circle cx="50" cy="40" r="14" fill="white" fillOpacity="0.2" />
      <circle cx="50" cy="38" r="5" fill="white" />
      <path
        d="M41 50C41 50 43 45 50 45C57 45 59 50 59 50V51H41V50Z"
        fill="white"
      />

      <rect x="35" y="58" width="30" height="4" rx="2" fill="white" fillOpacity="0.8" />
      <rect x="40" y="66" width="20" height="3" rx="1.5" fill="white" fillOpacity="0.5" />

      <rect x="26" y="22" width="10" height="8" rx="1" fill="#FEF3C7" fillOpacity="0.9" />
    </g>
  </svg>
);
