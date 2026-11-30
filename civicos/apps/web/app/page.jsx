"use client";
import "./page.css";
import React, { useRef, useCallback } from "react";
import Link from "next/link";
import {
  Activity,
  Droplets,
  MapPinned,
  MessagesSquare,
  ArrowRight,
  ShieldCheck,
  Building2,
  Users2,
  ChevronRight,
  BarChart3,
  CheckCircle2,
  Sparkles,
  FileCheck2,
  Cpu,
} from "lucide-react";
import { Logo } from "@/components/logo";
import DarkVeil from "@/src/Reactbits/DarkVeil/DarkVeil";
import Lanyard from "@/src/Reactbits/Lanyards/Lanyard";
import SplineScene from "@/src/components/SplineScene";
import GooeyNav from "@/src/Reactbits/Gooeynav/GooeyNav";
import LiquidEther from "@/src/Reactbits/LiquidEther/LiquidEther";

const modules = [
  {
    icon: Activity,
    title: "City Intelligence & Analytics",
    badge: "24 BMC Wards",
    description:
      "A complete macro view across grievance trends, drinking water quality, solid waste clearance, and air quality index.",
    stat: "10 Years",
    statLabel: "Historical RTI Datasets",
  },
  {
    icon: Droplets,
    title: "Water & Resource Networks",
    badge: "Supply & Flow",
    description:
      "Real ward supply hours, non-revenue water loss audits, and automated Isolation Forest leak and burst anomaly detection.",
    stat: "24 Wards",
    statLabel: "Monitored Metrics",
  },
  {
    icon: MapPinned,
    title: "Spatial PostGIS Mapping",
    badge: "Dynamic Layers",
    description:
      "Interactive boundary maps tracking complaint heatmaps, pipe failure probabilities, overflowing bins, and traffic congestion corridors.",
    stat: "Multi-layer",
    statLabel: "Real-time Geospatial Overlay",
  },
  {
    icon: MessagesSquare,
    title: "Grounded RAG Assistant",
    badge: "Audited Facts",
    description:
      "Zero-hallucination conversational interface. Retrieves and verifies circulars, DCR building codes, and municipal reports with citations.",
    stat: "100%",
    statLabel: "Source-Cited Answers",
  },
];

const stats = [
  { value: "24", label: "BMC Administrative Wards", note: "DataMeet boundaries" },
  { value: "2016–2025", label: "Published Data Horizon", note: "Praja Foundation RTI" },
  { value: "0%", label: "Simulated Published Data", note: "Auditable source-linked" },
  { value: "3-Year", label: "Predictive Forecasts", note: "Trained XGBoost models" },
];

const TEAM = [
  { img: '/Navneet.jpeg', name: 'Navneet', role: 'Engineering & Architecture', anchor: 0.125 },
  { img: '/Daksh.jpg', name: 'Daksh', role: 'Systems & Infrastructure', anchor: 0.375 },
  { img: '/Niharika.jpeg', name: 'Niharika', role: 'Product & Intelligence', anchor: 0.625 },
  { img: '/Aastha.jpg', name: 'Aastha', role: 'Design & Experience', anchor: 0.875 },
];

function LanyardSection() {
  const controlRefs = useRef([React.createRef(), React.createRef(), React.createRef(), React.createRef()]);
  const activeIdx = useRef(-1);
  const zRefs = useRef([null, null, null, null]);

  const onPointerDown = useCallback((e) => {
    if (e.button > 0) return;
    const cx = e.clientX, cy = e.clientY;
    // Test from top (highest z-index) to bottom
    for (let i = TEAM.length - 1; i >= 0; i--) {
      const ctrl = controlRefs.current[i]?.current;
      if (!ctrl) continue;
      const hit = ctrl.hitTest(cx, cy);
      if (hit) {
        activeIdx.current = i;
        ctrl.grab(hit, cx, cy);
        // Elevate this lanyard's layer
        if (zRefs.current[i]) zRefs.current[i].style.zIndex = '20';
        e.preventDefault();
        return;
      }
    }
  }, []);

  const onPointerMove = useCallback((e) => {
    const idx = activeIdx.current;
    if (idx >= 0) {
      const ctrl = controlRefs.current[idx]?.current;
      if (ctrl) ctrl.move(e.clientX, e.clientY);
      return;
    }
    // Hover detection
    const cx = e.clientX, cy = e.clientY;
    let found = false;
    for (let i = TEAM.length - 1; i >= 0; i--) {
      const ctrl = controlRefs.current[i]?.current;
      if (ctrl) {
        const hit = ctrl.hitTest(cx, cy);
        if (hit && !found) {
          found = true;
          e.currentTarget.style.cursor = 'grab';
        }
      }
    }
    if (!found) e.currentTarget.style.cursor = '';
  }, []);

  const onPointerUp = useCallback((e) => {
    const idx = activeIdx.current;
    if (idx >= 0) {
      const ctrl = controlRefs.current[idx]?.current;
      if (ctrl) ctrl.release(e.clientX, e.clientY, e.type === 'pointerup');
      if (zRefs.current[idx]) zRefs.current[idx].style.zIndex = '';
      activeIdx.current = -1;
    }
  }, []);

  return (
    <section className="relative w-full border-b border-[#495B7D]/20 bg-black" style={{ height: '100vh' }}>
      {/* Stacked full-width canvases — each lanyard is anchored at its fractional position */}
      {TEAM.map(({ img, name, anchor }, i) => (
        <div
          key={name}
          ref={(el) => { zRefs.current[i] = el; }}
          style={{ position: 'absolute', inset: 0, zIndex: i + 1, pointerEvents: 'none' }}
        >
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 60 }}>
            <Lanyard
              frontImage={img}
              backImage={img}
              imageFit="cover"
              cardColor="#ffffff"
              orientation="portrait"
              finish="glossy"
              cornerRadius={0.3}
              size={0.45}
              anchor={anchor}
              strapLength={0.5}
              strapColor="#111111"
              strapWidth={0.65}
              metal="silver"
              gravity={1}
              damping={0.5}
              elasticity={0.5}
              breeze={0.5}
              interactive
              intro
              controlRef={controlRefs.current[i]}
            />
          </div>
        </div>
      ))}

      {/* Transparent event overlay — routes pointer events to the correct lanyard */}
      <div
        style={{ position: 'absolute', inset: 0, zIndex: 10, touchAction: 'pan-y' }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />

      {/* Name labels — rendered above everything, non-interactive */}
      <div
        style={{
          position: 'absolute', bottom: '2.5rem', left: 0, right: 0, zIndex: 11,
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', pointerEvents: 'none',
        }}
      >
        {TEAM.map(({ name, role }) => (
          <div key={name} className="flex flex-col items-center justify-center px-2 text-center select-none">
            <div
              style={{
                backgroundColor: 'rgba(13, 27, 56, 0.85)',
                borderColor: 'rgba(139, 163, 197, 0.35)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
              }}
              className="inline-flex flex-col items-center border px-5 py-2.5 rounded-2xl shadow-xl shadow-black/60"
            >
              <span
                style={{ color: '#F0ECDD' }}
                className="text-base sm:text-lg font-bold tracking-wide drop-shadow"
              >
                {name}
              </span>
              <p
                style={{ color: '#8BA3C5' }}
                className="text-[10px] sm:text-[11px] font-medium tracking-widest uppercase mt-0.5"
              >
                {role}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Landing() {
  const navItems = [
    { label: "Overview", href: "#overview" },
    { label: "Platform", href: "#platform" },
    { label: "Team", href: "#team" },
    { label: "Sign In", href: "/login" },
    { label: "Sign Up", href: "/register" },
  ];

  return (
    <div className="min-h-screen bg-black text-[#F0ECDD] flex flex-col font-sans selection:bg-[#8BA3C5]/40 selection:text-[#FFFFFF] overflow-x-hidden">
      {/* Floating GooeyNav Header */}
      <header className="fixed top-5 left-0 right-0 z-50 flex items-center justify-center px-4 pointer-events-none">
        <div className="pointer-events-auto">
          <GooeyNav
            items={navItems}
            initialActiveIndex={0}
            theme="dark"
            color="#8BA3C5"
            activeTextColor="#02122F"
            colors={['#8BA3C5', '#F0ECDD', '#495B7D']}
            size="sm"
            frame={true}
            gooeyness={0.6}
            animationTime={650}
            hoverEffect={true}
          />
        </div>
      </header>

      {/* Combined Section 1 & 2: Single Continuous LiquidEther Experience */}
      <div className="relative w-full">
        {/* Continuous LiquidEther Background Canvas spanning both sections */}
        <div className="absolute inset-0 z-0 pointer-events-auto">
          <LiquidEther
            colors={["#5227FF", "#222775", "#222478"]}
            mouseForce={20}
            cursorSize={100}
            persistence={0.75}
            autoDemo
            autoSpeed={0.5}
            autoIntensity={2.2}
            intensity={1}
            viscosity={0}
            resolution={0.5}
            clickBurst
            bounceEdges={false}
            intro
            lightMode={false}
          />
        </div>

        {/* Section 1: Spline 3D Experience */}
        <section className="relative z-10 w-full h-screen overflow-hidden">
          <div className="relative w-full h-full pointer-events-auto">
            <SplineScene scene="https://prod.spline.design/W6IaiEvZlAWWeBgH/scene.splinecode" />
          </div>
        </section>

        {/* Section 2: Hero Section with Overview Content */}
        <section id="overview" className="relative z-10 w-full h-screen overflow-hidden">
          {/* Foreground Content Container spanning full screen */}
          <div className="relative z-10 w-full h-full max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 flex flex-col justify-between py-16 sm:py-20 pointer-events-none">
            {/* Top-Left Content: Headline, Paragraph, Action Buttons */}
            <div className="max-w-2xl text-left pt-6 sm:pt-10 pointer-events-auto">
              {/* Main Headline */}
              <h1 className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight leading-[1.08] drop-shadow-md text-[#F0ECDD]">
                Intelligence for <br className="hidden sm:inline" />
                <span className="text-gradient-frost">Better Cities.</span>
              </h1>

              {/* Subheading */}
              <p className="mt-6 text-base sm:text-lg leading-relaxed text-[#F0ECDD]/90 font-normal drop-shadow-md max-w-xl">
                CivicOS transforms complex municipal records into decisive operational intelligence:
                predicting infrastructure failures, resolving public grievances faster, and elevating citizen transparency.
              </p>

              {/* Action Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#8BA3C5] px-7 py-3.5 text-sm sm:text-base font-semibold text-[#02122F] shadow-lg shadow-[#8BA3C5]/20 hover:bg-[#FFFFFF] transition-all hover:scale-[1.02]"
                >
                  <span>Register a Municipality</span>
                  <ArrowRight className="size-4.5 text-[#02122F]" />
                </Link>
                <Link
                  href="/join"
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-[#8BA3C5]/40 bg-[#0d1b38]/90 px-7 py-3.5 text-sm sm:text-base font-semibold text-[#F0ECDD] shadow-lg shadow-black/30 hover:bg-[#152445] hover:border-[#8BA3C5] hover:text-[#FFFFFF] transition-all"
                >
                  <Users2 className="size-4.5 text-[#8BA3C5]" />
                  <span className="text-[#F0ECDD]">File a Citizen Report</span>
                </Link>
              </div>
            </div>

            {/* Bottom-Right Content: Glassmorphic Bullet Card */}
            <div className="flex justify-end pb-4 sm:pb-6 pointer-events-auto">
              <div className="rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-xl p-5 shadow-2xl shadow-black/60 max-w-sm w-full">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8BA3C5] mb-3 flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-[#8BA3C5]" />
                  <span>Architecture Highlights</span>
                </div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3">
                    <span className="mt-1 size-2 rounded-full bg-[#8BA3C5] shadow-[0_0_8px_#8BA3C5] shrink-0" />
                    <div className="flex items-center gap-2 text-xs font-medium text-[#F0ECDD]">
                      <ShieldCheck className="size-4 text-[#8BA3C5] shrink-0" />
                      <span>Strict Tenant Isolation (RLS)</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 size-2 rounded-full bg-[#8BA3C5] shadow-[0_0_8px_#8BA3C5] shrink-0" />
                    <div className="flex items-center gap-2 text-xs font-medium text-[#F0ECDD]">
                      <FileCheck2 className="size-4 text-[#8BA3C5] shrink-0" />
                      <span>Zero Hallucinated Metrics</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 size-2 rounded-full bg-[#8BA3C5] shadow-[0_0_8px_#8BA3C5] shrink-0" />
                    <div className="flex items-center gap-2 text-xs font-medium text-[#F0ECDD]">
                      <Cpu className="size-4 text-[#8BA3C5] shrink-0" />
                      <span>Machine Learning Ops</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Main Body Content Sections (Section 3 with Interactive DarkVeil Canvas) */}
      <main id="platform" className="relative flex-1 bg-black overflow-hidden">
        {/* DarkVeil Background layer for Section 3 */}
        <div className="absolute inset-0 z-0 pointer-events-auto opacity-75">
          <DarkVeil
            color="#1227ff"
            speed={0.4}
            scale={1}
            rotation={0}
            flow={1}
            warp={0}
            variation={0}
            sheen={0}
            glow={0.35}
            brightness={0.9}
            grain={0.03}
            quality={0.5}
            fade={0}
            opacity={1}
            mouseInteraction
            mouseStrength={0.8}
            intro
            lightMode={false}
          />
        </div>

        <section className="relative z-10 mx-auto max-w-7xl px-6 pt-16 pb-24 sm:pb-32 pointer-events-none">
          {/* Quick Metrics Ticker */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 pointer-events-auto">
            {stats.map(({ value, label, note }) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 text-center shadow-xl backdrop-blur-xl transition-all duration-300 hover:border-white/20 hover:bg-white/[0.08] hover:-translate-y-1"
              >
                <div className="text-3xl font-extrabold text-[#FFFFFF] tracking-tight drop-shadow-sm">{value}</div>
                <div className="mt-1.5 text-xs font-semibold text-[#8BA3C5]">{label}</div>
                <div className="mt-0.5 text-[11px] text-[#495B7D]">{note}</div>
              </div>
            ))}
          </div>

          {/* Primary Modules Grid */}
          <div className="mt-24 pointer-events-auto">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold tracking-tight text-[#FFFFFF]">
                Architected for municipal performance
              </h2>
              <p className="mt-2 text-sm text-[#8BA3C5]">
                Unified data pipelines combining historical RTI records with live predictive machine learning.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {modules.map(({ icon: Icon, title, badge, description, stat, statLabel }) => (
                <div
                  key={title}
                  className="relative flex flex-col justify-between rounded-2xl p-8 border border-white/10 bg-white/[0.05] backdrop-blur-xl shadow-2xl transition-all duration-300 hover:border-white/20 hover:bg-white/[0.08] hover:-translate-y-1 hover:shadow-[0_20px_40px_-15px_rgba(18,39,255,0.25)]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="grid size-12 place-items-center rounded-xl bg-white/[0.08] text-[#8BA3C5] border border-white/10 shadow-inner">
                        <Icon className="size-6" />
                      </div>
                      <span className="rounded-full bg-white/[0.06] border border-white/15 px-3 py-1 text-xs font-semibold text-[#8BA3C5]">
                        {badge}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-[#FFFFFF]">{title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#F0ECDD]/80">
                      {description}
                    </p>
                  </div>

                  <div className="mt-8 pt-5 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#F0ECDD]">{stat}</span>
                    <span className="text-[#8BA3C5]/80">{statLabel}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* User Portals Section */}
          <div className="mt-24 rounded-3xl border border-white/15 bg-white/[0.04] p-8 sm:p-12 shadow-2xl backdrop-blur-2xl pointer-events-auto">
            <div className="max-w-2xl mx-auto text-center mb-10">
              <h3 className="text-2xl sm:text-3xl font-bold text-[#FFFFFF]">Choose your portal</h3>
              <p className="mt-2 text-sm text-[#8BA3C5]">
                Direct access for administrators, engineering officers, and city residents.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {/* City Admin */}
              <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl p-6 transition-all duration-300 hover:bg-white/[0.09] hover:border-white/25 hover:-translate-y-1 shadow-lg">
                <div>
                  <div className="grid size-10 place-items-center rounded-lg bg-[#8BA3C5] text-[#02122F] mb-4 shadow-sm">
                    <Building2 className="size-5" />
                  </div>
                  <h4 className="font-bold text-base text-[#FFFFFF]">City Administrators</h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#F0ECDD]/80">
                    Oversee city-wide KPIs, configure ward budgets, inspect 3-year forecasts, and audit municipal staff workflows.
                  </p>
                </div>
                <Link
                  href="/register"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8BA3C5] hover:text-[#FFFFFF] transition-colors"
                >
                  Register Workspace <ChevronRight className="size-3.5" />
                </Link>
              </div>

              {/* Department Officer */}
              <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl p-6 transition-all duration-300 hover:bg-white/[0.09] hover:border-white/25 hover:-translate-y-1 shadow-lg">
                <div>
                  <div className="grid size-10 place-items-center rounded-lg bg-white/15 text-[#FFFFFF] mb-4 shadow-sm border border-white/10">
                    <BarChart3 className="size-5" />
                  </div>
                  <h4 className="font-bold text-base text-[#FFFFFF]">Department Officers</h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#F0ECDD]/80">
                    Manage water supply pressure, optimize solid waste truck routing via OR-Tools, and dispatch field workers.
                  </p>
                </div>
                <Link
                  href="/login"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8BA3C5] hover:text-[#FFFFFF] transition-colors"
                >
                  Department Sign In <ChevronRight className="size-3.5" />
                </Link>
              </div>

              {/* Citizen */}
              <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl p-6 transition-all duration-300 hover:bg-white/[0.09] hover:border-white/25 hover:-translate-y-1 shadow-lg">
                <div>
                  <div className="grid size-10 place-items-center rounded-lg bg-white/10 text-[#8BA3C5] mb-4 shadow-sm border border-white/10">
                    <Users2 className="size-5" />
                  </div>
                  <h4 className="font-bold text-base text-[#FFFFFF]">Citizens & Residents</h4>
                  <p className="mt-2 text-xs leading-relaxed text-[#F0ECDD]/80">
                    Report road potholes, garbage accumulation, or water disruptions with photo uploads and map pins.
                  </p>
                </div>
                <Link
                  href="/join"
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8BA3C5] hover:text-[#FFFFFF] transition-colors"
                >
                  Join as Resident <ChevronRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Team Lanyards Section (Placed right before Footer) */}
      <div id="team">
        <LanyardSection />
      </div>

      {/* Footer */}
      <footer className="border-t border-[#495B7D]/40 bg-[#02122F]/90 py-10 text-xs text-[#8BA3C5]">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-6 px-6">
          <div className="flex items-center gap-3">
            <Logo size={24} />
            <span className="text-[#495B7D]">· Intelligence for Better Cities</span>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-[#FFFFFF] transition-colors">Sign In</Link>
            <Link href="/register" className="hover:text-[#FFFFFF] transition-colors">Register</Link>
            <Link href="/join" className="hover:text-[#FFFFFF] transition-colors">Resident Portal</Link>
          </div>

          <p className="text-center sm:text-right text-[#495B7D]">
            Brihanmumbai Municipal Corporation (BMC) data compiled from verified Praja Foundation RTI reports.
          </p>
        </div>
      </footer>
    </div>
  );
}
