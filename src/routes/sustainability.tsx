import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ResponsiveContainer, RadialBarChart, RadialBar, PolarAngleAxis } from "recharts";
import { Leaf, Wind, Sun, Droplet, TreePine } from "lucide-react";
import { GlassCard, KPI, PageHeader, Pill, CountUp } from "@/components/UI";
import { loadInsights, type Insights } from "@/lib/insights";

export const Route = createFileRoute("/sustainability")({
  head: () => ({
    meta: [
      { title: "Sustainability · VOLTGRID" },
      { name: "description", content: "CO2 saved, renewable energy mix and equivalent trees planted by the fleet." },
    ],
  }),
  component: Sustainability,
});

function Sustainability() {
  const [data, setData] = useState<Insights | null>(null);
  useEffect(() => { loadInsights().then(setData); }, []);
  if (!data) return <div className="p-8"><div className="h-24 rounded-xl glass shimmer" /></div>;
  const trees = Math.round(data.co2_saved_tons * 16);
  const mix = [
    { name: "Solar", value: 38, fill: "oklch(0.85 0.18 75)" },
    { name: "Wind", value: 27, fill: "oklch(0.85 0.18 195)" },
    { name: "Hydro", value: 18, fill: "oklch(0.7 0.25 240)" },
    { name: "Grid", value: 17, fill: "oklch(0.6 0.04 250)" },
  ];

  return (
    <div className="p-5 md:p-8 space-y-6">
      <PageHeader eyebrow="// SUSTAINABILITY" title="Green Ledger" sub="Every kilometer the fleet drives is logged against carbon, renewables and ecological equivalents." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="CO₂ Avoided" value={data.co2_saved_tons} decimals={1} suffix=" t" accent="green" icon={<Leaf className="w-5 h-5" />} />
        <KPI label="Renewable Mix" value={83} suffix="%" accent="cyan" icon={<Wind className="w-5 h-5" />} />
        <KPI label="Trees Equivalent" value={trees} accent="green" icon={<TreePine className="w-5 h-5" />} />
        <KPI label="Water Saved" value={Math.round(data.total_distance_km * 0.5)} suffix=" L" accent="cyan" icon={<Droplet className="w-5 h-5" />} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard glow="green" className="lg:col-span-2 h-[360px] relative overflow-hidden">
          <div className="font-display text-sm mb-2">CARBON OFFSET · LIVE</div>
          <div className="absolute inset-0 grid-bg opacity-30" />
          <div className="relative z-10 grid place-items-center h-[260px]">
            <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 3, repeat: Infinity }}
              className="text-center">
              <div className="font-display text-7xl text-neon-green neon-text">
                <CountUp value={data.co2_saved_tons} decimals={1} />
              </div>
              <div className="text-sm text-muted-foreground tracking-widest mt-2">TONS CO₂ AVOIDED</div>
              <div className="mt-3 flex justify-center gap-2"><Pill color="green">vs ICE baseline 120 g/km</Pill></div>
            </motion.div>
          </div>
          {/* floating leaves */}
          {Array.from({ length: 6 }).map((_, i) => (
            <motion.div key={i} className="absolute text-neon-green opacity-50"
              initial={{ x: Math.random() * 800, y: 400 }}
              animate={{ y: -40, x: `+=${(Math.random() - 0.5) * 100}` }}
              transition={{ duration: 8 + i, repeat: Infinity, delay: i * 1.3, ease: "linear" }}>
              <Leaf className="w-4 h-4" />
            </motion.div>
          ))}
        </GlassCard>

        <GlassCard className="h-[360px]">
          <div className="font-display text-sm mb-2">ENERGY MIX</div>
          <ResponsiveContainer width="100%" height="80%">
            <RadialBarChart innerRadius="30%" outerRadius="100%" data={mix} startAngle={180} endAngle={-180}>
              <PolarAngleAxis type="number" domain={[0, 50]} tick={false} />
              <RadialBar background dataKey="value" cornerRadius={6} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-2 gap-1 text-[11px]">
            {mix.map((m) => (
              <div key={m.name} className="flex items-center gap-2 font-mono">
                <span className="w-2 h-2 rounded-full" style={{ background: m.fill }} />
                <span className="text-muted-foreground">{m.name}</span>
                <span className="ml-auto">{m.value}%</span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <GlassCard glow="green">
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center gap-3"><Sun className="w-6 h-6 text-neon-amber" />
            <div><div className="font-mono text-neon-amber">{(data.total_energy_kwh * 0.38).toFixed(0)} kWh</div><div className="text-[11px] text-muted-foreground">Solar contribution</div></div></div>
          <div className="flex items-center gap-3"><Wind className="w-6 h-6 text-neon-cyan" />
            <div><div className="font-mono text-neon-cyan">{(data.total_energy_kwh * 0.27).toFixed(0)} kWh</div><div className="text-[11px] text-muted-foreground">Wind contribution</div></div></div>
          <div className="flex items-center gap-3"><Droplet className="w-6 h-6 text-primary" />
            <div><div className="font-mono text-primary">{(data.total_energy_kwh * 0.18).toFixed(0)} kWh</div><div className="text-[11px] text-muted-foreground">Hydro contribution</div></div></div>
        </div>
      </GlassCard>
    </div>
  );
}
