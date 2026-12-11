[← Back to Repository Root](../README.md)

# Over And Above Contracting — Austin Roofing & AI Quote Agent

High-conversion dark slate & amber-orange landing page and **AI Roof Inspection & Quote Agent** built with Next.js App Router, Tailwind CSS, Framer Motion, and `pnpm` for **Over And Above Contracting** (`Austin, TX • 4.6★ Google Rating • Est. 2021`).

## Key Features & UI Architecture

- **Asymmetric Hero & Live Austin Dispatch Zones**: Interactive ZIP shortcuts (`78704`, `78745`, `78613`, `78660`) that pre-fill the AI Roof Inspection Agent.
- **Architectural Telemetry Bar**: Animated `WatermelonStats` counters (`4.6★`, `2021`, `24hr`, `50yr`).
- **3-Service Asymmetric Bento Grid**: Interactive `SpotlightCard` modules for **Storm Damage Repair**, **Roof Replacement**, and **Gutters & Exterior**.
- **AI Roof Inspection & Quote Agent**: Synchronized mid-page console (`BorderTrail`) + mobile-safe floating bottom-right widget supporting both natural-language chat (`/api/chat`) and 3-step quick selection (**Damage Type → Roof Material → Austin Address & Time Slot**).
- **Austin Homeowner Reviews & High-Contrast Footer**: Realistic Central Texas social proof and conversion CTAs.

## Source File Index

| File | Purpose |
| :--- | :--- |
| [`src/app/page.tsx`](./src/app/page.tsx) | Server entry rendering the landing experience |
| [`src/app/layout.tsx`](./src/app/layout.tsx) | Fonts (`Plus Jakarta Sans`, `DM Sans`, `JetBrains Mono`) & metadata |
| [`src/components/home-experience.tsx`](./src/components/home-experience.tsx) | Main landing sections, service cards & reviews |
| [`src/components/roof-ai-agent.tsx`](./src/components/roof-ai-agent.tsx) | Inline AI Roof Agent console + floating bottom-right drawer |
| [`src/components/ui/spotlight-card.tsx`](./src/components/ui/spotlight-card.tsx) | Pointer-tracked spotlight & glowing border card |
| [`src/components/ui/border-trail.tsx`](./src/components/ui/border-trail.tsx) | Perimeter animated light trail |
| [`src/components/ui/glow-effect.tsx`](./src/components/ui/glow-effect.tsx) | Multi-stop animated glow backdrop |
| [`src/components/ui/watermelon-stats.tsx`](./src/components/ui/watermelon-stats.tsx) | Crosshair-framed animated metric counters |
| [`src/app/api/chat/route.ts`](./src/app/api/chat/route.ts) | Server-only Gemini extraction + deterministic parser fallback |
| [`src/app/api/book/route.ts`](./src/app/api/book/route.ts) | Inspection booking endpoint with `N8N_WEBHOOK_URL` support |

## `POST /api/book` Payload & n8n Integration

When `N8N_WEBHOOK_URL` is configured in `.env.local` (or Vercel), `/api/book` relays the following JSON payload via `POST`. Without `N8N_WEBHOOK_URL`, it returns an immediate demo booking confirmation (`OAA-2026-XXXX`).

```json
{
  "bookingCode": "OAA-2026-K5AX",
  "brand": "Over And Above Contracting",
  "city": "Austin, TX",
  "damageType": "Hail & Storm Bruising",
  "roofMaterial": "Architectural Shingles",
  "address": "2104 S Congress Ave, Austin TX 78704",
  "timeSlot": "Tomorrow 8:30 AM – 11:30 AM",
  "customerName": "Austin Homeowner",
  "phone": "Provided at inspection",
  "source": "ai-roof-agent",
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

- **Vercel Root Directory:** `demo-over-and-above`
- **Install Command:** `pnpm install`
- **Build Command:** `pnpm build`
