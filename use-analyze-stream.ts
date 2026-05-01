import { useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

export interface HistoryItem {
  id: string;
  timestamp: Date;
  question?: string;
  screenshotSnippet: string; // just a tiny snippet for the thumbnail if we wanted
  answer: string;
}

export function useAnalyzeStream() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentResponse, setCurrentResponse] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const { toast } = useToast();

  const analyze = useCallback(async (screenshotBase64: string, question?: string) => {
    if (!screenshotBase64) return;

    setIsAnalyzing(true);
    setCurrentResponse("");
    let fullResponse = "";

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          screenshot: screenshotBase64,
          question: question?.trim() || undefined,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error("Failed to start analysis stream");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        if (readerDone) {
          done = true;
          break;
        }

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const dataStr = line.slice(6).trim();
            if (!dataStr) continue;

            try {
              const data = JSON.parse(dataStr);
              if (data.done) {
                done = true;
              } else if (data.content) {
                fullResponse += data.content;
                setCurrentResponse(fullResponse);
              }
            } catch (e) {
              console.error("Failed to parse SSE chunk", dataStr, e);
            }
          }
        }
      }

      // Add to history once complete
      if (fullResponse) {
        setHistory((prev) => [
          {
            id: Math.random().toString(36).substring(7),
            timestamp: new Date(),
            question,
            screenshotSnippet: screenshotBase64.substring(0, 100), // just for reference
            answer: fullResponse,
          },
          ...prev,
        ]);
      }

    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis Failed",
        description: "An error occurred while analyzing the screen.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [toast]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setCurrentResponse("");
  }, []);

  return {
    analyze,
    isAnalyzing,
    currentResponse,
    history,
    clearHistory
  };
}
