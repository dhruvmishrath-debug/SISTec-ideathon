import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { Zap, DollarSign, Clock, Activity } from "lucide-react";
import { GlassCard, KPI, PageHeader, Pill } from "@/components/UI";
import { loadInsights, type Insights } from "@/lib/insights";

export const Route = createFileRoute("/charging")({
  head: () => ({
    meta: [
      { title: "Smart Charging · VOLTGRID" },
      { name: "description", content: "Peak vs off-peak charging optimization driven by real EV charging data." },
    ],
  }),
  component: Charging,
});

function ChargingStation({ name, power, util, type }: { name: string; power: number; util: number; type: string }) {
  return (
    <motion.div whileHover={{ scale: 1.02 }} className="glass rounded-xl p-4 relative overflow-hidden">
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-primary/20 blur-2xl pulse-glow text-primary" />
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono text-xs text-primary">{name}</div>
          <div className="text-[10px] text-muted-foreground">{type}</div>
        </div>
        <Zap className="w-5 h-5 text-neon-amber" />
      </div>
      <div className="mt-3 text-2xl font-display text-neon-cyan neon-text">{power} kW</div>
      <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${util}%` }} transition={{ duration: 1.4 }}
          className="h-full bg-gradient-to-r from-neon-green to-primary shadow-[0_0_8px_var(--neon-cyan)]" />
      </div>
      <div className="mt-1 text-[10px] font-mono text-muted-foreground flex justify-between">
        <span>UTILIZATION</span><span className="text-primary">{util}%</span>
      </div>
    </motion.div>
  );
}

function Charging() {
  const [data, setData] = useState<Insights | null>(null);
  const [hour, setHour] = useState(2);
  useEffect(() => { loadInsights().then(setData); }, []);
  if (!data) return <div className="p-8"><div className="h-24 rounded-xl glass shimmer" /></div>;

  const isOffPeak = hour < 6 || hour > 22;
  const rate = isOffPeak ? data.off_peak_cost_per_kwh : data.peak_cost_per_kwh;
  const series = data.by_time.map((t) => ({ name: t["Time of Day"], cost: Number(t.avg_cost_per_kwh.toFixed(3)) }));
  const stations = data.by_charger.map((c, i) => ({
    name: `STN-${(i + 1).toString().padStart(3, "0")}`,
    type: c["Charger Type"],
    power: Math.round(c.avg_kwh / Math.max(c.avg_dur, 0.1)),
    util: Math.min(95, Math.round((c.sessions / data.total_sessions) * 240)),
  }));

  return (
    <div className="p-5 md:p-8 space-y-6">
      <PageHeader eyebrow="// SMART CHARGING" title="Energy Orchestration" sub={`Off-peak (Night) is ~${data.peak_savings_pct}% cheaper than peak hours — derived from ${data.total_sessions} real sessions.`} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="Peak $/kWh" value={data.peak_cost_per_kwh} decimals={3} prefix="$" accent="pink" icon={<DollarSign className="w-5 h-5" />} />
        <KPI label="Off-Peak $/kWh" value={data.off_peak_cost_per_kwh} decimals={3} prefix="$" accent="green" icon={<DollarSign className="w-5 h-5" />} />
        <KPI label="Potential Savings" value={data.peak_savings_pct} decimals={1} suffix="%" accent="cyan" icon={<Activity className="w-5 h-5" />} />
        <KPI label="Avg Session" value={data.avg_session_cost} decimals={2} prefix="$" accent="purple" icon={<Clock className="w-5 h-5" />} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="font-display text-sm">PEAK ↔ OFF-PEAK SCHEDULER</div>
            <Pill color={isOffPeak ? "green" : "pink"}>{isOffPeak ? "OFF-PEAK" : "PEAK"}</Pill>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-muted-foreground w-8">00h</span>
            <input type="range" min={0} max={23} value={hour} onChange={(e) => setHour(+e.target.value)} className="flex-1 accent-primary" />
            <span className="text-[10px] font-mono text-muted-foreground w-8 text-right">23h</span>
          </div>
          <div className="mt-3 grid grid-cols-24 gap-0.5 h-6">
            {Array.from({ length: 24 }).map((_, h) => {
              const off = h < 6 || h > 22;
              const active = h === hour;
              return (
                <motion.div key={h} animate={{ scaleY: active ? 1.4 : 1 }} className={`rounded ${off ? "bg-neon-green/40" : "bg-neon-pink/30"} ${active ? "ring-2 ring-primary shadow-[0_0_8px_var(--neon-cyan)]" : ""}`} />
              );
            })}
          </div>
          <div className="mt-4 p-3 rounded-lg bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/20 text-sm">
            <span className="font-mono text-primary">AI:</span> Charge at <span className="text-neon-green font-mono">{hour.toString().padStart(2,"0")}:00</span> → cost <span className="text-neon-green">${rate}/kWh</span>
            {isOffPeak ? <> · saves <span className="text-neon-green font-mono">{data.peak_savings_pct}%</span> vs peak.</> : <> · consider shifting to 02:00 to save <span className="text-neon-green font-mono">{data.peak_savings_pct}%</span>.</>}
          </div>
        </GlassCard>

        <GlassCard className="h-[280px]">
          <div className="font-display text-sm mb-2">$/kWh BY TIME-OF-DAY</div>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={series}>
              <CartesianGrid stroke="oklch(0.9 0.005 240)" strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="oklch(0.45 0.01 250)" fontSize={10} />
              <YAxis stroke="oklch(0.45 0.01 250)" fontSize={10} />
              <Tooltip contentStyle={{ background: "white", border: "1px solid oklch(0.9 0.005 240)", borderRadius: 8 }} />
              <Bar dataKey="cost" fill="oklch(0.85 0.22 150)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      <div>
        <div className="font-display text-sm mb-3 text-muted-foreground">CHARGING STATIONS · LIVE</div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {stations.map((s) => <ChargingStation key={s.name} {...s} />)}
        </div>
      </div>
    </div>
  );
}
