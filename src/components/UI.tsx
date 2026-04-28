import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, type ReactNode } from "react";

export function PageHeader({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  const words = title.split(" ");
  const first = words[0];
  const rest = words.slice(1).join(" ");
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
      <div className="text-[11px] tracking-[0.25em] text-primary font-mono uppercase">{eyebrow.replace(/^\/\/\s*/, "")}</div>
      <h1 className="font-display text-4xl md:text-5xl mt-2 text-foreground tracking-tight">
        <span>{first}</span>
        {rest && <> <span className="text-primary">— {rest}</span></>}
      </h1>
      {sub && <p className="text-[15px] text-muted-foreground mt-3 max-w-2xl leading-relaxed">{sub}</p>}
    </motion.div>
  );
}

export function GlassCard({ children, className = "", glow = "cyan" }: { children: ReactNode; className?: string; glow?: "cyan" | "purple" | "green" | "none" | "dark" }) {
  if (glow === "dark") {
    return (
      <motion.div
        whileHover={{ y: -2 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className={`glass-dark rounded-2xl p-5 ${className}`}
      >
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={`glass rounded-2xl p-5 transition-shadow hover:shadow-[var(--shadow-elevated)] ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function CountUp({ value, decimals = 0, prefix = "", suffix = "" }: { value: number; decimals?: number; prefix?: string; suffix?: string }) {
  const mv = useMotionValue(0);
  const rounded = useTransform(mv, (v) => `${prefix}${v.toFixed(decimals)}${suffix}`);
  useEffect(() => {
    const controls = animate(mv, value, { duration: 1.4, ease: "easeOut" });
    return controls.stop;
  }, [value, mv]);
  return <motion.span>{rounded}</motion.span>;
}

export function KPI({ label, value, decimals = 0, prefix = "", suffix = "", accent = "cyan", icon }: {
  label: string; value: number; decimals?: number; prefix?: string; suffix?: string;
  accent?: "cyan" | "purple" | "green" | "amber" | "pink"; icon?: ReactNode;
}) {
  const isPrimary = accent === "green" || accent === "cyan";
  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="rounded-2xl p-5 bg-card border border-border shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-elevated)] transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-widest text-muted-foreground font-medium">{label}</div>
          <div className={`mt-3 font-display text-3xl md:text-4xl tracking-tight ${isPrimary ? "text-foreground" : "text-foreground"}`}>
            <CountUp value={value} decimals={decimals} prefix={prefix} suffix={suffix} />
          </div>
        </div>
        {icon && (
          <div className={`shrink-0 w-10 h-10 rounded-xl grid place-items-center ${isPrimary ? "bg-primary/10 text-primary" : "bg-secondary text-secondary-foreground"}`}>
            {icon}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function Pill({ children, color = "cyan" }: { children: ReactNode; color?: "cyan" | "green" | "purple" | "amber" | "pink" }) {
  const styles: Record<string, string> = {
    green: "bg-primary/10 text-primary border-primary/20",
    cyan: "bg-secondary text-secondary-foreground border-transparent",
    purple: "bg-foreground/5 text-foreground border-border",
    amber: "bg-[oklch(0.96_0.06_85)] text-[oklch(0.4_0.12_75)] border-[oklch(0.9_0.08_85)]",
    pink: "bg-[oklch(0.96_0.04_0)] text-[oklch(0.45_0.18_0)] border-[oklch(0.9_0.05_0)]",
  };
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-mono uppercase tracking-wider border ${styles[color]}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current pulse-glow" />
      {children}
    </span>
  );
}

/* Spec chip for hero (RANGE / BATTERY / POWER / FAST CHARGE) */
export function SpecChip({ label, value, className = "", delay = 0 }: { label: string; value: string; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 200, damping: 18 }}
      className={`chip float-y ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <div className="text-[9px] tracking-[0.2em] text-white/50 uppercase font-mono">{label}</div>
      <div className="text-base font-display tracking-tight mt-0.5">{value}</div>
    </motion.div>
  );
}
