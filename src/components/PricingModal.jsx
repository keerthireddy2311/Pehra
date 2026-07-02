import { motion } from "framer-motion";
import { Shield, Zap, Crown, Check } from "lucide-react";
import ModalShell from "./ModalShell";

const PLANS = [
  {
    id: "free",
    name: "The Free Tier",
    priceInr: "₹0",
    priceUsd: "$0",
    period: "per month",
    icon: Shield,
    accent: "border-white/10 bg-white/4",
    badge: null,
    benefits: [
      "Manual checks for broken locks and Google blacklists.",
      "Easy 300–850 security rating dashboard.",
      "Local-language translation help chat.",
      "One free WhatsApp status update per week.",
    ],
  },
  {
    id: "micro",
    name: "The Micro-Guard Plan",
    priceInr: "₹29",
    priceUsd: "$0.49",
    period: "per month",
    yearlyInr: "₹299",
    yearlyUsd: "$4.99",
    icon: Zap,
    accent: "border-violet-500/30 bg-violet-500/8",
    badge: "Popular",
    benefits: [
      "Includes all Free Tier benefits.",
      "Hands-free, automated monthly background scanning.",
      "Dark web monitoring for employee password leaks.",
      "Monthly WhatsApp safety alerts.",
      "Downloadable local-language PDF reports for your developer.",
    ],
  },
  {
    id: "shield",
    name: "The Active Shield Plan",
    priceInr: "₹99",
    priceUsd: "$1.99",
    period: "per month",
    yearlyInr: "₹999",
    yearlyUsd: "$14.99",
    icon: Crown,
    accent: "border-cyan-500/30 bg-cyan-500/8",
    badge: "Best value",
    benefits: [
      "Includes all Micro-Guard benefits.",
      "Faster, automated weekly background scanning.",
      "One-click engine to automatically fix vulnerable website plugins.",
      "Drag-and-drop vault to scan suspicious email files for malware.",
      "Trust badges and sales-loss estimator to boost checkout confidence.",
      "Instant WhatsApp alerts the second a threat is found.",
    ],
  },
];

export default function PricingModal({ onClose, onSelectPlan }) {
  return (
    <ModalShell
      title="Pricing"
      subtitle="Simple plans for every business. Start free, upgrade when you're ready."
      onClose={onClose}
      wide
    >
      <div className="grid lg:grid-cols-3 gap-4 max-h-[65vh] overflow-y-auto pr-1">
        {PLANS.map((plan, i) => {
          const Icon = plan.icon;
          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`relative rounded-xl border p-5 flex flex-col ${plan.accent}`}
            >
              {plan.badge && (
                <span className="absolute -top-2.5 right-4 text-[10px] font-bold tracking-widest uppercase px-2.5 py-0.5 rounded-full bg-violet-600 text-white">
                  {plan.badge}
                </span>
              )}

              <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-white/8 border border-white/10 mb-4">
                <Icon size={16} className="text-violet-300" />
              </div>

              <h3 className="text-sm font-bold text-white">{plan.name}</h3>

              <div className="mt-3 mb-1">
                <p className="text-2xl font-extrabold text-white">
                  {plan.priceInr}
                  <span className="text-sm font-medium text-white/40"> / {plan.priceUsd}</span>
                </p>
                <p className="text-xs text-white/45 mt-0.5">{plan.period}</p>
                {plan.yearlyInr && (
                  <p className="text-[11px] text-violet-300/80 mt-1">
                    {plan.yearlyInr} / {plan.yearlyUsd} yearly
                  </p>
                )}
              </div>

              <p className="text-[10px] font-semibold tracking-widest uppercase text-white/35 mt-4 mb-3">
                Benefits
              </p>

              <ul className="space-y-2.5 flex-1">
                {plan.benefits.map((benefit) => (
                  <li key={benefit} className="flex gap-2 text-xs text-white/65 leading-relaxed">
                    <Check size={13} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                    {benefit}
                  </li>
                ))}
              </ul>

              {plan.id !== "free" && (
                <button
                  onClick={() => onSelectPlan(plan.name)}
                  className="mt-5 w-full text-xs font-bold tracking-widest uppercase py-2.5 rounded-xl text-white transition-opacity hover:opacity-90"
                  style={{ background: "#5E0ED7" }}
                >
                  Get {plan.name.replace("The ", "").replace(" Plan", "")}
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
    </ModalShell>
  );
}
