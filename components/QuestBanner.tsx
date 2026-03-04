"use client";

import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useQuestProgress, type Stage } from "@/hooks/use-quest-progress";

const QUEST_STAGES: Record<
  Stage,
  { title: string; subtitle: string; action: string }
> = {
  0: {
    title: "No Active Quest",
    subtitle: "Open the handbook to accept commissions",
    action: "Press [V] to open handbook",
  },
  1: {
    title: "In the Shadows of Night",
    subtitle: "Choose a suitable route to continue your infiltration",
    action: "Press [V] to navigate",
  },
  2: {
    title: "Spreading Evil",
    subtitle: "Investigate the dark energy source in the ruins",
    action: "Press [V] to navigate",
  },
  3: {
    title: "Increasing Danger",
    subtitle: "Escort the merchant safely to Mondstadt",
    action: "Press [V] to navigate",
  },
  4: {
    title: "Quest Complete!",
    subtitle: "All daily commissions have been finished",
    action: "Press [V] to claim rewards",
  },
};

interface QuestBannerProps {
  visible: boolean;
  /** Override the quest text (title / subtitle / action) */
  title?: string;
  subtitle?: string;
  action?: string;
  /** Where the V key should navigate (client-side route) */
  navigateTo?: string;
  /** Fallback generic callback */
  onAction?: () => void;
}

export function QuestBanner({
  visible,
  title,
  subtitle,
  action,
  navigateTo,
  onAction,
}: QuestBannerProps) {
  const { stage } = useQuestProgress();
  const router = useRouter();
  const quest = QUEST_STAGES[stage];

  const displayTitle = title ?? quest.title;
  const displaySubtitle = subtitle ?? quest.subtitle;
  const displayAction = action ?? quest.action;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!visible) return;
      if (e.key.toLowerCase() === "v") {
        onAction?.();
        if (navigateTo) {
          router.push(navigateTo);
        }
      }
    },
    [visible, navigateTo, onAction, router]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  /* Split the action text around [V] to render the keycap */
  const renderAction = (text: string) => {
    const parts = text.split(/(\[V\])/);
    return parts.map((part, i) =>
      part === "[V]" ? (
        <kbd
          key={i}
          className="mx-0.5 inline-flex h-[18px] min-w-[20px] items-center justify-center rounded border border-[#c8a86e]/60 bg-[#c8a86e]/15 px-1 text-[10px] font-bold leading-none text-[#e8c44a] shadow-[0_1px_0_rgba(200,168,110,0.3)]"
        >
          V
        </kbd>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ x: -280, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -280, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
          className="fixed bottom-8 left-5 z-40 w-[320px]"
        >
          <div className="relative overflow-hidden rounded-md border border-white/[0.06] bg-[#1c2234]/90 shadow-[0_4px_24px_rgba(0,0,0,0.4)] backdrop-blur-md">
            {/* Left accent line */}
            <div className="absolute bottom-0 left-0 top-0 w-[3px] bg-gradient-to-b from-[#e8c44a]/80 via-[#c8a86e]/60 to-[#e8c44a]/80" />

            <div className="py-3 pl-4 pr-4">
              {/* Title row */}
              <div className="flex items-center gap-2">
                {/* Diamond quest icon */}
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  className="shrink-0"
                >
                  <path
                    d="M7 0.5L13.5 7L7 13.5L0.5 7L7 0.5Z"
                    fill="#e8c44a"
                    fillOpacity="0.9"
                  />
                  <path
                    d="M7 3L11 7L7 11L3 7L7 3Z"
                    fill="#1c2234"
                    fillOpacity="0.4"
                  />
                </svg>
                <h3 className="text-[14px] font-semibold leading-tight text-white/95 text-balance">
                  {displayTitle}
                </h3>
              </div>

              {/* Subtitle */}
              <p className="mt-1.5 pl-[22px] text-[12px] leading-relaxed text-[#8b9cc0]/90">
                {displaySubtitle}
              </p>

              {/* Action line */}
              <p className="mt-2 pl-[22px] text-[11px] font-medium text-[#e8c44a]/90">
                {renderAction(displayAction)}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
