import {
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  role: text("role").notNull().default("tourist"),
  points: integer("points").notNull().default(0),
  homeLat: doublePrecision("home_lat"),
  homeLon: doublePrecision("home_lon"),
});

export const safetyReports = pgTable("safety_reports", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  description: text("description"),
  username: text("username"),
  createdAt: createdAt(),
});

export const carbonTrips = pgTable(
  "carbon_trips",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    mode: text("mode").notNull(),
    distanceKm: doublePrecision("distance_km").notNull(),
    nights: integer("nights").notNull().default(0),
    mealsPerDay: integer("meals_per_day").notNull().default(0),
    days: integer("days").notNull().default(0),
    activities: integer("activities").notNull().default(0),
    shoppingUsd: doublePrecision("shopping_usd").notNull().default(0),
    transportEmission: doublePrecision("transport_emission").notNull(),
    accommodationEmission: doublePrecision("accommodation_emission").notNull(),
    foodEmission: doublePrecision("food_emission").notNull(),
    activityEmission: doublePrecision("activity_emission").notNull(),
    shoppingEmission: doublePrecision("shopping_emission").notNull(),
    totalEmission: doublePrecision("total_emission").notNull(),
    aiSummary: text("ai_summary").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("carbon_trips_user_idx").on(t.userId)],
);

export const bookings = pgTable(
  "bookings",
  {
    id: text("id").primaryKey(),
    username: text("username").notNull(),
    place: text("place").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("bookings_username_idx").on(t.username)],
);

export const memories = pgTable(
  "memories",
  {
    id: serial("id").primaryKey(),
    username: text("username").notNull(),
    lat: doublePrecision("lat"),
    lon: doublePrecision("lon"),
    locationName: text("location_name").notNull(),
    ipfsCid: text("ipfs_cid").notNull(),
    pointsEarned: integer("points_earned").notNull().default(0),
    distanceKm: doublePrecision("distance_km"),
    createdAt: createdAt(),
  },
  (t) => [index("memories_username_idx").on(t.username)],
);

export const groups = pgTable("groups", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  totalBudget: doublePrecision("total_budget").notNull(),
  leaderId: text("leader_id").notNull(),
  createdAt: createdAt(),
});

const groupId = () =>
  text("group_id")
    .notNull()
    .references(() => groups.id, { onDelete: "cascade" });

export const groupMembers = pgTable("group_members", {
  id: text("id").primaryKey(),
  groupId: groupId(),
  name: text("name").notNull(),
  personalBudget: doublePrecision("personal_budget").notNull(),
  createdAt: createdAt(),
});

export const expenses = pgTable("expenses", {
  id: text("id").primaryKey(),
  groupId: groupId(),
  amount: doublePrecision("amount").notNull(),
  description: text("description").notNull(),
  paidBy: text("paid_by").notNull(),
  splits: jsonb("splits").$type<Record<string, number>>().notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: createdAt(),
});

export const activities = pgTable("activities", {
  id: text("id").primaryKey(),
  groupId: groupId(),
  name: text("name").notNull(),
  cost: doublePrecision("cost").notNull(),
  participants: jsonb("participants").$type<string[]>().notNull(),
  activityType: text("activity_type").notNull(),
  status: text("status").notNull().default("planned"),
  createdAt: createdAt(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  senderType: text("sender_type").notNull(),
  senderName: text("sender_name").notNull(),
  content: text("content").notNull(),
  originalContent: text("original_content").notNull(),
  originalLanguage: text("original_language").notNull(),
  translatedLanguage: text("translated_language").notNull(),
  createdAt: createdAt(),
});

export const placeInteractions = pgTable(
  "place_interactions",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    placeName: text("place_name").notNull(),
    interactionType: text("interaction_type").notNull(),
    rating: doublePrecision("rating").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("place_interactions_user_idx").on(t.userId)],
);
