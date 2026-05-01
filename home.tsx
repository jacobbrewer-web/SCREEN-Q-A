import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MonitorUp, ScanEye, Terminal, Shield, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { ScreenPreview } from "@/components/screen-preview";
import { HistoryPanel } from "@/components/history-panel";
import { useScreenCapture } from "@/hooks/use-screen-capture";
import { useAnalyzeStream } from "@/hooks/use-analyze-stream";

export default function Home() {
  const { 
    videoRef, 
    isCapturing, 
    startCapture, 
    stopCapture, 
    captureFrame 
  } = useScreenCapture();
  
  const { 
    analyze, 
    isAnalyzing, 
    currentResponse, 
    history, 
    clearHistory 
  } = useAnalyzeStream();

  const [question, setQuestion] = useState("");

  const handleAnalyze = () => {
    const screenshot = captureFrame();
    if (screenshot) {
      analyze(screenshot, question);
      setQuestion("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (isCapturing && !isAnalyzing) {
        handleAnalyze();
      }
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex flex-col">
      {/* Grid bg */}
      <div className="absolute inset-0 pointer-events-none opacity-5"
        style={{
          backgroundImage: "repeating-linear-gradient(90deg, transparent, transparent 40px, rgba(0,255,65,0.3) 40px, rgba(0,255,65,0.3) 41px), repeating-linear-gradient(0deg, transparent, transparent 40px, rgba(0,255,65,0.3) 40px, rgba(0,255,65,0.3) 41px)"
        }}
      />

      {/* Navbar */}
      <header className="border-b border-primary/20 bg-black/80 backdrop-blur-xl relative z-40"
        style={{ boxShadow: "0 1px 0 rgba(0,255,65,0.1), 0 4px 20px rgba(0,255,65,0.05)" }}>
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Terminal className="w-5 h-5 text-primary hacker-glow" />
            <h1 className="font-display font-bold text-lg tracking-widest text-primary hacker-glow">
              SCREEN<span className="text-primary/60">::</span>Q&amp;A
            </h1>
            <span className="blink text-primary font-bold">_</span>
          </div>
          
          <div className="flex items-center gap-4">
            <span className="text-muted-foreground text-xs font-mono hidden sm:block">
              [{isCapturing ? <span className="text-primary">LIVE</span> : <span className="text-destructive">OFFLINE</span>}]
            </span>

            <a href="https://discord.com/invite/abc123" target="_blank" rel="noopener noreferrer">
              <Button variant="ghost" size="sm" className="gap-2 font-mono text-xs border text-[#5865F2] border-[#5865F2]/30 hover:border-[#5865F2]/70 hover:bg-[#5865F2]/10 hover:text-[#5865F2]">
                <MessageCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">DISCORD</span>
              </Button>
            </a>

            <Link href="/admin">
              <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-primary border border-transparent hover:border-primary/30 font-mono text-xs">
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">ADMIN</span>
              </Button>
            </Link>

            {isCapturing ? (
              <Button variant="outline" onClick={stopCapture}
                className="border-destructive/50 text-destructive hover:bg-destructive/10 font-mono text-xs tracking-widest">
                [KILL FEED]
              </Button>
            ) : (
              <Button onClick={startCapture}
                className="glow-effect bg-primary text-black font-bold font-mono text-xs tracking-widest hover:bg-primary/90">
                <MonitorUp className="w-4 h-4" />
                SHARE_SCREEN
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        
        <div className="lg:col-span-8 flex flex-col gap-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-4"
          >
            <ScreenPreview 
              videoRef={videoRef} 
              isCapturing={isCapturing} 
              isAnalyzing={isAnalyzing} 
            />

            {/* Action Bar */}
            <div className="glass-panel p-2 pl-4 flex items-center gap-3"
              style={{ borderColor: "rgba(0,255,65,0.25)" }}>
              <span className="text-primary font-mono text-sm shrink-0 hacker-glow">$&gt;</span>
              <Input 
                placeholder="enter query (optional)..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={!isCapturing || isAnalyzing}
                className="border-none bg-transparent shadow-none focus-visible:ring-0 px-0 h-10 text-sm font-mono text-primary placeholder:text-primary/30 disabled:opacity-40"
              />
              <Button 
                onClick={handleAnalyze} 
                disabled={!isCapturing || isAnalyzing}
                size="sm"
                className="shrink-0 px-5 font-mono text-xs tracking-widest font-bold bg-primary text-black hover:bg-primary/90 glow-effect disabled:opacity-30 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? (
                  <>
                    <span className="blink">█</span>
                    SCANNING
                  </>
                ) : (
                  <>
                    <ScanEye className="w-4 h-4" />
                    ANALYZE
                  </>
                )}
              </Button>
            </div>
          </motion.div>

          {/* Response Area */}
          <AnimatePresence mode="popLayout">
            {currentResponse && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="glass-panel relative overflow-hidden"
                style={{ borderColor: "rgba(0,255,65,0.3)" }}
              >
                <div className="absolute top-0 left-0 bottom-0 w-0.5 bg-primary" 
                  style={{ boxShadow: "0 0 8px rgba(0,255,65,0.8)" }} />
                
                <div className="p-5">
                  <div className="flex items-center gap-2 mb-4 text-primary font-mono text-xs tracking-widest hacker-glow">
                    <span className="text-primary/60">///</span> AI_ANALYSIS OUTPUT
                    {isAnalyzing && <span className="blink ml-1">█</span>}
                  </div>
                  
                  <div className="prose prose-invert max-w-none text-sm font-mono">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {currentResponse}
                    </ReactMarkdown>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: History */}
        <div className="lg:col-span-4 h-full">
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="h-full"
          >
            <HistoryPanel history={history} onClear={clearHistory} />
          </motion.div>
        </div>

      </main>

      <footer className="relative z-10 border-t border-primary/10 py-3">
        <p className="text-center text-xs text-primary/20 tracking-widest font-mono">
          SCREEN::QA v1.0.0 // ALL SYSTEMS OPERATIONAL
        </p>
      </footer>
    </div>
  );
}
