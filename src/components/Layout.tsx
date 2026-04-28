import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Zap, ArrowRight, LogIn, LogOut, Settings } from "lucide-react";
import { useEffect, useState } from "react";

const NAV = [
  { to: "/", label: "Command" },
  { to: "/fleet", label: "Fleet" },
  { to: "/routes", label: "Routes" },
  { to: "/charging", label: "Charging" },
  { to: "/battery", label: "Battery" },
  { to: "/ai", label: "AI Core" },
  { to: "/delivery", label: "Delivery" },
  { to: "/sustainability", label: "Green" },
] as const;

export function Layout() {
  const loc = useLocation();
  const navigate = useNavigate();
  const [isAuth, setIsAuth] = useState(false);
  const [userName, setUserName] = useState("");
  const [userPicture, setUserPicture] = useState("");
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("voltgrid_auth_token");
    const user = localStorage.getItem("voltgrid_user");
    if (token && user) {
      setIsAuth(true);
      const userData = JSON.parse(user);
      setUserName(userData.name || userData.email || "User");
      setUserPicture(userData.picture || "");
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("voltgrid_auth_token");
    localStorage.removeItem("voltgrid_user");
    setIsAuth(false);
    setUserName("");
    setUserPicture("");
    setShowMenu(false);
    navigate({ to: "/login" });
  };
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-[1400px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl grid place-items-center bg-primary text-primary-foreground shadow-[var(--shadow-neon)]">
              <Zap className="w-5 h-5" strokeWidth={2.5} />
            </div>
            <div className="leading-none">
              <div className="font-display text-base text-foreground tracking-tight">VoltGrid</div>
              <div className="text-[9px] text-muted-foreground tracking-[0.2em] uppercase mt-0.5">EV Fleet OS</div>
            </div>
          </Link>

          <nav className="hidden lg:flex pill-nav p-1 gap-1 items-center">
            {NAV.map(({ to, label }) => {
              const active = loc.pathname === to;
              return (
                <Link key={to} to={to} className="relative">
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-primary rounded-full"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className={`relative px-4 py-1.5 text-sm font-medium rounded-full inline-block transition-colors ${active ? "text-primary-foreground" : "text-foreground/70 hover:text-foreground"}`}>
                    {label}
                  </span>
                </Link>
              );
            })}
          </nav>

          {isAuth ? (
            <div className="hidden md:flex items-center gap-3 relative">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium text-foreground/70 bg-muted hover:bg-muted/80 transition-colors"
              >
                {userPicture ? (
                  <img src={userPicture} alt={userName} className="w-6 h-6 rounded-full object-cover" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground grid place-items-center text-xs font-bold">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                )}
                <span>{userName.split(" ")[0]}</span>
              </button>

              {showMenu && (
                <div className="absolute top-full right-0 mt-2 w-48 rounded-lg border border-border bg-card shadow-xl overflow-hidden z-50">
                  <Link
                    to="/profile"
                    className="flex items-center gap-2 px-4 py-3 text-sm text-foreground hover:bg-muted transition-colors border-b border-border"
                    onClick={() => setShowMenu(false)}
                  >
                    <Settings className="w-4 h-4" />
                    My Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-500 hover:bg-muted transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="hidden md:inline-flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-opacity">
              Sign In <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        {/* mobile / tablet horizontal nav */}
        <div className="lg:hidden border-t border-border px-3 py-2 flex gap-1 overflow-x-auto">
          {NAV.map(({ to, label }) => {
            const active = loc.pathname === to;
            return (
              <Link key={to} to={to} className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium ${active ? "bg-primary text-primary-foreground" : "text-foreground/70 bg-muted"}`}>
                {label}
              </Link>
            );
          })}
        </div>
      </header>

      <main className="flex-1 min-w-0">
        <Outlet />
      </main>

      <footer className="border-t border-border mt-12">
        <div className="max-w-[1400px] mx-auto px-5 md:px-8 py-8 text-xs text-muted-foreground flex flex-wrap gap-4 justify-between">
          <div>© VoltGrid · EV Decision Engine · Insights derived from 1,131 charging sessions.</div>
          <div className="font-mono">v2.4 · Cloud Edge</div>
        </div>
      </footer>
    </div>
  );
}
