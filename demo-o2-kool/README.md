[← Back to Repository Root](../README.md)

# O2 Kool Refrigeration & A/C — Dual-Stream HVAC & 24/7 AI Dispatch

High-contrast deep navy & cyan-ice landing page and **24/7 AI Emergency Dispatch Agent** built with Next.js App Router, Tailwind CSS, Framer Motion, and `pnpm` for **O2 Kool Refrigeration & A/C** (`Austin, TX • Est. 2015`).

## Key Features & Dual-Stream Architecture

- **Clear Dual-Stream Separation**:
  1. **Residential HVAC**: Home A/C no-cool triage, SEER2 heat pumps, furnace repair, and airflow/coil diagnostics (`72°F Target`).
  2. **Commercial Refrigeration**: Walk-in coolers, reach-in freezers, ice machines, and cold-chain spoilage intervention (`-10°F / 36°F`).
- **Interactive Thermal Target Matrix & Stream Switcher**: Instant pre-loading from Hero or Bento `SpotlightCard` blocks straight into the dispatch console.
- **24/7 AI Emergency Dispatch Agent**: Synchronized mid-page terminal (`BorderTrail`) + mobile-safe floating bottom-right widget collecting urgency level, equipment symptoms, Austin street address, and callback phone via natural chat (`/api/chat`) or quick-select presets.
- **Priority Routing (`/api/dispatch`)**: Assigns `P1-CRITICAL` / `P1-URGENT` / `P2-SAME-DAY` ETA and forwards JSON to `N8N_WEBHOOK_URL` (or returns an instant `O2K-247-XXXX` demo dispatch ticket).

## Source File Index

| File | Purpose |
| :--- | :--- |
| [`src/app/page.tsx`](./src/app/page.tsx) | Server entry rendering the O2 Kool experience |
| [`src/app/layout.tsx`](./src/app/layout.tsx) | Fonts (`Outfit`, `DM Sans`, `JetBrains Mono`) & metadata |
| [`src/components/o2-kool-experience.tsx`](./src/components/o2-kool-experience.tsx) | Dual-stream Hero, Bento Grid, Reviews & Footer |
| [`src/components/dispatch-ai-agent.tsx`](./src/components/dispatch-ai-agent.tsx) | Inline 24/7 Dispatch Console + floating mobile drawer |
| [`src/components/ui/spotlight-card.tsx`](./src/components/ui/spotlight-card.tsx) | Pointer-tracked cyan/teal spotlight card |
| [`src/components/ui/border-trail.tsx`](./src/components/ui/border-trail.tsx) | Perimeter animated light trail |
| [`src/components/ui/glow-effect.tsx`](./src/components/ui/glow-effect.tsx) | Multi-stop animated glow backdrop |
| [`src/components/ui/watermelon-stats.tsx`](./src/components/ui/watermelon-stats.tsx) | Crosshair-framed animated telemetry counters |
| [`src/app/api/chat/route.ts`](./src/app/api/chat/route.ts) | Server-only Gemini extraction + HVAC/Cold-Chain fallback parser |
| [`src/app/api/dispatch/route.ts`](./src/app/api/dispatch/route.ts) | 24/7 dispatch ticket generator with `N8N_WEBHOOK_URL` relay |

## `POST /api/dispatch` Payload & n8n Integration

When `N8N_WEBHOOK_URL` is configured in `.env.local` (or Vercel), `/api/dispatch` relays the structured emergency dispatch ticket via `POST`. Without `N8N_WEBHOOK_URL`, it responds with a mock dispatch confirmation (`O2K-247-XXXX`).

```json
{
  "dispatchCode": "O2K-247-BTF7",
  "brand": "O2 Kool Refrigeration & A/C",
  "city": "Austin, TX",
  "stream": "Commercial Refrigeration",
  "urgency": "P1 Commercial Cooler/Freezer Crisis",
  "priority": "P1-CRITICAL (Cold-Chain Alert)",
  "symptoms": "Walk-in box above 41°F",
  "address": "1408 E Cesar Chavez St, Austin TX 78702",
  "phone": "(512) 555-0199",
  "source": "ai-emergency-dispatch",
  "createdAt": "2026-12-10T16:45:00.000Z"
}
```

## Local Commands & Vercel Deployment

```bash
cp .env.example .env.local
pnpm install
pnpm dev
pnpm build
```

- **Vercel Root Directory:** `demo-o2-kool`
- **Install Command:** `pnpm install`
- **Build Command:** `pnpm build`
