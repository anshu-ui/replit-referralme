import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  serial,
  integer,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { enum: ["seeker", "referrer"] }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const jobPostings = pgTable("job_postings", {
  id: serial("id").primaryKey(),
  title: varchar("title").notNull(),
  company: varchar("company").notNull(),
  location: varchar("location").notNull(),
  salary: varchar("salary"),
  description: text("description").notNull(),
  requirements: text("requirements"),
  referrerId: varchar("referrer_id").notNull().references(() => users.id),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const referralRequests = pgTable("referral_requests", {
  id: serial("id").primaryKey(),
  jobPostingId: integer("job_posting_id").notNull().references(() => jobPostings.id),
  seekerId: varchar("seeker_id").notNull().references(() => users.id),
  referrerId: varchar("referrer_id").notNull().references(() => users.id),
  experienceLevel: varchar("experience_level", { 
    enum: ["entry", "mid", "senior", "lead"] 
  }).notNull(),
  motivation: text("motivation").notNull(),
  profileUrl: varchar("profile_url").notNull(),
  notes: text("notes"),
  status: varchar("status", { 
    enum: ["pending", "accepted", "rejected", "completed"] 
  }).default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  jobPostings: many(jobPostings),
  sentRequests: many(referralRequests, { relationName: "seeker_requests" }),
  receivedRequests: many(referralRequests, { relationName: "referrer_requests" }),
}));

export const jobPostingsRelations = relations(jobPostings, ({ one, many }) => ({
  referrer: one(users, {
    fields: [jobPostings.referrerId],
    references: [users.id],
  }),
  requests: many(referralRequests),
}));

export const referralRequestsRelations = relations(referralRequests, ({ one }) => ({
  jobPosting: one(jobPostings, {
    fields: [referralRequests.jobPostingId],
    references: [jobPostings.id],
  }),
  seeker: one(users, {
    fields: [referralRequests.seekerId],
    references: [users.id],
    relationName: "seeker_requests",
  }),
  referrer: one(users, {
    fields: [referralRequests.referrerId],
    references: [users.id],
    relationName: "referrer_requests",
  }),
}));

// Schemas
export const insertJobPostingSchema = createInsertSchema(jobPostings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReferralRequestSchema = createInsertSchema(referralRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const updateReferralRequestSchema = insertReferralRequestSchema.partial().extend({
  status: z.enum(["pending", "accepted", "rejected", "completed"]).optional(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type JobPosting = typeof jobPostings.$inferSelect;
export type InsertJobPosting = z.infer<typeof insertJobPostingSchema>;
export type ReferralRequest = typeof referralRequests.$inferSelect;
export type InsertReferralRequest = z.infer<typeof insertReferralRequestSchema>;
export type UpdateReferralRequest = z.infer<typeof updateReferralRequestSchema>;
