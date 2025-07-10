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
  phoneNumber?: string;
  experience?: string;
  designation?: string;
  company?: string;
  location?: string;
  linkedin?: string;
  bio?: string;
  skills?: string[];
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
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  seekerPhone: string;
  resumeText: string;
  resumeUrl?: string;
  linkedinUrl?: string;
  coverLetter?: string;
  status: "pending" | "accepted" | "rejected" | "completed";
  referrerId: string;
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
  const q = query(
    collection(db, "jobPostings"), 
    where("isActive", "==", true),
    orderBy("createdAt", "desc")
  );
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as JobPosting[];
};

export const getJobPostingsByReferrer = async (referrerId: string): Promise<JobPosting[]> => {
  const q = query(
    collection(db, "jobPostings"), 
    where("referrerId", "==", referrerId),
    orderBy("createdAt", "desc")
  );
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as JobPosting[];
};

export const updateJobPosting = async (jobId: string, updates: Partial<JobPosting>) => {
  const jobRef = doc(db, "jobPostings", jobId);
  await updateDoc(jobRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
};

export const deleteJobPosting = async (jobId: string) => {
  const jobRef = doc(db, "jobPostings", jobId);
  await deleteDoc(jobRef);
};

// Referral request operations
export const createReferralRequest = async (requestData: Omit<ReferralRequest, "id" | "createdAt" | "updatedAt">) => {
  const requestDoc = {
    ...requestData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, "referralRequests"), requestDoc);
  return docRef.id;
};

export const getReferralRequestsBySeeker = async (seekerId: string): Promise<ReferralRequest[]> => {
  const q = query(
    collection(db, "referralRequests"), 
    where("seekerId", "==", seekerId),
    orderBy("createdAt", "desc")
  );
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as ReferralRequest[];
};

export const getReferralRequestsByReferrer = async (referrerId: string): Promise<ReferralRequest[]> => {
  const q = query(
    collection(db, "referralRequests"), 
    where("referrerId", "==", referrerId),
    orderBy("createdAt", "desc")
  );
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  })) as ReferralRequest[];
};

export const updateReferralRequestStatus = async (requestId: string, status: ReferralRequest["status"]) => {
  const requestRef = doc(db, "referralRequests", requestId);
  await updateDoc(requestRef, {
    status,
    updatedAt: serverTimestamp(),
  });
};

// Real-time listeners
export const subscribeToJobPostings = (callback: (jobs: JobPosting[]) => void) => {
  const q = query(
    collection(db, "jobPostings"), 
    where("isActive", "==", true),
    orderBy("createdAt", "desc")
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const jobs = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as JobPosting[];
    callback(jobs);
  });
};

export const subscribeToReferralRequests = (referrerId: string, callback: (requests: ReferralRequest[]) => void) => {
  const q = query(
    collection(db, "referralRequests"), 
    where("referrerId", "==", referrerId),
    orderBy("createdAt", "desc")
  );
  
  return onSnapshot(q, (querySnapshot) => {
    const requests = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ReferralRequest[];
    callback(requests);
  });
};