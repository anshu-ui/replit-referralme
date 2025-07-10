import {
  users,
  jobPostings,
  referralRequests,
  type User,
  type UpsertUser,
  type JobPosting,
  type InsertJobPosting,
  type ReferralRequest,
  type InsertReferralRequest,
  type UpdateReferralRequest,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, or } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserRole(id: string, role: "seeker" | "referrer"): Promise<User>;

  // Job posting operations
  createJobPosting(jobPosting: InsertJobPosting): Promise<JobPosting>;
  getJobPostings(filters?: { search?: string; company?: string; location?: string }): Promise<(JobPosting & { referrer: User })[]>;
  getJobPostingsByReferrer(referrerId: string): Promise<JobPosting[]>;
  updateJobPosting(id: number, updates: Partial<InsertJobPosting>): Promise<JobPosting>;
  deleteJobPosting(id: number): Promise<void>;

  // Referral request operations
  createReferralRequest(request: InsertReferralRequest): Promise<ReferralRequest>;
  getReferralRequestsBySeeker(seekerId: string): Promise<(ReferralRequest & { jobPosting: JobPosting & { referrer: User } })[]>;
  getReferralRequestsByReferrer(referrerId: string): Promise<(ReferralRequest & { jobPosting: JobPosting; seeker: User })[]>;
  updateReferralRequestStatus(id: number, status: "pending" | "accepted" | "rejected" | "completed"): Promise<ReferralRequest>;
  
  // Stats
  getReferrerStats(referrerId: string): Promise<{
    activePosts: number;
    pendingRequests: number;
    successfulReferrals: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserRole(id: string, role: "seeker" | "referrer"): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Job posting operations
  async createJobPosting(jobPosting: InsertJobPosting): Promise<JobPosting> {
    const [posting] = await db
      .insert(jobPostings)
      .values(jobPosting)
      .returning();
    return posting;
  }

  async getJobPostings(filters?: { search?: string; company?: string; location?: string }) {
    let whereConditions = [eq(jobPostings.isActive, true)];

    if (filters?.search) {
      whereConditions.push(
        or(
          ilike(jobPostings.title, `%${filters.search}%`),
          ilike(jobPostings.company, `%${filters.search}%`),
          ilike(jobPostings.description, `%${filters.search}%`)
        )!
      );
    }

    if (filters?.company && filters.company !== 'all') {
      whereConditions.push(
        ilike(jobPostings.company, `%${filters.company}%`)
      );
    }

    if (filters?.location && filters.location !== 'all') {
      whereConditions.push(
        ilike(jobPostings.location, `%${filters.location}%`)
      );
    }

    const results = await db
      .select({
        id: jobPostings.id,
        title: jobPostings.title,
        company: jobPostings.company,
        location: jobPostings.location,
        salary: jobPostings.salary,
        description: jobPostings.description,
        requirements: jobPostings.requirements,
        referrerId: jobPostings.referrerId,
        isActive: jobPostings.isActive,
        createdAt: jobPostings.createdAt,
        updatedAt: jobPostings.updatedAt,
        referrer: users,
      })
      .from(jobPostings)
      .leftJoin(users, eq(jobPostings.referrerId, users.id))
      .where(and(...whereConditions))
      .orderBy(desc(jobPostings.createdAt));

    return results.map(result => ({
      ...result,
      referrer: result.referrer || {
        id: result.referrerId,
        email: null,
        firstName: null,
        lastName: null,
        profileImageUrl: null,
        role: null as "seeker" | "referrer" | null,
        createdAt: null,
        updatedAt: null,
      }
    }));
  }

  async getJobPostingsByReferrer(referrerId: string): Promise<JobPosting[]> {
    return await db
      .select()
      .from(jobPostings)
      .where(eq(jobPostings.referrerId, referrerId))
      .orderBy(desc(jobPostings.createdAt));
  }

  async updateJobPosting(id: number, updates: Partial<InsertJobPosting>): Promise<JobPosting> {
    const [posting] = await db
      .update(jobPostings)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(jobPostings.id, id))
      .returning();
    return posting;
  }

  async deleteJobPosting(id: number): Promise<void> {
    await db
      .update(jobPostings)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(jobPostings.id, id));
  }

  // Referral request operations
  async createReferralRequest(request: InsertReferralRequest): Promise<ReferralRequest> {
    const [referralRequest] = await db
      .insert(referralRequests)
      .values(request)
      .returning();
    return referralRequest;
  }

  async getReferralRequestsBySeeker(seekerId: string) {
    const results = await db
      .select({
        id: referralRequests.id,
        jobPostingId: referralRequests.jobPostingId,
        seekerId: referralRequests.seekerId,
        referrerId: referralRequests.referrerId,
        experienceLevel: referralRequests.experienceLevel,
        motivation: referralRequests.motivation,
        profileUrl: referralRequests.profileUrl,
        notes: referralRequests.notes,
        status: referralRequests.status,
        createdAt: referralRequests.createdAt,
        updatedAt: referralRequests.updatedAt,
        jobPosting: jobPostings,
        referrer: users,
      })
      .from(referralRequests)
      .leftJoin(jobPostings, eq(referralRequests.jobPostingId, jobPostings.id))
      .leftJoin(users, eq(jobPostings.referrerId, users.id))
      .where(eq(referralRequests.seekerId, seekerId))
      .orderBy(desc(referralRequests.createdAt));

    return results.map(result => ({
      id: result.id,
      jobPostingId: result.jobPostingId,
      seekerId: result.seekerId,
      referrerId: result.referrerId,
      experienceLevel: result.experienceLevel,
      motivation: result.motivation,
      profileUrl: result.profileUrl,
      notes: result.notes,
      status: result.status,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
      jobPosting: {
        ...(result.jobPosting || {
          id: 0,
          title: '',
          company: '',
          location: '',
          salary: null,
          description: '',
          requirements: null,
          referrerId: result.referrerId,
          isActive: null,
          createdAt: null,
          updatedAt: null,
        }),
        referrer: result.referrer || {
          id: result.referrerId,
          email: null,
          firstName: null,
          lastName: null,
          profileImageUrl: null,
          role: null as "seeker" | "referrer" | null,
          createdAt: null,
          updatedAt: null,
        }
      }
    }));
  }

  async getReferralRequestsByReferrer(referrerId: string) {
    const results = await db
      .select({
        id: referralRequests.id,
        jobPostingId: referralRequests.jobPostingId,
        seekerId: referralRequests.seekerId,
        referrerId: referralRequests.referrerId,
        experienceLevel: referralRequests.experienceLevel,
        motivation: referralRequests.motivation,
        profileUrl: referralRequests.profileUrl,
        notes: referralRequests.notes,
        status: referralRequests.status,
        createdAt: referralRequests.createdAt,
        updatedAt: referralRequests.updatedAt,
        jobPosting: jobPostings,
        seeker: users,
      })
      .from(referralRequests)
      .leftJoin(jobPostings, eq(referralRequests.jobPostingId, jobPostings.id))
      .leftJoin(users, eq(referralRequests.seekerId, users.id))
      .where(eq(referralRequests.referrerId, referrerId))
      .orderBy(desc(referralRequests.createdAt));

    return results.map(result => ({
      id: result.id,
      jobPostingId: result.jobPostingId,
      seekerId: result.seekerId,
      referrerId: result.referrerId,
      experienceLevel: result.experienceLevel,
      motivation: result.motivation,
      profileUrl: result.profileUrl,
      notes: result.notes,
      status: result.status,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
      jobPosting: result.jobPosting || {
        id: 0,
        title: '',
        company: '',
        location: '',
        salary: null,
        description: '',
        requirements: null,
        referrerId: result.referrerId,
        isActive: null,
        createdAt: null,
        updatedAt: null,
      },
      seeker: result.seeker || {
        id: result.seekerId,
        email: null,
        firstName: null,
        lastName: null,
        profileImageUrl: null,
        role: null as "seeker" | "referrer" | null,
        createdAt: null,
        updatedAt: null,
      }
    }));
  }

  async updateReferralRequestStatus(id: number, status: "pending" | "accepted" | "rejected" | "completed"): Promise<ReferralRequest> {
    const [request] = await db
      .update(referralRequests)
      .set({ status, updatedAt: new Date() })
      .where(eq(referralRequests.id, id))
      .returning();
    return request;
  }

  async getReferrerStats(referrerId: string) {
    const activePosts = await db
      .select({ count: jobPostings.id })
      .from(jobPostings)
      .where(and(eq(jobPostings.referrerId, referrerId), eq(jobPostings.isActive, true)));

    const pendingRequests = await db
      .select({ count: referralRequests.id })
      .from(referralRequests)
      .where(and(eq(referralRequests.referrerId, referrerId), eq(referralRequests.status, "pending")));

    const successfulReferrals = await db
      .select({ count: referralRequests.id })
      .from(referralRequests)
      .where(and(eq(referralRequests.referrerId, referrerId), eq(referralRequests.status, "completed")));

    return {
      activePosts: activePosts.length,
      pendingRequests: pendingRequests.length,
      successfulReferrals: successfulReferrals.length,
    };
  }
}

export const storage = new DatabaseStorage();
