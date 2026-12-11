import { NextRequest, NextResponse } from "next/server";

export type DispatchState = {
  stream: "Residential HVAC" | "Commercial Refrigeration";
  urgency: string;
  symptoms: string;
  address: string;
  phone: string;
};

type ChatRequest = {
  message?: string;
  state?: Partial<DispatchState>;
};

function extractDeterministic(message: string, current: DispatchState): {
  nextState: DispatchState;
  reply: string;
} {
  const nextState: DispatchState = { ...current };

  if (/\b(walk-in|cooler|freezer|ice machine|refrigeration|kitchen|restaurant|bar|spoilage|tủ lạnh|kho lạnh)\b/i.test(message)) {
    nextState.stream = "Commercial Refrigeration";
  } else if (/\b(home|house|ac|a\/c|thermostat|attic|heat pump|furnace|nhà|điều hòa|máy lạnh)\b/i.test(message)) {
    nextState.stream = "Residential HVAC";
  }

  if (/\b(walk-in|freezer|spoilage|above 41|warming|alarm|tủ đông|hư tủ)\b/i.test(message)) {
    nextState.urgency = "P1 Commercial Cooler/Freezer Crisis";
  } else if (/\b(dead|not cooling|no cool|hot|100|stopped|breaker|ngừng chạy|không mát|nóng)\b/i.test(message)) {
    nextState.urgency = "P1 Residential A/C Down (No Cool)";
  } else if (/\b(weak|ice|noise|leak|frozen coil|yếu|đóng tuyết|kêu|rò nước)\b/i.test(message)) {
    nextState.urgency = "P2 Weak Cooling / Ice Machine Fault";
  }

  const symptomSnippets: string[] = [];
  if (/\b(warm air|not cooling|no cool|temp rising|85|90|hot|không mát|nóng)\b/i.test(message)) {
    symptomSnippets.push("Warm air / rising box temperature");
  }
  if (/\b(frozen|ice|frost|coil|đóng băng|tuyết)\b/i.test(message)) {
    symptomSnippets.push("Frozen evaporator coil / icing");
  }
  if (/\b(compressor|clicking|buzzing|tripping|breaker|fan|quạt|block)\b/i.test(message)) {
    symptomSnippets.push("Compressor / fan not starting");
  }
  if (/\b(water|leak|drain|condensate|pan|chảy nước)\b/i.test(message)) {
    symptomSnippets.push("Condensate drain leak");
  }
  if (symptomSnippets.length > 0) {
    nextState.symptoms = symptomSnippets.join(" + ");
  } else if (!nextState.symptoms && message.length > 10) {
    nextState.symptoms = message.slice(0, 90);
  }

  const phoneMatch = message.match(/(\+?1?[-.\s]?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})/);
  if (phoneMatch) {
    nextState.phone = phoneMatch[1].trim();
  }

  const addressMatch = message.match(
    /(\d{2,6}\s+[A-Za-z0-9\s.'-]+(?:St|Street|Ave|Avenue|Rd|Road|Ln|Lane|Dr|Drive|Blvd|Way|Ct|Pkwy|Loop|Austin|Congress|Lamar|Burnet|Round Rock|TX|78\d{3})[A-Za-z0-9\s,.-]*)/i
  );
  if (addressMatch) {
    nextState.address = addressMatch[1].trim();
  } else if (/\b78\d{3}\b/.test(message) && !nextState.address) {
    const zip = message.match(/\b78\d{3}\b/)?.[0] ?? "78701";
    nextState.address = `Austin, TX ${zip}`;
  }

  const missing: string[] = [];
  if (!nextState.urgency) missing.push("emergency urgency level");
  if (!nextState.symptoms) missing.push("equipment symptoms");
  if (!nextState.address) missing.push("Austin street address");
  if (!nextState.phone) missing.push("callback phone number");

  let reply = "";
  if (missing.length === 0) {
    reply =
      `Dispatch ticket ready (${nextState.stream} • ${nextState.urgency}) for ${nextState.address}. Hit "Dispatch 24/7 Technician" to send our nearest Austin unit and text ${nextState.phone}.`;
  } else {
    reply = `Logged for ${nextState.stream}. Please share your ${missing.join(", ")} so I can assign an Austin unit immediately.`;
  }

  return { nextState, reply };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ChatRequest;
    const message = body.message?.trim() ?? "";

    const current: DispatchState = {
      stream:
        body.state?.stream === "Commercial Refrigeration"
          ? "Commercial Refrigeration"
          : "Residential HVAC",
      urgency: body.state?.urgency ?? "",
      symptoms: body.state?.symptoms ?? "",
      address: body.state?.address ?? "",
      phone: body.state?.phone ?? "",
    };

    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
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
        "You are the 24/7 AI Emergency Dispatch Agent for O2 Kool Refrigeration & A/C in Austin, TX (Est. 2015).",
        "Extract HVAC or Commercial Refrigeration dispatch fields from the message and merge with current state.",
        `Current state JSON: ${JSON.stringify(current)}`,
        `User message: ${JSON.stringify(message)}`,
        'Respond strictly as compact JSON: {"reply": string, "stream": "Residential HVAC" | "Commercial Refrigeration", "urgency": string, "symptoms": string, "address": string, "phone": string}. Keep reply under 45 words, direct and calm.',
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
          const parsed = JSON.parse(jsonMatch[0]) as Partial<DispatchState> & {
            reply?: string;
          };
          return NextResponse.json({
            reply: parsed.reply?.trim() || fallback.reply,
            extracted: {
              stream:
                parsed.stream === "Commercial Refrigeration" ||
                parsed.stream === "Residential HVAC"
                  ? parsed.stream
                  : fallback.nextState.stream,
              urgency: parsed.urgency || fallback.nextState.urgency,
              symptoms: parsed.symptoms || fallback.nextState.symptoms,
              address: parsed.address || fallback.nextState.address,
              phone: parsed.phone || fallback.nextState.phone,
            },
            engine: "gemini",
          });
        }
      }
    } catch {
      // Deterministic fallback
    }

    return NextResponse.json({
      reply: fallback.reply,
      extracted: fallback.nextState,
      engine: "deterministic-fallback",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to process dispatch chat." },
      { status: 400 }
    );
  }
}
