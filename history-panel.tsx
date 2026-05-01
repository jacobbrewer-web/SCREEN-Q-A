import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HistoryItem } from "@/hooks/use-analyze-stream";
import { Terminal, MessageSquare, Trash2, Clock } from "lucide-react";
import { Button } from "./ui/button";

interface HistoryPanelProps {
  history: HistoryItem[];
  onClear: () => void;
}

export function HistoryPanel({ history, onClear }: HistoryPanelProps) {
  if (history.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-12 px-6 text-center border border-dashed font-mono"
        style={{ borderColor: "rgba(0,255,65,0.15)" }}>
        <Terminal className="w-10 h-10 mb-4 opacity-20 text-primary" />
        <p className="text-sm text-primary/30">// no logs yet</p>
        <p className="text-xs mt-1 text-primary/20">&gt; run ANALYZE to populate</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-mono text-xs tracking-widest text-primary/70 flex items-center gap-2 hacker-glow">
          <span className="text-primary/40">//</span> SESSION_LOG
        </h3>
        <Button variant="ghost" size="sm" onClick={onClear}
          className="text-xs text-muted-foreground hover:text-destructive h-7 font-mono border border-transparent hover:border-destructive/30">
          <Trash2 className="w-3 h-3 mr-1" /> [CLEAR]
        </Button>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-1 space-y-3">
        <AnimatePresence>
          {history.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-panel p-3 space-y-2 font-mono text-xs"
              style={{ borderColor: "rgba(0,255,65,0.2)" }}
            >
              <div className="flex items-center justify-between text-primary/40">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3 h-3" />
                  {item.timestamp.toLocaleTimeString()}
                </span>
                <span className="text-primary/20">#{String(idx + 1).padStart(3, '0')}</span>
              </div>
              
              {item.question && (
                <div className="flex items-start gap-2 bg-black/50 p-2 border-l-2 border-primary/40"
                  style={{ borderColor: "rgba(0,255,65,0.4)" }}>
                  <span className="text-primary/50 shrink-0">&gt;</span>
                  <p className="font-mono text-primary/80">{item.question}</p>
                </div>
              )}
              
              <div className="text-primary/50 line-clamp-3 pl-2 border-l border-primary/20">
                {item.answer}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
