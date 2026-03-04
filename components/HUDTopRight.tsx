"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useQuestProgress } from "@/hooks/use-quest-progress";
import { toast } from "sonner";

interface HUDTopRightProps {
  onBookClick: () => void;
}

/* ── SVG icon components matching the Genshin HUD style ── */

function CompassIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
      <path d="M12 8l2 4-2 4-2-4z" fill="currentColor" opacity="0.5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
    </svg>
  );
}

function ElementIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6c-2 2-4 4-4 6a4 4 0 108 0c0-2-2-4-4-6z" fill="currentColor" opacity="0.4" />
      <circle cx="12" cy="13" r="1.5" fill="currentColor" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path
        d="M12 2l2.5 7.5H22l-6 4.5 2.5 7.5L12 17l-6.5 4.5L8 14 2 9.5h7.5z"
        fill="currentColor"
        opacity="0.3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 4h5a3 3 0 013 3v12a2 2 0 00-2-2H4V4z" fill="currentColor" opacity="0.2" />
      <path d="M20 4h-5a3 3 0 00-3 3v12a2 2 0 012-2h6V4z" fill="currentColor" opacity="0.2" />
      <path d="M4 4h5a3 3 0 013 3v12a2 2 0 00-2-2H4V4z" />
      <path d="M20 4h-5a3 3 0 00-3 3v12a2 2 0 012-2h6V4z" />
      <path d="M8 8h1M8 11h1M15 8h1M15 11h1" strokeLinecap="round" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="9" width="16" height="12" rx="2" fill="currentColor" opacity="0.2" />
      <rect x="4" y="9" width="16" height="12" rx="2" />
      <path d="M8 9V6a4 4 0 118 0v3" />
      <circle cx="12" cy="15" r="1.5" fill="currentColor" />
    </svg>
  );
}

function CharacterIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="4" fill="currentColor" opacity="0.2" />
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4 3.5-7 8-7s8 3 8 7" fill="currentColor" opacity="0.2" />
      <path d="M4 21c0-4 3.5-7 8-7s8 3 8 7" />
    </svg>
  );
}

const lazyToast = () => toast("I'm too lazy to program these.");

const HUD_ITEMS = [
  { id: "compass", icon: CompassIcon, label: "Time & Weather", isBook: false },
  { id: "element", icon: ElementIcon, label: "Elemental Sight", isBook: false },
  { id: "star", icon: StarIcon, label: "Events", isBook: false },
  { id: "book", icon: BookIcon, label: "Adventurer Handbook", isBook: true },
  { id: "bag", icon: BagIcon, label: "Inventory", isBook: false },
  { id: "character", icon: CharacterIcon, label: "Character", isBook: false },
] as const;

export function HUDTopRight({ onBookClick }: HUDTopRightProps) {
  const { hasUnreadRewards } = useQuestProgress();

  return (
    <div className="fixed right-4 top-4 z-40 flex items-center gap-1.5">
      {HUD_ITEMS.map((item, idx) => {
        const Icon = item.icon;
        const isBook = item.isBook;

        return (
          <motion.button
            key={item.id}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.06, duration: 0.35 }}
            onClick={isBook ? onBookClick : lazyToast}
            whileHover={{ scale: 1.12, y: -2 }}
            whileTap={{ scale: 0.92 }}
            className="group relative flex h-10 w-10 items-center justify-center rounded-full text-[#d4cbb8] transition-colors"
            aria-label={item.label}
            title={item.label}
          >
            {/* Glossy background */}
            <span className="absolute inset-0 rounded-full bg-gradient-to-b from-[#ffffff]/[0.08] to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

            {/* Subtle glow on hover */}
            <span className="absolute inset-0 rounded-full shadow-[0_0_10px_rgba(200,168,110,0.3)] opacity-0 transition-opacity group-hover:opacity-100" />

            {/* Icon */}
            <span className="relative z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] transition-colors group-hover:text-white">
              <Icon />
            </span>

            {/* Notification dot for book icon */}
            {isBook && (
              <AnimatePresence>
                {hasUnreadRewards && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -right-0.5 -top-0.5 z-20 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#d44040] shadow-[0_0_6px_rgba(212,64,64,0.6)]"
                  >
                    <span className="absolute h-full w-full animate-ping rounded-full bg-[#ff6b6b] opacity-60" />
                  </motion.span>
                )}
              </AnimatePresence>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
