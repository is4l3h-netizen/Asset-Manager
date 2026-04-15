import { pgTable, text, serial, boolean, timestamp, date, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const newsTable = pgTable(
  "news",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    content: text("content").notNull(),
    summary: text("summary").notNull(),
    category: text("category").notNull(),
    imageUrl: text("image_url"),
    galleryImages: text("gallery_images"),
    publishedAt: date("published_at").notNull(),
    featured: boolean("featured").notNull().default(false),
    metaTitle: text("meta_title"),
    metaDescription: text("meta_description"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
  },
  (table) => ({
    categoryIdx: index("news_category_idx").on(table.category),
    publishedAtIdx: index("news_published_at_idx").on(table.publishedAt),
  }),
);

export const insertNewsSchema = createInsertSchema(newsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertNews = z.infer<typeof insertNewsSchema>;
export type NewsArticle = typeof newsTable.$inferSelect;
