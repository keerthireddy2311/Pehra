import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Shield, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import ModalShell from "./ModalShell";
import { scanUrl } from "../lib/api";

function normalizeUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function mockScan(url) {
  const host = new URL(url).hostname;
  const seed = host.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  const score = 58 + (seed % 38);
  const ssl = score > 65;
  const threats = score < 72 ? Math.max(1, seed % 4) : 0;

  return {
    host,
    score,
    ssl,
    threats,
    checks: [
      { label: "SSL certificate", ok: ssl },
      { label: "Malware signatures", ok: threats === 0 },
      { label: "Open ports scan", ok: score > 70 },
      { label: "Header security", ok: score > 62 },
      { label: "Blacklist status", ok: threats === 0 },
    ],
  };
}

export default function UrlScannerModal({ onClose }) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("idle");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleScan = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    let parsed;
    try {
      parsed = normalizeUrl(url);
      new URL(parsed);
    } catch {
      setError("Please enter a valid URL (e.g. yourstore.com)");
      return;
    }

    setStatus("scanning");
    try {
      const data = await scanUrl(url.trim());
      setResult({
        host: data.hostname,
        score: data.score,
        ssl: data.ssl?.valid || false,
        threats: data.vulnerabilities?.length || 0,
        checks: [
          { label: "SSL certificate", ok: data.ssl?.valid || false },
          { label: "Security headers", ok: data.summary?.high === 0 },
          { label: "HTTPS redirect", ok: data.httpsRedirect?.redirects || false },
          { label: "Cookie security", ok: data.cookies?.every(c => c.severity === "pass" || c.severity === "info") || false },
          { label: "DNS records (SPF/DMARC)", ok: data.dns?.every(d => d.present) || false },
        ],
      });
      setStatus("done");
    } catch (err) {
      setError(err.message || "Scan failed. Please try again.");
      setStatus("idle");
    }
  };

  return (
    <ModalShell
      title="Free URL Scanner"
      subtitle="Enter your website URL to run a quick security check."
      onClose={onClose}
      wide
    >
      <form onSubmit={handleScan} className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://yourwebsite.com"
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/6 border border-white/10 text-white text-sm placeholder:text-white/25 outline-none focus:border-violet-500/60 transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={status === "scanning"}
            className="flex items-center justify-center gap-2 text-sm font-bold tracking-widest uppercase px-5 py-3 rounded-xl text-white disabled:opacity-60"
            style={{ background: "#5E0ED7" }}
          >
            {status === "scanning" ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Scanning
              </>
            ) : (
              "Scan now"
            )}
          </button>
        </div>
        {error && <p className="text-sm text-red-400">{error}</p>}
      </form>

      {status === "scanning" && (
        <div className="mt-6 rounded-xl border border-white/8 bg-white/4 p-6 text-center">
          <Loader2 size={28} className="animate-spin text-violet-400 mx-auto mb-3" />
          <p className="text-sm text-white/60">Running SSL, malware, and header checks…</p>
        </div>
      )}

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-white/8 bg-white/4 p-5">
            <div>
              <p className="text-[10px] font-semibold tracking-widest uppercase text-white/40 mb-1">Scanned URL</p>
              <p className="text-white font-semibold break-all">{result.host}</p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[10px] font-semibold tracking-widest uppercase text-white/40 mb-1">Trust score</p>
              <p className="text-3xl font-extrabold text-white">{result.score}<span className="text-lg text-white/40">/100</span></p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/8 bg-white/4 p-4 flex items-center gap-3">
              <Shield size={18} className={result.ssl ? "text-emerald-400" : "text-amber-400"} />
              <div>
                <p className="text-xs font-bold text-white">SSL Status</p>
                <p className="text-xs text-white/45">{result.ssl ? "Valid certificate" : "Needs attention"}</p>
              </div>
            </div>
            <div className="rounded-xl border border-white/8 bg-white/4 p-4 flex items-center gap-3">
              <AlertTriangle size={18} className={result.threats ? "text-amber-400" : "text-emerald-400"} />
              <div>
                <p className="text-xs font-bold text-white">Threats found</p>
                <p className="text-xs text-white/45">{result.threats ? `${result.threats} issue(s)` : "None detected"}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/8 bg-white/4 p-4 space-y-2">
            {result.checks.map((check) => (
              <div key={check.label} className="flex items-center justify-between text-sm">
                <span className="text-white/70">{check.label}</span>
                <span className={`flex items-center gap-1 text-xs font-semibold ${check.ok ? "text-emerald-400" : "text-amber-400"}`}>
                  <CheckCircle2 size={14} />
                  {check.ok ? "Pass" : "Review"}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </ModalShell>
  );
}
