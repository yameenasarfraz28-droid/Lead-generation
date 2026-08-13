import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";
import ScoreBadge from "./ScoreBadge";
import { detectVisitorLanguage } from "../lib/locale";
import { BOOKING_URL } from "../lib/config";

type Result = {
  score: number;
  score_tier: "excellent" | "good" | "possible" | "ignore";
  ai_summary: string;
  pain_points: string[];
  recommended_service: string;
  personalized_pitch: string;
};

// Change 4: broader, more professional industry list, plus a free-text "Other".
type IndustryOption =
  | "dental"
  | "salon"
  | "restaurant"
  | "real_estate"
  | "fitness"
  | "legal"
  | "home_services"
  | "retail"
  | "other";

const INDUSTRY_OPTIONS: { value: IndustryOption; label: string }[] = [
  { value: "dental", label: "Dental & Medical" },
  { value: "salon", label: "Salon & Spa" },
  { value: "restaurant", label: "Restaurant & Café" },
  { value: "real_estate", label: "Real Estate" },
  { value: "fitness", label: "Fitness & Wellness" },
  { value: "legal", label: "Legal & Professional Services" },
  { value: "home_services", label: "Home & Trade Services" },
  { value: "retail", label: "Retail & E-commerce" },
  { value: "other", label: "Other" },
];

// Change 1 + 2: one free analysis per visitor, ever — no cooldown timer, just a
// permanent flag once they've used it. (Client-side only, so it resets if
// someone clears their browser storage — fine for a portfolio demo.)
const USED_KEY = "selfAnalyzeUsedOnce";

export default function SelfAnalyze() {
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState<IndustryOption>("dental");
  const [customIndustry, setCustomIndustry] = useState("");
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [usedOnce, setUsedOnce] = useState(false);

  useEffect(() => {
    setUsedOnce(localStorage.getItem(USED_KEY) === "1");
  }, []);

  const needsCustomLabel = industry === "other";
  const canSubmit =
    !loading && !usedOnce && companyName.trim() && (!needsCustomLabel || customIndustry.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const preset = INDUSTRY_OPTIONS.find((o) => o.value === industry);
    const industryLabel = needsCustomLabel ? customIndustry.trim().slice(0, 60) : preset?.label ?? "";

    try {
      const res = await fetch("/api/score-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: companyName.trim().slice(0, 80),
          website: null,
          location: city.trim().slice(0, 80),
          industry,
          industryLabel,
          language: detectVisitorLanguage(),
        }),
      });
      const data = await res.json();
      if (data.error) {
        const detail = data.detail ? `: ${typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail)}` : "";
        throw new Error(`${data.error}${detail}`);
      }

      setResult(data);
      localStorage.setItem(USED_KEY, "1");
      setUsedOnce(true);
    } catch (err) {
      console.error(err);
      setError(`Analysis failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="mb-10 border border-line rounded-2xl p-6 bg-[#FFFDF5]"
    >
      <div className="flex items-center gap-2 text-signal mb-1 font-mono text-xs uppercase tracking-widest">
        <Sparkles size={13} />
        See it work on your own business
      </div>
      <h2 className="font-display text-xl text-paper mb-1">Analyze my business, free</h2>
      <p className="text-xs text-paper/40 mb-4">One free analysis per visitor — give it a try with your own business.</p>

      <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[1.3fr_1fr_1fr_auto]">
        <input
          value={companyName}
          onChange={(e) => setCompanyName(e.target.value)}
          placeholder="Your business name"
          maxLength={80}
          required
          disabled={usedOnce}
          className="px-3 py-2 rounded-lg border border-line bg-transparent text-sm text-paper placeholder:text-paper/40 focus:outline-none focus:border-signal disabled:opacity-50"
        />
        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value as IndustryOption)}
          disabled={usedOnce}
          className="px-3 py-2 rounded-lg border border-line bg-transparent text-sm text-paper focus:outline-none focus:border-signal disabled:opacity-50"
        >
          {INDUSTRY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <input
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="City (optional)"
          maxLength={80}
          disabled={usedOnce}
          className="px-3 py-2 rounded-lg border border-line bg-transparent text-sm text-paper placeholder:text-paper/40 focus:outline-none focus:border-signal disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={!canSubmit}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-signal text-ink text-sm font-medium hover:bg-signalDim transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {loading ? "Analyzing…" : usedOnce ? "Already used" : "Analyze"}
        </button>

        {needsCustomLabel && (
          <input
            value={customIndustry}
            onChange={(e) => setCustomIndustry(e.target.value)}
            placeholder="What kind of business? (e.g. Food truck, Pet grooming...)"
            maxLength={60}
            required
            disabled={usedOnce}
            className="sm:col-span-4 px-3 py-2 rounded-lg border border-line bg-transparent text-sm text-paper placeholder:text-paper/40 focus:outline-none focus:border-signal disabled:opacity-50"
          />
        )}
      </form>

      {error && <p className="text-sm text-red mt-3">{error}</p>}

      {usedOnce && !result && !loading && (
        <p className="text-sm text-paper/60 mt-4">
          You've already used your free analysis on this browser. Want the real thing running for your business?{" "}
          <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="text-signal font-medium hover:underline">
            Book a call.
          </a>
        </p>
      )}

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-5 pt-5 border-t border-line/60 space-y-4"
          >
            <ScoreBadge tier={result.score_tier} score={result.score} />
            <p className="text-sm text-paper/80 leading-relaxed">{result.ai_summary}</p>
            <p className="text-xs text-paper/35 italic">
              This is a pattern-based estimate, not a live audit — a full engagement includes an actual site review.
            </p>

            {result.pain_points?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {result.pain_points.map((p, i) => (
                  <span
                    key={i}
                    className="text-xs font-mono px-2.5 py-1 rounded-md bg-paper/5 border border-line/40 text-paper/60"
                  >
                    {p}
                  </span>
                ))}
              </div>
            )}

            {result.recommended_service && (
              <div className="text-sm">
                <span className="text-paper/40 uppercase tracking-wide text-xs">Recommended service</span>
                <p className="text-signal font-medium mt-0.5">{result.recommended_service}</p>
              </div>
            )}

            {result.personalized_pitch && (
              <div className="bg-paper/5 border border-line/40 rounded-xl p-4">
                <span className="text-paper/40 uppercase tracking-wide text-xs">Personalized pitch</span>
                <p className="text-sm text-paper/90 mt-1.5 leading-relaxed italic">"{result.personalized_pitch}"</p>
              </div>
            )}

            <p className="text-sm text-paper/70">
              Want this running for your business, live?{" "}
              <a href={BOOKING_URL} target="_blank" rel="noopener noreferrer" className="text-signal font-medium hover:underline">
                Book a call.
              </a>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
