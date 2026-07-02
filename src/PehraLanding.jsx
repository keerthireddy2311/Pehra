import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, ArrowUpRight, X, Lock, AlertTriangle, TrendingUp, Wifi } from "lucide-react";
import UrlScannerModal from "./components/UrlScannerModal";
import AuthModal from "./components/AuthModal";
import FeaturesModal from "./components/FeaturesModal";
import PricingModal from "./components/PricingModal";
import HowItWorksModal from "./components/HowItWorksModal";
import ContactModal from "./components/ContactModal";
import { useAuth } from "./context/AuthContext";

const createSmallBusinessArt = (accentA, accentB, accentC) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220">
      <rect width="320" height="220" rx="28" fill="#0b1024"/>
      <rect x="40" y="46" width="240" height="128" rx="20" fill="#111a3a" stroke="rgba(255,255,255,0.14)"/>
      <rect x="64" y="70" width="96" height="76" rx="12" fill="${accentA}" opacity="0.92"/>
      <rect x="176" y="70" width="84" height="32" rx="10" fill="${accentB}" opacity="0.95"/>
      <rect x="176" y="110" width="84" height="36" rx="10" fill="${accentC}" opacity="0.95"/>
      <path d="M72 154h82" stroke="rgba(255,255,255,0.35)" stroke-width="8" stroke-linecap="round"/>
      <circle cx="242" cy="154" r="24" fill="${accentB}" opacity="0.85"/>
      <path d="M58 186h204" stroke="rgba(255,255,255,0.14)" stroke-width="8" stroke-linecap="round"/>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const backgroundArt = [
  {
    src: createSmallBusinessArt("#7C3AED", "#00D4FF", "#8B5CF6"),
    alt: "Small business storefront illustration",
    className: "left-[-6%] top-[8%] w-[220px] h-[160px] sm:w-[280px] sm:h-[200px]",
    duration: "18s",
    delay: "0s",
  },
  {
    src: createSmallBusinessArt("#22C55E", "#F59E0B", "#38BDF8"),
    alt: "Digital shop dashboard illustration",
    className: "right-[-3%] top-[28%] w-[220px] h-[160px] sm:w-[300px] sm:h-[210px]",
    duration: "20s",
    delay: "-4s",
  },
  {
    src: createSmallBusinessArt("#EC4899", "#A78BFA", "#34D399"),
    alt: "Teamwork and analytics illustration",
    className: "left-[6%] bottom-[6%] w-[220px] h-[160px] sm:w-[270px] sm:h-[190px]",
    duration: "22s",
    delay: "-8s",
  },
  {
    src: createSmallBusinessArt("#F97316", "#06B6D4", "#FACC15"),
    alt: "Secure payment illustration",
    className: "right-[10%] bottom-[8%] w-[200px] h-[150px] sm:w-[260px] sm:h-[180px]",
    duration: "19s",
    delay: "-12s",
  },
];

function StatPill({ icon: Icon, label, value, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay }}
      style={{
        background: "rgba(255,255,255,0.07)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        border: "1px solid rgba(255,255,255,0.10)",
      }}
      className="flex items-center gap-2 rounded-full px-3 py-1.5"
    >
      <Icon size={11} className="text-white/40" />
      <span className="text-[10px] font-semibold tracking-widest uppercase text-white/35">{label}</span>
      <span className="text-[11px] font-bold text-white">{value}</span>
    </motion.div>
  );
}

export default function PehraLanding() {
  const { user, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null);
  const [authMode, setAuthMode] = useState("signup");
  const [authReason, setAuthReason] = useState("");
  const [featureUnlocked, setFeatureUnlocked] = useState("");
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const targetMouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");
    if (!gl) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    const onMouseMove = (e) => {
      targetMouseRef.current = {
        x: e.clientX / window.innerWidth,
        y: e.clientY / window.innerHeight,
      };
    };
    window.addEventListener("mousemove", onMouseMove);

    const vert = `
      attribute vec2 a_pos;
      void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
    `;

    const frag = `
      precision highp float;
      uniform vec2 u_res;
      uniform float u_time;
      uniform vec2 u_mouse;

      vec3 mod289v3(vec3 x) { return x - floor(x*(1.0/289.0))*289.0; }
      vec4 mod289v4(vec4 x) { return x - floor(x*(1.0/289.0))*289.0; }
      vec4 permute(vec4 x) { return mod289v4(((x*34.0)+1.0)*x); }
      vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314*r; }

      float snoise(vec3 v) {
        const vec2 C = vec2(1.0/6.0, 1.0/3.0);
        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
        vec3 i  = floor(v + dot(v, C.yyy));
        vec3 x0 = v - i + dot(i, C.xxx);
        vec3 g  = step(x0.yzx, x0.xyz);
        vec3 l  = 1.0 - g;
        vec3 i1 = min(g.xyz, l.zxy);
        vec3 i2 = max(g.xyz, l.zxy);
        vec3 x1 = x0 - i1 + C.xxx;
        vec3 x2 = x0 - i2 + C.yyy;
        vec3 x3 = x0 - D.yyy;
        i = mod289v3(i);
        vec4 p = permute(permute(permute(
          i.z + vec4(0.0,i1.z,i2.z,1.0))
          + i.y + vec4(0.0,i1.y,i2.y,1.0))
          + i.x + vec4(0.0,i1.x,i2.x,1.0));
        float n_ = 0.142857142857;
        vec3 ns = n_ * D.wyz - D.xzx;
        vec4 j  = p - 49.0*floor(p*ns.z*ns.z);
        vec4 x_ = floor(j*ns.z);
        vec4 y_ = floor(j - 7.0*x_);
        vec4 x  = x_*ns.x + ns.yyyy;
        vec4 y  = y_*ns.x + ns.yyyy;
        vec4 h  = 1.0 - abs(x) - abs(y);
        vec4 b0 = vec4(x.xy, y.xy);
        vec4 b1 = vec4(x.zw, y.zw);
        vec4 s0 = floor(b0)*2.0+1.0;
        vec4 s1 = floor(b1)*2.0+1.0;
        vec4 sh = -step(h, vec4(0.0));
        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
        vec3 p0 = vec3(a0.xy, h.x);
        vec3 p1 = vec3(a0.zw, h.y);
        vec3 p2 = vec3(a1.xy, h.z);
        vec3 p3 = vec3(a1.zw, h.w);
        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
        p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
        vec4 m = max(0.6 - vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)), 0.0);
        m = m*m;
        return 42.0*dot(m*m, vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_res.xy;
        uv.y = 1.0 - uv.y;
        float mx = u_mouse.x;
        float my = u_mouse.y;
        float t = u_time * 0.18;

        float n1 = snoise(vec3(uv*1.8 + vec2(mx*0.4, my*0.3), t*0.7));
        float n2 = snoise(vec3(uv*2.5 + vec2(-mx*0.35, my*0.55), t*0.5+1.5));
        float n3 = snoise(vec3(uv*1.3 + vec2(mx*0.6, -my*0.4), t*0.95+3.1));
        float n4 = snoise(vec3(uv*3.2 + vec2(-mx*0.2, -my*0.3), t*1.3+5.7));

        float combined = (n1*0.45 + n2*0.3 + n3*0.18 + n4*0.07)*0.5 + 0.5;

        vec3 c0 = vec3(0.02, 0.00, 0.08);
        vec3 c1 = vec3(0.10, 0.02, 0.38);
        vec3 c2 = vec3(0.22, 0.05, 0.60);
        vec3 c3 = vec3(0.05, 0.15, 0.72);
        vec3 c4 = vec3(0.00, 0.42, 0.88);
        vec3 c5 = vec3(0.00, 0.72, 0.95);
        vec3 c6 = vec3(0.30, 0.00, 0.50);

        float mshift = mx*0.28 + my*0.18;
        float c = clamp(combined + mshift*0.12, 0.0, 1.0);

        vec3 color;
        if      (c < 0.18) color = mix(c0, c1, c/0.18);
        else if (c < 0.36) color = mix(c1, c2, (c-0.18)/0.18);
        else if (c < 0.54) color = mix(c2, c3, (c-0.36)/0.18);
        else if (c < 0.72) color = mix(c3, c4, (c-0.54)/0.18);
        else if (c < 0.88) color = mix(c4, c5, (c-0.72)/0.16);
        else               color = mix(c5, c6, (c-0.88)/0.12);

        float dist = length(uv - vec2(mx, my));
        float rim  = smoothstep(0.65, 0.0, dist)*0.3;
        color += vec3(rim*0.35, rim*0.15, rim*0.65);

        float shine = snoise(vec3(uv*4.0, t*1.4+7.0))*0.5+0.5;
        shine = pow(shine, 7.0)*0.4;
        color += vec3(shine*0.4, shine*0.7, shine);

        float nx = snoise(vec3((uv+vec2(0.005,0.0))*2.0, t)) - snoise(vec3((uv-vec2(0.005,0.0))*2.0, t));
        float ny = snoise(vec3((uv+vec2(0.0,0.005))*2.0, t)) - snoise(vec3((uv-vec2(0.0,0.005))*2.0, t));
        vec3 normal = normalize(vec3(nx*8.0, ny*8.0, 1.0));
        vec3 light  = normalize(vec3(mx*2.0-1.0, -(my*2.0-1.0), 1.2));
        float diff  = max(dot(normal, light), 0.0);
        color += diff * 0.12;

        float vig = 1.0 - smoothstep(0.25, 1.1, length((uv - vec2(0.5,0.5))*vec2(1.1,0.95)));
        color = color * (0.5 + vig*0.5);
        color = pow(color, vec3(0.88));

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const compile = (src, type) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(vert, gl.VERTEX_SHADER));
    gl.attachShader(prog, compile(frag, gl.FRAGMENT_SHADER));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes   = gl.getUniformLocation(prog, "u_res");
    const uTime  = gl.getUniformLocation(prog, "u_time");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");

    const start = performance.now();
    const render = () => {
      mouseRef.current.x += (targetMouseRef.current.x - mouseRef.current.x) * 0.055;
      mouseRef.current.y += (targetMouseRef.current.y - mouseRef.current.y) * 0.055;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, (performance.now() - start) / 1000);
      gl.uniform2f(uMouse, mouseRef.current.x, mouseRef.current.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animRef.current = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  const navLinks = ["Features", "Pricing", "How it works", "Contact"];

  const openAuth = (mode, reason = "") => {
    setAuthMode(mode);
    setAuthReason(reason);
    setActiveModal("auth");
    setMenuOpen(false);
  };

  const handleNavClick = (link, e) => {
    e.preventDefault();
    setMenuOpen(false);
    if (link === "Features") setActiveModal("features");
    if (link === "Pricing") setActiveModal("pricing");
    if (link === "How it works") setActiveModal("how-it-works");
    if (link === "Contact") setActiveModal("contact");
  };

  const handlePlanSelect = (planName) => {
    setActiveModal(null);
    if (user) {
      setFeatureUnlocked(planName);
      return;
    }
    setTimeout(() => openAuth("signup", planName), 150);
  };

  const handleFeatureClick = (featureName) => {
    setActiveModal(null);
    if (user) {
      setFeatureUnlocked(featureName);
      return;
    }
    setTimeout(() => openAuth("signup", featureName), 150);
  };

  const handleLogout = () => {
    signOut();
    setMenuOpen(false);
    setFeatureUnlocked("");
  };

  const wordVariants = {
    hidden: { y: "110%", opacity: 0 },
    show: (i) => ({
      y: 0, opacity: 1,
      transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: 0.5 + i * 0.14 },
    }),
  };

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }} className="relative w-full h-screen overflow-hidden bg-black">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');`}</style>

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-0" />

      <div className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
        <style>{`
          @keyframes bgFloat {
            0% { transform: translate3d(0,0,0) scale(1); }
            50% { transform: translate3d(16px,-12px,0) scale(1.04); }
            100% { transform: translate3d(-10px,10px,0) scale(0.98); }
          }
          @keyframes bgSlide {
            0% { transform: translateX(110vw); }
            100% { transform: translateX(-30vw); }
          }
        `}</style>
        {backgroundArt.map((art, index) => (
          <div
            key={art.alt}
            className={`absolute opacity-35 sm:opacity-45 ${art.className}`}
            style={{
              animation: `bgSlide ${art.duration} linear infinite`,
              animationDelay: art.delay,
              filter: "saturate(1.05) brightness(1.05)",
              willChange: "transform",
            }}
          >
            <img
              src={art.src}
              alt={art.alt}
              className="w-full h-full object-contain"
              style={{ animation: `bgFloat 14s ease-in-out infinite alternate`, animationDelay: `${index * 0.6}s` }}
            />
          </div>
        ))}
      </div>

      <div className="absolute inset-0 z-[2] pointer-events-none"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.70) 0%, rgba(0,0,0,0.24) 35%, rgba(0,0,0,0.05) 62%)" }} />
      <div className="absolute inset-0 z-[2] pointer-events-none"
        style={{ background: "linear-gradient(to right, rgba(0,0,0,0.34) 0%, transparent 52%)" }} />

      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute top-0 left-0 right-0 z-20 px-4 sm:px-6 md:px-10 pt-4"
      >
        <div style={{
          background: "rgba(255,255,255,0.055)",
          backdropFilter: "blur(22px)",
          WebkitBackdropFilter: "blur(22px)",
          border: "1px solid rgba(255,255,255,0.09)",
        }} className="flex items-center justify-between rounded-2xl px-5 py-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full flex items-center justify-center border"
              style={{ borderColor: "#7C3AED", background: "rgba(124,58,237,0.18)" }}>
              <Shield size={13} fill="#A78BFA" color="#A78BFA" />
            </div>
            <span className="text-sm font-bold tracking-widest uppercase text-white">Pehra</span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link, i) => (
              <motion.a key={link} href="#"
                onClick={(e) => handleNavClick(link, e)}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 + i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="text-sm font-medium tracking-normal text-white/70 hover:text-white transition-colors">
                {link}
              </motion.a>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <>
                <span className="hidden sm:block text-sm font-medium text-white/60 truncate max-w-[140px]">
                  {user.email}
                </span>
                <motion.button
                  onClick={handleLogout}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.42 }}
                  className="hidden sm:block text-sm font-medium text-white/70 hover:text-white transition-colors px-3 py-2"
                >
                  Log out
                </motion.button>
              </>
            ) : (
              <>
                <motion.button
                  onClick={() => openAuth("login")}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.42 }}
                  className="hidden sm:block text-sm font-medium text-white/70 hover:text-white transition-colors px-3 py-2"
                >
                  Log in
                </motion.button>
                <motion.button
                  onClick={() => openAuth("signup")}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.46 }}
                  className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-white px-4 py-2 rounded-xl border border-white/15 hover:bg-white/8 transition-colors"
                >
                  Sign up
                </motion.button>
              </>
            )}
            <motion.button
              onClick={() => setActiveModal("scanner")}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
              className="hidden sm:flex items-center gap-1.5 text-sm font-medium text-white px-4 py-2 rounded-xl"
              style={{ background: "#5E0ED7" }}>
              Get Protected <ArrowUpRight size={13} />
            </motion.button>
            <button onClick={() => setMenuOpen(true)}
              className="md:hidden w-8 h-8 rounded-full bg-white/10 flex flex-col items-center justify-center gap-[5px]"
              aria-label="Open menu">
              <span className="w-3.5 h-[1.5px] bg-white" />
              <span className="w-3.5 h-[1.5px] bg-white" />
              <span className="w-3.5 h-[1.5px] bg-white" />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col px-5 pt-4 pb-8"
            style={{ background: "rgba(0,0,0,0.96)", backdropFilter: "blur(24px)" }}>
            <div className="flex items-center justify-between mb-12">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full flex items-center justify-center border" style={{ borderColor: "#7C3AED" }}>
                  <Shield size={13} fill="#A78BFA" color="#A78BFA" />
                </div>
                <span className="text-sm font-bold tracking-widest uppercase text-white">Pehra</span>
              </div>
              <button onClick={() => setMenuOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <X size={15} color="white" />
              </button>
            </div>
            <nav className="flex flex-col gap-7">
              {navLinks.map(link => (
                <a key={link} href="#" onClick={(e) => handleNavClick(link, e)}
                  className="text-2xl font-semibold tracking-widest uppercase text-white/80 hover:text-white transition-colors">
                  {link}
                </a>
              ))}
            </nav>
              <div className="mt-auto flex flex-col gap-4">
              {user ? (
                <>
                  <p className="text-sm text-white/50">{user.email}</p>
                  <button onClick={handleLogout}
                    className="text-left text-lg font-semibold tracking-widest uppercase text-white/70 hover:text-white transition-colors">
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => openAuth("login")}
                    className="text-left text-lg font-semibold tracking-widest uppercase text-white/70 hover:text-white transition-colors">
                    Log in
                  </button>
                  <button onClick={() => openAuth("signup")}
                    className="text-left text-lg font-semibold tracking-widest uppercase text-white/70 hover:text-white transition-colors">
                    Sign up
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`absolute bottom-0 left-0 right-0 z-10 px-5 sm:px-8 md:px-12 pb-10 md:pb-14 ${activeModal ? "pointer-events-none" : ""}`}>
        <div className="flex flex-wrap gap-2 mb-7">
          <StatPill icon={Lock}          label="SSL checks"      value="300+" delay={0.3} />
          <StatPill icon={AlertTriangle} label="Threats blocked" value="200+" delay={0.38} />
          <StatPill icon={TrendingUp}    label="Businesses safe" value="100+" delay={0.46} />
          <StatPill icon={Wifi}          label="Uptime"          value="99.9%" delay={0.54} />
        </div>

        <div className="mb-6">
          {['Your website\'s', '24/7 digital', 'guard.'].map((word, i) => (
            <div key={i} className="overflow-hidden leading-none">
              <motion.div custom={i} variants={wordVariants} initial="hidden" animate="show"
                style={{
                  fontSize: "clamp(2.8rem, 8.5vw, 9rem)",
                  fontWeight: 800, lineHeight: 0.88,
                  letterSpacing: "-0.025em",
                  color: "#fff", textTransform: "uppercase",
                }}>
                {word}
              </motion.div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <motion.p
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 1.05 }}
            className="text-white/50 text-xs sm:text-sm font-medium leading-relaxed max-w-xs sm:max-w-sm">
            Built for small businesses, e-commerce stores, and local merchants.
            We strip away complex cybersecurity jargon — just clear, 24/7 protection in plain language.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 1.15 }}
            className="flex items-center gap-3 flex-shrink-0">
            <button
              onClick={() => openAuth("signup")}
              className="flex items-center gap-2 text-sm font-bold tracking-widest uppercase px-5 py-3 rounded-xl text-white hover:opacity-90 active:scale-95 transition-all"
              style={{ background: "#5E0ED7" }}>
              Sign up <ArrowUpRight size={15} />
            </button>
          </motion.div>
        </div>

      </div>

      <AnimatePresence>
        {featureUnlocked && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 rounded-xl border border-violet-500/30 text-sm text-white"
            style={{ background: "rgba(12,8,28,0.95)", boxShadow: "0 8px 32px rgba(94,14,215,0.3)" }}
          >
            {featureUnlocked} is ready in your dashboard.
            <button onClick={() => setFeatureUnlocked("")} className="ml-3 text-violet-300 hover:text-white">
              ✕
            </button>
          </motion.div>
        )}
        {activeModal === "scanner" && (
          <UrlScannerModal onClose={() => setActiveModal(null)} />
        )}
        {activeModal === "auth" && (
          <AuthModal
            mode={authMode}
            reason={authReason}
            onClose={() => { setActiveModal(null); setAuthReason(""); }}
            onSwitchMode={setAuthMode}
          />
        )}
        {activeModal === "features" && (
          <FeaturesModal
            onClose={() => setActiveModal(null)}
            onFeatureClick={handleFeatureClick}
          />
        )}
        {activeModal === "pricing" && (
          <PricingModal
            onClose={() => setActiveModal(null)}
            onSelectPlan={handlePlanSelect}
          />
        )}
        {activeModal === "how-it-works" && (
          <HowItWorksModal
            onClose={() => setActiveModal(null)}
            onStartScan={() => setActiveModal("scanner")}
          />
        )}
        {activeModal === "contact" && (
          <ContactModal onClose={() => setActiveModal(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
