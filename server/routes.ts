import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { verifyFirebaseToken } from "./simpleFirebaseAuth";
import { insertJobPostingSchema, insertReferralRequestSchema } from "@shared/schema";
import { z } from "zod";
import { upload, getFileUrl } from "./upload";
import path from "path";
import fs from "fs";

interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email?: string;
    name?: string;
    picture?: string;
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Firebase auth routes
  app.post('/api/auth/sync', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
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

  app.get('/api/auth/user', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User role update
  app.post('/api/user/role', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }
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
  app.post('/api/job-postings', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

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

  app.get('/api/job-postings/my', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const jobPostings = await storage.getJobPostingsByReferrer(userId);
      res.json(jobPostings);
    } catch (error) {
      console.error("Error fetching user job postings:", error);
      res.status(500).json({ message: "Failed to fetch job postings" });
    }
  });

  app.put('/api/job-postings/:id', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const jobId = parseInt(req.params.id);
      const updates = req.body;

      const jobPosting = await storage.updateJobPosting(jobId, updates);
      res.json(jobPosting);
    } catch (error) {
      console.error("Error updating job posting:", error);
      res.status(500).json({ message: "Failed to update job posting" });
    }
  });

  app.delete('/api/job-postings/:id', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const jobId = parseInt(req.params.id);
      await storage.deleteJobPosting(jobId);
      res.json({ message: "Job posting deleted successfully" });
    } catch (error) {
      console.error("Error deleting job posting:", error);
      res.status(500).json({ message: "Failed to delete job posting" });
    }
  });

  // Referral request routes
  app.post('/api/referral-requests', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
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

  app.get('/api/referral-requests/my', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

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

  app.get('/api/referral-requests/received', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const requests = await storage.getReferralRequestsByReferrer(userId);
      res.json(requests);
    } catch (error) {
      console.error("Error fetching received referral requests:", error);
      res.status(500).json({ message: "Failed to fetch referral requests" });
    }
  });

  app.patch('/api/referral-requests/:id/status', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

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
  app.get('/api/stats/referrer', verifyFirebaseToken, async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user?.uid;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const stats = await storage.getReferrerStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching referrer stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // File upload routes
  app.post('/api/upload', verifyFirebaseToken, upload.single('file'), async (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileUrl = getFileUrl(req.file.filename);
      res.json({
        url: fileUrl,
        filename: req.file.filename,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size
      });
    } catch (error) {
      console.error("File upload error:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Serve uploaded files
  app.get('/api/files/:filename', (req: Request, res: Response) => {
    try {
      const filename = req.params.filename;
      const filePath = path.join('uploads', filename);
      
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "File not found" });
      }

      res.sendFile(path.resolve(filePath));
    } catch (error) {
      console.error("File serving error:", error);
      res.status(500).json({ message: "Failed to serve file" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}