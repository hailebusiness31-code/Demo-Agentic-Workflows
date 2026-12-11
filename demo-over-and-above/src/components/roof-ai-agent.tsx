"use client";

import React, { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Home,
  Layers,
  Loader2,
  MapPin,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { BorderTrail } from "@/components/ui/border-trail";
import { GlowEffect } from "@/components/ui/glow-effect";
import { cn } from "@/lib/utils";

export type RoofDossier = {
  damageType: string;
  roofMaterial: string;
  address: string;
  timeSlot: string;
  customerName: string;
  phone: string;
};

export type BookingConfirmation = {
  bookingCode: string;
  inspector: string;
  window: string;
  message: string;
  mode: string;
  relayedToN8n: boolean;
};

export type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
};

export const DAMAGE_OPTIONS = [
  "Hail & Storm Bruising",
  "Active Roof Leak",
  "Missing / Lifted Shingles",
  "Full Roof Replacement",
  "Gutters & Fascia",
] as const;

export const MATERIAL_OPTIONS = [
  "Architectural Shingles",
  "Standing Seam Metal",
  "Clay / Concrete Tile",
  "Flat / TPO Membrane",
] as const;

export const TIME_SLOT_OPTIONS = [
  "Today 2:00 PM – 5:00 PM",
  "Tomorrow 8:30 AM – 11:30 AM",
  "Tomorrow 1:30 PM – 4:30 PM",
  "Saturday 9:00 AM – 12:00 PM",
] as const;

const MATERIAL_ESTIMATE: Record<string, string> = {
  "Architectural Shingles": "Est. 1-day install • Class-4 impact eligible",
  "Standing Seam Metal": "Est. 2–3 day install • 50-yr TX heat rated",
  "Clay / Concrete Tile": "Est. 3–4 day install • Structural batten check",
  "Flat / TPO Membrane": "Est. 1–2 day install • Infrared moisture scan",
};

type AgentPanelProps = {
  dossier: RoofDossier;
  setDossier: React.Dispatch<React.SetStateAction<RoofDossier>>;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  confirmation: BookingConfirmation | null;
  setConfirmation: React.Dispatch<React.SetStateAction<BookingConfirmation | null>>;
  compact?: boolean;
  onClose?: () => void;
};

function AgentConversation({
  dossier,
  setDossier,
  messages,
  setMessages,
  confirmation,
  setConfirmation,
  compact = false,
  onClose,
}: AgentPanelProps) {
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, confirmation]);

  const activeStep = !dossier.damageType
    ? 1
    : !dossier.roofMaterial
    ? 2
    : !dossier.address || !dossier.timeSlot
    ? 3
    : 4;

  const isReadyToBook = Boolean(
    dossier.damageType && dossier.roofMaterial && dossier.address.trim() && dossier.timeSlot
  );

  const handleQuickSelect = (field: keyof RoofDossier, value: string) => {
    setErrorMsg("");
    setDossier((prev) => ({ ...prev, [field]: value }));
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    setErrorMsg("");
    setInput("");
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          state: dossier,
        }),
      });
      const data = (await res.json()) as {
        reply?: string;
        extracted?: Partial<RoofDossier>;
      };

      if (data.extracted) {
        setDossier((prev) => ({
          ...prev,
          damageType: data.extracted?.damageType || prev.damageType,
          roofMaterial: data.extracted?.roofMaterial || prev.roofMaterial,
          address: data.extracted?.address || prev.address,
          timeSlot: data.extracted?.timeSlot || prev.timeSlot,
          phone: data.extracted?.phone || prev.phone,
        }));
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text:
            data.reply ||
            "Updated your inspection scope. Select your remaining roof details or hit Confirm Free Inspection.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: "I saved your note. You can also tap the quick-select steps below to lock your inspection slot immediately.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleBookInspection = async () => {
    if (!isReadyToBook || isBooking) return;
    setErrorMsg("");
    setIsBooking(true);

    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...dossier,
          source: compact ? "floating-widget" : "inline-console",
        }),
      });
      const data = (await res.json()) as BookingConfirmation & {
        success?: boolean;
        error?: string;
      };

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Unable to complete booking. Please check fields.");
        return;
      }

      setConfirmation({
        bookingCode: data.bookingCode,
        inspector: data.inspector,
        window: data.window,
        message: data.message,
        mode: data.mode,
        relayedToN8n: data.relayedToN8n,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `c-${Date.now()}`,
          role: "assistant",
          text: `Booked! Reference ${data.bookingCode} is locked for ${dossier.address} (${data.window}). ${data.inspector} will bring drone thermal imaging and full claim documentation.`,
        },
      ]);
    } catch {
      setErrorMsg("Network error while scheduling inspection.");
    } finally {
      setIsBooking(false);
    }
  };

  const handleReset = () => {
    setConfirmation(null);
    setErrorMsg("");
    setDossier({
      damageType: "",
      roofMaterial: "",
      address: "",
      timeSlot: "",
      customerName: "",
      phone: "",
    });
    setMessages([
      {
        id: "init-reset",
        role: "assistant",
        text: "Ready for a fresh Austin roof check. Describe the storm or leak issue, or tap step 1 below.",
      },
    ]);
  };

  return (
    <div className={cn("flex flex-col", compact ? "h-full max-h-[76dvh]" : "")}>
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
            <Bot className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-slate-100">
                AI Roof Inspection &amp; Quote Agent
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>
            <p className="truncate text-xs text-slate-400">
              Austin TX Storm &amp; Roof Intake • 60-sec estimate prep
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            title="Reset intake"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:border-white/20 hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Roof Agent"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:border-white/20 hover:text-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Pills */}
      <div className="grid grid-cols-3 gap-1.5 border-b border-white/10 bg-[#0A0F1B] px-4 py-2.5 sm:px-5">
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs border transition-colors",
            dossier.damageType
              ? "border-amber-400/35 bg-amber-500/10 text-amber-200"
              : activeStep === 1
              ? "border-white/20 bg-white/[0.05] text-slate-100"
              : "border-white/5 text-slate-500"
          )}
        >
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">1. Damage</span>
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs border transition-colors",
            dossier.roofMaterial
              ? "border-amber-400/35 bg-amber-500/10 text-amber-200"
              : activeStep === 2
              ? "border-white/20 bg-white/[0.05] text-slate-100"
              : "border-white/5 text-slate-500"
          )}
        >
          <Layers className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">2. Material</span>
        </div>
        <div
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs border transition-colors",
            dossier.address && dossier.timeSlot
              ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
              : activeStep === 3
              ? "border-white/20 bg-white/[0.05] text-slate-100"
              : "border-white/5 text-slate-500"
          )}
        >
          <CalendarClock className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">3. Slot</span>
        </div>
      </div>

      {/* Chat Log */}
      <div
        ref={scrollRef}
        className={cn(
          "flex-1 space-y-3 overflow-y-auto px-4 py-3.5 sm:px-5",
          compact ? "min-h-[150px]" : "max-h-[230px]"
        )}
      >
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "flex",
              msg.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            <div
              className={cn(
                "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed",
                msg.role === "user"
                  ? "bg-amber-500 text-slate-950 font-medium rounded-br-sm"
                  : "border border-white/10 bg-[#131C2F] text-slate-200 rounded-bl-sm"
              )}
            >
              {msg.text}
            </div>
          </motion.div>
        ))}
        {isSending && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-[#131C2F] px-3.5 py-2 text-xs text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
              Analyzing roof scope...
            </div>
          </div>
        )}
      </div>

      {/* Quick Selectors */}
      <div className="space-y-3 border-t border-white/10 bg-[#0A0F1C]/80 px-4 py-3.5 sm:px-5">
        {/* Step 1: Damage */}
        <div>
          <p className="mb-1.5 text-[11px] font-medium text-slate-400">
            Damage or project type
          </p>
          <div className="flex flex-wrap gap-1.5">
            {DAMAGE_OPTIONS.map((item) => {
              const selected = dossier.damageType === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleQuickSelect("damageType", item)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs transition-all duration-150",
                    selected
                      ? "border-amber-400 bg-amber-400/20 text-amber-200 font-medium"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-amber-400/40 hover:text-white"
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Material */}
        <div>
          <p className="mb-1.5 text-[11px] font-medium text-slate-400">
            Current roof material
          </p>
          <div className="flex flex-wrap gap-1.5">
            {MATERIAL_OPTIONS.map((item) => {
              const selected = dossier.roofMaterial === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleQuickSelect("roofMaterial", item)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs transition-all duration-150",
                    selected
                      ? "border-sky-400 bg-sky-400/15 text-sky-200 font-medium"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-sky-400/40 hover:text-white"
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 3: Address + Time Slot */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={dossier.address}
              onChange={(e) => handleQuickSelect("address", e.target.value)}
              placeholder="Austin street address & ZIP (e.g. 78704)"
              className="w-full rounded-xl border border-white/10 bg-[#10182A] py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
            />
          </div>
          <div className="relative">
            <input
              type="tel"
              value={dossier.phone}
              onChange={(e) => handleQuickSelect("phone", e.target.value)}
              placeholder="Phone for text arrival alert (optional)"
              className="w-full rounded-xl border border-white/10 bg-[#10182A] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-[11px] font-medium text-slate-400">
            Preferred Austin inspection window
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {TIME_SLOT_OPTIONS.map((slot) => {
              const selected = dossier.timeSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => handleQuickSelect("timeSlot", slot)}
                  className={cn(
                    "truncate rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition-all duration-150",
                    selected
                      ? "border-emerald-400/70 bg-emerald-500/15 text-emerald-200 font-medium"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white"
                  )}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-xs text-red-200">
            {errorMsg}
          </p>
        )}

        {confirmation && compact && (
          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-xs text-emerald-100">
            <div className="flex items-center justify-between font-mono font-semibold text-emerald-300">
              <span>{confirmation.bookingCode}</span>
              <span>Confirmed</span>
            </div>
            <p className="mt-1 text-emerald-100/90">{confirmation.message}</p>
          </div>
        )}

        {/* Confirm CTA */}
        <button
          type="button"
          disabled={!isReadyToBook || isBooking}
          onClick={handleBookInspection}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all",
            isReadyToBook
              ? "bg-amber-400 text-slate-950 hover:bg-amber-300 active:translate-y-px shadow-[0_0_24px_-6px_rgba(251,191,36,0.65)]"
              : "cursor-not-allowed border border-white/10 bg-white/[0.04] text-slate-500"
          )}
        >
          {isBooking ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Confirming Inspection Slot...
            </>
          ) : (
            <>
              <ClipboardCheck className="h-4 w-4" />
              Confirm Free Inspection
            </>
          )}
        </button>

        {/* Natural Chat Input */}
        <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-0.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Or describe your roof issue in plain words..."
            className="flex-1 rounded-xl border border-white/10 bg-[#0D1424] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-400/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            aria-label="Send message to AI Roof Agent"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/20 text-amber-300 transition-colors hover:bg-amber-400 hover:text-slate-950 disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}

/**
 * Synchronized pair: Inline Mid-Page AI Inspection Console + Floating Mobile-Safe Widget.
 */
export function RoofAiSection({
  dossier,
  setDossier,
  messages,
  setMessages,
  confirmation,
  setConfirmation,
}: Omit<AgentPanelProps, "compact" | "onClose">) {
  const completedSteps = [
    Boolean(dossier.damageType),
    Boolean(dossier.roofMaterial),
    Boolean(dossier.address.trim() && dossier.timeSlot),
  ].filter(Boolean).length;

  return (
    <section id="ai-quote" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-300">
              <Sparkles className="h-3.5 w-3.5" />
              AI Roof Inspection &amp; Quote Agent
            </div>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Scope your roof damage and lock a free Austin inspection in 60 seconds
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            Chat naturally or click through the three quick steps. Syncs straight to our Austin
            dispatch calendar.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Console (7 cols) */}
          <div className="relative rounded-3xl border border-white/10 bg-[#0D1424] lg:col-span-7">
            <BorderTrail
              size={96}
              className="bg-gradient-to-r from-amber-400 via-orange-400 to-sky-400"
            />
            <AgentConversation
              dossier={dossier}
              setDossier={setDossier}
              messages={messages}
              setMessages={setMessages}
              confirmation={confirmation}
              setConfirmation={setConfirmation}
            />
          </div>

          {/* Live Dossier & Confirmation Ticket (5 cols) */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#0B111E] p-6 sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-medium text-slate-400">Live Inspection Dossier</p>
                  <p className="mt-0.5 font-heading text-lg font-semibold text-white">
                    Central Texas Field Ticket
                  </p>
                </div>
                <span className="rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-amber-300">
                  {completedSteps}/3 Ready
                </span>
              </div>

              <dl className="mt-5 space-y-4">
                <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-3">
                  <dt className="flex items-center gap-2 text-xs text-slate-400">
                    <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
                    Damage Scope
                  </dt>
                  <dd className="text-right text-sm font-medium text-slate-100">
                    {dossier.damageType || "Awaiting selection"}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-3">
                  <dt className="flex items-center gap-2 text-xs text-slate-400">
                    <Home className="h-3.5 w-3.5 text-sky-400" />
                    Roof System
                  </dt>
                  <dd className="text-right">
                    <span className="block text-sm font-medium text-slate-100">
                      {dossier.roofMaterial || "Awaiting selection"}
                    </span>
                    {dossier.roofMaterial && MATERIAL_ESTIMATE[dossier.roofMaterial] && (
                      <span className="mt-0.5 block text-[11px] text-slate-400">
                        {MATERIAL_ESTIMATE[dossier.roofMaterial]}
                      </span>
                    )}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-3">
                  <dt className="flex items-center gap-2 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5 text-orange-400" />
                    Property Location
                  </dt>
                  <dd className="text-right text-sm font-medium text-slate-100">
                    {dossier.address || "Enter Austin street or ZIP"}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <dt className="flex items-center gap-2 text-xs text-slate-400">
                    <CalendarClock className="h-3.5 w-3.5 text-emerald-400" />
                    Survey Window
                  </dt>
                  <dd className="text-right text-sm font-medium text-slate-100">
                    {dossier.timeSlot || "Pick time slot"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6">
              {confirmation ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4"
                >
                  <div className="flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span className="text-xs font-semibold">Inspection Scheduled</span>
                    <span className="ml-auto font-mono text-xs">{confirmation.bookingCode}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-emerald-100">
                    {confirmation.message}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-emerald-300/90">
                    Assigned: {confirmation.inspector}
                  </p>
                </motion.div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-xs font-medium text-slate-200">
                    Included at $0 out-of-pocket:
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-400">
                    <li>• High-resolution drone &amp; brittle-test photo report</li>
                    <li>• Soft-metal &amp; flashing hail-hit audit</li>
                    <li>• Transparent repair vs. insurance replacement breakdown</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FloatingRoofWidget({
  dossier,
  setDossier,
  messages,
  setMessages,
  confirmation,
  setConfirmation,
  isOpen,
  setIsOpen,
}: Omit<AgentPanelProps, "compact" | "onClose"> & {
  isOpen: boolean;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[2px] md:hidden"
          />
        )}
      </AnimatePresence>

      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="mb-3 w-[calc(100vw-2rem)] max-w-[420px] overflow-hidden rounded-3xl border border-white/15 bg-[#0D1424] shadow-[0_32px_70px_-16px_rgba(0,0,0,0.85)]"
            >
              <AgentConversation
                dossier={dossier}
                setDossier={setDossier}
                messages={messages}
                setMessages={setMessages}
                confirmation={confirmation}
                setConfirmation={setConfirmation}
                compact
                onClose={() => setIsOpen(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative">
          <GlowEffect
            mode="pulse"
            blur="soft"
            colors={["#F59E0B", "#EA580C"]}
            className="rounded-full opacity-55"
          />
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="relative inline-flex h-12 items-center gap-2.5 rounded-full border border-amber-300/40 bg-[#0F172A] px-4 text-xs sm:text-sm font-semibold text-white shadow-2xl transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-slate-950">
              {isOpen ? <X className="h-3.5 w-3.5" /> : <MessageSquare className="h-3.5 w-3.5" />}
            </span>
            <span>{isOpen ? "Minimize Agent" : "AI Roof Quote"}</span>
          </button>
        </div>
      </div>
    </>
  );
}
