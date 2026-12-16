export interface Place {
  name: string;
  latitude: number;
  longitude: number;
  category: string;
  rating: number;
  popularity_score: number;
  search_count: number;
}

/** Seed destinations, carried over from the Python search engine. */
export const PLACES: readonly Place[] = [
  { name: "Taj Mahal", latitude: 27.1751, longitude: 78.0421, category: "monument", rating: 4.8, popularity_score: 0.95, search_count: 15000 },
  { name: "Red Fort", latitude: 28.6562, longitude: 77.241, category: "historic", rating: 4.5, popularity_score: 0.85, search_count: 8000 },
  { name: "Gateway of India", latitude: 18.922, longitude: 72.8347, category: "monument", rating: 4.3, popularity_score: 0.8, search_count: 9500 },
  { name: "Hawa Mahal", latitude: 26.9239, longitude: 75.8267, category: "palace", rating: 4.4, popularity_score: 0.75, search_count: 6000 },
  { name: "Mysore Palace", latitude: 12.3051, longitude: 76.6551, category: "palace", rating: 4.6, popularity_score: 0.78, search_count: 5500 },
  { name: "Lotus Temple", latitude: 28.5535, longitude: 77.2588, category: "temple", rating: 4.5, popularity_score: 0.72, search_count: 4200 },
  { name: "Charminar", latitude: 17.3616, longitude: 78.4747, category: "monument", rating: 4.2, popularity_score: 0.68, search_count: 3800 },
  { name: "Qutub Minar", latitude: 28.5245, longitude: 77.1855, category: "monument", rating: 4.3, popularity_score: 0.7, search_count: 4500 },
  { name: "Victoria Memorial", latitude: 22.5448, longitude: 88.3426, category: "museum", rating: 4.4, popularity_score: 0.73, search_count: 3200 },
  { name: "Amber Palace", latitude: 26.9855, longitude: 75.8513, category: "palace", rating: 4.5, popularity_score: 0.76, search_count: 4800 },
  { name: "India Gate", latitude: 28.6129, longitude: 77.2295, category: "monument", rating: 4.2, popularity_score: 0.82, search_count: 7200 },
  { name: "Golden Temple", latitude: 31.62, longitude: 74.8765, category: "temple", rating: 4.8, popularity_score: 0.9, search_count: 12000 },
  { name: "Ajanta Caves", latitude: 20.553, longitude: 75.7033, category: "historic", rating: 4.6, popularity_score: 0.74, search_count: 2800 },
  { name: "Ellora Caves", latitude: 20.0269, longitude: 75.1799, category: "historic", rating: 4.5, popularity_score: 0.72, search_count: 2600 },
  { name: "Hampi", latitude: 15.335, longitude: 76.46, category: "ruins", rating: 4.7, popularity_score: 0.77, search_count: 3400 },
  { name: "Khajuraho Temples", latitude: 24.8318, longitude: 79.9199, category: "temple", rating: 4.4, popularity_score: 0.69, search_count: 2200 },
  { name: "Backwaters Alleppey", latitude: 9.4981, longitude: 76.3388, category: "nature", rating: 4.6, popularity_score: 0.79, search_count: 5800 },
  { name: "Goa Beaches", latitude: 15.2993, longitude: 74.124, category: "beach", rating: 4.3, popularity_score: 0.83, search_count: 11000 },
  { name: "Valley of Flowers", latitude: 30.7268, longitude: 79.6034, category: "nature", rating: 4.8, popularity_score: 0.71, search_count: 1800 },
  { name: "Ladakh", latitude: 34.1526, longitude: 77.5771, category: "nature", rating: 4.9, popularity_score: 0.88, search_count: 8500 },
  // Bengaluru. Rating and popularity are placeholders, like the sample values above.
  { name: "Lalbagh Botanical Garden", latitude: 12.95, longitude: 77.59, category: "nature", rating: 4.4, popularity_score: 0.65, search_count: 1500 },
  { name: "Bangalore Palace", latitude: 12.9987, longitude: 77.592, category: "palace", rating: 4.4, popularity_score: 0.65, search_count: 1500 },
  { name: "Vidhana Soudha", latitude: 12.9796, longitude: 77.5906, category: "monument", rating: 4.4, popularity_score: 0.65, search_count: 1500 },
  { name: "Cubbon Park", latitude: 12.975, longitude: 77.5933, category: "nature", rating: 4.4, popularity_score: 0.65, search_count: 1500 },
  { name: "ISKCON Temple Bangalore", latitude: 13.0098, longitude: 77.5511, category: "temple", rating: 4.4, popularity_score: 0.65, search_count: 1500 },
  { name: "Nandi Hills", latitude: 13.3863, longitude: 77.7009, category: "nature", rating: 4.4, popularity_score: 0.65, search_count: 1500 },
];
