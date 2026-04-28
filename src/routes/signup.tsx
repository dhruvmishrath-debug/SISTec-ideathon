import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Zap, Mail, Lock, User, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/UI";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Sign Up · VoltGrid" },
      { name: "description", content: "Create a new VoltGrid account" },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    company: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Validation
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      setError("All fields are required");
      setIsLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      setIsLoading(false);
      return;
    }

    try {
      // Create user object
      const newUser = {
        name: formData.name,
        email: formData.email,
        company: formData.company || "VoltGrid Fleet",
        picture: `https://ui-avatars.com/api/?name=${formData.name}&background=random`,
        createdAt: new Date().toISOString(),
      };

      // Store in localStorage
      localStorage.setItem("voltgrid_user", JSON.stringify(newUser));
      localStorage.setItem("voltgrid_auth_token", "email-auth-token");

      setSuccess(true);

      // Redirect after 1.5s
      setTimeout(() => {
        navigate({ to: "/" });
      }, 1500);
    } catch (err) {
      setError("An error occurred during signup. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
      <GlassCard className="w-full max-w-md">
        <div className="space-y-6">
          {/* Logo & Header */}
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <div className="w-12 h-12 rounded-xl grid place-items-center bg-primary text-primary-foreground shadow-[var(--shadow-neon)]">
                <Zap className="w-6 h-6" strokeWidth={2.5} />
              </div>
            </div>
            <div>
              <h1 className="font-display text-2xl text-foreground">Create Account</h1>
              <p className="text-xs text-muted-foreground tracking-[0.1em] uppercase mt-1">VoltGrid EV Fleet OS</p>
            </div>
            <p className="text-sm text-muted-foreground pt-2">Join thousands of fleet managers optimizing EV logistics</p>
          </div>

          {/* Success Message */}
          {success && (
            <div className="rounded-lg bg-green-500/10 border border-green-500/20 p-4 text-center space-y-2">
              <p className="text-sm text-green-500 font-semibold">Account created! 🎉</p>
              <p className="text-xs text-muted-foreground">Welcome, {formData.name}!</p>
              <p className="text-xs text-muted-foreground">Redirecting to dashboard...</p>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-center">
              <p className="text-xs text-red-500">{error}</p>
            </div>
          )}

          {/* Sign Up Form */}
          <form onSubmit={handleSignup} className="space-y-4">
            {/* Name Field */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground uppercase tracking-widest flex items-center gap-2">
                <User className="w-3.5 h-3.5" />
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                disabled={isLoading}
                className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition disabled:opacity-50"
              />
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground uppercase tracking-widest flex items-center gap-2">
                <Mail className="w-3.5 h-3.5" />
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@company.com"
                disabled={isLoading}
                className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition disabled:opacity-50"
              />
            </div>

            {/* Company Field */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground uppercase tracking-widest">
                Company/Fleet Name
              </label>
              <input
                type="text"
                name="company"
                value={formData.company}
                onChange={handleChange}
                placeholder="Your Fleet Co."
                disabled={isLoading}
                className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition disabled:opacity-50"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground uppercase tracking-widest flex items-center gap-2">
                <Lock className="w-3.5 h-3.5" />
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                disabled={isLoading}
                className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition disabled:opacity-50"
              />
            </div>

            {/* Confirm Password Field */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-foreground uppercase tracking-widest flex items-center gap-2">
                <Lock className="w-3.5 h-3.5" />
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                disabled={isLoading}
                className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition disabled:opacity-50"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed mt-2"
            >
              {isLoading ? "Creating account..." : "Create Account"}
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          {/* Sign In Link */}
          <div className="pt-4 border-t border-border text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="text-primary font-semibold hover:underline">
                Sign in here
              </Link>
            </p>
          </div>

          {/* Footer */}
          <div className="text-center text-xs text-muted-foreground space-y-2 pt-4 border-t border-border">
            <p>By creating an account, you agree to our Terms of Service and Privacy Policy</p>
            <p>© VoltGrid · EV Fleet Management Platform</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
