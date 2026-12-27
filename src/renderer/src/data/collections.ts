export type CrateTier = "unique" | "rare" | "basic";

export type CollectionNeed = {
  name: string;
  qty: number;
};

export type CollectionSet = {
  id: string;
  tier: CrateTier;
  cratePrice: number;
  fenceValue: number;
  needs: CollectionNeed[];
};

export const CRATE_LABEL: Record<CrateTier, string> = {
  unique: "Unique crate",
  rare: "Rare crate",
  basic: "Basic crate",
};

export const COLLECTIONS: CollectionSet[] = [
  { id: "u1", tier: "unique", cratePrice: 500000, fenceValue: 68830, needs: [{ name: "Nightfall Collectible Knife", qty: 1 }, { name: "SkyDragon Lighter", qty: 1 }, { name: "DUCHEE Perfume", qty: 1 }] },
  { id: "u2", tier: "unique", cratePrice: 500000, fenceValue: 75460, needs: [{ name: "High-precision Stove", qty: 1 }, { name: "Joker's Choice Deck", qty: 1 }, { name: "Refined Gunpowder Kit", qty: 1 }] },
  { id: "u3", tier: "unique", cratePrice: 500000, fenceValue: 77390, needs: [{ name: "MASK Comic Book", qty: 1 }, { name: "PENARAI Necklace", qty: 1 }, { name: "Royal Motors Emblem", qty: 1 }] },
  { id: "u4", tier: "unique", cratePrice: 500000, fenceValue: 77660, needs: [{ name: "Premium Car Compressor", qty: 1 }, { name: "Tuver Phone", qty: 1 }, { name: "Modern Tactical Binoculars", qty: 1 }] },
  { id: "u5", tier: "unique", cratePrice: 500000, fenceValue: 77732, needs: [{ name: "CollectiToy x TA", qty: 1 }, { name: "Premium Dashcam", qty: 1 }, { name: "Eason McKinley Card", qty: 1 }] },
  { id: "u6", tier: "unique", cratePrice: 500000, fenceValue: 79762, needs: [{ name: "Krystal Authority Bottle", qty: 1 }, { name: "POLEX Watch", qty: 1 }, { name: "Playgirl Condoms", qty: 1 }] },
  { id: "u7", tier: "unique", cratePrice: 500000, fenceValue: 82806, needs: [{ name: "Beat Head Headphones", qty: 1 }, { name: "Tactical Carabiner", qty: 1 }, { name: "Drone Controller", qty: 1 }] },
  { id: "u8", tier: "unique", cratePrice: 500000, fenceValue: 84592, needs: [{ name: "PD STATION Laptop", qty: 1 }, { name: "Pit Bull Bobblehead", qty: 1 }, { name: "PRIDE Ring", qty: 1 }] },
  { id: "u9", tier: "unique", cratePrice: 500000, fenceValue: 87464, needs: [{ name: "Dental Loupes", qty: 1 }, { name: "Synthetic Gun Grease", qty: 1 }, { name: "Collectible Multitool", qty: 1 }] },
  { id: "u10", tier: "unique", cratePrice: 500000, fenceValue: 91282, needs: [{ name: "OPALINE Magazine", qty: 1 }, { name: "AMINA Earrings", qty: 1 }, { name: "Cosmetic Ampule", qty: 1 }] },
  { id: "r1", tier: "rare", cratePrice: 150000, fenceValue: 9060, needs: [{ name: "Deity Statue", qty: 1 }, { name: "Car Perfume", qty: 1 }, { name: "Racer Keychain", qty: 1 }] },
  { id: "r2", tier: "rare", cratePrice: 150000, fenceValue: 10104, needs: [{ name: "Professional Gun Cleaning Kit", qty: 1 }, { name: "Professional Gun Grease", qty: 1 }, { name: "Ballistic Chronograph", qty: 1 }] },
  { id: "r3", tier: "rare", cratePrice: 150000, fenceValue: 11282, needs: [{ name: "DIGITAL SOUL Comic Book", qty: 1 }, { name: "LACROCAS Perfume", qty: 1 }, { name: "Zipit Condoms", qty: 1 }] },
  { id: "r4", tier: "rare", cratePrice: 150000, fenceValue: 11406, needs: [{ name: "Deity Statue", qty: 1 }, { name: "Vial With Liquid", qty: 1 }, { name: "Glucometer", qty: 1 }] },
  { id: "r5", tier: "rare", cratePrice: 150000, fenceValue: 13228, needs: [{ name: "Cyber Collectible Knife", qty: 1 }, { name: "Standard Gunpowder Kit", qty: 1 }, { name: "Reinforced Carabiner", qty: 1 }] },
  { id: "r6", tier: "rare", cratePrice: 150000, fenceValue: 13326, needs: [{ name: "CollectiToy #3 Figure", qty: 1 }, { name: "Old Huba Cigars", qty: 1 }, { name: "Mystic Card Chronicles Deck", qty: 1 }] },
  { id: "r7", tier: "rare", cratePrice: 150000, fenceValue: 15316, needs: [{ name: "Steering Wheel", qty: 1 }, { name: "Dashcam", qty: 1 }, { name: "HUBRID Laptop", qty: 1 }] },
  { id: "r8", tier: "rare", cratePrice: 150000, fenceValue: 15528, needs: [{ name: "Eclipse Bottle", qty: 1 }, { name: "PENARAI Watch", qty: 1 }, { name: "REFIER Necklace", qty: 1 }] },
  { id: "r9", tier: "rare", cratePrice: 150000, fenceValue: 17974, needs: [{ name: "ZTX Console", qty: 1 }, { name: "DS MAX Headphones", qty: 1 }, { name: "MAFFI Ring", qty: 1 }] },
  { id: "r10", tier: "rare", cratePrice: 150000, fenceValue: 27632, needs: [{ name: "Old Pocket Bottle", qty: 4 }, { name: "Premium Multitool", qty: 1 }, { name: "RedOlive Lighter", qty: 2 }] },
  { id: "b1", tier: "basic", cratePrice: 50000, fenceValue: 1126, needs: [{ name: "Vial With Supplements", qty: 1 }, { name: "Vial With Vaccine", qty: 1 }, { name: "Ophthalmoscope", qty: 1 }, { name: "Medications", qty: 10 }] },
  { id: "b2", tier: "basic", cratePrice: 50000, fenceValue: 1230, needs: [{ name: "Thermometer", qty: 1 }, { name: "Vial With Illegal Drug", qty: 1 }, { name: "Burex Condoms", qty: 1 }, { name: "Medications", qty: 10 }] },
  { id: "b3", tier: "basic", cratePrice: 50000, fenceValue: 1266, needs: [{ name: "Electronics", qty: 10 }, { name: "AIR-P Laptop", qty: 1 }, { name: "G-FLOW Smartphone", qty: 1 }, { name: "AIRHEADS Headphones", qty: 1 }] },
  { id: "b4", tier: "basic", cratePrice: 50000, fenceValue: 1356, needs: [{ name: "Spark Plugs", qty: 1 }, { name: "Car Headlight", qty: 1 }, { name: "DW-04", qty: 1 }, { name: "Car Parts", qty: 10 }] },
  { id: "b5", tier: "basic", cratePrice: 50000, fenceValue: 1380, needs: [{ name: "Cheap Car Stereo", qty: 1 }, { name: "Affordable Dashcam", qty: 1 }, { name: "Hanging Dice", qty: 1 }, { name: "Car Parts", qty: 10 }] },
  { id: "b6", tier: "basic", cratePrice: 50000, fenceValue: 1440, needs: [{ name: "Black Pirate Bottle", qty: 1 }, { name: "Severka Bottle", qty: 1 }, { name: "Happy Forester Bottle", qty: 1 }, { name: "Alcohol", qty: 10 }] },
  { id: "b7", tier: "basic", cratePrice: 50000, fenceValue: 1458, needs: [{ name: "Fine Wine Bottle", qty: 1 }, { name: "Diamond Breeze Bottle", qty: 1 }, { name: "Omega Bottle", qty: 1 }, { name: "Alcohol", qty: 10 }] },
  { id: "b8", tier: "basic", cratePrice: 50000, fenceValue: 1494, needs: [{ name: "Carabiner Set", qty: 10 }, { name: "Camping Stove", qty: 1 }, { name: "Snap-Snap Lighter", qty: 1 }, { name: "Steel Carabiner", qty: 1 }] },
  { id: "b9", tier: "basic", cratePrice: 50000, fenceValue: 1506, needs: [{ name: "Electronics", qty: 10 }, { name: "Key-Ten-Do Console", qty: 1 }, { name: "MS MIC Headphones", qty: 1 }, { name: "D-MAX Smartphone", qty: 1 }] },
  { id: "b10", tier: "basic", cratePrice: 50000, fenceValue: 1570, needs: [{ name: "Gun Cleaning Kit", qty: 1 }, { name: "Gun Grease", qty: 1 }, { name: "Basic Gunpowder Kit", qty: 1 }, { name: "Weapon Parts", qty: 10 }] },
  { id: "b11", tier: "basic", cratePrice: 50000, fenceValue: 1840, needs: [{ name: "Gyroscope", qty: 1 }, { name: "Modern Compass", qty: 1 }, { name: "Imperial Collectible Knife", qty: 1 }, { name: "Weapon Parts", qty: 10 }] },
  { id: "b12", tier: "basic", cratePrice: 50000, fenceValue: 2116, needs: [{ name: "Field Ration", qty: 1 }, { name: "Laser Rangefinder", qty: 1 }, { name: "Binoculars", qty: 1 }, { name: "Carabiner Set", qty: 10 }] },
  { id: "b13", tier: "basic", cratePrice: 50000, fenceValue: 2548, needs: [{ name: "SUGI Earrings", qty: 1 }, { name: "PEGIUET Watch", qty: 1 }, { name: "CHIPARDI Necklace", qty: 1 }, { name: "Costume Jewelry", qty: 10 }] },
  { id: "b14", tier: "basic", cratePrice: 50000, fenceValue: 2578, needs: [{ name: "MAFFI Earrings", qty: 1 }, { name: "ALON GIA Ring", qty: 1 }, { name: "ALON GIA Necklace", qty: 1 }, { name: "Costume Jewelry", qty: 10 }] },
];

export const ITEM_NAMES = Array.from(
  new Set(COLLECTIONS.flatMap((set) => set.needs.map((need) => need.name))),
).sort((a, b) => a.localeCompare(b));
