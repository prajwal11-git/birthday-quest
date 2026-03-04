"use client";

import type { RewardItem } from "@/lib/quest-data";

const RARITY_BORDERS: Record<RewardItem["rarity"], string> = {
  common: "border-[#72778b]",
  uncommon: "border-[#2a8f6e]",
  rare: "border-[#5180cc]",
  epic: "border-[#a256e1]",
  legendary: "border-[#bd6932]",
};

const RARITY_BG: Record<RewardItem["rarity"], string> = {
  common: "bg-gradient-to-b from-[#72778b] to-[#505662]",
  uncommon: "bg-gradient-to-b from-[#2a8f6e] to-[#1a6b4a]",
  rare: "bg-gradient-to-b from-[#5180cc] to-[#3b5fa0]",
  epic: "bg-gradient-to-b from-[#a256e1] to-[#7b3faa]",
  legendary: "bg-gradient-to-b from-[#bd6932] to-[#9a5428]",
};

const ICON_MAP: Record<string, string> = {
  primogem: "◆",
  "adventure-exp": "★",
  mora: "●",
  "companion-exp": "♥",
  "acquaint-fate": "✦",
  "enhancement-ore": "⬡",
};

export function RewardIcon({ item }: { item: RewardItem }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <div
        className={`relative flex h-10 w-10 items-center justify-center rounded ${RARITY_BG[item.rarity]} border-2 ${RARITY_BORDERS[item.rarity]} text-[#fff8e7]`}
      >
        <span className="text-lg leading-none">{ICON_MAP[item.icon] || "?"}</span>
        <span className="absolute -bottom-0.5 right-0.5 text-[10px] font-bold text-[#fff8e7] drop-shadow-[0_1px_1px_rgba(0,0,0,0.8)]">
          {item.quantity.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
