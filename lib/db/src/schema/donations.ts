import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const donationRecordsTable = pgTable("donation_records", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id"),
  projectTitle: text("project_title"),
  donorName: text("donor_name").notNull(),
  donorEmail: text("donor_email"),
  donorPhone: text("donor_phone").notNull().default(""),
  amountSar: integer("amount_sar").notNull(),
  currency: text("currency").notNull().default("SAR"),
  status: text("status").notNull().default("pending"),
  paymentMethod: text("payment_method"),
  moyasarPaymentId: text("moyasar_payment_id"),
  moyasarTransactionId: text("moyasar_transaction_id"),
  isAnonymous: boolean("is_anonymous").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertDonationRecordSchema = createInsertSchema(donationRecordsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertDonationRecord = z.infer<typeof insertDonationRecordSchema>;
export type DonationRecord = typeof donationRecordsTable.$inferSelect;
