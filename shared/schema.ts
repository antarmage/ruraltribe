import { pgTable, text, serial, integer, boolean, timestamp, numeric, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  village_name: text("village_name").default("Greenhill Village"),
  created_at: timestamp("created_at").defaultNow(),
});

export const assets = pgTable("assets", {
  id: serial("id").primaryKey(),
  user_id: integer("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(), // 'cow', 'field', 'tractor', 'worker'
  subtype: text("subtype"), // 'Holstein Cow', 'Wheat Crop', etc.
  status: text("status").notNull().default("healthy"), // 'healthy', 'check_required', 'active', 'growing', etc.
  location: text("location"),
  image_url: text("image_url"),
  metadata: jsonb("metadata"), // Additional type-specific data
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const yield_logs = pgTable("yield_logs", {
  id: serial("id").primaryKey(),
  asset_id: integer("asset_id").references(() => assets.id).notNull(),
  date: timestamp("date").defaultNow(),
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  unit: text("unit").notNull(), // 'L', 'kg', 'hours', etc.
  type: text("type").notNull(), // 'milk', 'crop', 'work', etc.
  earnings: numeric("earnings", { precision: 10, scale: 2 }),
  notes: text("notes"),
});

export const activity_logs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  asset_id: integer("asset_id").references(() => assets.id).notNull(),
  activity_type: text("activity_type").notNull(), // 'milking', 'health_check', 'feeding', etc.
  description: text("description").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
  metadata: jsonb("metadata"),
});

export const land_parcels = pgTable("land_parcels", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  size_acres: numeric("size_acres", { precision: 10, scale: 2 }).notNull(),
  location_x: numeric("location_x", { precision: 10, scale: 6 }).notNull(),
  location_y: numeric("location_y", { precision: 10, scale: 6 }).notNull(),
  lease_price_per_acre: numeric("lease_price_per_acre", { precision: 10, scale: 2 }).notNull(),
  soil_type: text("soil_type").notNull(),
  water_access: boolean("water_access").default(false),
  status: text("status").notNull().default("available"), // available, leased, unavailable
  owner_name: text("owner_name"),
  description: text("description"),
  lease_duration_months: integer("lease_duration_months").default(12),
  created_at: timestamp("created_at").defaultNow(),
});

export const workers = pgTable("workers", {
  id: serial("id").primaryKey(),
  user_id: integer("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(), // farmhand, livestock_specialist, crop_manager, equipment_operator
  skill_level: integer("skill_level").notNull().default(1), // 1-5
  hourly_rate: numeric("hourly_rate", { precision: 10, scale: 2 }).notNull(),
  availability: text("availability").notNull().default("available"), // available, busy, unavailable
  phone: text("phone"),
  email: text("email"),
  hire_date: timestamp("hire_date").defaultNow(),
  notes: text("notes"),
  created_at: timestamp("created_at").defaultNow(),
});

export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  user_id: integer("user_id").references(() => users.id).notNull(),
  worker_id: integer("worker_id").references(() => workers.id),
  asset_id: integer("asset_id").references(() => assets.id),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull(), // milking, feeding, harvesting, maintenance, health_check
  priority: text("priority").notNull().default("medium"), // low, medium, high, urgent
  status: text("status").notNull().default("pending"), // pending, in_progress, completed, cancelled
  scheduled_start: timestamp("scheduled_start"),
  scheduled_end: timestamp("scheduled_end"),
  actual_start: timestamp("actual_start"),
  actual_end: timestamp("actual_end"),
  estimated_hours: integer("estimated_hours"),
  actual_hours: integer("actual_hours"),
  recurring: boolean("recurring").default(false),
  recurring_pattern: text("recurring_pattern"), // daily, weekly, monthly
  notes: text("notes"),
  completion_notes: text("completion_notes"),
  created_at: timestamp("created_at").defaultNow(),
  updated_at: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
  name: true,
  village_name: true,
});

export const insertAssetSchema = createInsertSchema(assets).pick({
  name: true,
  type: true,
  subtype: true,
  status: true,
  location: true,
  image_url: true,
  metadata: true,
});

export const insertYieldLogSchema = createInsertSchema(yield_logs).pick({
  amount: true,
  unit: true,
  type: true,
  earnings: true,
  notes: true,
});

export const insertActivityLogSchema = createInsertSchema(activity_logs).pick({
  activity_type: true,
  description: true,
  metadata: true,
});

export const insertLandParcelSchema = createInsertSchema(land_parcels).pick({
  name: true,
  size_acres: true,
  location_x: true,
  location_y: true,
  lease_price_per_acre: true,
  soil_type: true,
  water_access: true,
  status: true,
  owner_name: true,
  description: true,
  lease_duration_months: true,
});

export const insertWorkerSchema = createInsertSchema(workers).pick({
  name: true,
  role: true,
  skill_level: true,
  hourly_rate: true,
  availability: true,
  phone: true,
  email: true,
  notes: true,
});

export const insertTaskSchema = createInsertSchema(tasks).pick({
  title: true,
  description: true,
  type: true,
  priority: true,
  status: true,
  scheduled_start: true,
  scheduled_end: true,
  estimated_hours: true,
  recurring: true,
  recurring_pattern: true,
  notes: true,
});

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Asset = typeof assets.$inferSelect;
export type InsertAsset = z.infer<typeof insertAssetSchema>;
export type YieldLog = typeof yield_logs.$inferSelect;
export type InsertYieldLog = z.infer<typeof insertYieldLogSchema>;
export type ActivityLog = typeof activity_logs.$inferSelect;
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;
export type LandParcel = typeof land_parcels.$inferSelect;
export type InsertLandParcel = z.infer<typeof insertLandParcelSchema>;
export type Worker = typeof workers.$inferSelect;
export type InsertWorker = z.infer<typeof insertWorkerSchema>;
export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;
