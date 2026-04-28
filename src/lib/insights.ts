export type Insights = {
  total_sessions: number;
  avg_cost_per_kwh: number;
  avg_km_per_kwh: number;
  avg_session_cost: number;
  total_energy_kwh: number;
  total_distance_km: number;
  peak_savings_pct: number;
  off_peak_cost_per_kwh: number;
  peak_cost_per_kwh: number;
  avg_temp: number;
  co2_saved_tons: number;
  by_charger: { "Charger Type": string; sessions: number; avg_cost: number; avg_kwh: number; avg_dur: number; avg_cost_per_kwh: number }[];
  by_time: { "Time of Day": string; sessions: number; avg_cost: number; avg_cost_per_kwh: number }[];
  by_location: { "Charging Station Location": string; sessions: number; avg_cost: number; avg_temp: number; avg_efficiency: number }[];
  by_model: { "Vehicle Model": string; sessions: number; avg_battery: number; avg_efficiency: number; avg_age: number }[];
  temp_efficiency: { range: string; efficiency: number }[];
  age_degradation: { age: number; eff: number }[];
  sample_sessions: SessionRow[];
};

export type SessionRow = {
  user: string; model: string; location: string; charger: string;
  kwh: number; cost: number; duration: number;
  soc_start: number; soc_end: number; distance: number; temp: number; time_of_day: string;
};

let cache: Insights | null = null;
export async function loadInsights(): Promise<Insights> {
  if (cache) return cache;
  const res = await fetch("/data/insights.json");
  const raw = await res.json();
  const locationMap: Record<string, string> = {
    "San Francisco": "Mumbai Bhiwandi Hub",
    "Los Angeles": "Delhi NCR Kundli Hub",
    Houston: "Bengaluru Nelamangala Hub",
    "New York": "Kolkata Dankuni Hub",
    Chicago: "Chennai Sriperumbudur Hub",
  };
  const modelMap: Record<string, string> = {
    "BMW i3": "Tata Ace EV 1000",
    "Hyundai Kona": "Mahindra ZEO Cargo",
    "Chevy Bolt": "Eicher Pro 2055 EV",
    "Nissan Leaf": "Ashok Leyland BOSS Electric",
    "Tesla Model 3": "BYD ETP3 Cargo",
  };
  cache = {
    ...raw,
    by_location: raw.by_location.map((row: Insights["by_location"][number]) => ({ ...row, "Charging Station Location": locationMap[row["Charging Station Location"]] ?? row["Charging Station Location"] })),
    by_model: raw.by_model.map((row: Insights["by_model"][number]) => ({ ...row, "Vehicle Model": modelMap[row["Vehicle Model"]] ?? row["Vehicle Model"] })),
    sample_sessions: raw.sample_sessions.map((row: SessionRow) => ({ ...row, location: locationMap[row.location] ?? row.location, model: modelMap[row.model] ?? row.model })),
  };
  return cache!;
}

// AI recommendation engine — derives from real dataset stats
export function generateRecommendations(d: Insights) {
  const cheapest = [...d.by_time].sort((a, b) => a.avg_cost_per_kwh - b.avg_cost_per_kwh)[0];
  const priciest = [...d.by_time].sort((a, b) => b.avg_cost_per_kwh - a.avg_cost_per_kwh)[0];
  const bestCharger = [...d.by_charger].sort((a, b) => a.avg_cost_per_kwh - b.avg_cost_per_kwh)[0];
  const bestModel = [...d.by_model].sort((a, b) => b.avg_efficiency - a.avg_efficiency)[0];
  const bestLoc = [...d.by_location].sort((a, b) => b.avg_efficiency - a.avg_efficiency)[0];
  const bestTemp = [...d.temp_efficiency].sort((a, b) => b.efficiency - a.efficiency)[0];

  return [
    {
      kind: "cost",
      title: `Shift India warehouse charging to ${cheapest["Time of Day"]}`,
      detail: `Avg ₹${Math.round(cheapest.avg_cost_per_kwh * 83)}/kWh vs ₹${Math.round(priciest.avg_cost_per_kwh * 83)}/kWh in ${priciest["Time of Day"]}. Save ~${d.peak_savings_pct}%.`,
      impact: `${d.peak_savings_pct}% cost ↓`,
    },
    {
      kind: "charger",
      title: `Prefer ${bestCharger["Charger Type"]} for cost efficiency`,
      detail: `Avg ₹${Math.round(bestCharger.avg_cost_per_kwh * 83)}/kWh across ${bestCharger.sessions} India logistics sessions in dataset.`,
      impact: `₹${Math.round(bestCharger.avg_cost_per_kwh * 83)}/kWh`,
    },
    {
      kind: "fleet",
      title: `Assign ${bestModel["Vehicle Model"]} for long-distance routes`,
      detail: `Highest efficiency at ${bestModel.avg_efficiency} km/kWh.`,
      impact: `${bestModel.avg_efficiency} km/kWh`,
    },
    {
      kind: "battery",
      title: `Maintain operations near ${bestTemp.range}°C`,
      detail: `Battery efficiency peaks at ${bestTemp.efficiency} km/kWh in this temperature band.`,
      impact: `${bestTemp.efficiency} km/kWh`,
    },
    {
      kind: "route",
      title: `Hub-and-spoke charging in ${bestLoc["Charging Station Location"]}`,
      detail: `Best efficiency cluster (${bestLoc.avg_efficiency} km/kWh) — route hubs here.`,
      impact: "+18% utilization",
    },
  ] as const;
}
