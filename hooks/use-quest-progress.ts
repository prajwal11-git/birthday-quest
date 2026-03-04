"use client";

import { useState, useEffect, useCallback } from "react";

export type Stage = 0 | 1 | 2 | 3 | 4;

interface QuestProgress {
  stage: Stage;
  hasUnreadRewards: boolean;
}

const STORAGE_KEY = "quest-progress";

function readFromStorage(): QuestProgress {
  if (typeof window === "undefined") return { stage: 0, hasUnreadRewards: false };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { stage: 0, hasUnreadRewards: false };
    const parsed = JSON.parse(raw);
    return {
      stage: (Math.min(4, Math.max(0, Number(parsed.stage) || 0)) as Stage),
      hasUnreadRewards: Boolean(parsed.hasUnreadRewards),
    };
  } catch {
    return { stage: 0, hasUnreadRewards: false };
  }
}

function writeToStorage(progress: QuestProgress) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  window.dispatchEvent(new CustomEvent("quest-progress-change", { detail: progress }));
}

export function useQuestProgress() {
  const [progress, setProgress] = useState<QuestProgress>({ stage: 0, hasUnreadRewards: false });

  useEffect(() => {
    setProgress(readFromStorage());

    const handleChange = (e: Event) => {
      const detail = (e as CustomEvent<QuestProgress>).detail;
      setProgress(detail);
    };

    const handleStorageEvent = () => {
      setProgress(readFromStorage());
    };

    window.addEventListener("quest-progress-change", handleChange);
    window.addEventListener("storage", handleStorageEvent);
    return () => {
      window.removeEventListener("quest-progress-change", handleChange);
      window.removeEventListener("storage", handleStorageEvent);
    };
  }, []);

  const setStage = useCallback((newStage: Stage) => {
    const next: QuestProgress = { ...readFromStorage(), stage: newStage, hasUnreadRewards: true };
    writeToStorage(next);
    setProgress(next);
  }, []);

  const advanceStage = useCallback(() => {
    const current = readFromStorage();
    if (current.stage < 4) {
      const next: QuestProgress = { stage: (current.stage + 1) as Stage, hasUnreadRewards: true };
      writeToStorage(next);
      setProgress(next);
    }
  }, []);

  const markRewardsRead = useCallback(() => {
    const next: QuestProgress = { ...readFromStorage(), hasUnreadRewards: false };
    writeToStorage(next);
    setProgress(next);
  }, []);

  const resetProgress = useCallback(() => {
    const next: QuestProgress = { stage: 0, hasUnreadRewards: false };
    writeToStorage(next);
    setProgress(next);
  }, []);

  return {
    stage: progress.stage,
    hasUnreadRewards: progress.hasUnreadRewards,
    setStage,
    advanceStage,
    markRewardsRead,
    resetProgress,
  };
}
