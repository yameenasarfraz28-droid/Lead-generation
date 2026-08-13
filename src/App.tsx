import { useState, useMemo, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Radar, TrendingUp, Filter } from "lucide-react";
import LeadCard from "./components/LeadCard";
import LeadMatchToast from "./components/LeadMatchToast";
import SelfAnalyze from "./components/SelfAnalyze";
import { seedLeads, industryLabels, type Industry } from "./lib/seedLeads";
import type { Lead } from "./lib/supabase";
import { BOOKING_URL } from "./lib/config";

type WorkingLead = Partial<Lead> & {
  company_name: string;
  location: string;
  website: string | null;
  industry: string;
};

const INDUSTRY_TABS: (Industry | "all")[] = ["all", "dental", "salon", "restaurant"];

const HERO_COPY: Record<Industry | "all", { headline: ReactNode; body: string }> = {
  all: {
    headline: <>One engine.<br />Every local business.</>,
    body: "This engine researches local businesses, scores their AI-automation opportunity, and drafts a personalized outreach message — automatically. Switch industries below, or browse all fifteen real Hannover businesses at once.",
  },
  dental: {
    headline: <>Find your next client<br />before someone else finds them.</>,
    body: "Scoring dental and medical clinics for missed-call recovery, online booking gaps, and patient-reminder automation.",
  },
  salon: {
    headline: <>Every empty chair<br />has a reason. Find it.</>,
    body: "Scoring salons and spas for no-show recovery, booking gaps, and rebooking-reminder automation.",
  },
  restaurant: {
    headline: <>Every missed call<br />is a table you lost.</>,
    body: "Scoring restaurants for reservation gaps, missed-call recovery, and order-confirmation automation.",
  },
};

export default function App() {
  const [leads, setLeads] = useState<WorkingLead[]>(seedLeads);
  const [analyzingIdx, setAnalyzingIdx] = useState<number | null>(null);
  const [industryTab, setIndustryTab] = useState<Industry | "all">("all");
  const [tierFilter, setTierFilter] = useState<string>("all");

  const analyzeLead = async (idx: number) => {
    setAnalyzingIdx(idx);
    const lead = leads[idx];
    try {
      const res = await fetch("/api/score-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: lead.company_name,
          website: lead.website,
          location: lead.location,
          industry: lead.industry,
        }),
      });
      const data = await res.json();
      if (data.error) {
        const detail = data.detail ? `: ${typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail)}` : "";
        throw new Error(`${data.error}${detail}`);
      }

      setLeads((prev) => {
        const next = [...prev];
        next[idx] = { ...next[idx], ...data };
        return next;
      });
    } catch (err) {
      console.error(err);
      alert(`Analysis failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setAnalyzingIdx(null);
    }
  };

  const industryLeads = useMemo(
    () => (industryTab === "all" ? leads : leads.filter((l) => l.industry === industryTab)),
    [leads, industryTab]
  );

  const analyzedLeads = industryLeads.filter((l) => l.score !== undefined && l.score !== null);
  const excellent = analyzedLeads.filter((l) => l.score_tier === "excellent").length;
  const good = analyzedLeads.filter((l) => l.score_tier === "good").length;

  const visibleLeads =
    tierFilter === "all" ? industryLeads : industryLeads.filter((l) => l.score_tier === tierFilter);

  const hero = HERO_COPY[industryTab];

  return (
    <div className="min-h-screen bg-ink text-paper">
      <LeadMatchToast />
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, #211F1A 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative max-w-5xl mx-auto px-6 py-16">
        {/* Hero */}
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2 text-signal font-mono text-xs uppercase tracking-widest">
              <Radar size={14} />
              AI Prospect Intelligence — Live Demo
            </div>
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 px-4 py-2 rounded-full bg-signal text-ink text-sm font-medium hover:bg-signalDim transition-colors"
            >
              Book a call
            </a>
          </div>
          <motion.h1
            key={industryTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="font-display text-4xl md:text-5xl leading-tight text-paper"
          >
            {hero.headline}
          </motion.h1>
          <motion.p
            key={industryTab + "-body"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, delay: 0.05 }}
            className="text-paper/60 mt-4 max-w-xl leading-relaxed"
          >
            {hero.body} Click <span className="text-signal">Analyze</span> on any business below.
          </motion.p>
        </motion.header>

        <SelfAnalyze />

        {/* Industry toggle */}
        <div className="flex items-center gap-2 mb-8 border-b border-line/10 pb-4">
          {INDUSTRY_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setIndustryTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                industryTab === tab
                  ? "bg-signal text-paper"
                  : "text-paper/50 hover:text-paper hover:bg-paper/5"
              }`}
            >
              {tab === "all" ? "All Industries" : industryLabels[tab]}
            </button>
          ))}
        </div>

        {/* Stats bar */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8"
        >
          <StatCard label="Total leads" value={industryLeads.length} />
          <StatCard label="Analyzed" value={analyzedLeads.length} icon={<TrendingUp size={14} />} />
          <StatCard label="Excellent" value={excellent} accent="signal" />
          <StatCard label="Good" value={good} accent="amber" />
        </motion.div>

        {/* Tier filter */}
        <div className="flex items-center gap-2 mb-6 text-sm">
          <Filter size={14} className="text-paper/40" />
          {["all", "excellent", "good", "possible", "ignore"].map((f) => (
            <button
              key={f}
              onClick={() => setTierFilter(f)}
              className={`px-3 py-1 rounded-full capitalize transition-colors ${
                tierFilter === f ? "bg-paper/10 text-paper" : "text-paper/40 hover:text-paper/70"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Lead grid */}
        <div className="space-y-4">
          {visibleLeads.map((lead) => {
            const realIdx = leads.indexOf(lead);
            return (
              <LeadCard
                key={lead.company_name}
                lead={lead}
                onAnalyze={() => analyzeLead(realIdx)}
                analyzing={analyzingIdx === realIdx}
              />
            );
          })}
        </div>

        <footer className="mt-16 pt-8 border-t border-line/10 text-paper/30 text-xs font-mono">
          Built by [Your Name] — AI Automation for Local Businesses, Hannover
        </footer>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: number;
  icon?: ReactNode;
  accent?: "signal" | "amber";
}) {
  const color = accent === "signal" ? "text-signal" : accent === "amber" ? "text-amber" : "text-paper";
  return (
    <div className="border border-line/15 rounded-xl p-4 bg-paper/[0.03]">
      <div className="flex items-center gap-1.5 text-paper/40 text-xs uppercase tracking-wide mb-1">
        {icon} {label}
      </div>
      <div className={`font-display text-2xl ${color}`}>{value}</div>
    </div>
  );
}
