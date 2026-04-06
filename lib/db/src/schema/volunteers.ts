import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const volunteerApplicationsTable = pgTable("volunteer_applications", {
  id: serial("id").primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  city: text("city"),
  qualification: text("qualification"),
  specialization: text("specialization"),
  experienceYears: text("experience_years"),
  availableDays: text("available_days"),
  hoursPerWeek: text("hours_per_week"),
  motivation: text("motivation"),
  skills: text("skills"),
  previousVolunteer: boolean("previous_volunteer").notNull().default(false),
  status: text("status").notNull().default("pending"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertVolunteerApplicationSchema = createInsertSchema(volunteerApplicationsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertVolunteerApplication = z.infer<typeof insertVolunteerApplicationSchema>;
export type VolunteerApplication = typeof volunteerApplicationsTable.$inferSelect;
