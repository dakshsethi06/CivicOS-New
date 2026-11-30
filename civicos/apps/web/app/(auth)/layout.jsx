"use client";
import React from "react";
import { Outlet } from "react-router-dom";
import { Logo } from "@/components/logo";
import Scanner from "@/src/Reactbits/Scanner/Scanner";

export default function AuthLayout() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-black px-4 overflow-hidden">
      {/* Scanner Background Canvas */}
      <div className="absolute inset-0 z-0 pointer-events-auto">
        <Scanner
          color1="#120f79"
          color2="#232aaf"
          color3="#0c1c59"
          speed={0.5}
          sweepSpeed={0.25}
          sweepWidth={1.6}
          trail={0.5}
          ripple={0.22}
          bandDensity={11}
          glow={0.6}
          scanDirection="vertical"
          colorSpread={0.7}
          scanline
          scanlineIntensity={0.5}
          mouseInteraction
          clickEffect="ping"
          reverse={false}
          scale={1.5}
          frequency={2}
          lineWidth={1.2}
          brightness={1}
          vignette={0.3}
          grain
          grainIntensity={0.04}
          opacity={1}
          mouseMode="repel"
          mouseRadius={0.5}
          mouseStrength={0.7}
          intro
          lightMode={false}
        />
      </div>

      <div className="relative z-10 mb-6 drop-shadow-md">
        <Logo />
      </div>
      <div className="relative z-10 w-full max-w-md">
        <Outlet />
      </div>
    </div>
  );
}
