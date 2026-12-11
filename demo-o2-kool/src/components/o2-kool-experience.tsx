"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AirVent,
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Fan,
  Flame,
  Home,
  PhoneCall,
  ShieldCheck,
  Siren,
  Snowflake,
  Star,
  ThermometerSnowflake,
  Warehouse,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { GlowEffect } from "@/components/ui/glow-effect";
import { WatermelonStats, type StatItem } from "@/components/ui/watermelon-stats";
import {
  DispatchAiSection,
  FloatingDispatchWidget,
  type ChatMessage,
  type DispatchConfirmation,
  type DispatchTicketState,
} from "@/components/dispatch-ai-agent";
import { cn } from "@/lib/utils";

const STATS: StatItem[] = [
  {
    id: "eta",
    target: 45,
    prefix: "< ",
    suffix: "m",
    label: "Austin Emergency ETA",
    sublabel: "GPS-routed refrigeration & HVAC vans",
    accentClass: "text-cyan-300",
  },
  {
    id: "est",
    target: 2015,
    label: "Serving Texas Since",
    sublabel: "BBB A+ accredited • Austin & Hill Country",
    accentClass: "text-white",
  },
  {
    id: "reviews",
    target: 4.8,
    decimals: 1,
    suffix: "★",
    label: "Customer Rating",
    sublabel: "500+ homeowner & kitchen reviews",
    accentClass: "text-teal-300",
  },
  {
    id: "uptime",
    target: 24,
    suffix: "/7",
    label: "Live Cold-Chain Dispatch",
    sublabel: "Nights, weekends & 105°F heatwaves",
    accentClass: "text-sky-300",
  },
];

const REVIEWS = [
  {
    id: "o2-1",
    stream: "Commercial Refrigeration",
    author: "Chef Carlos Mendez",
    location: "East Cesar Chavez Kitchen • 78702",
    quote:
      "Our walk-in cooler spiked to 49°F on a Friday dinner service. O2 Kool dispatched a commercial tech within 38 minutes, swapped a failed evaporator fan motor, and saved $9,000 in prep inventory.",
    badge: "Walk-In Saved • 38m Arrival",
    span: "md:col-span-7",
  },
  {
    id: "o2-2",
    stream: "Residential HVAC",
    author: "Rachel & Ben Thornton",
    location: "Mueller • 78723",
    quote:
      "Upstairs hit 88°F at 9 PM in July. No upsell nonsense—their tech replaced a blown capacitor, cleared our condensate line, and had cold air blowing before midnight.",
    badge: "Same-Night Home A/C Fix",
    span: "md:col-span-5",
  },
  {
    id: "o2-3",
    stream: "Commercial Refrigeration",
    author: "Tanya Alverez",
    location: "South Congress Taproom • 78704",
    quote:
      "They keep both our glycol draft chiller and dual Hoshizaki ice makers spotless under quarterly preventative service. Zero warm-keg weekends in three years.",
    badge: "Preventative Cold-Chain SLA",
    span: "md:col-span-5",
  },
  {
    id: "o2-4",
    stream: "Residential HVAC",
    author: "Greg Halvorsen",
    location: "Lakeway • 78734",
    quote:
      "Replaced an aging 14-year builder-grade condenser with a high-SEER2 variable heat pump. Our August Austin Energy bill dropped noticeably on the very first cycle.",
    badge: "SEER2 Heat Pump Upgrade",
    span: "md:col-span-7",
  },
];

export function O2KoolExperience() {
  const [activeStream, setActiveStream] = useState<
    "Residential HVAC" | "Commercial Refrigeration"
  >("Residential HVAC");

  const [ticket, setTicket] = useState<DispatchTicketState>({
    stream: "Residential HVAC",
    urgency: "",
    symptoms: "",
    address: "",
    phone: "",
  });

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "o2-init",
      role: "assistant",
      text: "O2 Kool 24/7 Austin Dispatch online. Select whether your Home A/C is down or a Commercial Cooler/Freezer is warming up, then drop your symptoms, address, and phone.",
    },
  ]);

  const [confirmation, setConfirmation] = useState<DispatchConfirmation | null>(null);
  const [widgetOpen, setWidgetOpen] = useState(false);

  const launchDispatchPreset = (
    stream: "Residential HVAC" | "Commercial Refrigeration",
    urgency: string,
    symptoms: string,
    openDrawer = false
  ) => {
    setActiveStream(stream);
    setTicket((prev) => ({
      ...prev,
      stream,
      urgency,
      symptoms,
    }));
    if (openDrawer) {
      setWidgetOpen(true);
      return;
    }
    document
      .getElementById("dispatch-console")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#050C18] text-slate-100 pb-24 md:pb-8">
      {/* Subtle ice-cyan radial atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_75%_50%_at_50%_-12%,rgba(34,211,238,0.16),transparent_70%)]"
      />

      {/* High-Contrast Navy Sticky Navbar */}
      <header className="sticky top-0 z-30 border-b border-cyan-400/15 bg-[#050C18]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
              <Snowflake className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-heading text-sm sm:text-base font-semibold tracking-tight text-white">
                O2 Kool Refrigeration &amp; A/C
              </p>
              <p className="truncate text-[11px] text-slate-400">
                Austin, TX • Est. 2015 • 24/7 HVAC &amp; Cold-Chain
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-slate-300 md:flex">
            <a href="#streams" className="transition-colors hover:text-cyan-300">
              Residential &amp; Commercial
            </a>
            <a href="#dispatch-console" className="transition-colors hover:text-cyan-300">
              24/7 AI Dispatch
            </a>
            <a href="#reviews" className="transition-colors hover:text-cyan-300">
              Client Proof
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="tel:+15125550247"
              className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/40 sm:inline-flex"
            >
              <PhoneCall className="h-3.5 w-3.5 text-cyan-300" />
              (512) 555-0247
            </a>
            <button
              type="button"
              onClick={() =>
                launchDispatchPreset(
                  activeStream,
                  activeStream === "Commercial Refrigeration"
                    ? "P1 Commercial Cooler/Freezer Crisis"
                    : "P1 Residential A/C Down (No Cool)",
                  activeStream === "Commercial Refrigeration"
                    ? "Walk-in box above 41°F"
                    : "Blowing warm air / thermostat rising",
                  false
                )
              }
              className="rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
            >
              Emergency Dispatch
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Asymmetric Hero with Dual-Stream Thermal Switcher */}
        <section className="relative pt-14 pb-14 sm:pt-20 sm:pb-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            {/* Left 7 Cols */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-200">
                <Activity className="h-3.5 w-3.5 text-cyan-300" />
                <span>Austin, TX • Est. 2015 • 24/7 Emergency Cooling Fleet</span>
              </div>

              <h1 className="mt-5 font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.45rem] lg:leading-[1.06]">
                Precision home A/C and commercial refrigeration that never quits at 2 AM
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Two dedicated Austin response divisions—rapid residential HVAC repair and
                mission-critical commercial walk-in &amp; ice-machine cold-chain protection.
              </p>

              {/* Quick Stream Selector Pills */}
              <div className="mt-6 inline-flex rounded-2xl border border-white/10 bg-[#081326] p-1">
                <button
                  type="button"
                  onClick={() => setActiveStream("Residential HVAC")}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all",
                    activeStream === "Residential HVAC"
                      ? "bg-cyan-400 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  )}
                >
                  <Home className="h-3.5 w-3.5" />
                  Residential HVAC
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStream("Commercial Refrigeration")}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all",
                    activeStream === "Commercial Refrigeration"
                      ? "bg-teal-400 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  )}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Commercial Refrigeration
                </button>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <div className="relative">
                  <GlowEffect
                    mode="rotate"
                    blur="soft"
                    colors={["#06B6D4", "#38BDF8", "#2DD4BF"]}
                    className="rounded-2xl opacity-55"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      launchDispatchPreset(
                        activeStream,
                        activeStream === "Commercial Refrigeration"
                          ? "P1 Commercial Cooler/Freezer Crisis"
                          : "P1 Residential A/C Down (No Cool)",
                        activeStream === "Commercial Refrigeration"
                          ? "Walk-in box above 41°F"
                          : "Blowing warm air / thermostat rising",
                        false
                      )
                    }
                    className="relative inline-flex items-center gap-2 rounded-2xl bg-cyan-400 px-6 py-3.5 text-sm font-semibold text-slate-950 transition-transform duration-150 hover:-translate-y-0.5 hover:bg-cyan-300"
                  >
                    <Siren className="h-4 w-4" />
                    Start 24/7 AI Dispatch
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setWidgetOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/25 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-cyan-100 transition-colors hover:border-cyan-400/60 hover:bg-white/[0.07]"
                >
                  Open Live Triage Drawer
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-300" />
                  EPA &amp; NATE certified Austin techs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-300" />
                  Flat-rate upfront diagnostics
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-cyan-300" />
                  Zero overtime surprise fees
                </span>
              </div>
            </motion.div>

            {/* Right 5 Cols: Dual-Stream Thermal Matrix */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="rounded-3xl border border-cyan-400/20 bg-[#081326] p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs text-slate-400">Dual-Stream Austin Ops</p>
                    <p className="mt-0.5 font-heading text-base font-semibold text-white">
                      Thermal Target &amp; Response Matrix
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] text-cyan-200">
                    <Clock className="h-3 w-3" />
                    &lt; 45m ETA
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {/* Stream 1 Card */}
                  <button
                    type="button"
                    onClick={() =>
                      launchDispatchPreset(
                        "Residential HVAC",
                        "P1 Residential A/C Down (No Cool)",
                        "Blowing warm air / thermostat rising",
                        false
                      )
                    }
                    className={cn(
                      "w-full rounded-2xl border p-4 text-left transition-all duration-150 hover:-translate-y-0.5",
                      activeStream === "Residential HVAC"
                        ? "border-cyan-400/60 bg-cyan-500/10"
                        : "border-white/10 bg-white/[0.02] hover:border-cyan-400/40"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-200">
                        <Home className="h-4 w-4 text-cyan-300" />
                        Stream 1 • Residential HVAC
                      </span>
                      <span className="font-mono text-sm font-semibold text-white">
                        72°F Target
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-300">
                      Central A/C no-cool triage, SEER2 heat pumps, furnace safety &amp; attic duct
                      balancing.
                    </p>
                  </button>

                  {/* Stream 2 Card */}
                  <button
                    type="button"
                    onClick={() =>
                      launchDispatchPreset(
                        "Commercial Refrigeration",
                        "P1 Commercial Cooler/Freezer Crisis",
                        "Walk-in box above 41°F",
                        false
                      )
                    }
                    className={cn(
                      "w-full rounded-2xl border p-4 text-left transition-all duration-150 hover:-translate-y-0.5",
                      activeStream === "Commercial Refrigeration"
                        ? "border-teal-400/60 bg-teal-500/10"
                        : "border-white/10 bg-white/[0.02] hover:border-teal-400/40"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-semibold text-teal-200">
                        <Warehouse className="h-4 w-4 text-teal-300" />
                        Stream 2 • Commercial Refrigeration
                      </span>
                      <span className="font-mono text-sm font-semibold text-white">
                        -10°F / 36°F
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-300">
                      Walk-in coolers, reach-in freezers, ice machines &amp; food-safety spoilage
                      intervention.
                    </p>
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl border border-orange-400/30 bg-orange-500/10 px-4 py-3 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-orange-100">
                    <AlertTriangle className="h-3.5 w-3.5 text-orange-300" />
                    Box above 41°F or home above 85°F?
                  </span>
                  <span className="font-mono font-semibold text-orange-200">P1 Priority</span>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="mx-auto mt-14 max-w-6xl px-4 sm:px-6 lg:px-8">
            <WatermelonStats items={STATS} />
          </div>
        </section>

        {/* Dual-Stream Asymmetric Bento Architecture */}
        <section id="streams" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-medium text-cyan-300">
                  Two Specialized Austin Divisions
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Built separately for homeowners and commercial kitchens
                </h2>
              </div>
              <p className="max-w-md text-sm text-slate-400">
                Click any card to pre-load the 24/7 AI Emergency Dispatch Agent with the exact
                equipment stream and symptom profile.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* Stream 1 Primary: Residential HVAC (7 cols) */}
              <SpotlightCard
                spotlightColor="#38BDF8"
                intensity={0.22}
                shape="circle"
                className="md:col-span-7 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3 py-1 text-xs font-medium text-cyan-200">
                      <Home className="h-3.5 w-3.5" />
                      Division 01 • Residential HVAC
                    </span>
                    <span className="font-mono text-xs text-slate-400">105°F Summer Ready</span>
                  </div>

                  <h3 className="mt-5 font-heading text-2xl font-semibold text-white">
                    Home A/C Repair, Heat Pumps &amp; Whole-Home Comfort
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    When an Austin condenser trips at 5 PM in July, we diagnose airflow, superheat,
                    capacitors, and refrigerant charge with precision instruments—repairing what can
                    be saved instead of forcing premature system swaps.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <AirVent className="h-4 w-4 text-cyan-300" />
                      <p className="mt-2 text-xs font-semibold text-white">No-Cool Diagnostics</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Capacitors, TXVs, blower motors &amp; coil leaks
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <Flame className="h-4 w-4 text-orange-300" />
                      <p className="mt-2 text-xs font-semibold text-white">Furnace &amp; Heat</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        Gas ignition, heat exchangers &amp; freeze-protect
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                      <ShieldCheck className="h-4 w-4 text-sky-300" />
                      <p className="mt-2 text-xs font-semibold text-white">SEER2 Upgrades</p>
                      <p className="mt-1 text-[11px] text-slate-400">
                        High-efficiency inverter condenser retrofits
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-xs text-slate-400">
                    Serving Austin, Lakeway, Round Rock &amp; Cedar Park
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      launchDispatchPreset(
                        "Residential HVAC",
                        "P1 Residential A/C Down (No Cool)",
                        "Blowing warm air / thermostat rising",
                        false
                      )
                    }
                    className="rounded-xl bg-cyan-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-300"
                  >
                    Dispatch Residential Tech
                  </button>
                </div>
              </SpotlightCard>

              {/* Stream 1 Secondary: Preventative & Seasonal Comfort (5 cols) */}
              <SpotlightCard
                spotlightColor="#06B6D4"
                intensity={0.18}
                shape="beam"
                className="md:col-span-5 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-200">
                    <Fan className="h-3.5 w-3.5" />
                    Residential Airflow &amp; IAQ
                  </span>
                  <h3 className="mt-5 font-heading text-2xl font-semibold text-white">
                    Static Pressure &amp; Seasonal Coil Prep
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    Stop hot upstairs bedrooms and high summer Austin Energy bills with chemical-safe
                    coil cleanings, drain-line clearing, and duct static balancing.
                  </p>
                  <ul className="mt-5 space-y-2 text-xs text-slate-300">
                    <li>• Subcooling &amp; amp-draw load verification</li>
                    <li>• Float-switch overflow protection installs</li>
                    <li>• Bi-annual spring &amp; fall tune-up plans</li>
                  </ul>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="font-mono text-xs text-cyan-200">Same-Day Window</span>
                  <button
                    type="button"
                    onClick={() =>
                      launchDispatchPreset(
                        "Residential HVAC",
                        "P3 Priority Tune-Up / Diagnostic",
                        "Frozen copper suction line / coil icing",
                        false
                      )
                    }
                    className="rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-100 transition-colors hover:bg-cyan-400 hover:text-slate-950"
                  >
                    Schedule Tune-Up
                  </button>
                </div>
              </SpotlightCard>

              {/* Stream 2 Secondary: Commercial Ice & Prep Line (5 cols) */}
              <SpotlightCard
                spotlightColor="#2DD4BF"
                intensity={0.2}
                shape="beam"
                className="md:col-span-5 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-500/15 px-3 py-1 text-xs font-medium text-teal-200">
                    <ThermometerSnowflake className="h-3.5 w-3.5" />
                    Division 02 • Commercial Cold-Chain
                  </span>
                  <h3 className="mt-5 font-heading text-2xl font-semibold text-white">
                    Ice Machines, Prep Tables &amp; Glycol Chillers
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    Keep Austin bars, breweries, and commercial kitchens compliant with rapid
                    harvest-cycle repairs, nickel-safe descaling, and condenser coil maintenance.
                  </p>
                  <ul className="mt-5 space-y-2 text-xs text-slate-300">
                    <li>• Hoshizaki, Manitowoc &amp; Scotsman service</li>
                    <li>• Low-temp prep rail &amp; undercounter units</li>
                    <li>• Draft beer glycol deck troubleshooting</li>
                  </ul>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="font-mono text-xs text-teal-200">Commercial SLA</span>
                  <button
                    type="button"
                    onClick={() =>
                      launchDispatchPreset(
                        "Commercial Refrigeration",
                        "P2 Weak Cooling / Ice Machine Fault",
                        "Ice machine stopped harvesting",
                        false
                      )
                    }
                    className="rounded-xl border border-teal-400/40 bg-teal-500/15 px-4 py-2 text-xs font-semibold text-teal-100 transition-colors hover:bg-teal-400 hover:text-slate-950"
                  >
                    Book Ice / Prep Tech
                  </button>
                </div>
              </SpotlightCard>

              {/* Stream 2 Primary: Walk-In Coolers & Freezers (7 cols) */}
              <SpotlightCard
                spotlightColor="#FB923C"
                intensity={0.2}
                shape="circle"
                className="md:col-span-7 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/35 bg-orange-500/15 px-3 py-1 text-xs font-medium text-orange-200">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      P1 Cold-Chain Spoilage Protection
                    </span>
                    <span className="font-mono text-xs text-teal-200">24/7 Commercial Fleet</span>
                  </div>

                  <h3 className="mt-5 font-heading text-2xl font-semibold text-white">
                    Walk-In Coolers, Freezers &amp; Rack Refrigeration
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    When a walk-in box crosses 41°F, every minute risks thousands in inventory. Our
                    commercial vans carry universal defrost timers, fan motors, TXVs, and R-404A /
                    R-448A / R-290 refrigerants to restore sub-freezing pull-down on the first visit.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-200">
                      Compressor, contactor &amp; defrost heater swaps
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-200">
                      Door gaskets, strip curtains &amp; pressure controls
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-xs text-slate-400">
                    Restaurants, grocers, florists &amp; medical cold storage
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      launchDispatchPreset(
                        "Commercial Refrigeration",
                        "P1 Commercial Cooler/Freezer Crisis",
                        "Walk-in box above 41°F",
                        false
                      )
                    }
                    className="rounded-xl bg-teal-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-teal-300"
                  >
                    Emergency Cooler Dispatch
                  </button>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* Mid-page 24/7 AI Emergency Dispatch Agent */}
        <DispatchAiSection
          ticket={ticket}
          setTicket={setTicket}
          messages={messages}
          setMessages={setMessages}
          confirmation={confirmation}
          setConfirmation={setConfirmation}
        />

        {/* Verified Austin Client Reviews */}
        <section id="reviews" className="border-t border-white/10 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-medium text-teal-300">
                  Homeowners &amp; Austin Operators
                </p>
                <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Proven under 105°F roofs and 2 AM walk-in alarms
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/20 bg-[#081326] px-4 py-2.5 text-xs text-slate-200">
                <Star className="h-4 w-4 fill-cyan-400 text-cyan-400" />
                <span>4.8★ Rated Across 500+ Central TX Calls • Est. 2015</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              {REVIEWS.map((rev) => (
                <div
                  key={rev.id}
                  className={`${rev.span} flex flex-col justify-between rounded-3xl border border-white/10 bg-[#081326] p-6 sm:p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/40`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={cn(
                          "rounded-full border px-2.5 py-1 text-[11px] font-medium",
                          rev.stream === "Commercial Refrigeration"
                            ? "border-teal-400/30 bg-teal-500/10 text-teal-200"
                            : "border-cyan-400/30 bg-cyan-500/10 text-cyan-200"
                        )}
                      >
                        {rev.stream}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">{rev.badge}</span>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-200">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                    <div>
                      <p className="font-semibold text-white">{rev.author}</p>
                      <p className="text-slate-400">{rev.location}</p>
                    </div>
                    <div className="flex items-center gap-1 text-cyan-300">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star key={idx} className="h-3.5 w-3.5 fill-cyan-400" />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Navy High-Contrast Footer */}
      <footer className="border-t border-cyan-400/15 bg-[#030812] py-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="font-heading text-lg font-semibold text-white">
              O2 Kool Refrigeration &amp; A/C
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Austin, TX &amp; Hill Country • Est. 2015 • BBB A+ • Residential HVAC &amp;
              Commercial Refrigeration
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span>24/7 Dispatch Line: (512) 555-0247</span>
            <button
              type="button"
              onClick={() =>
                launchDispatchPreset(
                  "Commercial Refrigeration",
                  "P1 Commercial Cooler/Freezer Crisis",
                  "Walk-in box above 41°F",
                  false
                )
              }
              className="rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 font-semibold text-cyan-200 transition-colors hover:bg-cyan-400 hover:text-slate-950"
            >
              Request Emergency Van
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right 24/7 AI Dispatch Widget */}
      <FloatingDispatchWidget
        ticket={ticket}
        setTicket={setTicket}
        messages={messages}
        setMessages={setMessages}
        confirmation={confirmation}
        setConfirmation={setConfirmation}
        isOpen={widgetOpen}
        setIsOpen={setWidgetOpen}
      />
    </div>
  );
}
