"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Home,
  Loader2,
  MapPin,
  PhoneCall,
  Radio,
  RotateCcw,
  Send,
  Siren,
  Snowflake,
  ThermometerSnowflake,
  X,
} from "lucide-react";
import { BorderTrail } from "@/components/ui/border-trail";
import { GlowEffect } from "@/components/ui/glow-effect";
import { cn } from "@/lib/utils";

export type DispatchTicketState = {
  stream: "Residential HVAC" | "Commercial Refrigeration";
  urgency: string;
  symptoms: string;
  address: string;
  phone: string;
};

export type DispatchConfirmation = {
  dispatchCode: string;
  priority: string;
  eta: string;
  assignedTech: string;
  message: string;
  mode: string;
  relayedToN8n: boolean;
};

export type ChatMessage = {
  id: string;
  role: "assistant" | "user";
  text: string;
};

export const URGENCY_OPTIONS = [
  {
    label: "P1 Commercial Cooler/Freezer Crisis",
    stream: "Commercial Refrigeration" as const,
    tag: "Spoilage Risk",
  },
  {
    label: "P1 Residential A/C Down (No Cool)",
    stream: "Residential HVAC" as const,
    tag: "Heat Emergency",
  },
  {
    label: "P2 Weak Cooling / Ice Machine Fault",
    stream: "Commercial Refrigeration" as const,
    tag: "Same-Day",
  },
  {
    label: "P3 Priority Tune-Up / Diagnostic",
    stream: "Residential HVAC" as const,
    tag: "Scheduled",
  },
] as const;

export const SYMPTOM_PRESETS: Record<
  "Residential HVAC" | "Commercial Refrigeration",
  readonly string[]
> = {
  "Residential HVAC": [
    "Blowing warm air / thermostat rising",
    "Outdoor condenser fan not spinning",
    "Frozen copper suction line / coil icing",
    "Water pooling near attic air handler",
  ],
  "Commercial Refrigeration": [
    "Walk-in box above 41°F",
    "Freezer compressor short-cycling",
    "Ice machine stopped harvesting",
    "Door gasket leak / condenser alarm",
  ],
};

type DispatchPanelProps = {
  ticket: DispatchTicketState;
  setTicket: React.Dispatch<React.SetStateAction<DispatchTicketState>>;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  confirmation: DispatchConfirmation | null;
  setConfirmation: React.Dispatch<React.SetStateAction<DispatchConfirmation | null>>;
  compact?: boolean;
  onClose?: () => void;
};

function DispatchConversation({
  ticket,
  setTicket,
  messages,
  setMessages,
  confirmation,
  setConfirmation,
  compact = false,
  onClose,
}: DispatchPanelProps) {
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, confirmation]);

  const isReady = Boolean(
    ticket.urgency && ticket.symptoms.trim() && ticket.address.trim() && ticket.phone.trim()
  );

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    setErrorMsg("");
    setInput("");
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: trimmed },
    ]);
    setIsSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, state: ticket }),
      });
      const data = (await res.json()) as {
        reply?: string;
        extracted?: Partial<DispatchTicketState>;
      };

      if (data.extracted) {
        setTicket((prev) => ({
          ...prev,
          stream:
            data.extracted?.stream === "Commercial Refrigeration" ||
            data.extracted?.stream === "Residential HVAC"
              ? data.extracted.stream
              : prev.stream,
          urgency: data.extracted?.urgency || prev.urgency,
          symptoms: data.extracted?.symptoms || prev.symptoms,
          address: data.extracted?.address || prev.address,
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
            "Updated your emergency ticket. Confirm Austin address and phone to dispatch.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: "Ticket details saved. Use the quick buttons below and tap Dispatch 24/7 Technician.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleDispatch = async () => {
    if (!isReady || isDispatching) return;
    setErrorMsg("");
    setIsDispatching(true);

    try {
      const res = await fetch("/api/dispatch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...ticket,
          source: compact ? "floating-dispatch-widget" : "inline-dispatch-console",
        }),
      });

      const data = (await res.json()) as DispatchConfirmation & {
        success?: boolean;
        error?: string;
      };

      if (!res.ok || !data.success) {
        setErrorMsg(data.error || "Please complete all emergency dispatch fields.");
        return;
      }

      setConfirmation({
        dispatchCode: data.dispatchCode,
        priority: data.priority,
        eta: data.eta,
        assignedTech: data.assignedTech,
        message: data.message,
        mode: data.mode,
        relayedToN8n: data.relayedToN8n,
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `d-${Date.now()}`,
          role: "assistant",
          text: `DISPATCHED (${data.dispatchCode}) • ${data.assignedTech} is routed to ${ticket.address}. ETA ${data.eta}.`,
        },
      ]);
    } catch {
      setErrorMsg("Unable to reach 24/7 dispatch server.");
    } finally {
      setIsDispatching(false);
    }
  };

  const handleReset = () => {
    setConfirmation(null);
    setErrorMsg("");
    setTicket({
      stream: "Residential HVAC",
      urgency: "",
      symptoms: "",
      address: "",
      phone: "",
    });
    setMessages([
      {
        id: "reset-1",
        role: "assistant",
        text: "24/7 Austin Dispatch reset. Tell me whether this is a Home A/C outage or Commercial Refrigeration emergency.",
      },
    ]);
  };

  return (
    <div className={cn("flex flex-col", compact ? "h-full max-h-[76dvh]" : "")}>
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-cyan-400/15 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
            <Siren className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-semibold text-white">
                24/7 AI Emergency Dispatch
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-pulse" />
                On-Call
              </span>
            </div>
            <p className="truncate text-xs text-slate-400">
              Austin Residential HVAC &amp; Commercial Cold-Chain
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            title="Reset dispatch ticket"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:border-cyan-400/40 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Dispatch Agent"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition-colors hover:border-cyan-400/40 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Stream Toggle */}
      <div className="grid grid-cols-2 gap-2 border-b border-white/10 bg-[#061020] px-4 py-2.5 sm:px-5">
        <button
          type="button"
          onClick={() =>
            setTicket((prev) => ({
              ...prev,
              stream: "Residential HVAC",
              symptoms: "",
            }))
          }
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-xl border py-1.5 text-xs font-medium transition-all",
            ticket.stream === "Residential HVAC"
              ? "border-cyan-400/60 bg-cyan-500/15 text-cyan-200"
              : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200"
          )}
        >
          <Home className="h-3.5 w-3.5" />
          Residential HVAC
        </button>

        <button
          type="button"
          onClick={() =>
            setTicket((prev) => ({
              ...prev,
              stream: "Commercial Refrigeration",
              symptoms: "",
            }))
          }
          className={cn(
            "flex items-center justify-center gap-1.5 rounded-xl border py-1.5 text-xs font-medium transition-all",
            ticket.stream === "Commercial Refrigeration"
              ? "border-teal-400/60 bg-teal-500/15 text-teal-200"
              : "border-white/10 bg-white/[0.02] text-slate-400 hover:text-slate-200"
          )}
        >
          <Building2 className="h-3.5 w-3.5" />
          Commercial Cold-Chain
        </button>
      </div>

      {/* Chat Stream */}
      <div
        ref={scrollRef}
        className={cn(
          "flex-1 space-y-3 overflow-y-auto px-4 py-3.5 sm:px-5",
          compact ? "min-h-[140px]" : "max-h-[210px]"
        )}
      >
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
          >
            <div
              className={cn(
                "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed",
                msg.role === "user"
                  ? "bg-cyan-400 text-slate-950 font-medium rounded-br-sm"
                  : "border border-white/10 bg-[#0D1E38] text-slate-100 rounded-bl-sm"
              )}
            >
              {msg.text}
            </div>
          </motion.div>
        ))}

        {isSending && (
          <div className="flex justify-start">
            <div className="inline-flex items-center gap-2 rounded-2xl border border-cyan-400/20 bg-[#0D1E38] px-3.5 py-2 text-xs text-cyan-200">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Triaging Austin fleet availability...
            </div>
          </div>
        )}
      </div>

      {/* Quick Intake Form */}
      <div className="space-y-3 border-t border-white/10 bg-[#061020]/90 px-4 py-3.5 sm:px-5">
        <div>
          <p className="mb-1.5 text-[11px] font-medium text-slate-400">
            1. Emergency severity
          </p>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {URGENCY_OPTIONS.map((opt) => {
              const selected = ticket.urgency === opt.label;
              return (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() =>
                    setTicket((prev) => ({
                      ...prev,
                      urgency: opt.label,
                      stream: opt.stream,
                    }))
                  }
                  className={cn(
                    "flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left text-[11px] transition-all",
                    selected
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-100 font-medium"
                      : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-cyan-400/40"
                  )}
                >
                  <span className="truncate">{opt.label}</span>
                  <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[9px] text-cyan-200">
                    {opt.tag}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-1.5 text-[11px] font-medium text-slate-400">
            2. Equipment symptom ({ticket.stream})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SYMPTOM_PRESETS[ticket.stream].map((sym) => {
              const selected = ticket.symptoms === sym;
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setTicket((prev) => ({ ...prev, symptoms: sym }))}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-[11px] transition-all",
                    selected
                      ? "border-teal-400 bg-teal-500/20 text-teal-100 font-medium"
                      : "border-white/10 bg-white/[0.02] text-slate-300 hover:border-teal-400/40"
                  )}
                >
                  {sym}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyan-400/70" />
            <input
              type="text"
              value={ticket.address}
              onChange={(e) => setTicket((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="Austin address or business name"
              className="w-full rounded-xl border border-white/10 bg-[#0A172D] py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
          </div>
          <div className="relative">
            <PhoneCall className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-cyan-400/70" />
            <input
              type="tel"
              value={ticket.phone}
              onChange={(e) => setTicket((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="Direct phone e.g. (512) 555-0148"
              className="w-full rounded-xl border border-white/10 bg-[#0A172D] py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
            />
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-lg border border-orange-400/40 bg-orange-500/15 px-3 py-1.5 text-xs text-orange-200">
            {errorMsg}
          </p>
        )}

        {confirmation && compact && (
          <div className="rounded-xl border border-cyan-400/35 bg-cyan-500/15 p-3 text-xs text-cyan-100">
            <div className="flex items-center justify-between font-mono font-semibold text-cyan-300">
              <span>{confirmation.dispatchCode}</span>
              <span>ETA {confirmation.eta}</span>
            </div>
            <p className="mt-1 text-cyan-50">{confirmation.message}</p>
          </div>
        )}

        <button
          type="button"
          disabled={!isReady || isDispatching}
          onClick={handleDispatch}
          className={cn(
            "flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all",
            isReady
              ? "bg-cyan-400 text-slate-950 hover:bg-cyan-300 active:translate-y-px shadow-[0_0_26px_-6px_rgba(34,211,238,0.75)]"
              : "cursor-not-allowed border border-white/10 bg-white/[0.04] text-slate-500"
          )}
        >
          {isDispatching ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Dispatching Austin Unit...
            </>
          ) : (
            <>
              <Radio className="h-4 w-4" />
              Dispatch 24/7 Technician
            </>
          )}
        </button>

        <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-0.5">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Or chat: e.g. Walk-in cooler at 48°F on S Congress 512-555-0182"
            className="flex-1 rounded-xl border border-white/10 bg-[#091529] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/60 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isSending}
            aria-label="Send message to Dispatch Agent"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/20 text-cyan-200 transition-colors hover:bg-cyan-400 hover:text-slate-950 disabled:opacity-40"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
}

export function DispatchAiSection({
  ticket,
  setTicket,
  messages,
  setMessages,
  confirmation,
  setConfirmation,
}: Omit<DispatchPanelProps, "compact" | "onClose">) {
  const filledCount = [
    Boolean(ticket.urgency),
    Boolean(ticket.symptoms.trim()),
    Boolean(ticket.address.trim()),
    Boolean(ticket.phone.trim()),
  ].filter(Boolean).length;

  return (
    <section id="dispatch-console" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200">
              <ThermometerSnowflake className="h-3.5 w-3.5" />
              24/7 AI Emergency Dispatch Agent
            </div>
            <h2 className="mt-3 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Triage cooling failures and route a master technician right now
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-400">
            Built for 105°F Texas home A/C outages and urgent restaurant walk-in temperature spikes.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Dispatch Terminal (7 cols) */}
          <div className="relative rounded-3xl border border-cyan-400/20 bg-[#081326] lg:col-span-7">
            <BorderTrail
              size={96}
              className="bg-gradient-to-r from-cyan-400 via-sky-300 to-teal-400"
            />
            <DispatchConversation
              ticket={ticket}
              setTicket={setTicket}
              messages={messages}
              setMessages={setMessages}
              confirmation={confirmation}
              setConfirmation={setConfirmation}
            />
          </div>

          {/* Live Fleet Telemetry Board (5 cols) */}
          <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-[#071121] p-6 sm:p-7 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs text-slate-400">Live Dispatch Telemetry</p>
                  <p className="mt-0.5 font-heading text-lg font-semibold text-white">
                    Austin Service Ticket
                  </p>
                </div>
                <span className="rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 font-mono text-xs text-cyan-200">
                  {filledCount}/4 Fields
                </span>
              </div>

              <dl className="mt-5 space-y-4">
                <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-3">
                  <dt className="flex items-center gap-2 text-xs text-slate-400">
                    <Snowflake className="h-3.5 w-3.5 text-cyan-300" />
                    Service Stream
                  </dt>
                  <dd className="text-right text-sm font-medium text-cyan-200">
                    {ticket.stream}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-3">
                  <dt className="flex items-center gap-2 text-xs text-slate-400">
                    <AlertTriangle className="h-3.5 w-3.5 text-orange-400" />
                    Priority Level
                  </dt>
                  <dd className="text-right text-sm font-medium text-white">
                    {ticket.urgency || "Select severity"}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-3">
                  <dt className="text-xs text-slate-400">Symptoms</dt>
                  <dd className="max-w-[220px] text-right text-xs font-medium text-slate-200">
                    {ticket.symptoms || "Describe or pick symptom"}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-3">
                  <dt className="text-xs text-slate-400">Austin Location</dt>
                  <dd className="text-right text-xs font-medium text-slate-200">
                    {ticket.address || "Awaiting street address"}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4">
                  <dt className="text-xs text-slate-400">Callback Line</dt>
                  <dd className="font-mono text-xs font-medium text-cyan-200">
                    {ticket.phone || "Awaiting phone"}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6">
              {confirmation ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-2xl border border-cyan-400/40 bg-cyan-500/15 p-4"
                >
                  <div className="flex items-center justify-between text-cyan-200">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                      <CheckCircle2 className="h-4 w-4" />
                      {confirmation.priority}
                    </span>
                    <span className="font-mono text-xs font-semibold">
                      {confirmation.dispatchCode}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-100">
                    {confirmation.message}
                  </p>
                  <p className="mt-2 font-mono text-[11px] text-cyan-300">
                    Estimated Arrival: {confirmation.eta}
                  </p>
                </motion.div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                  <p className="text-xs font-medium text-white">
                    Stocked on every Austin service van:
                  </p>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-400">
                    <li>• R-410A, R-404A, R-290 &amp; R-448A refrigerants</li>
                    <li>• Commercial fan motors, TXVs &amp; universal defrost timers</li>
                    <li>• Dual-run capacitors, contactors &amp; ECM blower modules</li>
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

export function FloatingDispatchWidget({
  ticket,
  setTicket,
  messages,
  setMessages,
  confirmation,
  setConfirmation,
  isOpen,
  setIsOpen,
}: Omit<DispatchPanelProps, "compact" | "onClose"> & {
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
            className="fixed inset-0 z-40 bg-slate-950/65 backdrop-blur-[2px] md:hidden"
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
              className="mb-3 w-[calc(100vw-2rem)] max-w-[420px] overflow-hidden rounded-3xl border border-cyan-400/25 bg-[#081326] shadow-[0_32px_70px_-16px_rgba(2,6,23,0.92)]"
            >
              <DispatchConversation
                ticket={ticket}
                setTicket={setTicket}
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
            colors={["#06B6D4", "#38BDF8"]}
            className="rounded-full opacity-60"
          />
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-expanded={isOpen}
            className="relative inline-flex h-12 items-center gap-2.5 rounded-full border border-cyan-300/45 bg-[#09162D] px-4 text-xs sm:text-sm font-semibold text-white shadow-2xl transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-cyan-400 text-slate-950">
              {isOpen ? <X className="h-3.5 w-3.5" /> : <Siren className="h-3.5 w-3.5" />}
            </span>
            <span>{isOpen ? "Close Dispatch" : "24/7 AI Dispatch"}</span>
          </button>
        </div>
      </div>
    </>
  );
}
