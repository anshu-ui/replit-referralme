import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertJobPostingSchema, insertReferralRequestSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User role update
  app.post('/api/user/role', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { role } = req.body;
      
      if (!role || !['seeker', 'referrer'].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      const user = await storage.updateUserRole(userId, role);
      res.json(user);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Job posting routes
  app.post('/api/job-postings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'referrer') {
        return res.status(403).json({ message: "Only referrers can post jobs" });
      }

      const validatedData = insertJobPostingSchema.parse({
        ...req.body,
        referrerId: userId,
      });

      const jobPosting = await storage.createJobPosting(validatedData);
      res.json(jobPosting);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid job posting data", errors: error.errors });
      }
      console.error("Error creating job posting:", error);
      res.status(500).json({ message: "Failed to create job posting" });
    }
  });

  app.get('/api/job-postings', async (req, res) => {
    try {
      const { search, company, location } = req.query;
      const filters = {
        search: search as string,
        company: company as string,
        location: location as string,
      };

      const jobPostings = await storage.getJobPostings(filters);
      res.json(jobPostings);
    } catch (error) {
      console.error("Error fetching job postings:", error);
      res.status(500).json({ message: "Failed to fetch job postings" });
    }
  });

  app.get('/api/job-postings/my', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const jobPostings = await storage.getJobPostingsByReferrer(userId);
      res.json(jobPostings);
    } catch (error) {
      console.error("Error fetching user job postings:", error);
      res.status(500).json({ message: "Failed to fetch job postings" });
    }
  });

  app.put('/api/job-postings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const jobId = parseInt(req.params.id);
      
      const validatedData = insertJobPostingSchema.partial().parse(req.body);
      const jobPosting = await storage.updateJobPosting(jobId, validatedData);
      
      if (jobPosting.referrerId !== userId) {
        return res.status(403).json({ message: "You can only update your own job postings" });
      }

      res.json(jobPosting);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid job posting data", errors: error.errors });
      }
      console.error("Error updating job posting:", error);
      res.status(500).json({ message: "Failed to update job posting" });
    }
  });

  app.delete('/api/job-postings/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const jobId = parseInt(req.params.id);
      
      // Verify ownership
      const jobPostings = await storage.getJobPostingsByReferrer(userId);
      const jobPosting = jobPostings.find(jp => jp.id === jobId);
      
      if (!jobPosting) {
        return res.status(404).json({ message: "Job posting not found or not owned by you" });
      }

      await storage.deleteJobPosting(jobId);
      res.json({ message: "Job posting deleted successfully" });
    } catch (error) {
      console.error("Error deleting job posting:", error);
      res.status(500).json({ message: "Failed to delete job posting" });
    }
  });

  // Referral request routes
  app.post('/api/referral-requests', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'seeker') {
        return res.status(403).json({ message: "Only seekers can submit referral requests" });
      }

      const validatedData = insertReferralRequestSchema.parse({
        ...req.body,
        seekerId: userId,
      });

      const referralRequest = await storage.createReferralRequest(validatedData);
      res.json(referralRequest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid referral request data", errors: error.errors });
      }
      console.error("Error creating referral request:", error);
      res.status(500).json({ message: "Failed to create referral request" });
    }
  });

  app.get('/api/referral-requests/my', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role === 'seeker') {
        const requests = await storage.getReferralRequestsBySeeker(userId);
        res.json(requests);
      } else if (user?.role === 'referrer') {
        const requests = await storage.getReferralRequestsByReferrer(userId);
        res.json(requests);
      } else {
        res.json([]);
      }
    } catch (error) {
      console.error("Error fetching referral requests:", error);
      res.status(500).json({ message: "Failed to fetch referral requests" });
    }
  });

  app.put('/api/referral-requests/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const requestId = parseInt(req.params.id);
      const { status } = req.body;
      
      if (!['pending', 'accepted', 'rejected', 'completed'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      // Verify the user is the referrer for this request
      const requests = await storage.getReferralRequestsByReferrer(userId);
      const request = requests.find(r => r.id === requestId);
      
      if (!request) {
        return res.status(404).json({ message: "Referral request not found or not authorized" });
      }

      const updatedRequest = await storage.updateReferralRequestStatus(requestId, status);
      res.json(updatedRequest);
    } catch (error) {
      console.error("Error updating referral request status:", error);
      res.status(500).json({ message: "Failed to update referral request status" });
    }
  });

  // Stats endpoint
  app.get('/api/stats/referrer', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'referrer') {
        return res.status(403).json({ message: "Only referrers can access stats" });
      }

      const stats = await storage.getReferrerStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching referrer stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
