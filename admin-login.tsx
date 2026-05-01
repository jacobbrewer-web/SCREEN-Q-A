import { useState } from "react";
import { motion } from "framer-motion";
import { Shield, Lock, Eye, EyeOff, ArrowLeft, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";

interface AdminLoginProps {
  onLogin: (password: string) => void;
}

export default function AdminLogin({ onLogin }: AdminLoginProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/stats", {
        headers: { Authorization: `Bearer ${password}` },
      });

      if (res.ok) {
        onLogin(password);
      } else {
        setError("ACCESS DENIED // Incorrect credentials");
      }
    } catch {
      setError("CONNECTION FAILED // Server unreachable");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 font-mono">
      {/* Grid background */}
      <div className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(0,255,65,0.5) 40px, rgba(0,255,65,0.5) 41px), repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(0,255,65,0.5) 40px, rgba(0,255,65,0.5) 41px)"
        }}
      />

      <div className="absolute top-4 left-4">
        <Link href="/">
          <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-primary border border-transparent hover:border-primary/30 font-mono text-xs">
            <ArrowLeft className="w-3.5 h-3.5" />
            [BACK]
          </Button>
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm relative z-10"
      >
        <div className="glass-panel p-8 space-y-6" style={{ borderColor: "rgba(0,255,65,0.3)" }}>
          {/* Terminal header */}
          <div className="flex items-center gap-2 border-b border-primary/20 pb-4">
            <div className="w-2.5 h-2.5 rounded-full bg-destructive/70"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-primary/70" style={{ boxShadow: "0 0 4px rgba(0,255,65,0.8)" }}></div>
            <span className="ml-2 text-xs text-primary/40">admin@screenqa:~$</span>
            <span className="blink text-primary">_</span>
          </div>

          <div className="flex flex-col items-center gap-3 text-center">
            <Shield className="w-10 h-10 text-primary hacker-glow" />
            <div>
              <h1 className="text-lg font-bold text-primary hacker-glow tracking-widest">SECURE_ACCESS</h1>
              <p className="text-xs text-primary/40 mt-1 tracking-wide">// enter credentials to continue</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-primary/50 text-sm">$</span>
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="enter_password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                className="pl-7 pr-10 font-mono text-sm bg-black/50 border-primary/20 text-primary focus-visible:ring-primary/30 focus-visible:border-primary/50"
                autoFocus
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-primary/30 hover:text-primary transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-destructive text-center tracking-wide border border-destructive/30 py-2 bg-destructive/5"
              >
                ⚠ {error}
              </motion.p>
            )}

            <Button
              type="submit"
              className="w-full font-mono tracking-widest text-xs font-bold bg-primary text-black hover:bg-primary/90 glow-effect"
              disabled={loading || !password.trim()}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="blink">█</span>
                  AUTHENTICATING...
                </span>
              ) : (
                "[ AUTHENTICATE ]"
              )}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
