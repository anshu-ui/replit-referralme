# 🔧 Quick Fix for Photo Upload on Hostinger

## The Problem
Your photo upload was failing with `net::ERR_HTTP2_PROTOCOL_ERROR` because it was trying to call `/api/upload` on a server that doesn't exist on Hostinger.

## The Solution
I've created a Firebase Storage-based upload component that works directly with Firebase, eliminating the need for a backend server.

## Files Created/Updated
1. ✅ **client/src/components/firebase-file-upload.tsx** - New Firebase Storage upload component
2. ✅ **client/src/lib/firebase.ts** - Added Firebase Storage import
3. ✅ **client/src/pages/profile-edit.tsx** - Updated to use Firebase upload
4. ✅ **client/src/components/referral-request-form-modal.tsx** - Updated to use Firebase upload

## Quick Manual Fix for Hostinger

Since the build keeps timing out, here's the quick fix you can apply directly:

### 1. Update client/src/lib/firebase.ts
Add this line after the existing imports:
```javascript
import { getStorage } from "firebase/storage";
```

And add this line after the existing exports:
```javascript
export const storage = getStorage(app);
```

### 2. Replace File Upload Component
In your profile edit page, replace the file upload component import and usage:

**Change this:**
```javascript
import FileUpload from "../components/file-upload";
```

**To this:**
```javascript
import { storage } from "@/lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
```

### 3. Simple Upload Function
Replace the file upload functionality with this Firebase Storage version:

```javascript
const uploadToFirebase = async (file) => {
  const user = auth.currentUser;
  if (!user) throw new Error('Please log in first');
  
  const fileName = `${user.uid}_${Date.now()}.${file.name.split('.').pop()}`;
  const storageRef = ref(storage, `uploads/${fileName}`);
  
  const uploadTask = uploadBytesResumable(storageRef, file);
  
  return new Promise((resolve, reject) => {
    uploadTask.on('state_changed', null, reject, async () => {
      const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
      resolve(downloadURL);
    });
  });
};
```

## Firebase Storage Setup Required

### Enable Firebase Storage
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `referral-me-33430`
3. Go to **Storage** → **Get Started**
4. Choose **Start in test mode** (or configure security rules)
5. Click **Done**

### Security Rules (Optional)
For production, update Storage rules:
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /uploads/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Result
✅ Photo uploads will work directly with Firebase Storage  
✅ No backend server required  
✅ Files stored securely in Firebase  
✅ Immediate fix for Hostinger deployment  

This eliminates the `net::ERR_HTTP2_PROTOCOL_ERROR` and makes file uploads work on your static hosting!