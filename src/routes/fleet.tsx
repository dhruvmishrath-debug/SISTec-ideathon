import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Battery, BatteryCharging, BatteryWarning, Truck, MapPin, Thermometer, Search } from "lucide-react";
import { GlassCard, PageHeader, Pill } from "@/components/UI";
import { loadInsights, type Insights, type SessionRow } from "@/lib/insights";

export const Route = createFileRoute("/fleet")({
  head: () => ({
    meta: [
      { title: "Fleet · VOLTGRID" },
      { name: "description", content: "Live fleet roster with battery status, telemetry and assignments." },
    ],
  }),
  component: Fleet,
});

function batteryColor(soc: number) {
  return soc < 25 ? "text-destructive" : soc < 50 ? "text-neon-amber" : "text-neon-green";
}

function VehicleRow({ v, idx }: { v: SessionRow; idx: number }) {
  const [open, setOpen] = useState(false);
  const status: "Charging" | "On Route" | "Idle" | "Critical" = v.soc_end < 20 ? "Critical" : v.soc_end < 60 ? "Charging" : v.distance > 200 ? "On Route" : "Idle";
  const statusColor = { Charging: "cyan", "On Route": "green", Idle: "purple", Critical: "pink" } as const;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.02 }}
      className="glass rounded-lg overflow-hidden">
      <button onClick={() => setOpen((o) => !o)} className="w-full text-left p-3 flex items-center gap-4 hover:bg-primary/5 transition-colors">
        <div className="relative w-10 h-10 rounded-lg grid place-items-center bg-primary/10 border border-primary/30">
          <Truck className="w-5 h-5 text-primary" />
          {status === "Critical" && <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-destructive blink" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-mono text-primary">{v.user}</span>
            <span className="text-muted-foreground">·</span>
            <span className="truncate">{v.model}</span>
          </div>
          <div className="text-[11px] text-muted-foreground flex items-center gap-2">
            <MapPin className="w-3 h-3" /> {v.location}
            <span>·</span>
            <Thermometer className="w-3 h-3" /> {v.temp.toFixed(0)}°C
          </div>
        </div>
        {/* battery bar */}
        <div className="hidden sm:flex items-center gap-2 w-40">
          <Battery className={`w-4 h-4 ${batteryColor(v.soc_end)}`} />
          <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${v.soc_end}%` }} transition={{ duration: 1, ease: "easeOut" }}
              className={`h-full ${v.soc_end < 25 ? "bg-destructive" : v.soc_end < 50 ? "bg-neon-amber" : "bg-neon-green"} shadow-[0_0_8px_currentColor]`} />
          </div>
          <span className={`text-xs font-mono ${batteryColor(v.soc_end)}`}>{v.soc_end.toFixed(0)}%</span>
        </div>
        <Pill color={statusColor[status]}>{status}</Pill>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-primary/10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 text-xs">
              <Stat label="Distance" value={`${v.distance.toFixed(0)} km`} />
              <Stat label="Last session kWh" value={`${v.kwh.toFixed(1)}`} />
              <Stat label="Charge cost" value={`$${v.cost.toFixed(2)}`} />
              <Stat label="Charger" value={v.charger} />
              <Stat label="SoC start → end" value={`${v.soc_start.toFixed(0)}% → ${v.soc_end.toFixed(0)}%`} />
              <Stat label="Duration" value={`${v.duration.toFixed(2)} h`} />
              <Stat label="Time of day" value={v.time_of_day} />
              <Stat label="Health score" value={`${(85 + Math.random() * 12).toFixed(0)}%`} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="font-mono text-sm text-foreground mt-0.5">{value}</div>
    </div>
  );
}

function Fleet() {
  const [data, setData] = useState<Insights | null>(null);
  const [q, setQ] = useState("");
  useEffect(() => { loadInsights().then(setData); }, []);
  if (!data) return <div className="p-8"><div className="h-24 rounded-xl glass shimmer" /></div>;
  const list = data.sample_sessions.filter((s) => `${s.user} ${s.model} ${s.location}`.toLowerCase().includes(q.toLowerCase()));
  const critical = data.sample_sessions.filter((s) => s.soc_end < 20).length;
  const charging = data.sample_sessions.filter((s) => s.soc_end >= 20 && s.soc_end < 60).length;
  const ready = data.sample_sessions.filter((s) => s.soc_end >= 60).length;

  return (
    <div className="p-5 md:p-8 space-y-6">
      <PageHeader eyebrow="// FLEET MANAGEMENT" title="Active Roster" sub="Hover and expand any vehicle to inspect telemetry derived from real charging data." />
      <div className="grid grid-cols-3 gap-4">
        <GlassCard glow="green"><div className="flex items-center gap-3"><BatteryCharging className="w-6 h-6 text-neon-green" /><div><div className="text-2xl font-display text-neon-green neon-text">{ready}</div><div className="text-[11px] uppercase tracking-widest text-muted-foreground">Mission Ready</div></div></div></GlassCard>
        <GlassCard><div className="flex items-center gap-3"><Battery className="w-6 h-6 text-neon-amber" /><div><div className="text-2xl font-display text-neon-amber neon-text">{charging}</div><div className="text-[11px] uppercase tracking-widest text-muted-foreground">Charging</div></div></div></GlassCard>
        <GlassCard><div className="flex items-center gap-3"><BatteryWarning className="w-6 h-6 text-destructive" /><div><div className="text-2xl font-display text-destructive neon-text">{critical}</div><div className="text-[11px] uppercase tracking-widest text-muted-foreground">Critical SoC</div></div></div></GlassCard>
      </div>
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by user, model, or city…"
          className="w-full glass rounded-lg pl-10 pr-3 py-2.5 text-sm bg-transparent outline-none focus:border-primary focus:shadow-[0_0_12px_oklch(0.78_0.18_195/0.4)] transition-shadow" />
      </div>
      <div className="space-y-2">{list.slice(0, 30).map((v, i) => <VehicleRow key={`${v.user}-${i}`} v={v} idx={i} />)}</div>
    </div>
  );
}
