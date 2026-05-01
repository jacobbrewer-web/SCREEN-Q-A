import { useState, useCallback } from "react";

const STORAGE_KEY = "screenqa_credits";
const MAX_CREDITS = 10;

function loadCredits(): number {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === null) {
    localStorage.setItem(STORAGE_KEY, String(MAX_CREDITS));
    return MAX_CREDITS;
  }
  const val = parseInt(stored, 10);
  return isNaN(val) ? MAX_CREDITS : Math.max(0, val);
}

export function useCredits() {
  const [credits, setCredits] = useState<number>(() => loadCredits());

  const deductCredit = useCallback((): boolean => {
    const current = loadCredits();
    if (current <= 0) return false;
    const next = current - 1;
    localStorage.setItem(STORAGE_KEY, String(next));
    setCredits(next);
    return true;
  }, []);

  const refillCredits = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, String(MAX_CREDITS));
    setCredits(MAX_CREDITS);
  }, []);

  return {
    credits,
    maxCredits: MAX_CREDITS,
    deductCredit,
    refillCredits,
    outOfCredits: credits <= 0,
    lowCredits: credits > 0 && credits <= 3,
  };
}
