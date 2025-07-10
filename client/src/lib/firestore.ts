import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs, 
  getDoc, 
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
  resumeText: string;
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
  await addDoc(collection(db, "users"), userDoc);
};

export const updateUser = async (userId: string, updates: Partial<FirestoreUser>) => {
  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, {
    ...updates,
    updatedAt: serverTimestamp(),
  });
};

export const getUser = async (uid: string): Promise<FirestoreUser | null> => {
  const q = query(collection(db, "users"), where("uid", "==", uid));
  const querySnapshot = await getDocs(q);
  
  if (querySnapshot.empty) {
    return null;
  }
  
  const userDoc = querySnapshot.docs[0];
  return { id: userDoc.id, ...userDoc.data() } as FirestoreUser;
};

// Job posting operations
export const createJobPosting = async (jobData: Omit<JobPosting, "id" | "createdAt" | "updatedAt">) => {
  const jobDoc = {
    ...jobData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const docRef = await addDoc(collection(db, "jobPostings"), jobDoc);
  return docRef.id;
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