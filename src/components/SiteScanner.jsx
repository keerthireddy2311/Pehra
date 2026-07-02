import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Shield, AlertTriangle, CheckCircle2, Loader2, ChevronDown, ChevronUp, ArrowLeft, Lock, Globe, Server, Cookie, Mail, XCircle } from "lucide-react";
import { scanUrl } from "../lib/api";

function ScoreRing({ score, grade }) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? "#22c55e" : score >= 60 ? "#eab308" : score >= 40 ? "#f97316" : "#ef4444";

  return (
    <div className="relative w-[140px] h-[140px] flex items-center justify-center">
      <svg width="140" height="140" className="absolute">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle cx="70" cy="70" r={radius} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          transform="rotate(-90 70 70)" className="transition-all duration-1000" />
      </svg>
      <div className="text-center z-10">
        <span className="text-4xl font-black text-white">{grade}</span>
        <p className="text-xs text-white/50 mt-0.5">{score}/100</p>
      </div>
    </div>
  );
}

function SeverityBadge({ severity }) {
  const styles = {
    critical: "bg-red-500/20 text-red-300 border-red-500/30",
    high: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    medium: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    low: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    pass: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    info: "bg-white/10 text-white/60 border-white/20",
  };
  return (
    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${styles[severity] || styles.info}`}>
      {severity}
    </span>
  );
}

function CollapsibleSection({ title, icon: Icon, count, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.03] overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-white/[0.03] transition-colors">
        <div className="flex items-center gap-3">
          <Icon size={16} className="text-violet-300" />
          <span className="text-sm font-semibold text-white">{title}</span>
          {count !== undefined && (
            <span className="text-[10px] font-bold bg-white/10 text-white/60 px-2 py-0.5 rounded-full">{count}</span>
          )}
        </div>
        {open ? <ChevronUp size={16} className="text-white/40" /> : <ChevronDown size={16} className="text-white/40" />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            <div className="px-5 pb-4 space-y-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FindingCard({ finding }) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-white/80 font-medium">{finding.message}</p>
        <SeverityBadge severity={finding.severity} />
      </div>
      {finding.recommendation && (
        <p className="mt-2 text-xs text-white/40 flex items-start gap-1.5">
          <span className="text-violet-400 mt-0.5">→</span> {finding.recommendation}
        </p>
      )}
      {finding.value && <p className="mt-1 text-xs text-white/30">Value: {finding.value}</p>}
    </div>
  );
}

export default function SiteScanner({ onBack }) {
  const [url, setUrl] = useState("");
  const [scanning, setScanning] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState("");

  const handleScan = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;
    setScanning(true);
    setError("");
    setResults(null);

    try {
      const data = await scanUrl(url.trim());
      setResults(data);
    } catch (err) {
      setError(err.message || "Scan failed. Please check the URL and try again.");
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-white/50 hover:text-white transition-colors mb-8">
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-white mb-2">Site Security Scanner</h2>
        <p className="text-sm text-white/50">Enter any website URL to analyze its security posture</p>
      </div>

      <form onSubmit={handleScan} className="flex flex-col sm:flex-row gap-3 mb-10">
        <div className="relative flex-1">
          <Globe size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="e.g. example.com or https://example.com"
            className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white/6 border border-white/10 text-white text-sm placeholder:text-white/25 outline-none focus:border-violet-500/60 transition-colors"
          />
        </div>
        <button
          type="submit"
          disabled={scanning || !url.trim()}
          className="flex items-center justify-center gap-2 text-sm font-bold tracking-widest uppercase px-6 py-3.5 rounded-xl text-white disabled:opacity-40 transition-opacity"
          style={{ background: "#5E0ED7" }}
        >
          {scanning ? <><Loader2 size={15} className="animate-spin" /> Scanning</> : <><Search size={15} /> Scan</>}
        </button>
      </form>

      {error && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center mb-8">
          <XCircle size={32} className="text-red-400 mx-auto mb-3" />
          <h4 className="text-lg font-bold text-white mb-1">Scan Failed</h4>
          <p className="text-sm text-red-300/80">{error}</p>
        </motion.div>
      )}

      {scanning && (
        <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-8 text-center">
          <Loader2 size={32} className="animate-spin text-violet-400 mx-auto mb-4" />
          <p className="text-sm text-white/50">Analyzing security configuration...</p>
        </div>
      )}

      {results && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="rounded-2xl border border-white/8 bg-white/[0.03] p-6">
            <div className="flex flex-col sm:flex-row items-center gap-6">
              <ScoreRing score={results.score} grade={results.grade} />
              <div className="flex-1 text-center sm:text-left">
                <h3 className="text-xl font-bold text-white mb-1">Security Report</h3>
                <p className="text-xs text-white/40 mb-4">{results.url} — Scanned in {results.scanDuration}</p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  {results.summary.critical > 0 && <span className="text-xs font-bold px-3 py-1 rounded-full bg-red-500/20 text-red-300">{results.summary.critical} Critical</span>}
                  {results.summary.high > 0 && <span className="text-xs font-bold px-3 py-1 rounded-full bg-orange-500/20 text-orange-300">{results.summary.high} High</span>}
                  {results.summary.medium > 0 && <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-500/20 text-amber-300">{results.summary.medium} Medium</span>}
                  {results.summary.low > 0 && <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-500/20 text-blue-300">{results.summary.low} Low</span>}
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300">{results.summary.passed} Passed</span>
                </div>
              </div>
            </div>
          </div>

          {results.vulnerabilities.length > 0 && (
            <CollapsibleSection title="Vulnerabilities Found" icon={AlertTriangle} count={results.vulnerabilities.length} defaultOpen>
              {results.vulnerabilities.map((v, i) => <FindingCard key={i} finding={v} />)}
            </CollapsibleSection>
          )}

          <CollapsibleSection title="SSL / TLS Certificate" icon={Lock}>
            <FindingCard finding={results.ssl} />
            {results.ssl.valid && (
              <div className="grid grid-cols-2 gap-3 mt-2">
                <div className="rounded-xl bg-white/[0.03] border border-white/8 p-3">
                  <p className="text-[10px] uppercase text-white/30 mb-1">Issuer</p>
                  <p className="text-sm text-white font-medium">{results.ssl.issuer}</p>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/8 p-3">
                  <p className="text-[10px] uppercase text-white/30 mb-1">Protocol</p>
                  <p className="text-sm text-white font-medium">{results.ssl.protocol}</p>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/8 p-3">
                  <p className="text-[10px] uppercase text-white/30 mb-1">Valid Until</p>
                  <p className="text-sm text-white font-medium">{results.ssl.validTo}</p>
                </div>
                <div className="rounded-xl bg-white/[0.03] border border-white/8 p-3">
                  <p className="text-[10px] uppercase text-white/30 mb-1">Days Until Expiry</p>
                  <p className="text-sm text-white font-medium">{results.ssl.daysUntilExpiry}</p>
                </div>
              </div>
            )}
          </CollapsibleSection>

          <CollapsibleSection title="HTTPS Redirect" icon={Globe}>
            <FindingCard finding={results.httpsRedirect} />
          </CollapsibleSection>

          <CollapsibleSection title="Security Headers" icon={Shield} count={results.securityHeaders.length}>
            {results.securityHeaders.map((h, i) => <FindingCard key={i} finding={h} />)}
          </CollapsibleSection>

          {results.serverInfo.length > 0 && (
            <CollapsibleSection title="Server Information Disclosure" icon={Server} count={results.serverInfo.length}>
              {results.serverInfo.map((s, i) => <FindingCard key={i} finding={s} />)}
            </CollapsibleSection>
          )}

          <CollapsibleSection title="Cookie Security" icon={Cookie} count={results.cookies.length}>
            {results.cookies.map((c, i) => <FindingCard key={i} finding={c} />)}
          </CollapsibleSection>

          <CollapsibleSection title="DNS Security" icon={Mail} count={results.dns.length}>
            {results.dns.map((d, i) => <FindingCard key={i} finding={d} />)}
          </CollapsibleSection>

          {results.passedChecks.length > 0 && (
            <CollapsibleSection title="Passed Checks" icon={CheckCircle2} count={results.passedChecks.length}>
              {results.passedChecks.map((p, i) => <FindingCard key={i} finding={p} />)}
            </CollapsibleSection>
          )}
        </motion.div>
      )}
    </div>
  );
}
