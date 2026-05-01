import React from "react";
import { motion } from "framer-motion";
import { VideoOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScreenPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isCapturing: boolean;
  isAnalyzing: boolean;
}

export function ScreenPreview({ videoRef, isCapturing, isAnalyzing }: ScreenPreviewProps) {
  return (
    <div className="relative w-full aspect-video overflow-hidden glass-panel flex flex-col group"
      style={{ borderColor: isCapturing ? "rgba(0,255,65,0.4)" : "rgba(0,255,65,0.15)" }}>
      {/* Terminal title bar */}
      <div className="absolute top-0 left-0 right-0 h-9 bg-black/90 flex items-center px-3 z-10 border-b border-primary/20">
        <div className="flex gap-1.5 mr-3">
          <div className="w-2.5 h-2.5 rounded-full bg-destructive/70"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/70"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-primary/70" style={{ boxShadow: "0 0 4px rgba(0,255,65,0.8)" }}></div>
        </div>
        <div className="mx-auto text-xs font-mono text-primary/60 flex items-center gap-2">
          {isCapturing ? (
            <>
              <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block animate-pulse" style={{ boxShadow: "0 0 4px rgba(0,255,65,0.9)" }} />
              <span className="text-primary/80">FEED::ACTIVE</span>
            </>
          ) : (
            <span className="text-primary/30">FEED::OFFLINE</span>
          )}
        </div>
        <div className="text-primary/20 text-xs font-mono">[PTY/0]</div>
      </div>

      {!isCapturing && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-primary/20 z-0">
          <VideoOff className="w-12 h-12 mb-4 opacity-30" />
          <p className="font-mono text-sm text-primary/30">NO_SIGNAL</p>
          <p className="text-xs font-mono text-primary/20 mt-1">&gt; run SHARE_SCREEN to initialize</p>
        </div>
      )}

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={cn(
          "w-full h-full object-contain bg-black pt-9 transition-opacity duration-500",
          isCapturing ? "opacity-100" : "opacity-0"
        )}
      />

      {/* Scanning beam */}
      {isAnalyzing && (
        <motion.div
          initial={{ top: "36px", opacity: 0 }}
          animate={{ 
            top: ["36px", "100%", "36px"],
            opacity: [0.6, 0.9, 0.6]
          }}
          transition={{ duration: 2.5, ease: "linear", repeat: Infinity }}
          className="absolute left-0 right-0 h-16 pointer-events-none z-20"
          style={{
            background: "linear-gradient(to bottom, transparent, rgba(0,255,65,0.15), transparent)",
            borderTop: "1px solid rgba(0,255,65,0.6)",
            borderBottom: "1px solid rgba(0,255,65,0.6)",
            boxShadow: "0 0 20px rgba(0,255,65,0.2)"
          }}
        />
      )}

      {/* Active capture glow border */}
      {isCapturing && (
        <div className="absolute inset-0 pointer-events-none"
          style={{ boxShadow: "inset 0 0 0 1px rgba(0,255,65,0.3), inset 0 0 30px rgba(0,255,65,0.04)" }} />
      )}
    </div>
  );
}
