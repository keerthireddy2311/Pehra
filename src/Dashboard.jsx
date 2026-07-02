import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, Shield, Lock, AlertTriangle, TrendingUp, FileText, ArrowUpRight } from "lucide-react";
import { useAuth } from "./context/AuthContext";
import SiteScanner from "./components/SiteScanner";

const featureDeck = [
  {
    title: "Site Scanner",
    short: "AI-driven domain checks",
    description: "Scan any website in seconds and surface phishing, malware, and trust issues before they affect your customers.",
    bullets: ["Instant URL scan", "Threat intelligence", "Trust score"],
    icon: Shield,
  },
  {
    title: "Trust Score Badge",
    short: "Visible customer trust",
    description: "Show a verified badge on your store and build instant credibility with every visitor.",
    bullets: ["Embeddable badge", "Reputation proof", "Client confidence"],
    icon: Lock,
  },
  {
    title: "Dark Web Radar",
    short: "Breach early warning",
    description: "Monitor leaked credentials and suspicious mentions so you can respond before reputation damage spreads.",
    bullets: ["Leak monitoring", "Alerting", "Rapid response"],
    icon: AlertTriangle,
  },
  {
    title: "Secure File Vault",
    short: "Protected files",
    description: "Keep contracts, policies, and sensitive files protected with secure access controls and encrypted storage.",
    bullets: ["Encrypted storage", "Access control", "Team sharing"],
    icon: TrendingUp,
  },
  {
    title: "PDF Reports",
    short: "Board-ready summaries",
    description: "Generate polished security reports for teams, clients, and audits in a single click.",
    bullets: ["Downloadable reports", "Executive summaries", "Audit ready"],
    icon: FileText,
  },
  {
    title: "WhatsApp Alerts",
    short: "Instant response",
    description: "Push high-priority alerts to your team on WhatsApp so issues are never missed.",
    bullets: ["Fast notifications", "Priority routing", "24/7 visibility"],
    icon: MessageCircle,
  },
];

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [selectedFeature, setSelectedFeature] = useState(featureDeck[0]);
  const [activeView, setActiveView] = useState(null);
  const canvasRef = useRef(null);
  const detailsRef = useRef(null);
  const animRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });
  const targetMouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    if (detailsRef.current) {
      detailsRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [selectedFeature]);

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

  const SelectedIcon = selectedFeature.icon;

  return (
    <div style={{ fontFamily: "'Inter', sans-serif" }} className="relative w-full min-h-screen overflow-hidden bg-black">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');`}</style>

      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full z-0" />

      <div className="absolute inset-0 z-[1] pointer-events-none"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.90) 0%, rgba(0,0,0,0.28) 35%, transparent 62%)" }} />
      <div className="absolute inset-0 z-[1] pointer-events-none"
        style={{ background: "linear-gradient(to right, rgba(0,0,0,0.48) 0%, transparent 52%)" }} />

      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="absolute top-6 right-6 z-20"
      >
        <button onClick={() => signOut()} className="text-xs font-semibold tracking-widest uppercase text-white/65 hover:text-white px-3 py-2">
          Log out
        </button>
      </motion.header>

      {activeView === "scanner" && (
        <main className="pt-24 px-6 pb-16 relative z-10 min-h-screen overflow-y-auto">
          <SiteScanner onBack={() => setActiveView(null)} />
        </main>
      )}

      {!activeView && <main className="pt-32 px-6 pb-16 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.5em] text-white/40 mb-4">Welcome back{user?.email ? `, ${user.email}` : ""}</p>
          <h1 className="text-[clamp(4rem,12vw,9rem)] font-black uppercase tracking-[-0.05em] text-white leading-[0.85]">
            Pehra
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-sm text-white/60">
            Stay ahead of threats. Monitor, detect, and respond to security risks in real-time with enterprise-grade protection.
          </p>

          <motion.section
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mt-16 rounded-[28px] border border-white/10 bg-white/6 p-4 sm:p-6 backdrop-blur-xl"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-white/40">Featured tools</p>
                <h3 className="mt-2 text-sm font-semibold text-white">Pick a feature and step inside</h3>
              </div>
            </div>

            <div className="flex flex-col gap-6 items-start">
              <div className="w-full rounded-[24px] border border-white/10 bg-black/20 p-4 sm:p-5">
                <div className="mb-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-white/40">Choose a feature</p>
                  <h4 className="mt-2 text-lg font-semibold text-white">Pick the tool you want to explore</h4>
                </div>
                <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-black/10">
                  <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-black/95 to-transparent z-10" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-black/95 to-transparent z-10" />
                  <motion.div
                    className="flex gap-5 px-5 py-6 w-max"
                    animate={{ x: ["0px", "-1500px"] }}
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                  >
                    {[...featureDeck, ...featureDeck].map((feature, index) => {
                      const Icon = feature.icon;
                      const isActive = selectedFeature.title === feature.title;

                      return (
                        <motion.button
                          key={`${feature.title}-${index}`}
                          whileHover={{ y: -6 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setSelectedFeature(feature)}
                          className={`group relative flex min-h-[260px] min-w-[260px] flex-col justify-between rounded-[28px] border p-5 text-left shadow-[0_24px_60px_rgba(0,0,0,0.18)] transition-all duration-300 flex-shrink-0 ${isActive ? "border-violet-400/80 bg-violet-500/15" : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10"}`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-black/20">
                              <Icon size={18} className="text-white" />
                            </div>
                            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/40">{(index % featureDeck.length) + 1}</span>
                          </div>
                          <div className="mt-5">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">{feature.short}</p>
                            <h4 className="mt-3 text-base font-semibold text-white">{feature.title}</h4>
                          </div>
                          <p className="mt-5 text-sm leading-6 text-white/60">{feature.description}</p>
                        </motion.button>
                      );
                    })}
                  </motion.div>
                </div>
              </div>

              <div className="w-full flex flex-col gap-5">
                <AnimatePresence mode="wait">
                  <motion.div
                    ref={detailsRef}
                    key={selectedFeature.title}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.25 }}
                    className="rounded-[24px] border border-white/10 bg-black/25 p-5"
                  >
                    <div className="flex items-center gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-violet-500/15">
                        <SelectedIcon size={16} className="text-violet-200" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-white/40">Selected feature</p>
                        <h4 className="text-lg font-semibold text-white">{selectedFeature.title}</h4>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-white/65">{selectedFeature.description}</p>

                    <ul className="mt-4 space-y-2">
                      {selectedFeature.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-center gap-2 text-sm text-white/70">
                          <span className="h-2 w-2 rounded-full bg-violet-400" />
                          {bullet}
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => {
                        if (selectedFeature.title === "Site Scanner") {
                          setActiveView("scanner");
                        }
                      }}
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-500"
                    >
                      Explore feature <ArrowUpRight size={14} />
                    </button>
                  </motion.div>
                </AnimatePresence>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.1 }}
                  className="rounded-[28px] border border-white/10 bg-black/20 p-5"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-white/40">Preview</p>
                  <div className="mt-4 overflow-hidden rounded-[26px] border border-white/10 bg-[#0d1328] p-4">
                    <div className="relative mx-auto h-[220px] w-full max-w-[340px]">
                      <div className="absolute left-1/2 top-[16%] h-[210px] w-[170px] -translate-x-1/2 rounded-[28px] bg-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.25)]" />
                      <div className="absolute left-[44%] top-[10%] h-[210px] w-[170px] -translate-x-1/2 rounded-[28px] bg-white/10 shadow-[0_18px_42px_rgba(0,0,0,0.22)]" />
                      <div className="absolute left-[52%] top-[6%] h-[220px] w-[170px] -translate-x-1/2 rounded-[28px] bg-white/15 shadow-[0_18px_42px_rgba(0,0,0,0.24)]" />
                      <div className="absolute left-[60%] top-[2%] h-[230px] w-[170px] -translate-x-1/2 rounded-[28px] bg-white/20 shadow-[0_18px_42px_rgba(0,0,0,0.28)]" />
                      <div className="absolute left-[60%] top-[2%] h-[230px] w-[170px] -translate-x-1/2 rounded-[28px] bg-gradient-to-br from-violet-500/80 to-sky-400/25 border border-white/15" />
                      <div className="absolute left-[50%] top-[18%] h-[12px] w-[80px] -translate-x-1/2 rounded-full bg-white/20" />
                      <div className="absolute left-[52%] top-[24%] h-[160px] w-[120px] -translate-x-1/2 rounded-[22px] border border-white/20 bg-black/40 shadow-[0_16px_40px_rgba(0,0,0,0.35)]" />
                      <div className="absolute left-[52%] top-[34%] h-[16px] w-[100px] -translate-x-1/2 rounded-full bg-violet-300/20" />
                      <div className="absolute left-[52%] top-[48%] h-[10px] w-[82px] -translate-x-1/2 rounded-full bg-white/25" />
                      <div className="absolute left-[52%] top-[62%] h-[10px] w-[72px] -translate-x-1/2 rounded-full bg-white/15" />
                      <div className="absolute left-[42%] top-[74%] h-[58px] w-[40px] rounded-[24px] bg-[rgba(255,255,255,0.16)] rotate-[-20deg]" />
                      <div className="absolute left-[48%] top-[66%] h-[84px] w-[36px] rounded-[28px] bg-[rgba(255,255,255,0.18)] rotate-[-10deg]" />
                      <div className="absolute left-[58%] top-[60%] h-[96px] w-[34px] rounded-[28px] bg-[rgba(255,255,255,0.16)] rotate-[10deg]" />
                      <div className="absolute left-[66%] top-[68%] h-[84px] w-[30px] rounded-[24px] bg-[rgba(255,255,255,0.14)] rotate-[20deg]" />
                      <div className="absolute left-[20%] top-[80%] h-[16px] w-[110px] rounded-full bg-[rgba(255,255,255,0.12)] rotate-[12deg]" />
                      <div className="absolute left-[18%] top-[82%] h-[22px] w-[90px] rounded-full bg-[rgba(255,255,255,0.08)] rotate-[12deg]" />
                      <div className="absolute left-[24%] top-[80%] h-[90px] w-[68px] rounded-full bg-[rgba(255,0,255,0.12)] blur-sm" />
                      <div className="absolute left-[24%] top-[80%] h-[96px] w-[74px] rounded-full bg-[rgba(255,255,255,0.12)]" />
                      <div className="absolute bottom-6 left-1/2 h-[18px] w-[100px] -translate-x-1/2 rounded-full bg-white/10" />
                      <div className="absolute left-[50%] top-[16%] w-[140px] -translate-x-1/2 text-center text-[10px] uppercase tracking-[0.3em] text-white/60">{selectedFeature.title}</div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.section>
        </div>

        <a href="#contact-support" className="fixed right-6 bottom-6 z-30 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/12">
          <MessageCircle size={18} />
          Help chat
        </a>
      </main>}
    </div>
  );
}
