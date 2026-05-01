import { motion, AnimatePresence } from "framer-motion";
import { Terminal, MonitorUp, ScanEye, MessageCircle, X, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface WelcomeModalProps {
  open: boolean;
  onClose: () => void;
}

const STEPS = [
  { icon: MonitorUp, label: "SHARE_SCREEN", desc: "Click the button to broadcast your screen to the AI." },
  { icon: ScanEye,   label: "ANALYZE",      desc: "Hit ANALYZE (or press Enter) to scan the current frame." },
  { icon: Terminal,  label: "GET_RESULTS",  desc: "The AI answers your question about what it sees." },
];

export function WelcomeModal({ open, onClose }: WelcomeModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="welcome-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[9998] flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(6px)" }}
          onClick={onClose}
        >
          <motion.div
            key="welcome-panel"
            initial={{ scale: 0.92, opacity: 0, y: 24 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 12 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            className="relative w-full max-w-lg font-mono"
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#000",
              border: "1px solid rgba(0,255,65,0.35)",
              boxShadow: "0 0 60px rgba(0,255,65,0.08), 0 0 120px rgba(0,255,65,0.04), inset 0 0 60px rgba(0,255,65,0.02)",
            }}
          >
            {/* Scanlines */}
            <div className="pointer-events-none absolute inset-0 opacity-[0.04]"
              style={{ background: "repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.8) 2px,rgba(0,0,0,0.8) 4px)" }} />

            {/* Top accent */}
            <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, rgba(0,255,65,0.8), transparent)" }} />

            {/* Window chrome bar */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-primary/15">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-destructive opacity-70" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-400 opacity-70" />
                <div className="w-2.5 h-2.5 rounded-full bg-primary opacity-70" />
              </div>
              <span className="text-primary/40 text-[10px] tracking-widest">SCREEN::QA — WELCOME.SYS</span>
              <button onClick={onClose}
                className="text-primary/30 hover:text-primary transition-colors"
                aria-label="Close">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Body */}
            <div className="p-7">
              {/* Header */}
              <div className="text-center mb-7">
                <p className="text-primary/40 text-xs tracking-widest mb-2">// SYSTEM INITIALIZED</p>
                <h2 className="text-2xl font-bold text-primary tracking-[0.2em] mb-1"
                  style={{ textShadow: "0 0 20px rgba(0,255,65,0.6)" }}>
                  WELCOME, OPERATIVE
                </h2>
                <p className="text-primary/40 text-xs tracking-wide">
                  SCREEN::QA grants AI vision to your screen in real time.
                </p>
              </div>

              {/* How it works */}
              <div className="space-y-3 mb-7">
                <p className="text-primary/30 text-[10px] tracking-widest mb-3">// HOW_IT_WORKS</p>
                {STEPS.map(({ icon: Icon, label, desc }, i) => (
                  <div key={label} className="flex items-start gap-3 border border-primary/10 p-3"
                    style={{ background: "rgba(0,255,65,0.02)" }}>
                    <div className="shrink-0 w-7 h-7 border border-primary/25 flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-primary/30 text-[10px]">{String(i + 1).padStart(2, "0")}</span>
                        <span className="text-primary text-xs font-bold tracking-widest">{label}</span>
                      </div>
                      <p className="text-primary/45 text-xs leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* CTA buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={onClose}
                  className="flex-1 bg-primary text-black font-bold tracking-widest text-xs h-10 glow-effect hover:bg-primary/90"
                >
                  <ChevronRight className="w-3.5 h-3.5 mr-1" />
                  [ ENTER SYSTEM ]
                </Button>
                <a
                  href="https://discord.com/invite/abc123"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button variant="outline" className="w-full h-10 font-bold tracking-widest text-xs border-[#5865F2]/40 text-[#5865F2] hover:bg-[#5865F2]/10 hover:border-[#5865F2]/70">
                    <MessageCircle className="w-3.5 h-3.5 mr-1" />
                    JOIN DISCORD
                  </Button>
                </a>
              </div>
            </div>

            {/* Bottom accent */}
            <div className="h-px w-full" style={{ background: "linear-gradient(90deg, transparent, rgba(0,255,65,0.4), transparent)" }} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
