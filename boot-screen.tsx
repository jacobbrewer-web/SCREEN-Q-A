import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const BOOT_LINES = [
  { text: "BIOS v2.4.1 — SCREEN::QA SYSTEMS", delay: 0 },
  { text: "Initializing kernel modules...", delay: 120 },
  { text: "Loading vision drivers............. OK", delay: 280 },
  { text: "Mounting AI subsystem.............. OK", delay: 440 },
  { text: "Establishing secure channel........ OK", delay: 600 },
  { text: "Calibrating screen capture engine.. OK", delay: 760 },
  { text: "Checking GPU memory................ OK", delay: 920 },
  { text: "Loading language model............. OK", delay: 1080 },
  { text: "All systems nominal.", delay: 1280 },
  { text: ">>> SCREEN::QA READY <<<", delay: 1500, highlight: true },
];

export function BootScreen({ onDone }: { onDone: () => void }) {
  const [visibleLines, setVisibleLines] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    BOOT_LINES.forEach((line, i) => {
      setTimeout(() => {
        setVisibleLines(i + 1);
      }, line.delay);
    });

    const exitDelay = BOOT_LINES[BOOT_LINES.length - 1].delay + 700;
    const timer = setTimeout(() => {
      setExiting(true);
      setTimeout(onDone, 600);
    }, exitDelay);

    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.div
          key="boot"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center"
          style={{ fontFamily: "'JetBrains Mono', 'Share Tech Mono', monospace" }}
        >
          {/* Scanlines overlay */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)",
              zIndex: 1,
            }}
          />

          {/* CRT vignette */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: "radial-gradient(ellipse at center, transparent 60%, rgba(0,0,0,0.7) 100%)",
              zIndex: 2,
            }}
          />

          <div className="relative z-10 w-full max-w-2xl px-6">
            {/* Top logo bar */}
            <div className="mb-8 border border-primary/30 p-3 text-center"
              style={{ boxShadow: "0 0 20px rgba(0,255,65,0.08)" }}>
              <p className="text-primary text-xs tracking-[0.3em] opacity-60">
                ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
              </p>
              <p className="text-primary text-2xl font-bold tracking-[0.5em] mt-1"
                style={{ textShadow: "0 0 20px rgba(0,255,65,0.8), 0 0 40px rgba(0,255,65,0.4)" }}>
                SCREEN::QA
              </p>
              <p className="text-primary/40 text-xs tracking-[0.2em] mt-1">
                AI VISION TERMINAL v1.0.0
              </p>
              <p className="text-primary text-xs tracking-[0.3em] opacity-60 mt-1">
                ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■ ■
              </p>
            </div>

            {/* Boot log */}
            <div className="space-y-1 min-h-[260px]">
              {BOOT_LINES.slice(0, visibleLines).map((line, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center gap-2"
                >
                  {line.highlight ? (
                    <p className="text-sm font-bold tracking-widest w-full text-center mt-2"
                      style={{
                        color: "#00ff41",
                        textShadow: "0 0 12px rgba(0,255,65,1), 0 0 30px rgba(0,255,65,0.6)",
                        animation: "pulse 1s ease-in-out infinite",
                      }}>
                      {line.text}
                    </p>
                  ) : (
                    <>
                      <span className="text-primary/40 text-xs shrink-0">$</span>
                      <p className="text-primary/70 text-xs tracking-wide">{line.text}</p>
                    </>
                  )}
                </motion.div>
              ))}

              {/* Blinking cursor after last line */}
              {visibleLines < BOOT_LINES.length && (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-primary/40 text-xs">$</span>
                  <span className="text-primary text-xs font-bold"
                    style={{ animation: "blink 0.8s step-end infinite" }}>█</span>
                </div>
              )}
            </div>

            {/* Progress bar */}
            <div className="mt-6 border border-primary/20 h-1 overflow-hidden">
              <motion.div
                className="h-full bg-primary"
                style={{ boxShadow: "0 0 8px rgba(0,255,65,0.8)" }}
                initial={{ width: "0%" }}
                animate={{
                  width: `${Math.min((visibleLines / BOOT_LINES.length) * 100, 100)}%`
                }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              />
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-primary/30 text-xs">BOOT_PROGRESS</span>
              <span className="text-primary/30 text-xs">
                {Math.round(Math.min((visibleLines / BOOT_LINES.length) * 100, 100))}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
