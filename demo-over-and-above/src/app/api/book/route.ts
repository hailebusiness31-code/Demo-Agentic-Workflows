import { NextRequest, NextResponse } from "next/server";

type BookingRequestBody = {
  damageType?: string;
  roofMaterial?: string;
  address?: string;
  timeSlot?: string;
  customerName?: string;
  phone?: string;
  notes?: string;
  source?: string;
};

function generateBookingCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `OAA-2026-${suffix}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as BookingRequestBody;
    const damageType = body.damageType?.trim();
    const roofMaterial = body.roofMaterial?.trim();
    const address = body.address?.trim();
    const timeSlot = body.timeSlot?.trim();

    if (!damageType || !roofMaterial || !address || !timeSlot) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Missing required fields. Please provide damage type, roof material, Austin address, and inspection window.",
        },
        { status: 400 }
      );
    }

    const bookingCode = generateBookingCode();
    const payload = {
      bookingCode,
      brand: "Over And Above Contracting",
      city: "Austin, TX",
      damageType,
      roofMaterial,
      address,
      timeSlot,
      customerName: body.customerName?.trim() || "Austin Homeowner",
      phone: body.phone?.trim() || "Provided at inspection",
      notes: body.notes?.trim() || "",
      source: body.source || "ai-roof-agent",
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
              error: `n8n webhook returned status ${webhookResponse.status}`,
            },
            { status: 502 }
          );
        }

        return NextResponse.json({
          success: true,
          relayedToN8n: true,
          mode: "live",
          bookingCode,
          inspector: "Mike E. — Senior Central TX Roof Specialist",
          window: timeSlot,
          message: `Inspection ${bookingCode} synced to dispatch workflow for ${address}.`,
          booking: payload,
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
      bookingCode,
      inspector: "Mike E. — Lead Hail & Storm Inspector",
      window: timeSlot,
      message: `Free roof inspection ${bookingCode} reserved for ${address} (${timeSlot}).`,
      booking: payload,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }
}
