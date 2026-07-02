import { motion } from "framer-motion";
import {
  Search,
  BadgeCheck,
  Radar,
  FolderLock,
  MessageCircle,
  FileText,
  MessageSquare,
  ArrowUpRight,
} from "lucide-react";
import ModalShell from "./ModalShell";

const FEATURES = [
  {
    id: "site-scanner",
    title: "Site Scanner",
    description: "Continuous URL and vulnerability checks for your live website.",
    icon: Search,
  },
  {
    id: "trust-badge",
    title: "Trust Score Badge",
    description: "Display a live trust badge that builds customer confidence.",
    icon: BadgeCheck,
  },
  {
    id: "dark-web",
    title: "Dark Web Radar",
    description: "Monitor leaked credentials and mentions across hidden networks.",
    icon: Radar,
  },
  {
    id: "file-vault",
    title: "Secure File Vault",
    description: "Store sensitive business documents with encrypted access.",
    icon: FolderLock,
  },
  {
    id: "help-chat",
    title: "Help Chat",
    description: "Get instant security guidance from Pehra support experts.",
    icon: MessageCircle,
  },
  {
    id: "pdf-report",
    title: "PDF Report",
    description: "Download branded security reports to share with your team.",
    icon: FileText,
  },
  {
    id: "whatsapp",
    title: "WhatsApp Alerts",
    description: "Receive real-time threat alerts directly on WhatsApp.",
    icon: MessageSquare,
  },
];

export default function FeaturesModal({ onClose, onFeatureClick }) {
  return (
    <ModalShell
      title="Pehra Features"
      subtitle="Explore what's included. Sign up to unlock any feature."
      onClose={onClose}
      wide
    >
      <div className="grid sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
        {FEATURES.map((feature, i) => {
          const Icon = feature.icon;
          return (
            <motion.button
              key={feature.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => onFeatureClick(feature.title)}
              className="text-left rounded-xl border border-white/8 bg-white/4 p-4 hover:bg-white/8 hover:border-violet-500/40 transition-all group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-violet-500/15 border border-violet-500/25">
                  <Icon size={16} className="text-violet-300" />
                </div>
                <ArrowUpRight size={14} className="text-white/20 group-hover:text-violet-300 transition-colors mt-1" />
              </div>
              <h3 className="text-sm font-bold text-white mt-3">{feature.title}</h3>
              <p className="text-xs text-white/45 mt-1 leading-relaxed">{feature.description}</p>
              <p className="text-[10px] font-semibold tracking-widest uppercase text-violet-300/80 mt-3">
                Sign up to unlock
              </p>
            </motion.button>
          );
        })}
      </div>
    </ModalShell>
  );
}
