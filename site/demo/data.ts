export const AISLES = ["Produce", "Bakery", "Fridge", "Pantry"] as const;
export type Aisle = (typeof AISLES)[number];
export interface Item {
  id: number;
  name: string;
  qty: string;
  aisle: Aisle;
  done: boolean;
}
export interface Recipe {
  name: string;
  minutes: number;
  /** 그릇에 담긴 색. 그림 대신 쓴다 */
  colors: readonly [table: string, dish: string, top: string];
  /** 한 사람 분량 */
  needs: readonly { name: string; amount: number; unit: string; aisle: Aisle }[];
}

let next = 1;
export const newId = () => next++;
const item = (name: string, qty: string, aisle: Aisle, done = false): Item => ({ id: newId(), name, qty, aisle, done });

export const startItems = (): Item[] => [
  item("Tomatoes", "6", "Produce"),
  item("Spinach", "1 bag", "Produce", true),
  item("Lemons", "2", "Produce"),
  item("Sourdough", "1 loaf", "Bakery"),
  item("Milk", "1 L", "Fridge", true),
  item("Eggs", "10", "Fridge"),
  item("Coffee beans", "250 g", "Pantry"),
];

export const recipes: readonly Recipe[] = [
  {
    name: "Tomato soup", minutes: 35, colors: ["#e9d8bf", "#fffaf0", "#d9482b"],
    needs: [{ name: "Tomatoes", amount: 3, unit: "", aisle: "Produce" }, { name: "Onions", amount: 0.5, unit: "", aisle: "Produce" }, { name: "Vegetable stock", amount: 250, unit: " ml", aisle: "Pantry" }, { name: "Cream", amount: 30, unit: " ml", aisle: "Fridge" }],
  },
  {
    name: "Lemon pasta", minutes: 20, colors: ["#bcd3d0", "#ffffff", "#f2cf4a"],
    needs: [{ name: "Spaghetti", amount: 100, unit: " g", aisle: "Pantry" }, { name: "Lemons", amount: 0.5, unit: "", aisle: "Produce" }, { name: "Parmesan", amount: 25, unit: " g", aisle: "Fridge" }, { name: "Basil", amount: 5, unit: " g", aisle: "Produce" }],
  },
  {
    name: "Spinach omelette", minutes: 12, colors: ["#d6c9e6", "#fbfbf6", "#4c8f4f"],
    needs: [{ name: "Eggs", amount: 3, unit: "", aisle: "Fridge" }, { name: "Spinach", amount: 40, unit: " g", aisle: "Produce" }, { name: "Feta", amount: 30, unit: " g", aisle: "Fridge" }],
  },
];
export const amount = (perPerson: number, people: number, unit: string) => `${Math.ceil(perPerson * people)}${unit}`;
