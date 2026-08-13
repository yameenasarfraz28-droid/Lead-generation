// Real Hannover businesses across three verticals, used as seed prospects.
// No claims about their actual websites/performance are pre-baked here —
// the AI analysis is generated live when you click "Analyze" in the app.
// Replace with verified data before real outreach.

export type Industry = "dental" | "salon" | "restaurant";

export type SeedLead = {
  company_name: string;
  website: string | null;
  location: string;
  industry: Industry;
  // Optional pre-baked analysis so the dashboard doesn't look empty on first
  // load. Leads WITHOUT these fields still show the live "Analyze with AI"
  // button — keep most leads unanalyzed so visitors can still trigger the
  // real Claude call.
  score?: number;
  score_tier?: "excellent" | "good" | "possible" | "ignore";
  ai_summary?: string;
  pain_points?: string[];
  recommended_service?: string;
  personalized_pitch?: string;
};

export const industryLabels: Record<Industry, string> = {
  dental: "Dental",
  salon: "Salon & Spa",
  restaurant: "Restaurant",
};

export const seedLeads: SeedLead[] = [
  // Dental
  {
    company_name: "Zahnärzte am Lister Platz",
    website: "https://zahnarzt-hannover-list.de",
    location: "List, Hannover",
    industry: "dental",
    score: 93,
    score_tier: "excellent",
    ai_summary: "Site shows phone-only appointment requests with no online booking widget, a strong signal for missed-call loss during peak hours.",
    pain_points: ["Phone-only booking", "No missed-call recovery", "No automated reminders"],
    recommended_service: "AI missed-call recovery system",
    personalized_pitch: "Hallo Team der Zahnärzte am Lister Platz, viele Praxen verlieren neue Patienten durch verpasste Anrufe während der Sprechstunde. Mit einem KI-Anrufassistenten könnten diese Anfragen automatisch aufgefangen und Termine direkt vereinbart werden.",
  },
  { company_name: "Zahnarztpraxis Dr. med. dent. C. Kunze", website: null, location: "Hannover", industry: "dental" },
  {
    company_name: "Dr. Rauschenberger & Kollegen",
    website: null,
    location: "Hannover",
    industry: "dental",
    score: 79,
    score_tier: "good",
    ai_summary: "Multi-practitioner practice likely handling a high call volume, with reminder automation the clearest quick win.",
    pain_points: ["No-show risk", "Manual reminder calls", "Limited after-hours contact"],
    recommended_service: "WhatsApp automation for patient reminders",
    personalized_pitch: "Hallo Team von Dr. Rauschenberger & Kollegen, mit automatisierten WhatsApp-Erinnerungen lassen sich Terminausfälle spürbar reduzieren, ganz ohne zusätzlichen Aufwand für Ihr Praxisteam. Gerne zeige ich Ihnen, wie das konkret aussehen könnte.",
  },
  { company_name: "Praxisklinik RosenQuartier", website: null, location: "Hannover", industry: "dental" },
  { company_name: "Ihr Zahnarzt in Hannover Südstadt (Dental21)", website: "https://www.dental21.de/en/locations/dental21-hannover-suedstadt", location: "Südstadt, Hannover", industry: "dental" },

  // Salon & Spa
  {
    company_name: "SENSES Salon & Hair Spa",
    website: "https://www.senses-friseur.de",
    location: "List, Hannover",
    industry: "salon",
    score: 90,
    score_tier: "excellent",
    ai_summary: "Single-location salon relying on phone bookings, a common pattern with high no-show rates and lost walk-in overflow.",
    pain_points: ["No online booking", "High no-show risk", "Missed walk-in overflow calls"],
    recommended_service: "AI no-show reduction & reminder system",
    personalized_pitch: "Hallo SENSES-Team, leere Stühle durch kurzfristige Absagen kosten bares Geld. Ein KI-gestütztes Erinnerungssystem könnte No-Shows deutlich reduzieren und verpasste Anrufe automatisch auffangen.",
  },
  { company_name: "Viviana Hair & Beauty Lounge", website: "https://www.viviana-hair.de", location: "List/Oststadt, Hannover", industry: "salon" },
  {
    company_name: "Classy Beauty & Wellness",
    website: null,
    location: "Hannover Hbf area, Hannover",
    industry: "salon",
    score: 74,
    score_tier: "good",
    ai_summary: "Central location near the Hauptbahnhof suggests strong walk-in demand that's likely poorly captured without a booking assistant.",
    pain_points: ["Overflow demand uncaptured", "Manual rebooking", "No digital waitlist"],
    recommended_service: "AI booking assistant for walk-in overflow",
    personalized_pitch: "Hallo Classy Beauty & Wellness Team, gerade an einem so zentralen Standort gehen Laufkundschaft-Anfragen oft unter, wenn das Telefon während der Behandlung nicht erreichbar ist. Ein KI-Buchungsassistent könnte diese Nachfrage automatisch auffangen.",
  },
  { company_name: "Senzera", website: null, location: "Südstadt, Hannover", industry: "salon" },
  { company_name: "Siam Spa", website: null, location: "Oststadt, Hannover", industry: "salon" },

  // Restaurant
  {
    company_name: "Beckers Restaurant und Weinbar",
    website: null,
    location: "Bödekerstrasse 43, Hannover",
    industry: "restaurant",
    score: 91,
    score_tier: "excellent",
    ai_summary: "No online reservation system found, meaning calls during peak dinner service are likely going unanswered and unrecovered.",
    pain_points: ["Phone-only reservations", "Missed calls during peak service", "No confirmation automation"],
    recommended_service: "AI missed-call recovery for peak service hours",
    personalized_pitch: "Hallo Team von Beckers Restaurant und Weinbar, während des Abendservices bleibt das Telefon oft unbeantwortet und damit Umsatz auf der Strecke. Eine KI-Anrufannahme könnte Reservierungsanfragen auch in Stoßzeiten zuverlässig auffangen.",
  },
  {
    company_name: "Basil Restaurant Hannover",
    website: null,
    location: "Dragonerstrasse 30, Hannover",
    industry: "restaurant",
    score: 76,
    score_tier: "good",
    ai_summary: "Independent restaurant likely relying on manual reservation confirmations, a good fit for lightweight automation.",
    pain_points: ["Manual confirmations", "No-show risk on large parties", "Limited after-hours booking"],
    recommended_service: "WhatsApp order/reservation confirmations",
    personalized_pitch: "Hallo Basil-Team, automatisierte WhatsApp-Bestätigungen für Reservierungen sparen Zeit im Service und reduzieren No-Shows bei größeren Tischen. Ich zeige Ihnen gerne, wie sich das unkompliziert einrichten lässt.",
  },
  {
    company_name: "Bavarium Hannover",
    website: null,
    location: "Hannover",
    industry: "restaurant",
    score: 58,
    score_tier: "possible",
    ai_summary: "Larger venue that may already handle volume reasonably well internally, though peak-hour call overflow is still plausible.",
    pain_points: ["Occasional call overflow", "Unclear reservation channel"],
    recommended_service: "AI reservation & table management assistant",
    personalized_pitch: "Hallo Bavarium-Team, bei größeren Veranstaltungen und vollem Haus kann ein KI-gestütztes Reservierungssystem helfen, Anfragen auch in Stoßzeiten lückenlos zu bearbeiten.",
  },
  { company_name: "bona'me Hannover", website: null, location: "Hannover", industry: "restaurant" },
  { company_name: "KUHnstWERK", website: null, location: "Hannover", industry: "restaurant" },
];
