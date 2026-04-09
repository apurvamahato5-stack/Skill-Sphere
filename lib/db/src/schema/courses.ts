import { pgTable, text, serial, integer, boolean, timestamp, real, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { categoriesTable } from "./categories";

export const levelEnum = pgEnum("level", ["beginner", "intermediate", "advanced"]);

export const coursesTable = pgTable("courses", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  price: real("price").notNull().default(0),
  originalPrice: real("original_price"),
  thumbnail: text("thumbnail"),
  level: levelEnum("level").notNull().default("beginner"),
  language: text("language").notNull().default("English"),
  duration: text("duration"),
  categoryId: integer("category_id").notNull().references(() => categoriesTable.id),
  instructorId: integer("instructor_id").notNull().references(() => usersTable.id),
  tags: text("tags").array().notNull().default([]),
  whatYouLearn: text("what_you_learn").array().notNull().default([]),
  requirements: text("requirements").array().notNull().default([]),
  targetAudience: text("target_audience"),
  isPublished: boolean("is_published").notNull().default(false),
  isApproved: boolean("is_approved").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertCourseSchema = createInsertSchema(coursesTable).omit({ id: true, createdAt: true });
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof coursesTable.$inferSelect;
