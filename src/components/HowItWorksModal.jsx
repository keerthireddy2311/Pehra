import { motion } from "framer-motion";
import { Globe, Gauge, ShieldCheck } from "lucide-react";
import ModalShell from "./ModalShell";

const STEPS = [
  {
    step: 1,
    title: "Enter Your Website",
    description:
      "Type your e-commerce or company URL into the search bar. No code, no downloads, and no server access required. The tool immediately triggers a safe, non-intrusive external scan of your public website.",
    icon: Globe,
  },
  {
    step: 2,
    title: "Get a Jargon-Free Security Score",
    description:
      "We translate complex security logs into a simple, dynamic 300 to 850 Trust Score—just like a credit score. If there are risks, the dashboard highlights them using a familiar Red, Yellow, and Green traffic-light status and tells you exactly how it impacts your sales.",
    icon: Gauge,
  },
  {
    step: 3,
    title: "One-Click Fixes & Continuous Alerts",
    description:
      "Click a single button to auto-update vulnerable plugins and patch your storefront. Once your site is locked down, enter your mobile number to let our automated guard watch your site 24/7, sending simple health updates and critical breach alerts directly to your WhatsApp.",
    icon: ShieldCheck,
  },
];

export default function HowItWorksModal({ onClose, onStartScan }) {
  return (
    <ModalShell
      title="How it works"
      subtitle="Three simple steps to protect your business — no technical skills needed."
      onClose={onClose}
      wide
    >
      <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
        {STEPS.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex gap-4 rounded-xl border border-white/8 bg-white/4 p-5"
            >
              <div className="flex flex-col items-center gap-2 flex-shrink-0">
                <div className="w-10 h-10 rounded-full flex items-center justify-center border border-violet-500/40 bg-violet-500/15">
                  <Icon size={18} className="text-violet-300" />
                </div>
                <span className="text-[10px] font-bold tracking-widest uppercase text-white/30">
                  Step {item.step}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="text-xs text-white/55 mt-2 leading-relaxed">{item.description}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <button
        onClick={onStartScan}
        className="mt-5 w-full text-sm font-bold tracking-widest uppercase py-3 rounded-xl text-white transition-opacity hover:opacity-90"
        style={{ background: "#5E0ED7" }}
      >
        Start your free scan
      </button>
    </ModalShell>
  );
}
