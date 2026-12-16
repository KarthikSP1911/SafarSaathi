export const CATEGORIES = ["Heritage", "Spiritual", "Palaces", "Nature"] as const;

export interface Destination {
  /** Must match a name in PLACES so booking works without a maps key. */
  name: string;
  state: string;
  city?: "Bengaluru";
  category: (typeof CATEGORIES)[number];
  bestTime: string;
  description: string;
}

/** Home page shows the first six. */
export const DESTINATIONS: readonly Destination[] = [
  { name: "Taj Mahal", state: "Uttar Pradesh", category: "Heritage", bestTime: "Oct to Mar", description: "Shah Jahan's white marble monument to love, at its softest at sunrise." },
  { name: "Golden Temple", state: "Punjab", category: "Spiritual", bestTime: "Nov to Mar", description: "Amritsar's gilded gurdwara, where the community kitchen feeds everyone." },
  { name: "Ladakh", state: "Ladakh", category: "Nature", bestTime: "Jun to Sep", description: "High passes, blue lakes and monasteries above the clouds." },
  { name: "Hawa Mahal", state: "Rajasthan", category: "Palaces", bestTime: "Oct to Mar", description: "Jaipur's palace of winds, a honeycomb of pink sandstone windows." },
  { name: "Backwaters Alleppey", state: "Kerala", category: "Nature", bestTime: "Sep to Mar", description: "Drift past paddy fields and palm villages on a houseboat." },
  { name: "Hampi", state: "Karnataka", category: "Heritage", bestTime: "Oct to Feb", description: "Ruins of the Vijayanagara capital scattered among giant boulders." },
  { name: "Goa Beaches", state: "Goa", category: "Nature", bestTime: "Nov to Feb", description: "Sandy coves, seafood shacks and old Portuguese quarters." },
  { name: "Mysore Palace", state: "Karnataka", category: "Palaces", bestTime: "Oct to Feb", description: "A royal residence lit by thousands of bulbs, grandest at Dasara." },
  { name: "Valley of Flowers", state: "Uttarakhand", category: "Nature", bestTime: "Jul to Sep", description: "A Himalayan meadow that bursts into bloom with the monsoon." },
  { name: "Red Fort", state: "Delhi", category: "Heritage", bestTime: "Oct to Mar", description: "The Mughal seat of power behind walls of red sandstone." },
  { name: "Ajanta Caves", state: "Maharashtra", category: "Heritage", bestTime: "Oct to Mar", description: "Rock-cut Buddhist caves with paintings many centuries old." },
  { name: "Ellora Caves", state: "Maharashtra", category: "Heritage", bestTime: "Oct to Mar", description: "Hindu, Buddhist and Jain shrines carved side by side from one cliff." },
  { name: "Khajuraho Temples", state: "Madhya Pradesh", category: "Spiritual", bestTime: "Oct to Mar", description: "Temples celebrated for their remarkably detailed stone carving." },
  { name: "Lotus Temple", state: "Delhi", category: "Spiritual", bestTime: "Oct to Mar", description: "A flower-shaped house of worship open to every faith." },
  { name: "Amber Palace", state: "Rajasthan", category: "Palaces", bestTime: "Oct to Mar", description: "A hilltop fort of courtyards and mirror work above Jaipur." },
  { name: "Gateway of India", state: "Maharashtra", category: "Heritage", bestTime: "Nov to Feb", description: "Mumbai's waterfront arch and the start of the ferry to Elephanta." },
  { name: "Victoria Memorial", state: "West Bengal", category: "Palaces", bestTime: "Oct to Mar", description: "Kolkata's marble museum set in wide gardens." },
  { name: "Charminar", state: "Telangana", category: "Heritage", bestTime: "Oct to Feb", description: "Hyderabad's four-minaret landmark, ringed by bangle bazaars." },
  { name: "Qutub Minar", state: "Delhi", category: "Heritage", bestTime: "Oct to Mar", description: "A soaring minaret begun at the close of the 12th century." },
  { name: "India Gate", state: "Delhi", category: "Heritage", bestTime: "Oct to Mar", description: "The war memorial arch where Delhi comes out in the evenings." },
  { name: "Lalbagh Botanical Garden", state: "Karnataka", city: "Bengaluru", category: "Nature", bestTime: "Oct to Feb", description: "Old trees, a glass house and the famous flower shows." },
  { name: "Bangalore Palace", state: "Karnataka", city: "Bengaluru", category: "Palaces", bestTime: "Oct to Feb", description: "Turrets, carved wood and lawns in the middle of the city." },
  { name: "Vidhana Soudha", state: "Karnataka", city: "Bengaluru", category: "Heritage", bestTime: "Oct to Feb", description: "Karnataka's grand granite legislature, lit up on Sunday evenings." },
  { name: "Cubbon Park", state: "Karnataka", city: "Bengaluru", category: "Nature", bestTime: "Oct to Feb", description: "Shaded avenues for a morning walk in the city centre." },
  { name: "ISKCON Temple Bangalore", state: "Karnataka", city: "Bengaluru", category: "Spiritual", bestTime: "Oct to Mar", description: "A hilltop Krishna temple with gopurams of granite and glass." },
  { name: "Nandi Hills", state: "Karnataka", city: "Bengaluru", category: "Nature", bestTime: "Oct to Feb", description: "Sunrise above the clouds, a short drive from Bengaluru." },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** `month` is 0 to 11. "Oct to Mar" wraps around the new year. */
export function isGoodIn(destination: Destination, month: number) {
  const [from, to] = destination.bestTime.split(" to ").map((name) => MONTHS.indexOf(name));
  return from <= to ? month >= from && month <= to : month >= from || month <= to;
}
