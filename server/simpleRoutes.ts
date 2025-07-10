import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {
  // Test route
  app.get('/api/test', (req: Request, res: Response) => {
    res.json({ message: 'Server is running!' });
  });

  // Simple auth sync - for Firebase frontend
  app.post('/api/auth/sync', async (req: Request, res: Response) => {
    try {
      // In a Firebase-only setup, we don't need server-side auth
      // The frontend handles everything through Firebase
      res.json({ success: true, message: 'Using Firebase authentication' });
    } catch (error) {
      console.error('Auth sync error:', error);
      res.status(500).json({ message: 'Auth sync failed' });
    }
  });

  // Simple user route - for Firebase frontend
  app.get('/api/auth/user', async (req: Request, res: Response) => {
    try {
      // In a Firebase-only setup, user data comes from Firebase
      res.json({ message: 'User data managed by Firebase' });
    } catch (error) {
      console.error('User fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch user' });
    }
  });

  // Simple role update - for Firebase frontend
  app.post('/api/user/role', async (req: Request, res: Response) => {
    try {
      const { role } = req.body;
      // In Firebase-only setup, role is stored in Firestore
      res.json({ success: true, role });
    } catch (error) {
      console.error('Role update error:', error);
      res.status(500).json({ message: 'Failed to update role' });
    }
  });

  // Job postings routes - simplified for Firebase
  app.post('/api/job-postings', async (req: Request, res: Response) => {
    try {
      const jobData = req.body;
      // Firebase handles this through Firestore
      res.json({ success: true, message: 'Job posting handled by Firebase' });
    } catch (error) {
      console.error('Job posting error:', error);
      res.status(500).json({ message: 'Failed to create job posting' });
    }
  });

  app.get('/api/job-postings', async (req: Request, res: Response) => {
    try {
      // Firebase handles this through Firestore
      res.json({ message: 'Job postings managed by Firebase' });
    } catch (error) {
      console.error('Job postings fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch job postings' });
    }
  });

  app.get('/api/job-postings/my', async (req: Request, res: Response) => {
    try {
      // Firebase handles this through Firestore
      res.json({ message: 'User job postings managed by Firebase' });
    } catch (error) {
      console.error('User job postings fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch user job postings' });
    }
  });

  app.put('/api/job-postings/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      // Firebase handles this through Firestore
      res.json({ success: true, message: 'Job posting update handled by Firebase' });
    } catch (error) {
      console.error('Job posting update error:', error);
      res.status(500).json({ message: 'Failed to update job posting' });
    }
  });

  app.delete('/api/job-postings/:id', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      // Firebase handles this through Firestore
      res.json({ success: true, message: 'Job posting deletion handled by Firebase' });
    } catch (error) {
      console.error('Job posting deletion error:', error);
      res.status(500).json({ message: 'Failed to delete job posting' });
    }
  });

  // Referral request routes - simplified for Firebase
  app.post('/api/referral-requests', async (req: Request, res: Response) => {
    try {
      const requestData = req.body;
      // Firebase handles this through Firestore
      res.json({ success: true, message: 'Referral request handled by Firebase' });
    } catch (error) {
      console.error('Referral request error:', error);
      res.status(500).json({ message: 'Failed to create referral request' });
    }
  });

  app.get('/api/referral-requests/my', async (req: Request, res: Response) => {
    try {
      // Firebase handles this through Firestore
      res.json({ message: 'User referral requests managed by Firebase' });
    } catch (error) {
      console.error('User referral requests fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch user referral requests' });
    }
  });

  app.get('/api/referral-requests/received', async (req: Request, res: Response) => {
    try {
      // Firebase handles this through Firestore
      res.json({ message: 'Received referral requests managed by Firebase' });
    } catch (error) {
      console.error('Received referral requests fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch received referral requests' });
    }
  });

  app.patch('/api/referral-requests/:id/status', async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      // Firebase handles this through Firestore
      res.json({ success: true, message: 'Referral request status update handled by Firebase' });
    } catch (error) {
      console.error('Referral request status update error:', error);
      res.status(500).json({ message: 'Failed to update referral request status' });
    }
  });

  // Stats route - simplified for Firebase
  app.get('/api/stats/referrer', async (req: Request, res: Response) => {
    try {
      // Firebase handles this through Firestore
      res.json({ 
        activePosts: 0,
        pendingRequests: 0,
        successfulReferrals: 0,
        message: 'Stats managed by Firebase'
      });
    } catch (error) {
      console.error('Stats fetch error:', error);
      res.status(500).json({ message: 'Failed to fetch stats' });
    }
  });

  // File upload route
  app.post('/api/upload', async (req: Request, res: Response) => {
    try {
      console.log('Upload request received');
      console.log('Headers:', req.headers);
      console.log('Body type:', typeof req.body);
      
      // For now, return a mock response to test the client
      const mockResponse = {
        url: '/api/files/test-file.jpg',
        filename: 'test-file.jpg',
        originalname: 'uploaded-file.jpg',
        mimetype: 'image/jpeg',
        size: 12345
      };
      
      console.log('Sending response:', mockResponse);
      res.json(mockResponse);
    } catch (error) {
      console.error('Upload error:', error);
      res.status(500).json({ message: 'Failed to upload file' });
    }
  });

  // Serve uploaded files (mock for now)
  app.get('/api/files/:filename', (req: Request, res: Response) => {
    try {
      console.log('File request for:', req.params.filename);
      res.json({ message: 'File serving not implemented yet', filename: req.params.filename });
    } catch (error) {
      console.error('File serving error:', error);
      res.status(500).json({ message: 'Failed to serve file' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}