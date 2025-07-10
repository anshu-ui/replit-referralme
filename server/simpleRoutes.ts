import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Test route
  app.get('/api/test', (req: Request, res: Response) => {
    res.json({ message: "API is working!" });
  });

  // Firebase auth routes
  app.post('/api/auth/sync', async (req: Request, res: Response) => {
    try {
      const { uid, email, firstName, lastName, profileImageUrl } = req.body;
      const user = await storage.upsertUser({
        id: uid,
        email,
        firstName,
        lastName,
        profileImageUrl,
      });
      res.json(user);
    } catch (error) {
      console.error("Error syncing user:", error);
      res.status(500).json({ message: "Failed to sync user" });
    }
  });

  app.get('/api/auth/user', async (req: Request, res: Response) => {
    try {
      // For testing, return mock user
      res.json({
        id: "test-user",
        email: "test@example.com",
        firstName: "Test",
        lastName: "User",
        role: "referrer"
      });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User role update
  app.post('/api/user/role', async (req: Request, res: Response) => {
    try {
      const { role } = req.body;
      
      if (!role || !['seeker', 'referrer'].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      // For testing, return mock response
      res.json({
        id: "test-user",
        email: "test@example.com",
        firstName: "Test",
        lastName: "User",
        role: role
      });
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  // Job posting routes
  app.post('/api/job-postings', async (req: Request, res: Response) => {
    try {
      const jobPosting = await storage.createJobPosting({
        ...req.body,
        referrerId: "test-user"
      });
      res.json(jobPosting);
    } catch (error) {
      console.error("Error creating job posting:", error);
      res.status(500).json({ message: "Failed to create job posting" });
    }
  });

  app.get('/api/job-postings', async (req: Request, res: Response) => {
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

  app.get('/api/job-postings/my', async (req: Request, res: Response) => {
    try {
      const jobPostings = await storage.getJobPostingsByReferrer("test-user");
      res.json(jobPostings);
    } catch (error) {
      console.error("Error fetching user job postings:", error);
      res.status(500).json({ message: "Failed to fetch job postings" });
    }
  });

  app.put('/api/job-postings/:id', async (req: Request, res: Response) => {
    try {
      const jobId = parseInt(req.params.id);
      const updates = req.body;

      const jobPosting = await storage.updateJobPosting(jobId, updates);
      res.json(jobPosting);
    } catch (error) {
      console.error("Error updating job posting:", error);
      res.status(500).json({ message: "Failed to update job posting" });
    }
  });

  app.delete('/api/job-postings/:id', async (req: Request, res: Response) => {
    try {
      const jobId = parseInt(req.params.id);
      await storage.deleteJobPosting(jobId);
      res.json({ message: "Job posting deleted successfully" });
    } catch (error) {
      console.error("Error deleting job posting:", error);
      res.status(500).json({ message: "Failed to delete job posting" });
    }
  });

  // Referral request routes
  app.post('/api/referral-requests', async (req: Request, res: Response) => {
    try {
      const referralRequest = await storage.createReferralRequest({
        ...req.body,
        seekerId: "test-user"
      });
      res.json(referralRequest);
    } catch (error) {
      console.error("Error creating referral request:", error);
      res.status(500).json({ message: "Failed to create referral request" });
    }
  });

  app.get('/api/referral-requests/my', async (req: Request, res: Response) => {
    try {
      // Return both seeker and referrer requests for testing
      const seekerRequests = await storage.getReferralRequestsBySeeker("test-user");
      const referrerRequests = await storage.getReferralRequestsByReferrer("test-user");
      res.json([...seekerRequests, ...referrerRequests]);
    } catch (error) {
      console.error("Error fetching referral requests:", error);
      res.status(500).json({ message: "Failed to fetch referral requests" });
    }
  });

  app.get('/api/referral-requests/received', async (req: Request, res: Response) => {
    try {
      const requests = await storage.getReferralRequestsByReferrer("test-user");
      res.json(requests);
    } catch (error) {
      console.error("Error fetching received referral requests:", error);
      res.status(500).json({ message: "Failed to fetch referral requests" });
    }
  });

  app.patch('/api/referral-requests/:id/status', async (req: Request, res: Response) => {
    try {
      const requestId = parseInt(req.params.id);
      const { status } = req.body;

      if (!['pending', 'accepted', 'rejected', 'completed'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const updatedRequest = await storage.updateReferralRequestStatus(requestId, status);
      res.json(updatedRequest);
    } catch (error) {
      console.error("Error updating referral request status:", error);
      res.status(500).json({ message: "Failed to update referral request status" });
    }
  });

  // Stats routes
  app.get('/api/stats/referrer', async (req: Request, res: Response) => {
    try {
      const stats = await storage.getReferrerStats("test-user");
      res.json(stats);
    } catch (error) {
      console.error("Error fetching referrer stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}