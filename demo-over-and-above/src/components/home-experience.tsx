"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  CloudLightning,
  Droplets,
  FileCheck2,
  HardHat,
  Layers,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { GlowEffect } from "@/components/ui/glow-effect";
import { WatermelonStats, type StatItem } from "@/components/ui/watermelon-stats";
import {
  FloatingRoofWidget,
  RoofAiSection,
  type BookingConfirmation,
  type ChatMessage,
  type RoofDossier,
} from "@/components/roof-ai-agent";

const STATS: StatItem[] = [
  {
    id: "rating",
    target: 4.6,
    decimals: 1,
    suffix: "★",
    label: "Google Verified Rating",
    sublabel: "Across Austin & Central Texas",
    accentClass: "text-amber-300",
  },
  {
    id: "est",
    target: 2021,
    decimals: 0,
    label: "Founded in Austin, TX",
    sublabel: "Locally owned, A+ BBB accredited",
    accentClass: "text-slate-100",
  },
  {
    id: "turnaround",
    target: 24,
    decimals: 0,
    suffix: "hr",
    label: "Inspection Report SLA",
    sublabel: "Drone photos & claim evidence",
    accentClass: "text-sky-300",
  },
  {
    id: "warranty",
    target: 50,
    decimals: 0,
    suffix: "yr",
    label: "Material Warranty Tier",
    sublabel: "Class-4 hail & standing seam",
    accentClass: "text-emerald-300",
  },
];

const REVIEWS = [
  {
    id: "rev-1",
    name: "Marcus & Elena Vance",
    neighborhood: "South Lamar • 78704",
    project: "Hail Claim & Class-4 Shingle Replacement",
    quote:
      "After the April hailstorm bruised our ridge caps, Mike documented 14 test-square hits for our adjuster and had the entire roof stripped, re-decked, and nail-swept in a single day.",
    highlight: "Insurance Supplement Approved",
    span: "md:col-span-7",
  },
  {
    id: "rev-2",
    name: "Dr. Hannah Cho",
    neighborhood: "Cedar Park • 78613",
    project: "Emergency Valley Leak & Flashing",
    quote:
      "Two other roofers pushed a $28k replacement right away. Over And Above showed us photos of a cracked chimney boot, fixed it the next morning, and saved our ceiling.",
    highlight: "Honest Repair-First Assessment",
    span: "md:col-span-5",
  },
  {
    id: "rev-3",
    name: "David Kowalski",
    neighborhood: "Round Rock • 78664",
    project: "6-Inch Seamless Gutters & Fascia",
    quote:
      "Clean crew, zero leftover metal scraps in the driveway, and the bronze seamless gutters handled a 3-inch Central Texas downpour without spilling over once.",
    highlight: "Magnetic Yard Sweep Verified",
    span: "md:col-span-5",
  },
  {
    id: "rev-4",
    name: "Sonia Ramirez",
    neighborhood: "Circle C Ranch • 78739",
    project: "Standing Seam Metal Accent & Roof",
    quote:
      "Communication stayed transparent from drone check to final walkthrough. Their AI scheduling intake gave us an exact 9 AM arrival slot and Mike arrived ten minutes early.",
    highlight: "Zero-Surprise Final Invoice",
    span: "md:col-span-7",
  },
];

const AUSTIN_CORRIDORS = [
  { zip: "78704", area: "South Congress & Zilker", status: "Hail Radar Active" },
  { zip: "78745", area: "South Austin & Sunset Valley", status: "Crew Available Today" },
  { zip: "78613", area: "Cedar Park & Leander", status: "24hr Drone Dispatch" },
  { zip: "78660", area: "Pflugerville & Round Rock", status: "Claim Specialists On Call" },
];

export function HomeExperience() {
  const [dossier, setDossier] = useState<RoofDossier>({
    damageType: "",
    roofMaterial: "",
    address: "",
    timeSlot: "",
    customerName: "",
    phone: "",
  });

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      role: "assistant",
      text: "Hi! I am the Over And Above roof intake assistant for Austin & Central Texas. Tell me what your roof is doing, or tap your damage type and material below to book a free inspection.",
    },
  ]);

  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);
  const [widgetOpen, setWidgetOpen] = useState(false);

  const selectServiceAndFocus = (damageType: string, openDrawer = false) => {
    setDossier((prev) => ({ ...prev, damageType }));
    if (openDrawer) {
      setWidgetOpen(true);
      return;
    }
    const target = document.getElementById("ai-quote");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#080C15] text-slate-100 pb-24 md:pb-8">
      {/* Ambient top hairline gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_70%_50%_at_50%_-15%,rgba(245,158,11,0.16),transparent_70%)]"
      />

      {/* Sticky Glass Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#080C15]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/35 bg-amber-500/15 text-amber-300">
              <HardHat className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-heading text-sm sm:text-base font-semibold tracking-tight text-white">
                Over And Above Contracting
              </p>
              <p className="truncate text-[11px] text-slate-400">
                Austin, TX • 4.6★ Google Rating • Est. 2021
              </p>
            </div>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-slate-300 md:flex">
            <a href="#services" className="transition-colors hover:text-amber-300">
              Services
            </a>
            <a href="#ai-quote" className="transition-colors hover:text-amber-300">
              AI Roof Agent
            </a>
            <a href="#reviews" className="transition-colors hover:text-amber-300">
              Austin Reviews
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="tel:+15125550194"
              className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/25 sm:inline-flex"
            >
              <Phone className="h-3.5 w-3.5 text-amber-400" />
              (512) 555-0194
            </a>
            <button
              type="button"
              onClick={() => selectServiceAndFocus("Hail & Storm Bruising", false)}
              className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300"
            >
              Book Inspection
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Asymmetric 12-Col Hero */}
        <section className="relative pt-14 pb-14 sm:pt-20 sm:pb-20">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
            {/* Left 7 Columns */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-200">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span>4.6★ Austin Google Rating • BBB A+ Storm Specialists</span>
              </div>

              <h1 className="mt-5 font-heading text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.06]">
                Storm-tested roofing and exterior restoration built for Austin heat and hail
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Over And Above Contracting protects Central Texas homes with forensic hail
                inspections, Class-4 impact replacements, and clean insurance documentation—without
                high-pressure sales tactics.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <div className="relative">
                  <GlowEffect
                    mode="rotate"
                    blur="soft"
                    colors={["#F59E0B", "#FB923C", "#FBBF24"]}
                    className="rounded-2xl opacity-55"
                  />
                  <button
                    type="button"
                    onClick={() => selectServiceAndFocus("Hail & Storm Bruising", false)}
                    className="relative inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-6 py-3.5 text-sm font-semibold text-slate-950 transition-transform duration-150 hover:-translate-y-0.5 hover:bg-amber-300"
                  >
                    <Sparkles className="h-4 w-4" />
                    Launch AI Roof Quote
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setWidgetOpen(true)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-medium text-slate-100 transition-colors hover:border-amber-400/50 hover:bg-white/[0.07]"
                >
                  Quick Chat Dispatch
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  $0 drone &amp; brittle-test inspections
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Xactimate adjuster walkthroughs
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Same-week Austin crew scheduling
                </span>
              </div>
            </motion.div>

            {/* Right 5 Columns: Austin Hail & Inspection Blueprint Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0D1424] p-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs text-slate-400">Central TX Dispatch Coverage</p>
                    <p className="mt-0.5 font-heading text-base font-semibold text-white">
                      Live Inspection Zones
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-1 font-mono text-[11px] text-sky-300">
                    <CloudLightning className="h-3.5 w-3.5" />
                    Austin Metro
                  </span>
                </div>

                <div className="mt-4 space-y-2.5">
                  {AUSTIN_CORRIDORS.map((zone) => (
                    <button
                      key={zone.zip}
                      type="button"
                      onClick={() => {
                        setDossier((prev) => ({
                          ...prev,
                          address: `${zone.area}, Austin TX ${zone.zip}`,
                        }));
                        selectServiceAndFocus("Hail & Storm Bruising", false);
                      }}
                      className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-amber-400/40 hover:bg-white/[0.04]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-amber-300">
                            {zone.zip}
                          </span>
                          <span className="truncate text-xs font-medium text-slate-100">
                            {zone.area}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-400">{zone.status}</p>
                      </div>
                      <MapPin className="h-4 w-4 shrink-0 text-slate-500" />
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between rounded-2xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-xs">
                  <span className="text-amber-100">Tap any ZIP to pre-fill AI Roof Agent</span>
                  <span className="font-mono font-semibold text-amber-300">Est. 2021</span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Watermelon UI Architectural Telemetry Stats */}
          <div className="mx-auto mt-14 max-w-6xl px-4 sm:px-6 lg:px-8">
            <WatermelonStats items={STATS} />
          </div>
        </section>

        {/* Asymmetric Bento Grid: 3 Core Services */}
        <section id="services" className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-medium text-amber-300">Core Exterior Capabilities</p>
                <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Three specialized divisions under one Austin roof
                </h2>
              </div>
              <p className="max-w-md text-sm text-slate-400">
                Select any service card to pre-load the AI Roof Inspection &amp; Quote Agent with
                your matching project scope.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              {/* Card 1: Storm Damage Repair (Wide 7-col) */}
              <SpotlightCard
                spotlightColor="#F59E0B"
                intensity={0.22}
                shape="circle"
                className="md:col-span-7 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
                      <CloudLightning className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-300">
                      Insurance Claim Support
                    </span>
                  </div>

                  <h3 className="mt-6 font-heading text-2xl font-semibold text-white">
                    Storm Damage Repair
                  </h3>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
                    Rapid hail bruising forensics, wind-creased shingle replacement, emergency tarping,
                    and line-by-line Xactimate photo reports built for Texas insurance adjusters.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-200">
                      10x10 hail test-square marking
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-200">
                      Flashing, ridge vent &amp; boot seals
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-xs text-slate-400">Same-day Austin storm tarp dispatch</span>
                  <button
                    type="button"
                    onClick={() => selectServiceAndFocus("Hail & Storm Bruising", false)}
                    className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-300"
                  >
                    Inspect Storm Damage
                  </button>
                </div>
              </SpotlightCard>

              {/* Card 2: Roof Replacement (5-col Beam Spotlight) */}
              <SpotlightCard
                spotlightColor="#38BDF8"
                intensity={0.2}
                shape="beam"
                className="md:col-span-5 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/15 text-sky-300">
                      <Layers className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 font-mono text-[11px] text-sky-300">
                      Class-4 Impact Rated
                    </span>
                  </div>

                  <h3 className="mt-6 font-heading text-2xl font-semibold text-white">
                    Roof Replacement
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    Full tear-off down to the decking, synthetic ice-and-water barrier, and Class-4
                    impact shingles or standing seam metal engineered for 105°F Austin summers.
                  </p>

                  <ul className="mt-5 space-y-2 text-xs text-slate-300">
                    <li className="flex items-center gap-2">
                      <FileCheck2 className="h-3.5 w-3.5 text-sky-300" />
                      IR impact-resistant insurance discount certs
                    </li>
                    <li className="flex items-center gap-2">
                      <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
                      10-year workmanship + manufacturer backing
                    </li>
                  </ul>
                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
                  <span className="text-xs text-slate-400">1–3 day clean build</span>
                  <button
                    type="button"
                    onClick={() => selectServiceAndFocus("Full Roof Replacement", false)}
                    className="rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-xs font-semibold text-sky-100 transition-colors hover:bg-sky-400 hover:text-slate-950"
                  >
                    Estimate Replacement
                  </button>
                </div>
              </SpotlightCard>

              {/* Card 3: Gutters & Exterior (Full-width 12-col Asymmetric Horizontal Bento) */}
              <SpotlightCard
                spotlightColor="#FB923C"
                intensity={0.18}
                shape="circle"
                className="md:col-span-12 transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                  <div className="lg:col-span-8">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-orange-400/30 bg-orange-500/15 text-orange-300">
                        <Droplets className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-slate-300">
                        Custom Roll-Formed On Site
                      </span>
                    </div>

                    <h3 className="mt-4 font-heading text-2xl font-semibold text-white">
                      Gutters &amp; Exterior
                    </h3>
                    <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300">
                      6-inch seamless aluminum gutters, oversized 3x4 downspouts, leaf-guard mesh,
                      rotted fascia &amp; soffit rebuilds, and Hardie fiber-cement siding repairs
                      matched to your home&apos;s roofline.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
                    <div className="w-full rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs text-slate-300">
                      <div className="flex items-center gap-2 font-medium text-white">
                        <Wrench className="h-3.5 w-3.5 text-orange-300" />
                        Bundle with roof work &amp; save on mobilization
                      </div>
                      <p className="mt-1 text-slate-400">
                        22 factory-baked gutter finishes matched to Austin HOA palettes.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => selectServiceAndFocus("Gutters & Fascia", false)}
                      className="w-full lg:w-auto rounded-xl border border-orange-400/40 bg-orange-500/15 px-5 py-2.5 text-xs font-semibold text-orange-100 transition-colors hover:bg-orange-400 hover:text-slate-950"
                    >
                      Scope Gutters &amp; Exterior
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </div>
        </section>

        {/* Mid-page AI Roof Inspection & Quote Agent */}
        <RoofAiSection
          dossier={dossier}
          setDossier={setDossier}
          messages={messages}
          setMessages={setMessages}
          confirmation={confirmation}
          setConfirmation={setConfirmation}
        />

        {/* Verified Austin Homeowner Reviews (Asymmetric Bento) */}
        <section id="reviews" className="border-t border-white/10 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-medium text-emerald-300">Verified Local Proof</p>
                <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                  Trusted across Central Texas neighborhoods
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#0D1424] px-4 py-2.5 text-xs text-slate-200">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>4.6★ Google Average • Austin, Cedar Park &amp; Round Rock</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              {REVIEWS.map((review) => (
                <div
                  key={review.id}
                  className={`${review.span} flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0D1424] p-6 sm:p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400/35`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                        ))}
                      </div>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] text-slate-300">
                        {review.highlight}
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-200">
                      &ldquo;{review.quote}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                    <div>
                      <p className="font-semibold text-white">{review.name}</p>
                      <p className="text-slate-400">{review.neighborhood}</p>
                    </div>
                    <span className="hidden font-mono text-[11px] text-amber-300/90 sm:inline">
                      {review.project}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* High-Contrast Footer */}
      <footer className="border-t border-white/10 bg-[#060911] py-12">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="font-heading text-lg font-semibold text-white">
              Over And Above Contracting
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Austin, TX • Est. 2021 • 4.6★ Google Rating • Storm Damage, Roofing &amp; Seamless
              Gutters
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span>Service Area: Austin, Round Rock, Cedar Park, Pflugerville</span>
            <button
              type="button"
              onClick={() => selectServiceAndFocus("Hail & Storm Bruising", false)}
              className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 font-semibold text-amber-200 transition-colors hover:bg-amber-400 hover:text-slate-950"
            >
              Schedule Free Roof Check
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Bottom-Right AI Roof Agent Widget */}
      <FloatingRoofWidget
        dossier={dossier}
        setDossier={setDossier}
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
