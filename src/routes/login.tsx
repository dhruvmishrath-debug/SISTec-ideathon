import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Zap, LogIn, Mail, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/UI";

declare global {
  interface Window {
    google: any;
  }
}

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign In · VoltGrid" },
      { name: "description", content: "Sign in to VoltGrid EV Fleet Management" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [userInfo, setUserInfo] = useState<any>(null);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);

    script.onload = () => {
      if (window.google) {
        window.google.accounts.id.initialize({
          client_id: "839070530862-580i964p6cj9sm3qircr56i5ic6v8dgm.apps.googleusercontent.com",
          callback: handleGoogleLogin,
        });

        const element = document.getElementById("google-signin-button");
        if (element) {
          window.google.accounts.id.renderButton(element, {
            theme: "dark",
            size: "large",
            width: "100%",
          });
        }
      }
    };

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  const handleGoogleLogin = async (response: any) => {
    setIsLoading(true);
    try {
      const base64Url = response.credential.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      const userData = JSON.parse(jsonPayload);
      setUserInfo(userData);

      // Store auth token
      localStorage.setItem("voltgrid_auth_token", response.credential);
      localStorage.setItem("voltgrid_user", JSON.stringify(userData));

      // Redirect to dashboard after 1.5s
      setTimeout(() => {
        navigate({ to: "/" });
      }, 1500);
    } catch (error) {
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = (e.currentTarget.elements.namedItem("email") as HTMLInputElement).value;
    setIsLoading(true);
    // Simulate email login
    const emailUser = {
      email,
      name: email.split("@")[0],
      picture: `https://ui-avatars.com/api/?name=${email}&background=random`,
    };
    localStorage.setItem("voltgrid_user", JSON.stringify(emailUser));
    setTimeout(() => {
      navigate({ to: "/" });
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <GlassCard className="w-full max-w-md">
        <div className="space-y-8">
          {/* Logo & Header */}
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <div className="w-12 h-12 rounded-xl grid place-items-center bg-primary text-primary-foreground shadow-[var(--shadow-neon)]">
                <Zap className="w-6 h-6" strokeWidth={2.5} />
              </div>
            </div>
            <div>
              <h1 className="font-display text-2xl text-foreground">VoltGrid</h1>
              <p className="text-xs text-muted-foreground tracking-[0.1em] uppercase mt-1">EV Fleet OS</p>
            </div>
            <p className="text-sm text-muted-foreground pt-2">Sign in to manage your EV fleet</p>
          </div>

          {/* Success Message */}
          {userInfo && (
            <div className="rounded-lg bg-green-500/10 border border-green-500/20 p-4 text-center space-y-3">
              {userInfo.picture && (
                <img src={userInfo.picture} alt="Profile" className="w-12 h-12 rounded-full mx-auto border-2 border-green-500/30" />
              )}
              <div>
                <p className="text-sm text-green-500 font-semibold">Welcome, {userInfo.name}! 🎉</p>
                <p className="text-xs text-muted-foreground">{userInfo.email}</p>
                <p className="text-xs text-muted-foreground mt-1">Redirecting to dashboard...</p>
              </div>
            </div>
          )}

          {/* Google Sign-In */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-foreground uppercase tracking-widest">
              Quick Sign-In
            </label>
            <div
              id="google-signin-button"
              className="[&_div]:w-full [&_button]:w-full [&_button]:bg-primary [&_button]:border-primary [&_button]:text-primary-foreground [&_button]:font-semibold [&_button]:rounded-lg [&_button]:py-2.5"
            />
          </div>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-2 text-muted-foreground">or</span>
            </div>
          </div>

          {/* Email Sign-In */}
          <form onSubmit={handleEmailLogin} className="space-y-3">
            <label className="text-xs font-semibold text-foreground uppercase tracking-widest">
              Email Sign-In
            </label>
            <div className="space-y-2">
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                required
                className="w-full rounded-lg border border-border bg-card px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 bg-secondary text-secondary-foreground px-4 py-2.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Mail className="w-4 h-4" />
              {isLoading ? "Signing in..." : "Continue with Email"}
            </button>
          </form>

          {/* Sign Up Link */}
          <div className="pt-4 border-t border-border text-center">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/signup" className="text-primary font-semibold hover:underline">
                Sign up here
              </Link>
            </p>
          </div>

          {/* Footer */}
          <div className="text-center text-xs text-muted-foreground space-y-2 pt-4 border-t border-border">
            <p>By signing in, you agree to our Terms of Service</p>
            <p>© VoltGrid · EV Fleet Management Platform</p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
