import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import {
  Truck, BatteryCharging, Zap, DollarSign, Activity, Sparkles, ArrowRight,
  Gauge, Palette, Shield, Cpu, Plug, Plus, Car,
} from "lucide-react";
import { GlassCard, KPI, Pill, SpecChip, CountUp } from "@/components/UI";
import { loadInsights, generateRecommendations, type Insights } from "@/lib/insights";
import evHero from "@/assets/ev-hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VoltGrid — EV Decision Engine" },
      { name: "description", content: "AI-powered EV fleet management: route optimization, smart charging, battery health and live telemetry derived from real charging-session data." },
      { property: "og:title", content: "VoltGrid — EV Decision Engine" },
      { property: "og:description", content: "Designed for intelligent charging. Optimize routes, minimize cost, extend battery life." },
    ],
  }),
  component: Home,
});

// Real EV makers building logistics / cargo / loading vehicles
// (electric trucks, vans and movers used to load, unload and shift goods from warehouses)
const BRANDS = ["Tata Ace", "Mahindra", "Ashok Leyland", "Eicher", "Rivian", "Ford Pro", "Mercedes", "Volvo", "BYD"] as const;

const VEHICLES = [
  { brand: "Tata Ace",       name: "Ace EV 1000",     year: 2026, range: 154, battery: 21.3, power: 27,  fast: "10–80% in 65 min" },
  { brand: "Tata Ace",       name: "Ace Pro EV",      year: 2026, range: 140, battery: 18.0, power: 27,  fast: "10–80% in 70 min" },
  { brand: "Mahindra",       name: "eSupro Cargo",    year: 2026, range: 125, battery: 25.0, power: 30,  fast: "0–80% in 90 min" },
  { brand: "Mahindra",       name: "Treo Zor",        year: 2026, range: 125, battery: 7.4,  power: 8,   fast: "0–100% in 3h 50m" },
  { brand: "Ashok Leyland",  name: "BOSS EV 1115",    year: 2026, range: 200, battery: 120.0, power: 160, fast: "20–80% in 90 min" },
  { brand: "Ashok Leyland",  name: "Dost EV",         year: 2026, range: 180, battery: 30.0, power: 45,  fast: "0–80% in 60 min" },
  { brand: "Eicher",         name: "Pro 2055 EV",     year: 2026, range: 200, battery: 110.0, power: 150, fast: "20–80% in 90 min" },
  { brand: "Rivian",         name: "EDV 700",         year: 2026, range: 241, battery: 135.0, power: 250, fast: "10–80% in 50 min" },
  { brand: "Rivian",         name: "EDV 500",         year: 2026, range: 193, battery: 120.0, power: 250, fast: "10–80% in 45 min" },
  { brand: "Ford Pro",       name: "E-Transit 350",   year: 2026, range: 201, battery: 89.0, power: 198, fast: "15–80% in 34 min" },
  { brand: "Mercedes",       name: "eSprinter Cargo", year: 2026, range: 248, battery: 113.0, power: 150, fast: "10–80% in 42 min" },
  { brand: "Volvo",          name: "FL Electric",     year: 2026, range: 300, battery: 265.0, power: 200, fast: "20–80% in 60 min" },
  { brand: "Volvo",          name: "FE Electric",     year: 2026, range: 275, battery: 265.0, power: 225, fast: "20–80% in 60 min" },
  { brand: "BYD",            name: "T3 Cargo Van",    year: 2026, range: 300, battery: 50.3, power: 100, fast: "30–80% in 90 min" },
  { brand: "BYD",            name: "ETP3 Cargo",      year: 2026, range: 250, battery: 41.7, power: 75,  fast: "30–80% in 80 min" },
];

const SIDE_TABS = [
  { id: "performance", label: "Performance", icon: Gauge },
  { id: "design", label: "Design", icon: Palette },
  { id: "safety", label: "Safety", icon: Shield },
  { id: "tech", label: "Tech", icon: Cpu },
  { id: "charging", label: "Charging", icon: Plug },
];

function Home() {
  const [data, setData] = useState<Insights | null>(null);
  const [brand, setBrand] = useState<string>("Tata Ace");
  const [vehicleIdx, setVehicleIdx] = useState(0);
  const [tab, setTab] = useState("design");
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); loadInsights().then(setData); }, []);

  const filteredVehicles = useMemo(() => VEHICLES.filter(v => v.brand === brand), [brand]);
  const vehicle = filteredVehicles[vehicleIdx] ?? VEHICLES[0];

  // reset vehicleIdx when brand changes
  useEffect(() => { setVehicleIdx(0); }, [brand]);

  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-8 py-8 md:py-12 space-y-20">
      {/* ============ HERO ============ */}
      <section>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <h1 className="font-display text-5xl md:text-7xl tracking-tight text-foreground leading-[0.95]">
              {vehicle.brand} <span className="text-foreground/30">—</span>{" "}
              <span className="text-primary">{vehicle.name.split(" ")[0]}</span>
            </h1>
            <p className="text-muted-foreground mt-3 text-sm">
              {vehicle.name} · {vehicle.year}
            </p>
          </div>
          <div className="pill-nav p-1 flex gap-1 overflow-x-auto max-w-full">
            {BRANDS.map((b) => {
              const active = brand === b;
              return (
                <button
                  key={b}
                  onClick={() => setBrand(b)}
                  className="relative shrink-0"
                >
                  {active && mounted && (
                    <motion.span layoutId="brand-pill" className="absolute inset-0 bg-secondary rounded-full" transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                  )}
                  <span className={`relative px-4 py-1.5 text-sm font-medium rounded-full inline-block transition-colors ${active ? "text-secondary-foreground" : "text-foreground/70 hover:text-foreground"}`}>
                    {b}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid lg:grid-cols-[180px_1fr_360px] gap-6">
          {/* side tabs */}
          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible">
            {SIDE_TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`shrink-0 flex items-center gap-2 px-4 py-3 rounded-full text-sm font-medium border transition-all ${
                    active
                      ? "bg-secondary text-secondary-foreground border-secondary"
                      : "bg-card text-foreground/70 border-border hover:border-foreground/30"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </div>

          {/* hero showcase */}
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-muted to-background border border-border min-h-[480px] md:min-h-[560px]">
            {/* radial backdrop */}
            <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% 60%, oklch(0.72 0.18 152 / 0.12), transparent 60%)" }} />
            {/* car */}
            <AnimatePresence mode="wait">
              <motion.img
                key={vehicle.name}
                src={evHero}
                alt={`${vehicle.brand} ${vehicle.name}`}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 w-full h-full object-contain object-center scale-[1.05]"
                width={1280}
                height={896}
              />
            </AnimatePresence>

            {/* top caption */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="absolute left-1/2 -translate-x-1/2 top-6 text-center px-6 z-10 pointer-events-none"
            >
              <div className="text-[10px] tracking-[0.4em] font-mono text-foreground/40">
                {vehicle.year} · SIGNATURE
              </div>
              <div className="font-display text-4xl md:text-6xl tracking-tight text-foreground/15 mt-1">
                {vehicle.name.split(" ")[0].toUpperCase()}
              </div>
            </motion.div>

            {/* floating spec chips */}
            <SpecChip label="Range"      value={`${vehicle.range} km`}    className="absolute top-8 left-8"          delay={0.1} />
            <SpecChip label="Battery"    value={`${vehicle.battery} kWh`} className="absolute top-8 right-8"         delay={0.2} />
            <SpecChip label="Power"      value={`${vehicle.power} kW`}    className="absolute bottom-24 left-8"      delay={0.3} />
            <SpecChip label="Fast Charge" value={vehicle.fast}            className="absolute bottom-24 right-8"     delay={0.4} />

            {/* vehicle selector at bottom */}
            <div className="absolute left-1/2 -translate-x-1/2 bottom-5 flex gap-2">
              {filteredVehicles.map((v, i) => {
                const active = i === vehicleIdx;
                return (
                  <button
                    key={v.name}
                    onClick={() => setVehicleIdx(i)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-card border transition-all ${
                      active ? "border-primary ring-2 ring-primary/30 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Car className="w-3.5 h-3.5" />
                    {v.name}
                    <span className="text-muted-foreground">{v.range}km</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* dark feature card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-dark rounded-3xl p-5 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 grid place-items-center">
                <Sparkles className="w-4 h-4 text-primary" />
              </div>
              <div>
                <div className="text-[9px] tracking-[0.25em] text-white/50 uppercase font-mono">Feature</div>
                <div className="font-display text-lg tracking-tight">Unsurpassed Range</div>
              </div>
            </div>

            <div className="bg-white/5 backdrop-blur rounded-2xl p-4 text-sm text-white/80 leading-relaxed">
              A handcrafted {vehicle.battery} kWh lithium-ion pack unleashes a {vehicle.range} km range
              with a potent {vehicle.power} kW motor. Fast charge {vehicle.fast.toLowerCase()}.
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 rounded-2xl p-3">
                <div className="text-[9px] tracking-[0.2em] text-white/50 uppercase font-mono">Range</div>
                <div className="font-display text-xl mt-1">{vehicle.range} km</div>
              </div>
              <div className="bg-white/5 rounded-2xl p-3">
                <div className="text-[9px] tracking-[0.2em] text-white/50 uppercase font-mono">Battery</div>
                <div className="font-display text-xl mt-1">{vehicle.battery} kWh</div>
              </div>
            </div>

            <Link to="/fleet" className="bg-white text-secondary rounded-2xl px-4 py-3 flex items-center justify-between text-sm font-medium hover:bg-white/90 transition">
              Launch Dashboard <ArrowRight className="w-4 h-4" />
            </Link>

            <Link to="/charging" className="border border-white/15 rounded-2xl px-4 py-3 flex items-center justify-between text-sm text-white/80 hover:bg-white/5 transition">
              <span className="flex items-center gap-2"><Plus className="w-4 h-4" /> ev-accessories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ============ FEATURE HIGHLIGHTS ============ */}
      <section>
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <div className="text-[11px] tracking-[0.3em] text-primary font-mono uppercase">Feature Highlights</div>
            <h2 className="font-display text-3xl md:text-5xl tracking-tight mt-2 max-w-2xl">
              Designed for intelligent charging
            </h2>
          </div>
          <Pill color="green">{data ? `${data.total_sessions} sessions analyzed` : "Loading dataset…"}</Pill>
        </div>

        {data && (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KPI label="Active Vehicles" value={48} accent="green" icon={<Truck className="w-5 h-5" />} />
              <KPI label="Energy Delivered" value={data.total_energy_kwh} suffix=" kWh" accent="green" icon={<Zap className="w-5 h-5" />} />
              <KPI label="Avg $/kWh" value={data.avg_cost_per_kwh} decimals={2} prefix="$" accent="cyan" icon={<DollarSign className="w-5 h-5" />} />
              <KPI label="Fleet Efficiency" value={data.avg_km_per_kwh} decimals={2} suffix=" km/kWh" accent="green" icon={<Activity className="w-5 h-5" />} />
            </div>
          </>
        )}
      </section>

      {/* ============ LIVE DATA + AI RECS ============ */}
      {data && <LiveSection data={data} />}

      {/* ============ MODULES ============ */}
      <section>
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <div className="text-[11px] tracking-[0.3em] text-primary font-mono uppercase">Platform Modules</div>
            <h2 className="font-display text-3xl md:text-5xl tracking-tight mt-2">
              The complete <span className="text-primary">decision engine</span>
            </h2>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { to: "/fleet",  label: "Fleet",       desc: "Live roster, battery health, status pulses.", icon: Truck },
            { to: "/routes", label: "Routes",      desc: "A* + traffic + battery-aware routing.",        icon: Activity },
            { to: "/charging", label: "Charging",  desc: "Peak vs off-peak optimization.",               icon: BatteryCharging },
            { to: "/battery", label: "Battery",    desc: "Temp × efficiency degradation analytics.",     icon: Gauge },
            { to: "/ai",      label: "AI Core",    desc: "Recommendations from real session data.",      icon: Cpu },
            { to: "/delivery",label: "Delivery",   desc: "Timeline tracking & ETAs.",                    icon: ArrowRight },
            { to: "/sustainability", label: "Green", desc: "CO₂ saved, renewable mix.",                  icon: Sparkles },
            { to: "/charging", label: "Stations",  desc: "Station map & queue optimization.",            icon: Plug },
          ].map(({ to, label, desc, icon: Icon }, i) => (
            <motion.div
              key={`${to}-${label}`}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
            >
              <Link to={to} className="group block rounded-2xl bg-card border border-border p-5 hover:border-primary/40 hover:shadow-[var(--shadow-elevated)] transition-all h-full">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary grid place-items-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="font-display text-lg tracking-tight">{label}</div>
                <div className="text-sm text-muted-foreground mt-1">{desc}</div>
                <div className="mt-3 inline-flex items-center gap-1 text-xs text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Open module <ArrowRight className="w-3 h-3" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

function LiveSection({ data }: { data: Insights }) {
  const recs = generateRecommendations(data);
  const energySeries = data.by_time.map((t) => ({ name: t["Time of Day"], sessions: t.sessions, cost: t.avg_cost_per_kwh }));
  const [feed, setFeed] = useState(data.sample_sessions.slice(0, 5));
  useEffect(() => {
    const id = setInterval(() => {
      const pool = data.sample_sessions;
      setFeed((prev) => [pool[Math.floor(Math.random() * pool.length)], ...prev].slice(0, 5));
    }, 2400);
    return () => clearInterval(id);
  }, [data]);

  return (
    <section className="grid lg:grid-cols-3 gap-4">
      <GlassCard className="lg:col-span-2 h-[340px]">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="font-display text-base tracking-tight">Sessions by time of day</div>
            <div className="text-xs text-muted-foreground mt-0.5">Off-peak windows reveal a {data.peak_savings_pct}% cost saving</div>
          </div>
          <Pill color="green">Live dataset</Pill>
        </div>
        <ResponsiveContainer width="100%" height="80%">
          <AreaChart data={energySeries}>
            <defs>
              <linearGradient id="g-primary" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%"  stopColor="oklch(0.72 0.18 152)" stopOpacity={0.4} />
                <stop offset="100%" stopColor="oklch(0.72 0.18 152)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="oklch(0.9 0.005 240)" strokeDasharray="3 3" />
            <XAxis dataKey="name" stroke="oklch(0.45 0.01 250)" fontSize={11} />
            <YAxis stroke="oklch(0.45 0.01 250)" fontSize={11} />
            <Tooltip contentStyle={{ background: "white", border: "1px solid oklch(0.9 0.005 240)", borderRadius: 12, fontSize: 12 }} />
            <Area type="monotone" dataKey="sessions" stroke="oklch(0.72 0.18 152)" strokeWidth={2.5} fill="url(#g-primary)" />
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>

      <GlassCard glow="dark" className="h-[340px] overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <div className="font-display text-base tracking-tight text-white">Telemetry stream</div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase text-primary">
            <span className="w-1.5 h-1.5 rounded-full bg-primary pulse-glow" /> Live
          </span>
        </div>
        <div className="space-y-2">
          <AnimatePresence initial={false}>
            {feed.map((s, i) => (
              <motion.div key={`${s.user}-${i}`}
                initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                className="flex items-center gap-3 text-xs bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white/85">
                <Truck className="w-3.5 h-3.5 text-primary shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="font-mono truncate">{s.user} · {s.model}</div>
                  <div className="text-white/50 truncate">{s.location} · {s.charger}</div>
                </div>
                <div className="text-right">
                  <div className="text-primary font-mono">{s.soc_end.toFixed(0)}%</div>
                  <div className="text-[10px] text-white/40">${s.cost.toFixed(2)}</div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </GlassCard>

      <div className="lg:col-span-3 grid md:grid-cols-3 gap-4">
        {recs.slice(0, 3).map((r, i) => (
          <motion.div key={i}
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
            className="rounded-2xl p-5 bg-card border border-border hover:border-primary/40 transition-all">
            <div className="text-[10px] uppercase tracking-widest text-primary font-mono">{r.kind} · AI</div>
            <div className="font-display text-lg tracking-tight mt-2">{r.title}</div>
            <div className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{r.detail}</div>
            <div className="mt-3 inline-flex items-center gap-1.5 text-xs text-primary font-medium">
              <BatteryCharging className="w-3.5 h-3.5" /> {r.impact}
            </div>
          </motion.div>
        ))}
      </div>

      <div className="lg:col-span-3 flex items-center justify-center pt-4">
        <div className="text-center">
          <div className="text-3xl font-display tracking-tight">
            <CountUp value={data.co2_saved_tons} decimals={1} suffix=" t CO₂ saved" />
          </div>
          <div className="text-sm text-muted-foreground mt-1">Across {data.total_sessions} optimized charging sessions</div>
        </div>
      </div>
    </section>
  );
}
