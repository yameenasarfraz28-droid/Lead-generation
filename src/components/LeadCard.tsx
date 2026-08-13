import { motion } from "framer-motion";
import { Globe, MapPin, Sparkles, Copy, Check } from "lucide-react";
import { useState } from "react";
import ScoreBadge from "./ScoreBadge";
import type { Lead } from "../lib/supabase";

type Props = {
  lead: Partial<Lead> & { company_name: string; location: string; website: string | null; industry: string };
  onAnalyze: () => void;
  analyzing: boolean;
};

export default function LeadCard({ lead, onAnalyze, analyzing }: Props) {
  const [copied, setCopied] = useState(false);
  const analyzed = lead.score !== undefined && lead.score !== null;

  const copyPitch = () => {
    if (!lead.personalized_pitch) return;
    navigator.clipboard.writeText(lead.personalized_pitch);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="border border-line/60 rounded-2xl p-6 bg-[#FFFDF5] backdrop-blur-sm hover:border-line transition-colors"
    >
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h3 className="font-display text-xl text-paper">{lead.company_name}</h3>
          <div className="flex items-center gap-4 mt-1.5 text-sm text-paper/50">
            <span className="flex items-center gap-1.5">
              <MapPin size={13} /> {lead.location}
            </span>
            {lead.website && (
              <a
                href={lead.website}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 hover:text-signal transition-colors"
              >
                <Globe size={13} /> Website
              </a>
            )}
          </div>
        </div>

        {analyzed ? (
          <ScoreBadge tier={lead.score_tier!} score={lead.score!} />
        ) : (
          <button
            onClick={onAnalyze}
            disabled={analyzing}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-signal text-paper text-sm font-medium hover:bg-signalDim transition-colors disabled:opacity-50 disabled:cursor-wait"
          >
            <Sparkles size={14} className={analyzing ? "animate-pulse" : ""} />
            {analyzing ? "Analyzing…" : "Analyze with AI"}
          </button>
        )}
      </div>

      {analyzed && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.3 }}
          className="mt-5 space-y-4"
        >
          <p className="text-sm text-paper/80 leading-relaxed">{lead.ai_summary}</p>
          <p className="text-xs text-paper/35 italic">
            This is a pattern-based estimate, not a live audit — a full engagement includes an actual site review.
          </p>

          {lead.pain_points && lead.pain_points.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {lead.pain_points.map((p, i) => (
                <span
                  key={i}
                  className="text-xs font-mono px-2.5 py-1 rounded-md bg-paper/5 border border-line/20 text-paper/60"
                >
                  {p}
                </span>
              ))}
            </div>
          )}

          {lead.recommended_service && (
            <div className="text-sm">
              <span className="text-paper/40 uppercase tracking-wide text-xs">Recommended service</span>
              <p className="text-signal font-medium mt-0.5">{lead.recommended_service}</p>
            </div>
          )}

          {lead.personalized_pitch && (
            <div className="bg-paper/5 border border-line/20 rounded-xl p-4 relative">
              <span className="text-paper/40 uppercase tracking-wide text-xs">Personalized pitch</span>
              <p className="text-sm text-paper/90 mt-1.5 leading-relaxed italic">"{lead.personalized_pitch}"</p>
              <button
                onClick={copyPitch}
                className="absolute top-3 right-3 text-paper/40 hover:text-paper transition-colors"
                aria-label="Copy pitch"
              >
                {copied ? <Check size={14} className="text-signal" /> : <Copy size={14} />}
              </button>
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
}
