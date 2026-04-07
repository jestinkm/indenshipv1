import { 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  deleteUser
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './config';
import approvalService from '../services/approvalService';

class AuthService {
  // Sign in with email and password
  async signIn(email, password) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Get user data from Firestore
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.data();
      
      if (!userData) {
        throw new Error('User account not found. Please contact administrator.');
      }
      
      // Check if user is approved
      if (!userData.isActive) {
        throw new Error('Your account is not active. Please contact administrator.');
      }
      
      return {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        role: userData.role,
        ...userData
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Create user directly (for admin use - bypasses approval)
  async createUserDirect(email, password, displayName, role = 'student', additionalData = {}) {
    try {
      // Create auth user directly
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Update profile
      await updateProfile(user, {
        displayName: displayName
      });
      
      // Store user data in Firestore with active status
      const userData = {
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        role: role,
        isActive: true,
        createdAt: new Date().toISOString(),
        ...additionalData
      };
      
      console.log('🔥 Storing user in Firestore:', userData);
      await setDoc(doc(db, 'users', user.uid), userData);
      console.log('✅ User successfully stored in Firebase database!');
      
      return {
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        role: role,
        ...userData
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Sign up new user (creates approval request instead of direct account)
  async signUp(email, password, displayName, role = 'student', additionalData = {}) {
    try {
      // Check if there's already a pending request for this email
      const hasPendingRequest = await approvalService.checkPendingRequest(email);
      if (hasPendingRequest) {
        throw new Error('You already have a pending sign-up request. Please wait for approval.');
      }
      
      // Check if user already exists
      try {
        const existingUser = await this.signIn(email, password);
        if (existingUser) {
          throw new Error('An account with this email already exists. Please sign in instead.');
        }
      } catch (error) {
        // If sign-in fails, user doesn't exist - continue with sign-up request
        if (!error.message.includes('No account found') && 
            !error.message.includes('user-not-found') &&
            !error.message.includes('wrong-password')) {
          throw error;
        }
      }
      
      // Create sign-up request instead of direct account
      const requestData = {
        email,
        password, // Store temporarily for approval
        displayName,
        role,
        ...additionalData
      };
      
      const result = await approvalService.createSignupRequest(requestData);
      
      return {
        success: true,
        requestId: result.requestId,
        message: 'Sign-up request submitted successfully. Please wait for approval.',
        status: 'pending'
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Direct sign up (for admin use only)
  async directSignUp(email, password, displayName, role = 'student') {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Update display name
      await updateProfile(user, { displayName });
      
      // Save user data to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        role: role,
        createdAt: new Date().toISOString(),
        isActive: true
      });
      
      return {
        uid: user.uid,
        email: user.email,
        displayName: displayName,
        role: role
      };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Sign out
  async signOut() {
    try {
      await signOut(auth);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Get current user
  async getCurrentUser() {
    return new Promise((resolve, reject) => {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        unsubscribe();
        
        if (user) {
          try {
            const userDoc = await getDoc(doc(db, 'users', user.uid));
            const userData = userDoc.data();
            
            if (!userData || !userData.isActive) {
              resolve(null);
              return;
            }
            
            resolve({
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              role: userData.role,
              ...userData
            });
          } catch (error) {
            reject(error);
          }
        } else {
          resolve(null);
        }
      }, reject);
    });
  }

  // Monitor auth state changes
  onAuthStateChanged(callback) {
    return onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          const userData = userDoc.data();
          
          if (userData && userData.isActive) {
            callback({
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              role: userData.role,
              ...userData
            });
          } else {
            callback(null);
          }
        } catch (error) {
          callback(null);
        }
      } else {
        callback(null);
      }
    });
  }

  // Check sign-up request status
  async checkRequestStatus(email) {
    try {
      const request = await approvalService.getRequestStatus(email);
      
      if (!request) {
        return { status: 'not_found', message: 'No sign-up request found' };
      }
      
      return {
        status: request.status,
        message: this.getStatusMessage(request.status, request.rejectionReason),
        request
      };
    } catch (error) {
      throw new Error(`Failed to check request status: ${error.message}`);
    }
  }

  // Get status message
  getStatusMessage(status, rejectionReason = null) {
    switch (status) {
      case 'pending':
        return 'Your sign-up request is pending approval. You will receive an email when it is processed.';
      case 'approved':
        return 'Your sign-up request has been approved! You can now log in to your account.';
      case 'rejected':
        return `Your sign-up request was rejected. Reason: ${rejectionReason || 'Not specified'}`;
      default:
        return 'Unknown request status';
    }
  }

  // Delete user account by UID (for admin use)
  async deleteUserByUid(uid) {
    try {
      // For admin deletion, we need to use the admin SDK or a cloud function
      // The client-side Firebase Auth SDK can only delete the currently authenticated user
      // This is a limitation of the client-side SDK
      
      console.log('⚠️ Client-side Firebase Auth limitation: Cannot delete other users directly');
      console.log('📋 To delete user by UID, you need:');
      console.log('   1. Firebase Admin SDK (backend)');
      console.log('   2. Firebase Cloud Functions');
      console.log('   3. Manual deletion in Firebase Console');
      
      // For now, we'll log this and return a message
      throw new Error('Cannot delete user by UID from client-side. Please delete manually in Firebase Console or implement Firebase Admin SDK.');
      
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Delete user account (current user only)
  async deleteUser(uid) {
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error('No authenticated user found');
      }
      
      // This only works for the currently authenticated user
      if (user.uid !== uid) {
        throw new Error('Cannot delete other users from client-side. Use Firebase Admin SDK or delete manually in console.');
      }
      
      // Delete the user from Firebase Auth
      await deleteUser(user);
      return true;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Handle Firebase errors
  handleError(error) {
    let message = 'An error occurred';
    
    switch (error.code) {
      case 'auth/user-not-found':
        message = 'No account found with this email address';
        break;
      case 'auth/wrong-password':
        message = 'Incorrect password';
        break;
      case 'auth/email-already-in-use':
        message = 'An account with this email already exists';
        break;
      case 'auth/weak-password':
        message = 'Password should be at least 6 characters';
        break;
      case 'auth/invalid-email':
        message = 'Invalid email address';
        break;
      case 'auth/user-disabled':
        message = 'This account has been disabled';
        break;
      case 'auth/too-many-requests':
        message = 'Too many failed attempts. Please try again later';
        break;
      default:
        message = error.message || 'An error occurred during authentication';
    }
    
    return new Error(message);
  }
}

const authService = new AuthService();
export default authService;
