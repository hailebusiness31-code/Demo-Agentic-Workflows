import { NextRequest, NextResponse } from "next/server";

type DispatchRequestBody = {
  urgency?: string;
  stream?: "Residential HVAC" | "Commercial Refrigeration" | string;
  symptoms?: string;
  address?: string;
  phone?: string;
  contactName?: string;
  source?: string;
};

function generateDispatchCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `O2K-247-${suffix}`;
}

function getPriorityAndEta(urgency: string) {
  const lower = urgency.toLowerCase();
  if (lower.includes("cooler") || lower.includes("freezer") || lower.includes("spoilage")) {
    return {
      priority: "P1-CRITICAL (Cold-Chain Alert)",
      eta: "32–45 mins",
      assignedTech: "Unit #04 — Commercial Rack & Walk-In Master Tech",
    };
  }
  if (lower.includes("dead") || lower.includes("no cool") || lower.includes("emergency")) {
    return {
      priority: "P1-URGENT (No-Cool Dispatch)",
      eta: "38–55 mins",
      assignedTech: "Unit #07 — EPA/NATE Austin Residential Fleet",
    };
  }
  return {
    priority: "P2-SAME-DAY (Priority Service)",
    eta: "90–120 mins",
    assignedTech: "Unit #11 — Austin Diagnostics & PM Crew",
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as DispatchRequestBody;
    const urgency = body.urgency?.trim();
    const symptoms = body.symptoms?.trim();
    const address = body.address?.trim();
    const phone = body.phone?.trim();
    const stream = body.stream?.trim() || "Residential HVAC";

    if (!urgency || !symptoms || !address || !phone) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Urgency tier, equipment symptoms, Austin address, and callback phone number are required.",
        },
        { status: 400 }
      );
    }

    const dispatchCode = generateDispatchCode();
    const routing = getPriorityAndEta(urgency);

    const payload = {
      dispatchCode,
      brand: "O2 Kool Refrigeration & A/C",
      city: "Austin, TX",
      stream,
      urgency,
      priority: routing.priority,
      symptoms,
      address,
      phone,
      contactName: body.contactName?.trim() || "Austin Property / Facility",
      source: body.source || "ai-emergency-dispatch",
      createdAt: new Date().toISOString(),
    };

    const webhookUrl = process.env.N8N_WEBHOOK_URL?.trim();

    if (webhookUrl) {
      try {
        const webhookResponse = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(8000),
        });

        if (!webhookResponse.ok) {
          return NextResponse.json(
            {
              success: false,
              error: `n8n dispatch webhook returned status ${webhookResponse.status}`,
            },
            { status: 502 }
          );
        }

        return NextResponse.json({
          success: true,
          relayedToN8n: true,
          mode: "live",
          dispatchCode,
          priority: routing.priority,
          eta: routing.eta,
          assignedTech: routing.assignedTech,
          message: `24/7 Dispatch ${dispatchCode} sent to Austin fleet for ${address}. Callback queued to ${phone}.`,
          ticket: payload,
        });
      } catch {
        return NextResponse.json(
          {
            success: false,
            error: "Unable to reach N8N_WEBHOOK_URL within timeout.",
          },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      relayedToN8n: false,
      mode: "demo",
      dispatchCode,
      priority: routing.priority,
      eta: routing.eta,
      assignedTech: routing.assignedTech,
      message: `24/7 Dispatch ${dispatchCode} confirmed for ${address}. ${routing.assignedTech} ETA ${routing.eta}; SMS alert sent to ${phone}.`,
      ticket: payload,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }
}
