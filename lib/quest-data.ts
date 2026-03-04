export interface RewardItem {
  name: string;
  quantity: number;
  rarity: "common" | "uncommon" | "rare" | "epic" | "legendary";
  icon: string;
}

export interface Commission {
  id: string;
  name: string;
  rewards: RewardItem[];
}

export interface Region {
  id: string;
  name: string;
  commissions: Commission[];
}

export const REGIONS: Region[] = [
  {
    id: "mondstadt",
    name: "Mondstadt",
    commissions: [
      {
        id: "crisis-of-shields",
        name: "Crisis of Shields",
        rewards: [
          { name: "Primogem", quantity: 10, rarity: "legendary", icon: "primogem" },
          { name: "Adventure EXP", quantity: 250, rarity: "epic", icon: "adventure-exp" },
          { name: "Mora", quantity: 6150, rarity: "rare", icon: "mora" },
          { name: "Companionship EXP", quantity: 55, rarity: "uncommon", icon: "companion-exp" },
        ],
      },
      {
        id: "spreading-evil",
        name: "Spreading Evil",
        rewards: [
          { name: "Primogem", quantity: 10, rarity: "legendary", icon: "primogem" },
          { name: "Adventure EXP", quantity: 250, rarity: "epic", icon: "adventure-exp" },
          { name: "Mora", quantity: 6150, rarity: "rare", icon: "mora" },
          { name: "Companionship EXP", quantity: 55, rarity: "uncommon", icon: "companion-exp" },
        ],
      },
      {
        id: "increasing-danger",
        name: "Increasing Danger",
        rewards: [
          { name: "Primogem", quantity: 10, rarity: "legendary", icon: "primogem" },
          { name: "Adventure EXP", quantity: 250, rarity: "epic", icon: "adventure-exp" },
          { name: "Mora", quantity: 6150, rarity: "rare", icon: "mora" },
          { name: "Companionship EXP", quantity: 55, rarity: "uncommon", icon: "companion-exp" },
        ],
      },
      {
        id: "food-delivery",
        name: "Food Delivery",
        rewards: [
          { name: "Primogem", quantity: 10, rarity: "legendary", icon: "primogem" },
          { name: "Adventure EXP", quantity: 250, rarity: "epic", icon: "adventure-exp" },
          { name: "Mora", quantity: 6150, rarity: "rare", icon: "mora" },
          { name: "Companionship EXP", quantity: 55, rarity: "uncommon", icon: "companion-exp" },
        ],
      },
    ],
  },
  {
    id: "liyue",
    name: "Liyue",
    commissions: [
      {
        id: "emergency",
        name: "Emergency",
        rewards: [
          { name: "Primogem", quantity: 10, rarity: "legendary", icon: "primogem" },
          { name: "Adventure EXP", quantity: 275, rarity: "epic", icon: "adventure-exp" },
          { name: "Mora", quantity: 6575, rarity: "rare", icon: "mora" },
          { name: "Companionship EXP", quantity: 60, rarity: "uncommon", icon: "companion-exp" },
        ],
      },
      {
        id: "pirates-ahoy",
        name: "Pirates! Ahoy!",
        rewards: [
          { name: "Primogem", quantity: 10, rarity: "legendary", icon: "primogem" },
          { name: "Adventure EXP", quantity: 275, rarity: "epic", icon: "adventure-exp" },
          { name: "Mora", quantity: 6575, rarity: "rare", icon: "mora" },
          { name: "Companionship EXP", quantity: 60, rarity: "uncommon", icon: "companion-exp" },
        ],
      },
      {
        id: "geo-archon-anecdotes",
        name: "Geo Archon Anecdotes",
        rewards: [
          { name: "Primogem", quantity: 10, rarity: "legendary", icon: "primogem" },
          { name: "Adventure EXP", quantity: 275, rarity: "epic", icon: "adventure-exp" },
          { name: "Mora", quantity: 6575, rarity: "rare", icon: "mora" },
          { name: "Companionship EXP", quantity: 60, rarity: "uncommon", icon: "companion-exp" },
        ],
      },
    ],
  },
  {
    id: "inazuma",
    name: "Inazuma",
    commissions: [
      {
        id: "shogunate-cleanup",
        name: "Shogunate Cleanup",
        rewards: [
          { name: "Primogem", quantity: 10, rarity: "legendary", icon: "primogem" },
          { name: "Adventure EXP", quantity: 300, rarity: "epic", icon: "adventure-exp" },
          { name: "Mora", quantity: 7000, rarity: "rare", icon: "mora" },
          { name: "Companionship EXP", quantity: 65, rarity: "uncommon", icon: "companion-exp" },
        ],
      },
      {
        id: "thunder-sakura",
        name: "Thunder Sakura",
        rewards: [
          { name: "Primogem", quantity: 10, rarity: "legendary", icon: "primogem" },
          { name: "Adventure EXP", quantity: 300, rarity: "epic", icon: "adventure-exp" },
          { name: "Mora", quantity: 7000, rarity: "rare", icon: "mora" },
          { name: "Companionship EXP", quantity: 65, rarity: "uncommon", icon: "companion-exp" },
        ],
      },
    ],
  },
];

export const DAILY_COMMISSION_REWARDS: RewardItem[] = [
  { name: "Acquaint Fate", quantity: 1, rarity: "legendary", icon: "acquaint-fate" },
  { name: "Primogem", quantity: 20, rarity: "legendary", icon: "primogem" },
  { name: "Adventure EXP", quantity: 500, rarity: "epic", icon: "adventure-exp" },
  { name: "Mora", quantity: 12325, rarity: "rare", icon: "mora" },
];

export const BONUS_REWARD: RewardItem = {
  name: "Mystic Enhancement Ore",
  quantity: 95,
  rarity: "uncommon",
  icon: "enhancement-ore",
};

export const TAB_ITEMS = [
  { id: "experience", label: "Experience", colorClass: "bg-tab-experience" },
  { id: "commissions", label: "Commissions", colorClass: "bg-tab-commissions" },
  { id: "domains", label: "Domains", colorClass: "bg-tab-domains" },
  { id: "enemies", label: "Enemies", colorClass: "bg-tab-enemies" },
  { id: "guide", label: "Guide", colorClass: "bg-tab-guide" },
  { id: "embattle", label: "Embattle", colorClass: "bg-tab-embattle" },
] as const;

export type TabId = (typeof TAB_ITEMS)[number]["id"];
