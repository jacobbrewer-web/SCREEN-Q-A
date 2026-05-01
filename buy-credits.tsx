import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Zap, CheckCircle, Terminal, ShieldAlert, Star, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { useCredits } from "@/hooks/use-credits";

const PACKAGES = [
  {
    id: "starter",
    name: "STARTER_PACK",
    credits: 25,
    price: 2.99,
    tag: null,
    perCredit: "0.12",
    features: ["25 screen analyses", "Full AI vision", "Session history"],
  },
  {
    id: "pro",
    name: "PRO_PACK",
    credits: 100,
    price: 7.99,
    tag: "BEST VALUE",
    perCredit: "0.08",
    features: ["100 screen analyses", "Full AI vision", "Session history", "Priority queue"],
  },
  {
    id: "elite",
    name: "ELITE_PACK",
    credits: 500,
    price: 24.99,
    tag: "MAX POWER",
    perCredit: "0.05",
    features: ["500 screen analyses", "Full AI vision", "Session history", "Priority queue", "Bulk discount"],
  },
];

const STORAGE_KEY = "screenqa_credits";

function addCreditsToStorage(amount: number) {
  const current = parseInt(localStorage.getItem(STORAGE_KEY) ?? "0", 10);
  localStorage.setItem(STORAGE_KEY, String(current + amount));
}

export default function BuyCredits() {
  const [, navigate] = useLocation();
  const { credits } = useCredits();
  const [purchasing, setPurchasing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ credits: number } | null>(null);
  const [verifying, setVerifying] = useState(false);

  // Handle Stripe return with session_id
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get("session_id");
    const cancelled = params.get("cancelled");

    if (cancelled) {
      setError("Payment cancelled. No charges were made.");
      window.history.replaceState({}, "", window.location.pathname);
      return;
    }

    if (sessionId) {
      setVerifying(true);
      window.history.replaceState({}, "", window.location.pathname);

      fetch(`/api/stripe/verify-session?session_id=${sessionId}`)
        .then(r => r.json())
        .then(data => {
          if (data.credits) {
            addCreditsToStorage(data.credits);
            setSuccess({ credits: data.credits });
          } else {
            setError(data.error ?? "Could not verify payment.");
          }
        })
        .catch(() => setError("Server error verifying payment."))
        .finally(() => setVerifying(false));
    }
  }, []);

  const handleBuy = async (pkg: typeof PACKAGES[0]) => {
    setPurchasing(pkg.id);
    setError(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId: pkg.id }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setError(data.error ?? "Failed to start checkout.");
        setPurchasing(null);
      }
    } catch {
      setError("Network error. Please try again.");
      setPurchasing(null);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-mono relative overflow-hidden">
      {/* Grid bg */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(0,255,65,0.5) 40px, rgba(0,255,65,0.5) 41px), repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(0,255,65,0.5) 40px, rgba(0,255,65,0.5) 41px)"
        }}
      />

      {/* Header */}
      <header className="border-b border-primary/20 bg-black/90 backdrop-blur-xl sticky top-0 z-40"
        style={{ boxShadow: "0 1px 0 rgba(0,255,65,0.1)" }}>
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-primary border border-transparent hover:border-primary/30 text-xs">
                <ArrowLeft className="w-3.5 h-3.5" />
                [BACK]
              </Button>
            </Link>
            <span className="text-primary/20">|</span>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary hacker-glow" />
              <h1 className="font-bold text-sm text-primary hacker-glow tracking-widest">CREDIT_STORE</h1>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-primary/40">BALANCE:</span>
            <span className="text-primary hacker-glow tracking-widest">{credits} CR</span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-10 relative z-10">

        {/* Verifying overlay */}
        <AnimatePresence>
          {verifying && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
            >
              <div className="text-center">
                <span className="blink text-primary text-4xl font-bold hacker-glow">█</span>
                <p className="text-primary font-mono tracking-widest mt-4 text-sm">VERIFYING PAYMENT...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success overlay */}
        <AnimatePresence>
          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            >
              <div className="glass-panel p-10 text-center max-w-sm w-full mx-4"
                style={{ borderColor: "rgba(0,255,65,0.4)", boxShadow: "0 0 60px rgba(0,255,65,0.1)" }}>
                <CheckCircle className="w-14 h-14 text-primary mx-auto mb-4 hacker-glow" />
                <h2 className="text-lg font-bold text-primary hacker-glow tracking-widest mb-1">PAYMENT_CONFIRMED</h2>
                <p className="text-primary/50 text-sm mb-2">// Credits added to your account</p>
                <p className="text-3xl font-bold text-primary hacker-glow tracking-widest mb-6">+{success.credits} CR</p>
                <Button
                  onClick={() => navigate("/")}
                  className="w-full bg-primary text-black font-bold tracking-widest text-xs glow-effect"
                >
                  [RETURN TO BASE]
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6 border border-destructive/40 bg-destructive/10 p-3 flex items-center gap-3 text-destructive text-xs"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="tracking-wide">{error}</span>
              <button className="ml-auto hover:text-destructive/70" onClick={() => setError(null)}>✕</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Heading */}
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Terminal className="w-5 h-5 text-primary/50" />
            <span className="text-primary/40 text-xs tracking-widest">// SELECT CREDIT PACKAGE</span>
          </div>
          <h2 className="text-2xl font-bold text-primary hacker-glow tracking-widest mb-2">ACQUIRE_CREDITS</h2>
          <p className="text-primary/40 text-sm">Each scan costs 1 credit. Credits never expire.</p>
        </div>

        {/* Package cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PACKAGES.map((pkg, i) => {
            const isPopular = pkg.id === "pro";
            const isBuying = purchasing === pkg.id;

            return (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="relative glass-panel p-6 flex flex-col gap-5"
                style={{
                  borderColor: isPopular ? "rgba(0,255,65,0.5)" : "rgba(0,255,65,0.15)",
                  boxShadow: isPopular ? "0 0 30px rgba(0,255,65,0.08), inset 0 0 30px rgba(0,255,65,0.03)" : undefined,
                }}
              >
                {pkg.tag && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 bg-primary text-black text-xs font-bold tracking-widest flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    {pkg.tag}
                  </div>
                )}

                <div>
                  <p className="text-xs text-primary/40 tracking-widest mb-1">{pkg.name}</p>
                  <div className="flex items-end gap-1.5">
                    <span className="text-3xl font-bold text-primary hacker-glow">{pkg.credits}</span>
                    <span className="text-primary/50 text-sm pb-1">credits</span>
                  </div>
                  <p className="text-primary/30 text-xs mt-0.5">${pkg.perCredit}/credit</p>
                </div>

                <ul className="space-y-2 flex-1">
                  {pkg.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-xs text-primary/60">
                      <span className="text-primary/40">&gt;</span>
                      {f}
                    </li>
                  ))}
                </ul>

                <div className="border-t border-primary/10 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs text-primary/40">PRICE</span>
                    <span className="text-lg font-bold text-primary hacker-glow">${pkg.price}</span>
                  </div>
                  <Button
                    onClick={() => handleBuy(pkg)}
                    disabled={!!purchasing}
                    className="w-full font-bold tracking-widest text-xs bg-primary text-black hover:bg-primary/90 glow-effect disabled:opacity-50"
                  >
                    {isBuying ? (
                      <span className="flex items-center gap-2">
                        <span className="blink">█</span>
                        REDIRECTING...
                      </span>
                    ) : (
                      `[ BUY ${pkg.credits} CR ]`
                    )}
                  </Button>
                </div>
              </motion.div>
            );
          })}
        </div>

        <p className="text-center text-xs text-primary/20 mt-10 tracking-wide">
          // Secured by Stripe · Test mode active · Credits stored locally
        </p>
      </main>

      <footer className="border-t border-primary/10 py-3 relative z-10">
        <p className="text-center text-xs text-primary/20 tracking-widest">
          SCREEN::QA v1.0.0 // CREDIT_STORE MODULE
        </p>
      </footer>
    </div>
  );
}
