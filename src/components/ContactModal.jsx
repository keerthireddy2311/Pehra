import { motion } from "framer-motion";
import { Phone, Globe, Mail, AlertTriangle } from "lucide-react";
import ModalShell from "./ModalShell";

const HELPLINES = [
  {
    label: "National Cyber Crime Helpline Number",
    value: "1930",
    href: "tel:1930",
    icon: Phone,
  },
  {
    label: "Emergency Response Support System",
    value: "112",
    href: "tel:112",
    icon: Phone,
  },
];

const PORTALS = [
  {
    label: "National Cyber Crime Reporting Portal",
    value: "cybercrime.gov.in",
    href: "https://cybercrime.gov.in",
    icon: Globe,
  },
  {
    label: "National Nodal Agency (CERT-In)",
    value: "incident@cert-in.org.in",
    href: "mailto:incident@cert-in.org.in",
    note: "For major malware or system hacking incidents",
    icon: Mail,
  },
];

export default function ContactModal({ onClose }) {
  return (
    <ModalShell
      title="Contact & Emergency Help"
      subtitle="Official helplines and government portals for cyber crime reporting."
      onClose={onClose}
      wide
    >
      <div className="space-y-6 max-h-[65vh] overflow-y-auto pr-1">
        <div>
          <p className="text-[10px] font-semibold tracking-widest uppercase text-white/35 mb-3">
            Emergency Helplines
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            {HELPLINES.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.a
                  key={item.label}
                  href={item.href}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="rounded-xl border border-white/8 bg-white/4 p-4 hover:bg-white/8 hover:border-violet-500/30 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-red-500/15 border border-red-500/25">
                      <Icon size={16} className="text-red-300" />
                    </div>
                    <div>
                      <p className="text-[10px] font-semibold tracking-wide uppercase text-white/40 leading-snug">
                        {item.label}
                      </p>
                      <p className="text-xl font-extrabold text-white mt-1 group-hover:text-violet-300 transition-colors">
                        {item.value}
                      </p>
                    </div>
                  </div>
                </motion.a>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-[10px] font-semibold tracking-widest uppercase text-white/35 mb-3">
            Official Government Portals & Emails
          </p>
          <div className="space-y-3">
            {PORTALS.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.a
                  key={item.label}
                  href={item.href}
                  target={item.href.startsWith("http") ? "_blank" : undefined}
                  rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.16 + i * 0.08 }}
                  className="block rounded-xl border border-white/8 bg-white/4 p-4 hover:bg-white/8 hover:border-violet-500/30 transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-violet-500/15 border border-violet-500/25 flex-shrink-0">
                      <Icon size={16} className="text-violet-300" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">{item.label}</p>
                      <p className="text-sm text-violet-300 mt-1 group-hover:text-white transition-colors break-all">
                        {item.value}
                      </p>
                      {item.note && (
                        <p className="text-xs text-white/45 mt-1.5 leading-relaxed">{item.note}</p>
                      )}
                    </div>
                  </div>
                </motion.a>
              );
            })}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="flex gap-3 rounded-xl border border-amber-500/20 bg-amber-500/8 p-4"
        >
          <AlertTriangle size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-white/55 leading-relaxed">
            If you are a victim of cyber crime, call <strong className="text-white">1930</strong> immediately
            or report it at <strong className="text-white">cybercrime.gov.in</strong>.
          </p>
        </motion.div>
      </div>
    </ModalShell>
  );
}
