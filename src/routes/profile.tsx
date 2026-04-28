import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Zap, LogOut, Mail, Building, Calendar, Settings, Shield } from "lucide-react";
import { GlassCard, PageHeader } from "@/components/UI";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My Profile · VoltGrid" },
      { name: "description", content: "Manage your VoltGrid account settings" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("voltgrid_user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleLogout = () => {
    setIsLoading(true);
    localStorage.removeItem("voltgrid_auth_token");
    localStorage.removeItem("voltgrid_user");
    setTimeout(() => {
      navigate({ to: "/login" });
    }, 500);
  };

  if (!user) {
    return (
      <div className="p-5 md:p-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  const createdDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Today";

  return (
    <div className="p-5 md:p-8 space-y-6">
      <PageHeader eyebrow="// ACCOUNT SETTINGS" title="Your Profile" sub="Manage your VoltGrid account and preferences." />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <GlassCard className="lg:col-span-1">
          <div className="space-y-6">
            {/* Avatar */}
            <div className="flex flex-col items-center space-y-4">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name}
                  className="w-24 h-24 rounded-full border-2 border-primary shadow-[0_0_20px_var(--neon-cyan)]"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary text-primary-foreground grid place-items-center border-2 border-primary shadow-[0_0_20px_var(--neon-cyan)] text-2xl font-bold">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="text-center">
                <h2 className="text-xl font-semibold text-foreground">{user.name}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>

            {/* Account Status */}
            <div className="space-y-2 pt-4 border-t border-border">
              <div className="flex items-center gap-2 text-xs">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-foreground">Account Status: <span className="font-semibold">Active</span></span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <Shield className="w-3.5 h-3.5 text-primary" />
                <span className="text-muted-foreground">Verified Account</span>
              </div>
            </div>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-red-500/20 transition-colors disabled:opacity-50"
            >
              <LogOut className="w-4 h-4" />
              {isLoading ? "Signing out..." : "Sign Out"}
            </button>
          </div>
        </GlassCard>

        {/* Details Card */}
        <GlassCard className="lg:col-span-2">
          <div className="space-y-6">
            {/* Account Information */}
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-4">Account Information</h3>
              <div className="space-y-4">
                {/* Email */}
                <div className="flex items-start gap-4 pb-4 border-b border-border">
                  <Mail className="w-5 h-5 text-primary mt-1 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Email Address</p>
                    <p className="text-sm text-foreground font-mono mt-1">{user.email}</p>
                    <p className="text-xs text-green-500 mt-1">✓ Verified</p>
                  </div>
                </div>

                {/* Company */}
                <div className="flex items-start gap-4 pb-4 border-b border-border">
                  <Building className="w-5 h-5 text-primary mt-1 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Company / Fleet</p>
                    <p className="text-sm text-foreground font-mono mt-1">{user.company || "Not specified"}</p>
                  </div>
                </div>

                {/* Member Since */}
                <div className="flex items-start gap-4">
                  <Calendar className="w-5 h-5 text-primary mt-1 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-muted-foreground uppercase">Member Since</p>
                    <p className="text-sm text-foreground font-mono mt-1">{createdDate}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Fleet Settings */}
            <div className="pt-4 border-t border-border">
              <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Fleet Settings
              </h3>
              <div className="space-y-2">
                <button className="w-full text-left px-4 py-2.5 rounded-lg bg-muted hover:bg-muted/80 text-sm font-medium text-foreground transition-colors">
                  Manage Fleet Vehicles
                </button>
                <button className="w-full text-left px-4 py-2.5 rounded-lg bg-muted hover:bg-muted/80 text-sm font-medium text-foreground transition-colors">
                  Charging Preferences
                </button>
                <button className="w-full text-left px-4 py-2.5 rounded-lg bg-muted hover:bg-muted/80 text-sm font-medium text-foreground transition-colors">
                  Notification Settings
                </button>
                <button className="w-full text-left px-4 py-2.5 rounded-lg bg-muted hover:bg-muted/80 text-sm font-medium text-foreground transition-colors">
                  Privacy & Security
                </button>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Statistics */}
      <GlassCard>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center space-y-2">
            <p className="text-2xl font-bold text-primary">0</p>
            <p className="text-xs text-muted-foreground uppercase">Active Vehicles</p>
          </div>
          <div className="text-center space-y-2">
            <p className="text-2xl font-bold text-primary">0</p>
            <p className="text-xs text-muted-foreground uppercase">Routes Optimized</p>
          </div>
          <div className="text-center space-y-2">
            <p className="text-2xl font-bold text-primary">0</p>
            <p className="text-xs text-muted-foreground uppercase">Energy Saved</p>
          </div>
          <div className="text-center space-y-2">
            <p className="text-2xl font-bold text-primary">0</p>
            <p className="text-xs text-muted-foreground uppercase">Cost Saved</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
