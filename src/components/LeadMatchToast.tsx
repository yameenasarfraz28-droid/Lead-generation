import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Smile, Scissors, UtensilsCrossed, X } from "lucide-react";

const NICHES = [
  { key: "dental", label: "Dental & Medical", icon: Smile },
  { key: "salon", label: "Salon & Spa", icon: Scissors },
  { key: "restaurant", label: "Restaurant", icon: UtensilsCrossed },
] as const;

export default function LeadMatchToast() {
  const [visible, setVisible] = useState(false);
  const [niche] = useState(() => NICHES[Math.floor(Math.random() * NICHES.length)]);

  useEffect(() => {
    const showTimer = setTimeout(() => setVisible(true), 1200);
    const hideTimer = setTimeout(() => setVisible(false), 7000);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const Icon = niche.icon;

  return (
    <div className="fixed bottom-5 left-5 z-50 max-w-[320px] pointer-events-none">
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex items-start gap-3 rounded-2xl border border-line bg-[#FFFDF5] p-4 shadow-lg shadow-black/10 pointer-events-auto"
          >
            <div className="relative flex-shrink-0 mt-0.5">
              <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-signal opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-signal" />
              </span>
              <div className="flex items-center justify-center h-9 w-9 rounded-full bg-signal/15">
                <Icon size={17} className="text-signal" />
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-paper">New lead matched</p>
              <p className="text-xs text-paper/60 mt-0.5">{niche.label}</p>
            </div>

            <button
              onClick={() => setVisible(false)}
              className="text-paper/30 hover:text-paper/60 transition-colors flex-shrink-0"
              aria-label="Dismiss"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
