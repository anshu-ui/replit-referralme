import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc, 
  setDoc,
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp,
  Timestamp 
} from "firebase/firestore";
import { db } from "./firebase";

// Types for Firestore data
export interface FirestoreUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role?: "seeker" | "referrer";
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  experience?: string;
  designation?: string;
  company?: string;
  location?: string;
  bio?: string;
  skills?: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;
  profileImageUrl?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface JobPosting {
  id?: string;
  title: string;
  company: string;
  location: string;
  description: string;
  requirements: string;
  salary?: string;
  referrerId: string;
  referrerName: string;
  referrerEmail: string;
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ReferralRequest {
  id?: string;
  jobPostingId: string;
  jobTitle: string;
  company: string;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  seekerPhone: string;
  fullName: string;
  phoneNumber: string;
  experienceLevel: "entry" | "mid" | "senior" | "lead";
  motivation: string;
  resumeText: string;
  resumeUrl?: string;
  resumeFileName?: string;
  linkedinUrl?: string;
  coverLetter?: string;
  atsScore?: number;
  notes?: string;
  status: "pending" | "under_review" | "accepted" | "rejected" | "interview_scheduled" | "interview_completed" | "sent_to_hr" | "completed";
  interviewDate?: string;
  interviewNotes?: string;
  referrerId: string;
  referrerName: string;
  referrerEmail: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

// User operations
export const createUser = async (userData: Omit<FirestoreUser, "createdAt" | "updatedAt">) => {
  const userDoc = {
    ...userData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  // Use uid as document ID for easier lookup
  const userRef = doc(db, "users", userData.uid);
  await setDoc(userRef, userDoc);
};

export const updateUser = async (uid: string, updates: Partial<FirestoreUser>) => {
  try {
    console.log("Updating user with UID:", uid, "and data:", updates);
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    console.log("User updated successfully");
  } catch (error) {
    console.error("Error updating user:", error);
    throw error;
  }
};

// Alias for consistency with profile-edit-form
export const updateFirestoreUser = updateUser;

// Get user profile
export const getUserProfile = async (uid: string): Promise<FirestoreUser | null> => {
  try {
    const userRef = doc(db, "users", uid);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return { uid, ...userSnap.data() } as FirestoreUser;
    }
    return null;
  } catch (error) {
    console.error("Error getting user profile:", error);
    throw error;
  }
};

// Update user profile
export const updateUserProfile = async (uid: string, updates: Partial<FirestoreUser>) => {
  try {
    const userRef = doc(db, "users", uid);
    await updateDoc(userRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};

export const getUser = async (uid: string): Promise<FirestoreUser | null> => {
  const userRef = doc(db, "users", uid);
  const userDoc = await getDoc(userRef);
  
  if (!userDoc.exists()) {
    return null;
  }
  
  return { ...userDoc.data() } as FirestoreUser;
};

// Job posting operations
export const createJobPosting = async (jobData: Omit<JobPosting, "id" | "createdAt" | "updatedAt">) => {
  try {
    console.log("Creating job posting with data:", jobData);
    const jobDoc = {
      ...jobData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, "jobPostings"), jobDoc);
    console.log("Job posting created with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error creating job posting:", error);
    throw error;
  }
};

export const getJobPostings = async (): Promise<JobPosting[]> => {
  try {
    console.log("Fetching job postings...");
    // Remove orderBy to avoid index requirement for now
    const q = query(
      collection(db, "jobPostings"), 
      where("isActive", "==", true)
    );
    const querySnapshot = await getDocs(q);
    
    const jobs = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as JobPosting[];
    
    // Sort client-side instead
    jobs.sort((a, b) => {
      const aTime = a.createdAt?.toDate?.() || new Date(0);
      const bTime = b.createdAt?.toDate?.() || new Date(0);
      return bTime.getTime() - aTime.getTime();
    });
    
    console.log("Job postings fetched successfully:", jobs.length);
    return jobs;
  } catch (error) {
    console.error("Error fetching job postings:", error);
    throw error;
  }
};

export const getJobPostingsByReferrer = async (referrerId: string): Promise<JobPosting[]> => {
  try {
    console.log("Fetching job postings for referrer:", referrerId);
    // Remove orderBy to avoid index requirement
    const q = query(
      collection(db, "jobPostings"), 
      where("referrerId", "==", referrerId)
    );
    const querySnapshot = await getDocs(q);
    
    const jobs = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as JobPosting[];
    
    // Sort client-side instead
    jobs.sort((a, b) => {
      const aTime = a.createdAt?.toDate?.() || new Date(0);
      const bTime = b.createdAt?.toDate?.() || new Date(0);
      return bTime.getTime() - aTime.getTime();
    });
    
    console.log("Job postings fetched for referrer:", jobs.length);
    return jobs;
  } catch (error) {
    console.error("Error fetching job postings by referrer:", error);
    throw error;
  }
};

export const updateJobPosting = async (jobId: string, updates: Partial<JobPosting>) => {
  try {
    console.log("Updating job posting:", jobId, updates);
    const jobRef = doc(db, "jobPostings", jobId);
    await updateDoc(jobRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    console.log("Job posting updated successfully:", jobId);
  } catch (error) {
    console.error("Error updating job posting:", error);
    throw error;
  }
};

export const deleteJobPosting = async (jobId: string) => {
  try {
    console.log("Deleting job posting:", jobId);
    const jobRef = doc(db, "jobPostings", jobId);
    await deleteDoc(jobRef);
    console.log("Job posting deleted successfully:", jobId);
  } catch (error) {
    console.error("Error deleting job posting:", error);
    throw error;
  }
};

export const getJobPosting = async (jobId: string): Promise<JobPosting | null> => {
  try {
    const jobRef = doc(db, "jobPostings", jobId);
    const jobSnap = await getDoc(jobRef);
    
    if (jobSnap.exists()) {
      return { id: jobSnap.id, ...jobSnap.data() } as JobPosting;
    }
    return null;
  } catch (error) {
    console.error("Error fetching job posting:", error);
    throw error;
  }
};

// Referral request operations
export const createReferralRequest = async (requestData: Omit<ReferralRequest, "id" | "createdAt" | "updatedAt">) => {
  try {
    console.log("Creating referral request with data:", requestData);
    const requestDoc = {
      ...requestData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, "referralRequests"), requestDoc);
    console.log("Referral request created successfully with ID:", docRef.id);
    return docRef.id;
  } catch (error) {
    console.error("Error creating referral request:", error);
    throw error;
  }
};

export const getReferralRequestsBySeeker = async (seekerId: string): Promise<ReferralRequest[]> => {
  try {
    console.log("Fetching referral requests for seeker:", seekerId);
    // Remove orderBy to avoid index requirement
    const q = query(
      collection(db, "referralRequests"), 
      where("seekerId", "==", seekerId)
    );
    const querySnapshot = await getDocs(q);
    
    const requests = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ReferralRequest[];
    
    // Sort client-side instead
    requests.sort((a, b) => {
      const aTime = a.createdAt?.toDate?.() || new Date(0);
      const bTime = b.createdAt?.toDate?.() || new Date(0);
      return bTime.getTime() - aTime.getTime();
    });
    
    console.log("Referral requests fetched for seeker:", requests.length);
    return requests;
  } catch (error) {
    console.error("Error fetching referral requests by seeker:", error);
    throw error;
  }
};

export const getReferralRequestsByReferrer = async (referrerId: string): Promise<ReferralRequest[]> => {
  try {
    console.log("Fetching referral requests for referrer:", referrerId);
    // Remove orderBy to avoid index requirement
    const q = query(
      collection(db, "referralRequests"), 
      where("referrerId", "==", referrerId)
    );
    const querySnapshot = await getDocs(q);
    
    const requests = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ReferralRequest[];
    
    // Sort client-side instead
    requests.sort((a, b) => {
      const aTime = a.createdAt?.toDate?.() || new Date(0);
      const bTime = b.createdAt?.toDate?.() || new Date(0);
      return bTime.getTime() - aTime.getTime();
    });
    
    console.log("Referral requests fetched for referrer:", requests.length);
    return requests;
  } catch (error) {
    console.error("Error fetching referral requests by referrer:", error);
    throw error;
  }
};

export const updateReferralRequestStatus = async (requestId: string, updates: any) => {
  try {
    console.log("Updating referral request status:", requestId, updates);
    const requestRef = doc(db, "referralRequests", requestId);
    await updateDoc(requestRef, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    console.log("Referral request status updated successfully");
  } catch (error) {
    console.error("Error updating referral request status:", error);
    throw error;
  }
};

// Real-time listeners
export const subscribeToJobPostings = (callback: (jobs: JobPosting[]) => void) => {
  try {
    console.log("Setting up job postings subscription...");
    // Remove orderBy to avoid index requirement
    const q = query(
      collection(db, "jobPostings"), 
      where("isActive", "==", true)
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const jobs = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as JobPosting[];
      
      // Sort client-side instead
      jobs.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() || new Date(0);
        const bTime = b.createdAt?.toDate?.() || new Date(0);
        return bTime.getTime() - aTime.getTime();
      });
      
      console.log("Job postings subscription update:", jobs.length);
      callback(jobs);
    });
  } catch (error) {
    console.error("Error setting up job postings subscription:", error);
    throw error;
  }
};

export const subscribeToReferralRequests = (referrerId: string, callback: (requests: ReferralRequest[]) => void) => {
  try {
    console.log("Setting up referral requests subscription for:", referrerId);
    // Remove orderBy to avoid index requirement
    const q = query(
      collection(db, "referralRequests"), 
      where("referrerId", "==", referrerId)
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const requests = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ReferralRequest[];
      
      // Sort client-side instead
      requests.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() || new Date(0);
        const bTime = b.createdAt?.toDate?.() || new Date(0);
        return bTime.getTime() - aTime.getTime();
      });
      
      console.log("Referral requests subscription update:", requests.length);
      callback(requests);
    });
  } catch (error) {
    console.error("Error setting up referral requests subscription:", error);
    throw error;
  }
};

export const subscribeToSeekerRequests = (seekerId: string, callback: (requests: ReferralRequest[]) => void) => {
  try {
    console.log("Setting up seeker requests subscription for:", seekerId);
    const q = query(
      collection(db, "referralRequests"), 
      where("seekerId", "==", seekerId)
    );
    
    return onSnapshot(q, (querySnapshot) => {
      const requests = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as ReferralRequest[];
      
      // Sort client-side instead
      requests.sort((a, b) => {
        const aTime = a.createdAt?.toDate?.() || new Date(0);
        const bTime = b.createdAt?.toDate?.() || new Date(0);
        return bTime.getTime() - aTime.getTime();
      });
      
      console.log("Seeker requests subscription update:", requests.length);
      callback(requests);
    });
  } catch (error) {
    console.error("Error setting up seeker requests subscription:", error);
    throw error;
  }
};