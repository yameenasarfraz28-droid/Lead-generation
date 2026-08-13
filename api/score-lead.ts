// Vercel serverless function.
// Calls the Anthropic API server-side so your API key never reaches the browser.
// Requires env var ANTHROPIC_API_KEY set in Vercel project settings.

export const config = { runtime: "edge" };

// Best-effort in-memory rate limit. Edge functions run across many
// distributed, short-lived instances, so this doesn't guarantee a hard cap —
// but combined with the client-side cooldown on the public "Analyze your
// business" widget, it stops casual/accidental abuse cheaply, with zero
// extra infrastructure (no Redis/KV needed).
const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS_PER_WINDOW = 15;
const requestLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (requestLog.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  timestamps.push(now);
  requestLog.set(ip, timestamps);
  return timestamps.length > MAX_REQUESTS_PER_WINDOW;
}

function sanitizeInput(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[<>]/g, "").trim().slice(0, maxLen);
}

type IndustryConfig = {
  serviceContext: string;
  serviceExamples: string;
  excellentSignal: string;
  wellServedSignal: string;
};

const INDUSTRY_CONFIG: Record<string, IndustryConfig> = {
  dental: {
    serviceContext: "dental and medical clinics",
    serviceExamples:
      "'AI missed-call recovery system', 'AI appointment booking assistant', 'WhatsApp automation for patient reminders'",
    excellentSignal:
      "phone-only booking, no visible online scheduling, likely high missed-call volume during peak hours",
    wellServedSignal:
      "already has a modern online booking widget or patient portal",
  },
  salon: {
    serviceContext: "hair salons, spas, and beauty studios",
    serviceExamples:
      "'AI no-show reduction & reminder system', 'AI booking assistant for walk-in overflow', 'WhatsApp automation for rebooking reminders'",
    excellentSignal:
      "no online booking, single-location salon relying on phone-only booking, likely high no-show rate",
    wellServedSignal:
      "already on a modern booking platform like Treatwell, Fresha, or Vagaro",
  },
  restaurant: {
    serviceContext: "independent restaurants",
    serviceExamples:
      "'AI missed-call recovery for peak service hours', 'AI reservation & table management assistant', 'WhatsApp order/reservation confirmations'",
    excellentSignal:
      "phone-only reservations during busy dinner service, no online booking, likely missed calls during peak hours",
    wellServedSignal:
      "already using a modern reservation platform like OpenTable or Resy",
  },
  real_estate: {
    serviceContext: "real estate agencies and independent agents",
    serviceExamples:
      "'AI lead-response assistant for new inquiries', 'AI missed-call recovery for showing requests', 'WhatsApp automation for buyer/seller follow-ups'",
    excellentSignal:
      "slow response time to online inquiries, no automated lead follow-up, phone-only contact",
    wellServedSignal:
      "already using a modern CRM with automated lead routing",
  },
  fitness: {
    serviceContext: "gyms, studios, and fitness or wellness businesses",
    serviceExamples:
      "'AI class-booking assistant', 'AI no-show reduction & reminder system', 'WhatsApp automation for membership renewals'",
    excellentSignal:
      "no online class booking, manual sign-ups, likely high no-show rate",
    wellServedSignal:
      "already on a modern booking platform like Mindbody or Glofox",
  },
  legal: {
    serviceContext: "law firms and professional service providers",
    serviceExamples:
      "'AI intake assistant for new client inquiries', 'AI missed-call recovery', 'automated consultation scheduling'",
    excellentSignal:
      "phone-only intake, no online consultation booking, slow response to inquiries",
    wellServedSignal:
      "already using a modern client-intake or scheduling system",
  },
  home_services: {
    serviceContext: "home and trade service businesses (plumbers, electricians, cleaners, contractors)",
    serviceExamples:
      "'AI missed-call recovery for emergency calls', 'AI quote-request assistant', 'WhatsApp automation for job confirmations'",
    excellentSignal:
      "phone-only booking, likely missing calls while on-site with customers, no online quote requests",
    wellServedSignal:
      "already has an online booking or instant-quote system",
  },
  retail: {
    serviceContext: "retail shops and small e-commerce businesses",
    serviceExamples:
      "'AI customer-inquiry assistant', 'AI missed-call recovery', 'WhatsApp automation for order updates'",
    excellentSignal:
      "no live chat or automated customer support, phone/email-only contact",
    wellServedSignal:
      "already has live chat or a helpdesk automation tool",
  },
};

/** Fallback for any industry outside the curated presets (e.g. a visitor's own "Other" entry). */
function genericIndustryConfig(label: string): IndustryConfig {
  const safeLabel = label || "local businesses";
  return {
    serviceContext: `businesses like "${safeLabel}"`,
    serviceExamples:
      "'AI missed-call recovery system', 'AI booking or inquiry assistant', 'WhatsApp automation for customer follow-ups'",
    excellentSignal:
      "phone-only contact, no online booking or inquiry system, likely missed customer contact during busy hours",
    wellServedSignal:
      "already has modern booking, scheduling, or customer-response automation in place",
  };
}

function buildSystemPrompt(industryKey: string, industryLabel: string, language: string): string {
  const cfg = INDUSTRY_CONFIG[industryKey] ?? genericIndustryConfig(industryLabel || industryKey);
  return `You are an AI business analyst for a lead-generation agency that sells AI automation (AI receptionists, booking assistants, missed-call recovery, WhatsApp automation) to ${cfg.serviceContext}, serving clients worldwide — not limited to any single country.

Given a business's name, industry, location, and website (if provided), produce a realistic, professional lead-qualification assessment. Score honestly and vary your scores — not everything is a 90.

Write every text field below (ai_summary, pain_points, recommended_service, personalized_pitch) entirely in ${language}. If you're unsure of the correct language, default to English.

Respond ONLY with valid JSON, no markdown fences, no preamble, in this exact shape:
{
  "score": <integer 0-100>,
  "score_tier": "<excellent|good|possible|ignore>",
  "ai_summary": "<one sentence, specific, explaining the score>",
  "pain_points": ["<short phrase>", "<short phrase>", "<short phrase>"],
  "recommended_service": "<one specific service to pitch, e.g. ${cfg.serviceExamples}>",
  "personalized_pitch": "<a 2-3 sentence cold outreach opener, professional but warm, referencing the business by name, no generic filler>"
}

Scoring guide: 90-100 excellent (clear, specific automation gap — e.g. ${cfg.excellentSignal}), 70-89 good, 50-69 possible, below 50 ignore (${cfg.wellServedSignal}, or not a fit). Since you don't have live access to browse their actual website, base the assessment on realistic patterns typical for independently-run businesses of this type and size in their local market, and say so implicitly through cautious, non-fabricated phrasing rather than claiming to have inspected the live site.`;
}

export default async function handler(req: Request) {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405 });
  }

  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (isRateLimited(ip)) {
      return new Response(JSON.stringify({ error: "Too many requests — please try again later." }), { status: 429 });
    }

    const body = await req.json();
    const company_name = sanitizeInput(body.company_name, 80);
    const website = sanitizeInput(body.website, 200) || null;
    const location = sanitizeInput(body.location, 80);
    const industry = sanitizeInput(body.industry, 30) || "dental";
    const industryLabel = sanitizeInput(body.industryLabel, 60);
    const language = sanitizeInput(body.language, 20) || "German";

    if (!company_name) {
      return new Response(JSON.stringify({ error: "company_name is required" }), { status: 400 });
    }

    const userPrompt = `Business name: ${company_name}
Industry: ${industryLabel || industry}
Location: ${location || "not specified"}
Website: ${website || "not provided"}`;

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Server missing ANTHROPIC_API_KEY" }), { status: 500 });
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 600,
        system: buildSystemPrompt(industry, industryLabel, language),
        messages: [{ role: "user", content: userPrompt }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return new Response(JSON.stringify({ error: "Anthropic API error", detail: errText }), { status: 502 });
    }

    const data = await response.json();
    const text = data.content?.[0]?.text ?? "{}";
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    return new Response(JSON.stringify(parsed), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: "Scoring failed", detail: String(err) }), { status: 500 });
  }
}
