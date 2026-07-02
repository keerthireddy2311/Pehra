import { motion } from "framer-motion";
import { X } from "lucide-react";

export default function ModalShell({ title, subtitle, onClose, children, wide }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.75)", backdropFilter: "blur(12px)" }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        className={`relative z-[61] w-full ${wide ? "max-w-2xl" : "max-w-md"} rounded-2xl border border-white/10 overflow-hidden pointer-events-auto`}
        style={{ background: "rgba(12,8,28,0.96)", boxShadow: "0 24px 80px rgba(94,14,215,0.25)" }}
      >
        <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-white/8">
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide">{title}</h2>
            {subtitle && <p className="text-sm text-white/45 mt-1">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/8 flex items-center justify-center hover:bg-white/14 transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <X size={15} color="white" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </motion.div>
    </motion.div>
  );
}
