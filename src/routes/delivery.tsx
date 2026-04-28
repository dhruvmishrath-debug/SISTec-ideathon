import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Package, MapPin, CheckCircle2, Truck, Clock, Plug } from "lucide-react";
import { GlassCard, KPI, PageHeader, Pill } from "@/components/UI";
import { loadInsights, type Insights } from "@/lib/insights";

type ChargingStation = {
  "User ID": string;
  "Vehicle Model": string;
  "Charging Station ID": string;
  "Charging Station Location": string;
  "Charging Start Time": string;
  "Charging End Time": string;
  "Energy Consumed (kWh)": number;
  "Charger Type": string;
};

export const Route = createFileRoute("/delivery")({
  head: () => ({
    meta: [
      { title: "Delivery Tracking · VOLTGRID" },
      { name: "description", content: "Live delivery timeline with package movement and ETA prediction." },
    ],
  }),
  component: Delivery,
});

const STAGES = ["Picked Up", "In Transit", "At Hub", "Out for Delivery", "Delivered"] as const;

function DeliveryRow({ id, dest, kwh, eta, stage, stations }: { id: string; dest: string; kwh: number; eta: string; stage: number; stations: ChargingStation[] }) {
  return (
    <GlassCard>
      <div className="flex items-center gap-3 mb-3">
        <Package className="w-5 h-5 text-primary" />
        <div className="flex-1 min-w-0">
          <div className="font-mono text-xs text-primary">{id}</div>
          <div className="text-[11px] text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" /> {dest}</div>
        </div>
        <div className="text-right">
          <div className="text-[10px] text-muted-foreground">ETA</div>
          <div className="font-mono text-sm text-neon-green">{eta}</div>
        </div>
      </div>
      <div className="relative">
        <div className="absolute left-0 right-0 top-3 h-0.5 bg-muted" />
        <motion.div initial={{ width: 0 }} animate={{ width: `${(stage / (STAGES.length - 1)) * 100}%` }} transition={{ duration: 3.5 }}
          className="absolute left-0 top-3 h-0.5 bg-gradient-to-r from-neon-cyan to-neon-green shadow-[0_0_8px_var(--neon-cyan)]" />
        <div className="relative flex justify-between">
          {STAGES.map((s, i) => (
            <div key={s} className="flex flex-col items-center gap-1 w-1/5">
              <div className={`w-6 h-6 rounded-full grid place-items-center border ${i <= stage ? "bg-primary border-primary text-primary-foreground shadow-[0_0_10px_var(--neon-cyan)]" : "bg-muted border-border text-muted-foreground"}`}>
                {i < stage ? <CheckCircle2 className="w-3 h-3" /> : i === stage ? <Truck className="w-3 h-3 blink" /> : <span className="w-1 h-1 rounded-full bg-current" />}
              </div>
              <span className={`text-[9px] text-center font-mono ${i <= stage ? "text-primary" : "text-muted-foreground"}`}>{s}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex gap-2"><Pill color="cyan">{kwh.toFixed(1)} kWh</Pill><Pill color="green">on time</Pill></div>
      {stations.length > 0 && (
        <div className="mt-3 pt-3 border-t border-border text-xs space-y-1">
          <div className="flex items-center gap-1 text-muted-foreground mb-2"><Plug className="w-3 h-3" />Charging options:</div>
          {stations.slice(0, 3).map((s, idx) => (
            <div key={idx} className="text-[10px] flex justify-between text-muted-foreground">
              <span className="text-primary font-mono">{s["Charging Station Location"]}</span>
              <span className="text-xs bg-primary/20 px-2 py-0.5 rounded">{s["Charger Type"]}</span>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}

function Delivery() {
  const [data, setData] = useState<Insights | null>(null);
  const [stations, setStations] = useState<ChargingStation[]>([]);
  const [tick, setTick] = useState(0);
  
  useEffect(() => { loadInsights().then(setData); }, []);
  
  useEffect(() => { 
    fetch("/data/ev_charging_patterns.csv")
      .then(r => r.text())
      .then(csv => {
        const lines = csv.split('\n');
        const headers = lines[0].split(',');
        const data = lines.slice(1).map(line => {
          const values = line.split(',');
          const obj: Record<string, any> = {};
          headers.forEach((h, i) => {
            obj[h] = values[i]?.trim();
          });
          return obj;
        }).filter(obj => obj["Charging Station Location"]);
        setStations(data);
      });
  }, []);
  
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 8000);
    return () => clearInterval(id);
  }, []);
  
  if (!data) return <div className="p-8"><div className="h-24 rounded-xl glass shimmer" /></div>;
  const items = data.sample_sessions.slice(0, 6).map((s, i) => ({
    id: `PKG-${(i + 1).toString().padStart(4, "0")}`,
    dest: s.location, kwh: s.kwh,
    eta: `${(s.duration * 60).toFixed(0)} min`,
    stage: ((i + tick) % STAGES.length),
    stations: stations.slice(i * 2, i * 2 + 3),
  }));

  return (
    <div className="p-5 md:p-8 space-y-6">
      <PageHeader eyebrow="// DELIVERY OPS" title="Package Pulse" sub="Live timeline of every delivery — package icons advance as the AI advances them through the chain." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="Active Deliveries" value={items.length * 14} accent="cyan" icon={<Package className="w-5 h-5" />} />
        <KPI label="On-Time Rate" value={97.4} decimals={1} suffix="%" accent="green" icon={<CheckCircle2 className="w-5 h-5" />} />
        <KPI label="Avg ETA Drift" value={2.1} decimals={1} suffix=" min" accent="amber" icon={<Clock className="w-5 h-5" />} />
        <KPI label="Energy / Drop" value={Number((data.total_energy_kwh / data.total_sessions).toFixed(1))} decimals={1} suffix=" kWh" accent="purple" icon={<Truck className="w-5 h-5" />} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {items.map((it) => <DeliveryRow key={it.id} {...it} stations={it.stations} />)}
      </div>
    </div>
  );
}
