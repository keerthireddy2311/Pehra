import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Loader2, Eye, EyeOff } from "lucide-react";
import ModalShell from "./ModalShell";
import { useAuth } from "../context/AuthContext";
import { login, signup } from "../lib/api";

const inputClass =
  "w-full px-4 py-3 rounded-xl border border-white/10 text-sm outline-none transition-colors disabled:opacity-60 " +
  "bg-[#1a1030] text-white placeholder:text-white/30 caret-violet-300 " +
  "focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20";

export default function AuthModal({ mode, reason, onClose, onSwitchMode }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const isSignup = mode === "signup";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { token, user } = isSignup
        ? await signup(email, password)
        : await login(email, password);

      signIn(token, user);
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ModalShell
      title={isSignup ? "Create your account" : "Welcome back"}
      subtitle={
        reason && isSignup
          ? `Sign up to access ${reason}.`
          : isSignup
            ? "Start protecting your business in minutes."
            : reason
              ? `Log in to access ${reason}.`
              : "Sign in to access your Pehra dashboard."
      }
      onClose={onClose}
    >
      {success ? (
        <div className="text-center py-4">
          <p className="text-white font-semibold mb-2">
            {isSignup ? "Account created!" : "Signed in!"}
          </p>
          <p className="text-sm text-white/50">
            {reason
              ? `You can now access ${reason}.`
              : `Welcome back, ${email}.`}
          </p>
          <button
            onClick={onClose}
            className="mt-6 text-sm font-bold tracking-widest uppercase px-5 py-3 rounded-xl text-white"
            style={{ background: "#5E0ED7" }}
          >
            Continue
          </button>
        </div>
      ) : (
        <>
          <div className="flex gap-2 mb-6 p-1 rounded-xl bg-white/5">
            <button
              type="button"
              onClick={() => { onSwitchMode("login"); setError(""); setLoading(false); }}
              className={`flex-1 py-2 text-xs font-bold tracking-widest uppercase rounded-lg transition-colors ${
                !isSignup ? "bg-white/12 text-white" : "text-white/40 hover:text-white/70"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => { onSwitchMode("signup"); setError(""); setLoading(false); }}
              className={`flex-1 py-2 text-xs font-bold tracking-widest uppercase rounded-lg transition-colors ${
                isSignup ? "bg-white/12 text-white" : "text-white/40 hover:text-white/70"
              }`}
            >
              Sign up
            </button>
          </div>

          <form key={mode} onSubmit={handleSubmit} className="space-y-4 relative z-10">
            <div>
              <label htmlFor="auth-email" className="block text-[10px] font-semibold tracking-widest uppercase text-white/40 mb-2">
                Email
              </label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@business.com"
                disabled={loading}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="auth-password" className="block text-[10px] font-semibold tracking-widest uppercase text-white/40 mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  disabled={loading}
                  className={`${inputClass} pr-11`}
                />
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: loading ? 1 : 0.98 }}
              className="w-full flex items-center justify-center gap-2 text-sm font-bold tracking-widest uppercase px-5 py-3 rounded-xl text-white mt-2 disabled:opacity-60"
              style={{ background: "#5E0ED7" }}
            >
              {loading ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  {isSignup ? "Creating account…" : "Signing in…"}
                </>
              ) : (
                <>
                  {isSignup ? "Create account" : "Log in"} <ArrowUpRight size={15} />
                </>
              )}
            </motion.button>
          </form>
        </>
      )}
    </ModalShell>
  );
}
