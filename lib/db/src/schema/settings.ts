import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  owner_name: text("owner_name").default("Freelancer").notNull(),
  service_types: text("service_types"),
  min_budget: text("min_budget"),
  ideal_client_description: text("ideal_client_description"),
  telegram_bot_token: text("telegram_bot_token"),
  telegram_chat_id: text("telegram_chat_id"),
  custom_form_title: text("custom_form_title").default("Work With Me"),
  custom_form_description: text("custom_form_description"),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({ id: true, created_at: true });
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settingsTable.$inferSelect;
