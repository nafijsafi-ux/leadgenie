import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const leadsTable = pgTable("leads", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  company: text("company"),
  website: text("website"),
  service_needed: text("service_needed").notNull(),
  budget_range: text("budget_range").notNull(),
  timeline: text("timeline").notNull(),
  project_description: text("project_description").notNull(),
  how_did_you_hear: text("how_did_you_hear"),
  status: text("status").default("new").notNull(),
  score: integer("score"),
  score_label: text("score_label"),
  reasoning: text("reasoning"),
  company_research: text("company_research"),
  email_draft: text("email_draft"),
  created_at: timestamp("created_at").defaultNow().notNull(),
  updated_at: timestamp("updated_at").defaultNow().notNull(),
});

export const insertLeadSchema = createInsertSchema(leadsTable).omit({ id: true, created_at: true, updated_at: true });
export type InsertLead = z.infer<typeof insertLeadSchema>;
export type Lead = typeof leadsTable.$inferSelect;
