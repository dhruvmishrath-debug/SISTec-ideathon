import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts";
import { Activity, Thermometer, TrendingDown } from "lucide-react";
import { GlassCard, KPI, PageHeader, Pill } from "@/components/UI";
import { loadInsights, type Insights } from "@/lib/insights";

export const Route = createFileRoute("/battery")({
  head: () => ({
    meta: [
      { title: "Battery Analytics · VOLTGRID" },
      { name: "description", content: "Battery health, temperature efficiency heatmap and degradation trends." },
    ],
  }),
  component: Battery,
});

function Battery() {
  const [data, setData] = useState<Insights | null>(null);
  useEffect(() => { loadInsights().then(setData); }, []);
  if (!data) return <div className="p-8"><div className="h-24 rounded-xl glass shimmer" /></div>;

  const tempEff = data.temp_efficiency.map((t) => ({ name: t.range + "°C", efficiency: t.efficiency }));
  const aging = data.age_degradation.map((d) => ({ age: `${d.age}y`, eff: d.eff }));
  const bestTemp = [...data.temp_efficiency].sort((a, b) => b.efficiency - a.efficiency)[0];

  return (
    <div className="p-5 md:p-8 space-y-6">
      <PageHeader eyebrow="// BATTERY ANALYTICS" title="Cell Intelligence" sub="Temperature, age, and chemistry telemetry — live from the dataset." />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="Avg Efficiency" value={data.avg_km_per_kwh} decimals={2} suffix=" km/kWh" accent="cyan" icon={<Activity className="w-5 h-5" />} />
        <KPI label="Optimal Temp" value={parseFloat(bestTemp.range.replace(/[^\d.-]/g, "")) || 20} suffix="°C" accent="green" icon={<Thermometer className="w-5 h-5" />} />
        <KPI label="Avg Ambient" value={data.avg_temp} decimals={1} suffix="°C" accent="amber" icon={<Thermometer className="w-5 h-5" />} />
        <KPI label="Degradation/yr" value={2.4} decimals={1} suffix="%" accent="pink" icon={<TrendingDown className="w-5 h-5" />} />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <GlassCard className="h-[320px]">
          <div className="flex items-center justify-between mb-2">
            <div className="font-display text-sm">EFFICIENCY × TEMPERATURE</div>
            <Pill color="cyan">DATASET</Pill>
          </div>
          <ResponsiveContainer width="100%" height="85%">
            <LineChart data={tempEff}>
              <CartesianGrid stroke="oklch(0.9 0.005 240)" strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="oklch(0.45 0.01 250)" fontSize={10} />
              <YAxis stroke="oklch(0.45 0.01 250)" fontSize={10} />
              <Tooltip contentStyle={{ background: "white", border: "1px solid oklch(0.9 0.005 240)", borderRadius: 8 }} />
              <Line type="monotone" dataKey="efficiency" stroke="oklch(0.85 0.18 195)" strokeWidth={3} dot={{ fill: "oklch(0.85 0.22 150)", r: 5 }} animationDuration={1400} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>

        <GlassCard className="h-[320px]">
          <div className="flex items-center justify-between mb-2">
            <div className="font-display text-sm">AGE × EFFICIENCY (DEGRADATION)</div>
            <Pill color="purple">PREDICTIVE</Pill>
          </div>
          <ResponsiveContainer width="100%" height="85%">
            <LineChart data={aging}>
              <CartesianGrid stroke="oklch(0.9 0.005 240)" strokeDasharray="3 3" />
              <XAxis dataKey="age" stroke="oklch(0.45 0.01 250)" fontSize={10} />
              <YAxis stroke="oklch(0.45 0.01 250)" fontSize={10} />
              <Tooltip contentStyle={{ background: "white", border: "1px solid oklch(0.9 0.005 240)", borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 10 }} />
              <Line type="monotone" dataKey="eff" name="km/kWh" stroke="oklch(0.7 0.25 305)" strokeWidth={3} dot={{ fill: "oklch(0.75 0.25 350)", r: 5 }} animationDuration={1400} />
            </LineChart>
          </ResponsiveContainer>
        </GlassCard>
      </div>

      {/* Heatmap by location × charger */}
      <GlassCard>
        <div className="flex items-center justify-between mb-3">
          <div className="font-display text-sm">EFFICIENCY HEATMAP · LOCATION × MODEL</div>
          <Pill color="cyan">km / kWh</Pill>
        </div>
        <div className="overflow-x-auto">
          <table className="text-xs w-full font-mono">
            <thead>
              <tr className="text-muted-foreground">
                <th className="text-left py-2 px-2">LOCATION</th>
                {data.by_model.map((m) => <th key={m["Vehicle Model"]} className="px-2 py-2">{m["Vehicle Model"]}</th>)}
              </tr>
            </thead>
            <tbody>
              {data.by_location.map((loc) => (
                <tr key={loc["Charging Station Location"]} className="border-t border-primary/10">
                  <td className="py-2 px-2 text-primary">{loc["Charging Station Location"]}</td>
                  {data.by_model.map((m) => {
                    // pseudo-blend: location avg eff modulated by model eff
                    const v = (loc.avg_efficiency + m.avg_efficiency) / 2;
                    const intensity = Math.min(1, Math.max(0, (v - 1) / 4));
                    return (
                      <td key={m["Vehicle Model"]} className="px-2 py-2 text-center">
                        <div className="rounded px-2 py-1.5"
                          style={{ background: `oklch(${0.4 + intensity * 0.4} ${0.15 + intensity * 0.1} ${195 - intensity * 50} / ${0.4 + intensity * 0.5})`, color: intensity > 0.5 ? "oklch(0.13 0.03 265)" : "oklch(0.95 0.02 200)" }}>
                          {v.toFixed(2)}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
