import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { doc, setDoc, getDoc } from 'firebase/firestore';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBUlpG5R1qy_6Xih130Oy4DuKQRuLzbtCk",
  authDomain: "signup-45375.firebaseapp.com",
  databaseURL: "https://signup-45375-default-rtdb.firebaseio.com",
  projectId: "signup-45375",
  storageBucket: "signup-45375.firebasestorage.app",
  messagingSenderId: "310720004569",
  appId: "1:310720004569:web:993a4b4e6a1b2e306d19c8",
  measurementId: "G-J9ZZH476E5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// eslint-disable-next-line no-unused-vars
const analytics = getAnalytics(app);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Create default admin user function
export const createDefaultAdmin = async () => {
  try {
    const adminData = {
      uid: "default-admin-uid",
      email: "admin@signup-45375.com",
      displayName: "System Administrator",
      role: "admin",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Check if admin already exists in Firestore
    const adminDoc = await getDoc(doc(db, 'users', adminData.uid));
    if (!adminDoc.exists()) {
      // Create admin document in Firestore
      await setDoc(doc(db, 'users', adminData.uid), adminData);
      console.log('✅ Default admin user created in Firestore');
    } else {
      console.log('ℹ️ Admin user already exists in Firestore');
    }
  } catch (error) {
    console.error('❌ Error creating default admin:', error);
  }
};

export default app;
