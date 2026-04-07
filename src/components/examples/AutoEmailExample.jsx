import React, { useEffect } from 'react';
import { useAutoEmail, useFaceVerificationEmail } from '../../hooks/useAutoEmail';
import userService from '../../services/userService';

// Example 1: Auto-send email after login
export const LoginEmailExample = () => {
  const { sendEmailAfterLogin, emailStatus } = useAutoEmail('login');
  
  const handleLoginSuccess = async (userId) => {
    try {
      // This will automatically send email if not already sent
      const result = await sendEmailAfterLogin(userId);
      console.log('Email result:', result);
    } catch (error) {
      console.error('Email error:', error);
    }
  };
  
  return (
    <div>
      <button onClick={() => handleLoginSuccess('user123')}>
        Simulate Login Success
      </button>
      <div>
        {emailStatus.loading && <p>Sending email...</p>}
        {emailStatus.sent && <p>✅ Email sent successfully!</p>}
        {emailStatus.error && <p>❌ Error: {emailStatus.error}</p>}
      </div>
    </div>
  );
};

// Example 2: Face verification email automation (PERFECT for your AI system)
export const FaceVerificationExample = () => {
  const { handleFaceVerificationResult } = useFaceVerificationEmail();
  
  const simulateFaceVerification = async (userId) => {
    try {
      // Simulate face verification (replace with your actual face detection logic)
      const faceMatched = Math.random() > 0.5; // Random true/false for demo
      const confidence = Math.floor(Math.random() * 30) + 70; // 70-100% confidence
      
      console.log(`Face verification: ${faceMatched ? 'SUCCESS' : 'FAILED'} (${confidence}% confidence)`);
      
      // This automatically sends appropriate email based on face verification result
      const result = await handleFaceVerificationResult(userId, faceMatched);
      
      if (!result.skipped) {
        console.log('✅ Email sent automatically based on face verification');
      }
      
      return { faceMatched, confidence, emailResult: result };
    } catch (error) {
      console.error('Face verification error:', error);
      throw error;
    }
  };
  
  return (
    <div>
      <h3>Face Verification Email Automation</h3>
      <button onClick={() => simulateFaceVerification('user123')}>
        Simulate Face Verification
      </button>
    </div>
  );
};

// Example 3: Complete automation for your AI system
export const AIAutomationExample = () => {
  const { sendEmailAfterLogin, monitorAuthAndSendEmail } = useAutoEmail('ai_system');
  
  useEffect(() => {
    // Start monitoring authentication changes
    const unsubscribe = monitorAuthAndSendEmail();
    
    // Cleanup on unmount
    return unsubscribe;
  }, []);
  
  const handleAIProcessComplete = async (userId, aiResult) => {
    try {
      console.log('🤖 AI Process Complete:', aiResult);
      
      // Send email based on AI result
      if (aiResult.success) {
        // AI approved the user
        await sendEmailAfterLogin(userId, 'ai_approval');
      } else {
        // AI rejected the user
        await userService.autoSendRejectionEmail(
          userId, 
          `AI verification failed: ${aiResult.reason}`,
          'ai_rejection'
        );
      }
      
    } catch (error) {
      console.error('AI automation error:', error);
    }
  };
  
  return (
    <div>
      <h3>AI System Automation</h3>
      <button onClick={() => handleAIProcessComplete('user123', { 
        success: true, 
        reason: 'Face verification passed' 
      })}>
        Simulate AI Success
      </button>
      <button onClick={() => handleAIProcessComplete('user123', { 
        success: false, 
        reason: 'Face verification failed - confidence too low' 
      })}>
        Simulate AI Failure
      </button>
    </div>
  );
};

// Example 4: Integration with your existing components
export const ExistingComponentIntegration = () => {
  const { sendEmailAfterLogin } = useAutoEmail('component');
  
  // Add this to your existing login component
  const handleExistingLogin = async (email, password) => {
    try {
      // Your existing login logic
      const user = await signInWithEmailAndPassword(auth, email, password);
      
      // NEW: Auto-send email after successful login
      await sendEmailAfterLogin(user.user.uid);
      
      // Your existing navigation logic
      navigate('/dashboard');
      
    } catch (error) {
      console.error('Login error:', error);
    }
  };
  
  return (
    <div>
      <p>Check the code for integration examples</p>
    </div>
  );
};

export default LoginEmailExample;
