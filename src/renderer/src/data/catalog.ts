export type Goal = {
  id: string;
  title: string;
  cost: number;
  why: string;
  icon?: string;
  scene?: string;
};

export const GOALS: Goal[] = [
  { id: "bag", title: "Sports bag", cost: 10000, why: "Bag slots are tight. A bigger bag carries more on every run.", icon: "backpack_4.webp" },
  { id: "plot", title: "First plot", cost: 150000, why: "A house, money laundering, and workbenches open only with a plot.", icon: "plot_sale_1.webp", scene: "shot-8.jpg" },
  { id: "bank", title: "Bank account", cost: 5000, why: "Money in the bank cannot be stolen. You can deposit only at home.", scene: "shot-0.jpg" },
  { id: "fence", title: "Mesh fence and fuses", cost: 40000, why: "The starter fence does not stop people. Bases get broken into early.", icon: "wall_2.webp" },
  { id: "grow", title: "Grow beds", cost: 140000, why: "Bushes keep growing while you are in the city. This is the first passive income.", icon: "cargo_charge_workbench_garden_bed.webp" },
];

export type TimerPreset = {
  id: string;
  title: string;
  minutes: number;
  note: string;
  icon: string;
};

export const TIMER_PRESETS: TimerPreset[] = [
  { id: "grow", title: "Bush, no upgrades", minutes: 60, note: "The game often shows only a clock icon", icon: "cargo_charge_workbench_garden_bed.webp" },
  { id: "grow-fan", title: "Bush with a fan", minutes: 53, note: "Community estimate, check the in-game table", icon: "fan_1.webp" },
  { id: "grow-all", title: "Bush with every booster", minutes: 30, note: "Fan, pump, and lamp together", icon: "uv_lamp_3.webp" },
  { id: "cargo", title: "Regular cargo", minutes: 30, note: "Cargo workbench", icon: "cargo_workbench_1.webp" },
  { id: "crate", title: "Collection crate", minutes: 15, note: "If you open it instead of selling it whole", icon: "collection_table.webp" },
  { id: "safe", title: "Portable safe", minutes: 60, note: "Before workbench speedups", icon: "storage_2.webp" },
  { id: "contra", title: "Contraband repack", minutes: 30, note: "Contraband table", icon: "cargo_exchange_workbench_1.webp" },
  { id: "reactor", title: "Reactor, full batch", minutes: 60, note: "Lab level 1", icon: "cargo_production_workbench_1.webp" },
  { id: "freezer", title: "Freezer", minutes: 60, note: "Concentrate becomes crystals", icon: "cargo_charge_workbench_lab_freezer_1.webp" },
];

export const CHECKLIST = [
  { id: "server", title: "Server is fresh, best in the first hours after open", scene: "shot-9.jpg", caption: "State map: city on the right, desert and plots on the left" },
  { id: "scout", title: "Target checked without a mask", scene: "shot-6.jpg", caption: "Without a mask you are just another visitor in the city" },
  { id: "park", title: "Car parked for the exit, not at the entrance", scene: "shot-5.jpg", caption: "Cars on a Looty Bay street" },
  { id: "mask", title: "Mask put on behind a wall or in bushes", scene: "shot-0.jpg", caption: "Masks and bags already on during a robbery" },
  { id: "alarm", title: "Alarm disabled before breaking the register", scene: "shot-0.jpg", caption: "Register and counter inside the bank" },
  { id: "sell", title: "Fence checked, cash taken off the counter", scene: "shot-0.jpg", caption: "Cash stacks sitting on the counter" },
  { id: "leave", title: "City left before the federal timer", scene: "shot-1.jpg", caption: "Police in the city, do not linger" },
  { id: "stash", title: "Cash stashed with Lenny, not left in the bag", scene: "shot-4.jpg", caption: "Lenny shipment tree" },
  { id: "door", title: "Door and gate closed at home", scene: "shot-8.jpg", caption: "House on the plot, where you return after the city" },
];

export const SPECIAL_RULES = [
  { match: /chip/i, verdict: "keep" as const, title: "Chips", detail: "The fence pays almost nothing for these. Cash them with Lenny." },
  { match: /action camera/i, verdict: "keep" as const, title: "Action camera", detail: "Do not sell an empty one. A full camera is worth much more and can be traded." },
  { match: /\bkey\b/i, verdict: "keep" as const, title: "Key", detail: "A key marks a safe or a room. Open it first, then decide." },
  { match: /lockpick/i, verdict: "keep" as const, title: "Lockpick", detail: "Opens doors and trunks without extra noise." },
  { match: /police radio/i, verdict: "keep" as const, title: "Police radio", detail: "Shows nearby patrols on the map." },
  { match: /growing bush|harvest bag/i, verdict: "keep" as const, title: "Bush", detail: "This is cargo. On a grow bed it pays every cycle. Sell it only if you have no space." },
];

export const LEGACY_TIMER_TITLES: Record<string, string> = {
  "Куст без улучшений": "Bush, no upgrades",
  "Куст с вентилятором": "Bush with a fan",
  "Куст со всеми ускорителями": "Bush with every booster",
  "Обычный груз": "Regular cargo",
  "Коллекционный ящик": "Collection crate",
  "Переносной сейф": "Portable safe",
  "Перепаковка контрабанды": "Contraband repack",
  "Реактор, полная партия": "Reactor, full batch",
  "Морозилка": "Freezer",
};
