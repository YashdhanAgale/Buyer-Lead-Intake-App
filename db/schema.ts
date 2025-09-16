import { pgTable, uuid, text, varchar, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

export const buyers = pgTable("buyers", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: varchar("fullName", { length: 80 }).notNull(),
  email: varchar("email", { length: 120 }),
  phone: varchar("phone", { length: 15 }).notNull(),
  city: varchar("city", { length: 20 }).notNull(),
  propertyType: varchar("propertyType", { length: 20 }).notNull(),
  bhk: varchar("bhk", { length: 10 }),
  purpose: varchar("purpose", { length: 10 }).notNull(),
  budgetMin: integer("budgetMin"),
  budgetMax: integer("budgetMax"),
  timeline: varchar("timeline", { length: 10 }).notNull(),
  source: varchar("source", { length: 20 }).notNull(),
  status: varchar("status", { length: 20 }).default("New"),
  notes: text("notes"),
  tags: text("tags").array(),
  ownerId: uuid("ownerId").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const buyerHistory = pgTable("buyer_history", {
  id: uuid("id").defaultRandom().primaryKey(),
  buyerId: uuid("buyerId").notNull(),
  changedBy: uuid("changedBy").notNull(),
  changedAt: timestamp("changedAt").defaultNow().notNull(),
  diff: jsonb("diff").notNull(),
});
