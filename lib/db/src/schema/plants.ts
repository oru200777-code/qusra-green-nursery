import { pgTable, text, serial, timestamp, boolean, integer, numeric, primaryKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const categoriesTable = pgTable("categories", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  slug: text("slug").notNull().unique(),
  order: integer("order").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertCategorySchema = createInsertSchema(categoriesTable).omit({ id: true, createdAt: true });
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type Category = typeof categoriesTable.$inferSelect;

export const plantsTable = pgTable("plants", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  nameEn: text("name_en"),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  sunLight: text("sun_light"),
  waterNeeds: text("water_needs"),
  size: text("size"),
  notes: text("notes"),
  inStock: boolean("in_stock").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPlantSchema = createInsertSchema(plantsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPlant = z.infer<typeof insertPlantSchema>;
export type Plant = typeof plantsTable.$inferSelect;

// Many-to-many: plant ↔ categories
export const plantCategoriesTable = pgTable("plant_categories", {
  plantId: integer("plant_id").notNull().references(() => plantsTable.id, { onDelete: "cascade" }),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id, { onDelete: "cascade" }),
}, (t) => [primaryKey({ columns: [t.plantId, t.categoryId] })]);

export type PlantCategory = typeof plantCategoriesTable.$inferSelect;

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  nurseryName: text("nursery_name").notNull().default("مشتل قصرة الخضراء"),
  showPrices: boolean("show_prices").notNull().default(true),
  adminPassword: text("admin_password").notNull().default(""),
  phone: text("phone").notNull().default("+972512665539"),
  whatsapp: text("whatsapp").notNull().default("+972512665539"),
  email: text("email").notNull().default("info@nursery.com"),
  workingHours: text("working_hours").notNull().default("كل أيام الأسبوع / ٧-٨"),
  address: text("address").notNull().default("قصرة طريق العين"),
  googleMapsUrl: text("google_maps_url"),
  instagram: text("instagram"),
  facebook: text("facebook"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({ id: true, updatedAt: true });
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settingsTable.$inferSelect;
