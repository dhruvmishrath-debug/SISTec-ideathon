import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { IndianRupee, Navigation, PackageSearch, Route as RouteIcon, Zap, Plug } from "lucide-react";
import { GlassCard, KPI, PageHeader, Pill } from "@/components/UI";
import { loadInsights, type Insights } from "@/lib/insights";

type IndiaPath = {
  user: string;
  driver: string;
  vehicle: string;
  depot: string;
  destination: string;
  start: { lat: number; lng: number };
  end: { lat: number; lng: number };
  distanceKm: number;
  socStart: number;
  socEnd: number;
  energyKwh: number;
  costInr: number;
  charger: string;
  timeOfDay: string;
};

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

export const Route = createFileRoute("/routes")({
  head: () => ({
    meta: [
      { title: "India Route Optimization · VoltRoute" },
      { name: "description", content: "India-first EV logistics route optimization with searchable driver paths and Google Maps routing." },
    ],
  }),
  component: RoutesPage,
});

const GOOGLE_MAPS_KEY = "AIzaSyBqs3OkJsoDvlmaYb9cIbZPdCuNAbPLhx0";

function mapsUrl(path: IndiaPath) {
  const origin = `${path.start.lat},${path.start.lng}`;
  const destination = `${path.end.lat},${path.end.lng}`;
  return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`;
}

function googleEmbed(path: IndiaPath) {
  const origin = encodeURIComponent(`${path.start.lat},${path.start.lng}`);
  const destination = encodeURIComponent(`${path.end.lat},${path.end.lng}`);
  return `https://www.google.com/maps/embed/v1/directions?key=${GOOGLE_MAPS_KEY}&origin=${origin}&destination=${destination}&mode=driving&region=IN`;
}

export function RoutesPage() {
  const [data, setData] = useState<Insights | null>(null);
  const [paths, setPaths] = useState<IndiaPath[]>([]);
  const [stations, setStations] = useState<ChargingStation[]>([]);
  const [query, setQuery] = useState("User_1");
  const [selectedUser, setSelectedUser] = useState("User_1");

  useEffect(() => { loadInsights().then(setData); }, []);
  useEffect(() => { fetch("/data/india_user_paths.json").then((r) => r.json()).then(setPaths); }, []);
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return paths.filter((p) => !q || p.user.toLowerCase().includes(q) || p.driver.toLowerCase().includes(q)).slice(0, 12);
  }, [paths, query]);
  const selected = paths.find((p) => p.user === selectedUser) ?? paths[0];

  // Get charging stations matching the selected route's charger type
  const relevantStations = useMemo(() => {
    if (!selected || stations.length === 0) return [];
    return stations
      .filter(s => s["Charger Type"] === selected.charger)
      .slice(0, 8);
  }, [selected, stations]);

  if (!data || !selected) return <div className="p-8"><div className="h-24 rounded-xl glass shimmer" /></div>;

  const savedKm = Math.round(selected.distanceKm * 0.18);
  const savedKwh = Math.max(1, Math.round(savedKm / data.avg_km_per_kwh));
  const savedInr = Math.round(savedKwh * data.avg_cost_per_kwh * 83);

  return (
    <div className="p-5 md:p-8 space-y-6">
      <PageHeader eyebrow="// INDIA ROUTE OPTIMIZATION" title="Bharat Cargo Pathing" sub="Search a dataset user, inspect every EV cargo path, and open the best warehouse-to-drop route in Google Maps." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="India Paths" value={paths.length} accent="cyan" icon={<Navigation className="w-5 h-5" />} />
        <KPI label="Distance Saved" value={savedKm} suffix=" km" accent="green" icon={<RouteIcon className="w-5 h-5" />} />
        <KPI label="Energy Saved" value={savedKwh} suffix=" kWh" accent="purple" icon={<Zap className="w-5 h-5" />} />
        <KPI label="Cost Saved" value={savedInr} prefix="₹" accent="amber" icon={<IndianRupee className="w-5 h-5" />} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2 h-[520px] relative overflow-hidden p-0">
          <iframe title={`Google Maps route for ${selected.user}`} src={googleEmbed(selected)} className="absolute inset-0 h-full w-full border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-3 text-[10px] font-mono text-primary/80">
            <span className="rounded-full glass px-3 py-2">GOOGLE MAPS · INDIA · {selected.user}</span>
            <a href={mapsUrl(selected)} target="_blank" rel="noreferrer" className="rounded-full bg-primary px-3 py-2 font-semibold text-primary-foreground shadow-[var(--shadow-neon)]">OPEN BEST PATH</a>
          </div>
          <div className="absolute inset-x-3 bottom-3 grid gap-2 sm:grid-cols-3">
            <Pill color="green">{selected.depot}</Pill>
            <Pill color="cyan">{selected.destination}</Pill>
            <Pill color="purple">{selected.vehicle}</Pill>
          </div>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard>
            <div className="mb-3 flex items-center justify-between">
              <div className="font-display text-sm">SEARCH USER PATH</div>
              <PackageSearch className="h-4 w-4 text-primary" />
            </div>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search User_1 or Driver 1" className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm outline-none ring-primary/20 focus:ring-4" />
            <div className="mt-3 max-h-56 space-y-2 overflow-auto pr-1">
              {filtered.map((p) => (
                <button key={p.user} onClick={() => setSelectedUser(p.user)} className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${p.user === selected.user ? "border-primary bg-primary/10" : "border-border hover:bg-muted"}`}>
                  <div className="flex items-center justify-between gap-2"><span className="font-mono text-primary">{p.user}</span><span>{p.distanceKm} km</span></div>
                  <div className="mt-1 truncate text-muted-foreground">{p.depot} → {p.destination}</div>
                </button>
              ))}
            </div>
          </GlassCard>
          <GlassCard>
            <div className="font-display text-sm mb-2">BEST PATH DETAILS</div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-muted-foreground">Driver</span><span className="font-mono">{selected.driver}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">SOC Window</span><span className="font-mono">{selected.socStart}% → {selected.socEnd}%</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Energy</span><span className="font-mono">{selected.energyKwh} kWh</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Charge Cost</span><span className="font-mono">₹{selected.costInr}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Charger</span><span className="font-mono">{selected.charger}</span></div>
            </div>
          </GlassCard>
          <GlassCard>
            <div className="mb-3 flex items-center justify-between">
              <div className="font-display text-sm">EV CHARGING STATIONS</div>
              <Plug className="h-4 w-4 text-primary" />
            </div>
            <div className="max-h-56 space-y-2 overflow-auto pr-1 text-xs">
              {relevantStations.length > 0 ? (
                relevantStations.map((station, idx) => (
                  <div key={idx} className="rounded-lg border border-border bg-card/50 p-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-primary font-semibold">{station["Charging Station Location"]}</span>
                      <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">{station["Charger Type"]}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground text-xs">
                      <span>Station ID: {station["Charging Station ID"]}</span>
                    </div>
                    <div className="flex justify-between text-muted-foreground text-xs">
                      <span>Energy: {station["Energy Consumed (kWh)"]} kWh</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-muted-foreground text-xs p-2">No charging stations available for this route type</div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>


    </div>
  );
}