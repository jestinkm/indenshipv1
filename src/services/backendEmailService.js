import axios from 'axios';

// Backend email service using Brevo API
class BackendEmailService {
  constructor() {
    this.baseURL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5001';
  }

  // Send approval email via backend
  async sendStudentApprovalEmail(studentEmail, studentName, approvedBy) {
    try {
      console.log(`📧 Sending approval email via backend to: ${studentEmail}`);
      
      const response = await axios.post(
        `${this.baseURL}/send-approval-email`,
        {
          email: studentEmail,
          studentName: studentName,
          approvedBy: approvedBy,
          loginUrl: window.location.origin
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('✅ Approval email sent via backend:', response.data);
      return { 
        success: true, 
        messageId: response.data.emailId,
        status: 'sent',
        method: 'backend'
      };
    } catch (error) {
      console.error('❌ Backend email service error:', error.response?.data || error.message);
      throw new Error(`Failed to send approval email via backend: ${error.response?.data?.error || error.message}`);
    }
  }

  // Send rejection email via backend
  async sendStudentRejectionEmail(studentEmail, studentName, reason) {
    try {
      console.log(`📧 Sending rejection email via backend to: ${studentEmail}`);
      
      const response = await axios.post(
        `${this.baseURL}/send-rejection-email`,
        {
          email: studentEmail,
          studentName: studentName,
          reason: reason
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('✅ Rejection email sent via backend:', response.data);
      return { 
        success: true, 
        messageId: response.data.emailId,
        status: 'sent',
        method: 'backend'
      };
    } catch (error) {
      console.error('❌ Backend email service error:', error.response?.data || error.message);
      throw new Error(`Failed to send rejection email via backend: ${error.response?.data?.error || error.message}`);
    }
  }

  // Send welcome email via backend
  async sendWelcomeEmail(studentEmail, studentName, grade, section, rollNumber) {
    try {
      console.log(`📧 Sending welcome email via backend to: ${studentEmail}`);
      
      const response = await axios.post(
        `${this.baseURL}/send-welcome-email`,
        {
          email: studentEmail,
          studentName: studentName,
          grade: grade,
          section: section,
          rollNumber: rollNumber
        },
        {
          headers: {
            'Content-Type': 'application/json'
          }
        }
      );

      console.log('✅ Welcome email sent via backend:', response.data);
      return { 
        success: true, 
        messageId: response.data.emailId,
        status: 'sent',
        method: 'backend'
      };
    } catch (error) {
      console.error('❌ Backend email service error:', error.response?.data || error.message);
      throw new Error(`Failed to send welcome email via backend: ${error.response?.data?.error || error.message}`);
    }
  }

  // Check backend health
  async checkBackendHealth() {
    try {
      const response = await axios.get(`${this.baseURL}/health`);
      return response.data;
    } catch (error) {
      console.error('❌ Backend health check failed:', error.message);
      throw new Error('Backend server is not available');
    }
  }
}

const backendEmailService = new BackendEmailService();
export default backendEmailService;
