import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Cpu, Zap, Sparkles, ShieldCheck } from "lucide-react";
import { GlassCard, PageHeader, Pill } from "@/components/UI";
import { loadInsights, generateRecommendations, type Insights } from "@/lib/insights";

export const Route = createFileRoute("/ai")({
  head: () => ({
    meta: [
      { title: "AI Core · VOLTGRID" },
      { name: "description", content: "Central AI decision engine: route, charging, battery and fleet recommendations." },
    ],
  }),
  component: AICore,
});

function TypingLine({ text, speed = 24 }: { text: string; speed?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    setN(0);
    const id = setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), speed);
    return () => clearInterval(id);
  }, [text, speed]);
  return <span>{text.slice(0, n)}<span className="text-primary blink">▋</span></span>;
}

function AICore() {
  const [data, setData] = useState<Insights | null>(null);
  const [recIdx, setRecIdx] = useState(0);
  const [groqSummary, setGroqSummary] = useState("Groq live analysis is staged securely on the backend. Add GROQ_API_KEY as a secret to activate realtime inference.");
  useEffect(() => { loadInsights().then(setData); }, []);
  useEffect(() => {
    if (!data) return;
    fetch("/api/groq-analysis", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ market: "India", sessions: data.total_sessions, locations: data.by_location, models: data.by_model }),
    })
      .then((r) => r.json())
      .then((r) => setGroqSummary(r.summary ?? groqSummary))
      .catch(() => setGroqSummary("Groq analysis is unavailable right now; local dataset intelligence remains active."));
  }, [data]);
  useEffect(() => {
    if (!data) return;
    const id = setInterval(() => setRecIdx((i) => (i + 1) % generateRecommendations(data).length), 5000);
    return () => clearInterval(id);
  }, [data]);
  if (!data) return <div className="p-8"><div className="h-24 rounded-xl glass shimmer" /></div>;
  const recs = generateRecommendations(data);
  const cur = recs[recIdx];

  return (
    <div className="p-5 md:p-8 space-y-6">
      <PageHeader eyebrow="// INDIA AI DECISION ENGINE" title="Groq-Ready Neural Core" sub="Warehouse loading EV routes, charger timing, battery safety and driver assignment for Indian logistics corridors." />

      <div className="grid lg:grid-cols-3 gap-4">
        {/* The brain */}
        <GlassCard glow="purple" className="lg:col-span-2 h-[500px] relative overflow-hidden grid place-items-center">
          <div className="absolute inset-0 grid-bg opacity-40" />
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet">
            {/* orbital rings */}
            {[20, 30, 40].map((r, i) => (
              <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="oklch(0.78 0.18 195 / 0.25)" strokeWidth="0.15" strokeDasharray={i === 1 ? "1 1" : "none"} />
            ))}
            {/* incoming data lines */}
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2;
              const x2 = 50 + Math.cos(a) * 48;
              const y2 = 50 + Math.sin(a) * 48;
              return <line key={i} x1="50" y1="50" x2={x2} y2={y2} stroke="oklch(0.85 0.22 150 / 0.6)" strokeWidth="0.2" className="flow-line" />;
            })}
          </svg>
          {/* center brain */}
          <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 2.4, repeat: Infinity }}
            className="relative z-10 grid place-items-center w-32 h-32 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 border-2 border-primary/50 shadow-[0_0_60px_var(--neon-cyan),inset_0_0_30px_var(--neon-purple)]">
            <Brain className="w-14 h-14 text-primary neon-text" />
          </motion.div>
          {/* orbiting nodes */}
          {[Cpu, Zap, Sparkles].map((Icon, i) => (
            <div key={i} className="absolute" style={{ animationDelay: `${i * -2.7}s` }}>
              <div className="orbit grid place-items-center w-9 h-9 rounded-lg glass border border-primary/40 text-primary" style={{ animationDelay: `${i * -2.7}s` }}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
          ))}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-primary/80">
            <span>INDIA NEURAL CORE · GROQ READY</span>
            <Pill color="green">{data.total_sessions} EVENTS / SEC</Pill>
          </div>
        </GlassCard>

        <GlassCard glow="purple" className="h-[500px] flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="font-display text-sm">RECOMMENDATIONS</div>
            <Pill color="purple">AI</Pill>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={recIdx} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
              className="rounded-lg p-4 bg-gradient-to-br from-primary/15 to-accent/15 border border-primary/30">
              <div className="text-[10px] uppercase tracking-widest text-primary/80 font-mono">{cur.kind}</div>
              <div className="font-display text-base mt-1 text-primary neon-text">{cur.title}</div>
              <div className="text-xs text-foreground/80 mt-2 min-h-[60px]">
                <TypingLine text={cur.detail} />
              </div>
              <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-neon-green font-mono"><Zap className="w-3 h-3" />{cur.impact}</div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-4 space-y-2 overflow-auto">
            {recs.map((r, i) => (
              <button key={i} onClick={() => setRecIdx(i)}
                className={`w-full text-left text-xs glass rounded-md px-3 py-2 transition-colors ${i === recIdx ? "border-primary/50 bg-primary/10" : "hover:bg-primary/5"}`}>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-primary/80">[{r.kind}]</span>
                  <span className="text-neon-green font-mono">{r.impact}</span>
                </div>
                <div className="mt-0.5 truncate text-foreground/90">{r.title}</div>
              </button>
            ))}
          </div>
        </GlassCard>
      </div>

      <GlassCard className="relative overflow-hidden">
        <div className="absolute inset-y-0 left-0 w-1 bg-primary" />
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary"><ShieldCheck className="h-5 w-5" /></div>
          <div>
            <div className="font-display text-sm">GROQ REALTIME ANALYSIS</div>
            <div className="mt-1 text-sm text-muted-foreground">{groqSummary}</div>
          </div>
        </div>
      </GlassCard>

      <div className="grid md:grid-cols-3 gap-4">
        {[
          { name: "India Route Optimizer", algo: "A* + VRP + Google Maps", state: "ACTIVE" },
          { name: "Warehouse Charge Scheduler", algo: "MILP", state: "ACTIVE" },
          { name: "Cargo Battery Health", algo: "Gradient Boost", state: "TRAINING" },
        ].map((m) => (
          <GlassCard key={m.name}>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-xs text-primary">{m.name}</div>
                <div className="text-[10px] text-muted-foreground">{m.algo}</div>
              </div>
              <Pill color={m.state === "ACTIVE" ? "green" : "amber"}>{m.state}</Pill>
            </div>
            <div className="mt-3 h-1.5 rounded-full bg-muted overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${60 + Math.random() * 35}%` }} className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple shadow-[0_0_8px_var(--neon-cyan)]" />
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
