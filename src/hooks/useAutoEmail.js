import { useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import userService from '../services/userService';

// Hook for automatic email sending
export const useAutoEmail = (triggerEvent = 'automatic') => {
  const [emailStatus, setEmailStatus] = useState({
    loading: false,
    sent: false,
    error: null,
    lastSent: null
  });

  // Auto-send email after user login/verification
  const sendEmailAfterLogin = async (userId, customTrigger = null) => {
    setEmailStatus({ loading: true, sent: false, error: null, lastSent: null });
    
    try {
      const result = await userService.smartAutoSendEmail(userId, customTrigger || triggerEvent);
      
      if (result.skipped) {
        setEmailStatus({
          loading: false,
          sent: false,
          error: null,
          lastSent: null
        });
        console.log('📧 Email skipped:', result.message);
      } else {
        setEmailStatus({
          loading: false,
          sent: true,
          error: null,
          lastSent: new Date()
        });
        console.log('✅ Auto email sent:', result.message);
      }
      
      return result;
    } catch (error) {
      setEmailStatus({
        loading: false,
        sent: false,
        error: error.message,
        lastSent: null
      });
      console.error('❌ Auto email failed:', error);
      throw error;
    }
  };

  // Send email after face verification (for your AI system)
  const sendEmailAfterFaceVerification = async (userId, faceMatched) => {
    const trigger = faceMatched ? 'face_verification_success' : 'face_verification_failed';
    
    if (faceMatched) {
      // Send approval email for successful face verification
      return await sendEmailAfterLogin(userId, trigger);
    } else {
      // Send rejection email for failed face verification
      setEmailStatus({ loading: true, sent: false, error: null, lastSent: null });
      
      try {
        const result = await userService.autoSendRejectionEmail(
          userId, 
          'Face verification failed. Please contact administrator for manual verification.',
          trigger
        );
        
        if (result.skipped) {
          setEmailStatus({
            loading: false,
            sent: false,
            error: null,
            lastSent: null
          });
        } else {
          setEmailStatus({
            loading: false,
            sent: true,
            error: null,
            lastSent: new Date()
          });
        }
        
        return result;
      } catch (error) {
        setEmailStatus({
          loading: false,
          sent: false,
          error: error.message,
          lastSent: null
        });
        throw error;
      }
    }
  };

  // Monitor user authentication and auto-send emails
  const monitorAuthAndSendEmail = () => {
    const auth = getAuth();
    
    return onAuthStateChanged(auth, async (user) => {
      if (user) {
        console.log('🔍 User authenticated:', user.email);
        
        try {
          // Get user data from Firestore
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          const userData = userDoc.data();
          
          if (userData && !userData.emailSent) {
            console.log('📧 User authenticated but email not sent, sending automatically...');
            await sendEmailAfterLogin(user.uid, 'auth_login');
          } else if (userData && userData.emailSent) {
            console.log('📧 Email already sent to this user');
          }
        } catch (error) {
          console.error('❌ Error checking user email status:', error);
        }
      }
    });
  };

  // Reset email status
  const resetEmailStatus = () => {
    setEmailStatus({
      loading: false,
      sent: false,
      error: null,
      lastSent: null
    });
  };

  return {
    emailStatus,
    sendEmailAfterLogin,
    sendEmailAfterFaceVerification,
    monitorAuthAndSendEmail,
    resetEmailStatus
  };
};

// Hook for face verification email automation
export const useFaceVerificationEmail = () => {
  const { sendEmailAfterFaceVerification } = useAutoEmail('face_verification');
  
  const handleFaceVerificationResult = async (userId, faceMatched, confidence = null) => {
    try {
      console.log(`🔍 Face verification result: ${faceMatched ? 'MATCHED' : 'FAILED'} (confidence: ${confidence}%)`);
      
      const result = await sendEmailAfterFaceVerification(userId, faceMatched);
      
      if (!result.skipped) {
        console.log(`✅ Email sent automatically after face verification`);
      }
      
      return result;
    } catch (error) {
      console.error('❌ Failed to send email after face verification:', error);
      throw error;
    }
  };

  return {
    handleFaceVerificationResult
  };
};

export default useAutoEmail;
