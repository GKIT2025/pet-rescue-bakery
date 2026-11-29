export interface Animal {
  id: string;
  name: string;
  species: string;
  blurb: string;
  /** Lifetime stars needed. Whiskers is the tutorial friend and ignores this. */
  at: number;
  tutorial?: boolean;
}

export const ANIMALS: Animal[] = [
  { id: "biscuit", name: "Biscuit", species: "Golden puppy", blurb: "The first friend in the shop.", at: 0 },
  { id: "whiskers", name: "Whiskers", species: "Orange kitten", blurb: "Loves warm cookie crumbs.", at: 0, tutorial: true },
  { id: "clover", name: "Clover", species: "Bunny", blurb: "Hops when a share is fair.", at: 3 },
  { id: "pippin", name: "Pippin", species: "Little owl", blurb: "Chef Hoot's tiny cousin.", at: 6 },
  { id: "patches", name: "Patches", species: "Spotted puppy", blurb: "Saves one cookie for later.", at: 10 },
  { id: "inky", name: "Inky", species: "Black-and-white puppy", blurb: "Sits quietly by the leftover jar.", at: 15 },
  { id: "mochi", name: "Mochi", species: "Hamster", blurb: "Cheeks full of oats.", at: 21 },
  { id: "peach", name: "Peach", species: "Songbird", blurb: "Sings when a problem is finished.", at: 28 },
  { id: "noodle", name: "Noodle", species: "Dachshund", blurb: "Long enough to guard two trays.", at: 36 },
  { id: "marshmallow", name: "Marshmallow", species: "Lamb", blurb: "Soft as fresh bread.", at: 45 },
  { id: "bean", name: "Bean", species: "Turtle", blurb: "Slow, steady, and correct.", at: 55 },
  { id: "pumpkin", name: "Pumpkin", species: "Fox kit", blurb: "Curious about every recipe.", at: 66 },
];

export interface Sticker {
  id: string;
  name: string;
  at: number;
}

export const STICKERS: Sticker[] = [
  { id: "cupcake", name: "First Bake", at: 1 },
  { id: "paw", name: "Kind Paw", at: 3 },
  { id: "whisk", name: "Whisk", at: 5 },
  { id: "heart", name: "Big Heart", at: 8 },
  { id: "oven", name: "Oven Mitt", at: 12 },
  { id: "star", name: "Star Cookie", at: 16 },
  { id: "flower", name: "Sprinkle Flower", at: 20 },
  { id: "jar", name: "Cookie Jar", at: 25 },
];

export interface Decor {
  id: string;
  name: string;
  cost: number;
  blurb: string;
}

export const DECOR: Decor[] = [
  { id: "flower", name: "Flower jar", cost: 20, blurb: "A pink bloom for the shelf." },
  { id: "bell", name: "Bakery bell", cost: 30, blurb: "Rings when a pet comes home." },
  { id: "cushion", name: "Pink cushion", cost: 40, blurb: "A soft seat in the shelter." },
  { id: "apron", name: "Star apron", cost: 50, blurb: "Hoot wears it on quiz day." },
  { id: "whisk", name: "Golden whisk", cost: 60, blurb: "Hangs above the oven." },
  { id: "banner", name: "Party banner", cost: 80, blurb: "For a very good baking day." },
];

export function nextAnimalGoal(stars: number, owned: string[]): { animal: Animal; remaining: number } | null {
  const upcoming = ANIMALS.find((a) => !a.tutorial && a.at > 0 && !owned.includes(a.id) && stars < a.at);
  if (!upcoming) return null;
  return { animal: upcoming, remaining: upcoming.at - stars };
}

export function animalsUnlockedByStars(prev: number, next: number, owned: string[]): Animal[] {
  return ANIMALS.filter(
    (a) => !a.tutorial && a.at > 0 && prev < a.at && next >= a.at && !owned.includes(a.id),
  );
}

export function stickersUnlocked(prevSolved: number, nextSolved: number, owned: string[]): Sticker[] {
  return STICKERS.filter((s) => prevSolved < s.at && nextSolved >= s.at && !owned.includes(s.id));
}
