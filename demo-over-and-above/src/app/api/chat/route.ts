import { NextRequest, NextResponse } from "next/server";

export type RoofQuoteState = {
  damageType: string;
  roofMaterial: string;
  address: string;
  timeSlot: string;
  phone: string;
};

type ChatRequest = {
  message?: string;
  state?: Partial<RoofQuoteState>;
};

const DAMAGE_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "Hail & Storm Bruising", regex: /\b(hail|storm|wind|tornado|mưa đá|bão|gió)\b/i },
  { label: "Active Roof Leak", regex: /\b(leak|water|drip|ceiling|stain|dột|thấm|nước)\b/i },
  { label: "Missing / Lifted Shingles", regex: /\b(missing|shingle|curl|blow|rách|bay ngói|tốc)\b/i },
  { label: "Full Roof Replacement", regex: /\b(replace|old|age|20 year|new roof|thay mái|cũ)\b/i },
  { label: "Gutters & Fascia", regex: /\b(gutter|downspout|fascia|soffit|siding|máng xối)\b/i },
];

const MATERIAL_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "Architectural Shingles", regex: /\b(shingle|asphalt|comp|composition|gaf|owens)\b/i },
  { label: "Standing Seam Metal", regex: /\b(metal|steel|standing seam|galvalume|tôn|kim loại)\b/i },
  { label: "Clay / Concrete Tile", regex: /\b(tile|clay|slate|terracotta|ngói)\b/i },
  { label: "Flat / TPO Membrane", regex: /\b(flat|tpo|epdm|commercial|bằng)\b/i },
];

const SLOT_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: "Today 2:00 PM – 5:00 PM", regex: /\b(today|asap|urgent|afternoon|hôm nay|gấp|chiều)\b/i },
  { label: "Tomorrow 8:30 AM – 11:30 AM", regex: /\b(tomorrow morning|morning|8am|9am|10am|sáng mai|buổi sáng)\b/i },
  { label: "Tomorrow 1:30 PM – 4:30 PM", regex: /\b(tomorrow afternoon|tomorrow|1pm|2pm|3pm|chiều mai|ngày mai)\b/i },
  { label: "Saturday 9:00 AM – 12:00 PM", regex: /\b(weekend|sat|saturday|sunday|cuối tuần|thứ 7)\b/i },
];

function extractDeterministic(message: string, current: RoofQuoteState): {
  nextState: RoofQuoteState;
  reply: string;
} {
  const nextState: RoofQuoteState = { ...current };

  for (const item of DAMAGE_PATTERNS) {
    if (item.regex.test(message)) {
      nextState.damageType = item.label;
      break;
    }
  }

  for (const item of MATERIAL_PATTERNS) {
    if (item.regex.test(message)) {
      nextState.roofMaterial = item.label;
      break;
    }
  }

  for (const item of SLOT_PATTERNS) {
    if (item.regex.test(message)) {
      nextState.timeSlot = item.label;
      break;
    }
  }

  const phoneMatch = message.match(/(\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/);
  if (phoneMatch) {
    nextState.phone = phoneMatch[1].trim();
  }

  const addressMatch = message.match(
    /(\d{2,6}\s+[A-Za-z0-9\s.'-]+(?:St|Street|Ave|Avenue|Rd|Road|Ln|Lane|Dr|Drive|Blvd|Way|Ct|Circle|Loop|Pkwy|Austin|Cedar Park|Round Rock|Pflugerville|TX|78\d{3})[A-Za-z0-9\s,.-]*)/i
  );
  if (addressMatch) {
    nextState.address = addressMatch[1].trim();
  } else if (/\b78\d{3}\b/.test(message) && !nextState.address) {
    const zip = message.match(/\b78\d{3}\b/)?.[0] ?? "78704";
    nextState.address = `Austin, TX ${zip}`;
  }

  const missing: string[] = [];
  if (!nextState.damageType) missing.push("damage or service concern");
  if (!nextState.roofMaterial) missing.push("current roof material");
  if (!nextState.address) missing.push("Austin street address or ZIP");
  if (!nextState.timeSlot) missing.push("preferred inspection window");

  let reply = "";
  if (missing.length === 0) {
    reply =
      `Your inspection dossier is complete: ${nextState.damageType} on ${nextState.roofMaterial} at ${nextState.address} (${nextState.timeSlot}). Click "Confirm Free Inspection" to lock your spot with Mike E.`;
  } else {
    reply = `Got it. Next, please share your ${missing.join(" and ")} so I can finalize your free drone & ladder inspection.`;
  }

  return { nextState, reply };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ChatRequest;
    const message = body.message?.trim() ?? "";

    const current: RoofQuoteState = {
      damageType: body.state?.damageType ?? "",
      roofMaterial: body.state?.roofMaterial ?? "",
      address: body.state?.address ?? "",
      timeSlot: body.state?.timeSlot ?? "",
      phone: body.state?.phone ?? "",
    };

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const fallback = extractDeterministic(message, current);
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json({
        reply: fallback.reply,
        extracted: fallback.nextState,
        engine: "deterministic",
      });
    }

    try {
      const prompt = [
        "You are the AI Roof Inspection & Quote Agent for Over And Above Contracting in Austin, TX (Est. 2021, 4.6-star Google rating).",
        "Extract any mentioned roofing inspection fields from the user message and merge with current state.",
        `Current state JSON: ${JSON.stringify(current)}`,
        `User message: ${JSON.stringify(message)}`,
        'Respond strictly as compact JSON with keys: {"reply": string, "damageType": string, "roofMaterial": string, "address": string, "timeSlot": string, "phone": string}. Keep reply under 45 words, helpful, concrete, no markdown.',
      ].join("\n");

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
          apiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.2,
              maxOutputTokens: 240,
            },
          }),
          signal: AbortSignal.timeout(4500),
        }
      );

      if (geminiRes.ok) {
        const data = (await geminiRes.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]) as Partial<RoofQuoteState> & {
            reply?: string;
          };
          return NextResponse.json({
            reply: parsed.reply?.trim() || fallback.reply,
            extracted: {
              damageType: parsed.damageType || fallback.nextState.damageType,
              roofMaterial: parsed.roofMaterial || fallback.nextState.roofMaterial,
              address: parsed.address || fallback.nextState.address,
              timeSlot: parsed.timeSlot || fallback.nextState.timeSlot,
              phone: parsed.phone || fallback.nextState.phone,
            },
            engine: "gemini",
          });
        }
      }
    } catch {
      // Fall back cleanly to deterministic extraction
    }

    return NextResponse.json({
      reply: fallback.reply,
      extracted: fallback.nextState,
      engine: "deterministic-fallback",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process chat request." },
      { status: 400 }
    );
  }
}
