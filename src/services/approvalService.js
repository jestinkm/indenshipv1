import databaseService from '../firebase/databaseService';
import authService from '../firebase/authService';
import emailService from './emailService';

class ApprovalService {
  // Create new sign-up request
  async createSignupRequest(userData) {
    try {
      const requestData = {
        ...userData,
        status: 'pending', // pending, approved, rejected
        requestedAt: new Date().toISOString(),
        reviewedAt: null,
        reviewedBy: null,
        rejectionReason: null,
        approvedBy: null
      };

      // Store in signup_requests collection
      const requestId = await databaseService.addDocument('signup_requests', requestData);
      
      // Send notifications
      await this.notifyAboutNewRequest(userData.role, requestData, requestId);
      
      return {
        success: true,
        requestId,
        message: 'Sign-up request submitted successfully. Please wait for approval.'
      };
    } catch (error) {
      throw new Error(`Failed to create sign-up request: ${error.message}`);
    }
  }

  // Get all pending requests for admin
  async getPendingRequests(role = null) {
    try {
      const conditions = [
        { type: 'where', field: 'status', operator: '==', value: 'pending' },
        { type: 'orderBy', field: 'requestDate', direction: 'desc' }
      ];

      if (role) {
        conditions.push({ type: 'where', field: 'role', operator: '==', value: role });
      }

      return await databaseService.getCollection('approvalRequests', conditions);
    } catch (error) {
      throw new Error(`Failed to get pending requests: ${error.message}`);
    }
  }

  // Get requests by status
  async getRequestsByStatus(status, role = null) {
    try {
      const conditions = [
        { type: 'where', field: 'status', operator: '==', value: status },
        { type: 'orderBy', field: 'requestedAt', direction: 'desc' }
      ];

      if (role) {
        conditions.push({ type: 'where', field: 'role', operator: '==', value: role });
      }

      return await databaseService.getCollection('signup_requests', conditions);
    } catch (error) {
      throw new Error(`Failed to get requests: ${error.message}`);
    }
  }

  // Approve student request (by admin or teacher)
  async approveStudentRequest(requestId, approvedBy, approvedByRole) {
    try {
      const request = await databaseService.getDocument('approvalRequests', requestId);
      
      if (request.status !== 'pending') {
        throw new Error('Request has already been processed');
      }

      if (request.role !== 'student') {
        throw new Error('This is not a student request');
      }

      // Update user to active
      await databaseService.updateDocument('users', request.userId, {
        isActive: true,
        isPendingApproval: false,
        approvedDate: new Date().toISOString()
      });

      // Update approval request status
      await databaseService.updateDocument('approvalRequests', requestId, {
        status: 'approved',
        approvedDate: new Date().toISOString(),
        approvedBy: `${approvedBy} (${approvedByRole})`
      });

      // Send approval email
      await emailService.sendStudentApprovalEmail(
        request.email,
        request.displayName,
        `${approvedBy} (${approvedByRole})`
      );

      return {
        success: true,
        message: 'Student request approved successfully'
      };
    } catch (error) {
      throw new Error(`Failed to approve student request: ${error.message}`);
    }
  }

  // Approve teacher request (by admin only)
  async approveTeacherRequest(requestId, approvedBy) {
    try {
      const request = await databaseService.getDocument('approvalRequests', requestId);
      
      if (request.status !== 'pending') {
        throw new Error('Request has already been processed');
      }

      if (request.role !== 'teacher') {
        throw new Error('This is not a teacher request');
      }

      // Update user to active
      await databaseService.updateDocument('users', request.userId, {
        isActive: true,
        isPendingApproval: false,
        approvedDate: new Date().toISOString()
      });

      // Update approval request status
      await databaseService.updateDocument('approvalRequests', requestId, {
        status: 'approved',
        approvedDate: new Date().toISOString(),
        approvedBy: approvedBy
      });

      // Send approval email with default password
      await emailService.sendTeacherApprovalEmail(
        request.email,
        request.displayName,
        approvedBy
      );

      return {
        success: true,
        message: 'Teacher request approved successfully'
      };
    } catch (error) {
      throw new Error(`Failed to approve teacher request: ${error.message}`);
    }
  }

  // Reject request
  async rejectRequest(requestId, rejectionReason, rejectedBy) {
    try {
      const request = await databaseService.getDocument('approvalRequests', requestId);
      
      if (request.status !== 'pending') {
        throw new Error('Request has already been processed');
      }

      // Delete user account
      await authService.deleteUser(request.userId);

      // Update approval request
      await databaseService.updateDocument('approvalRequests', requestId, {
        status: 'rejected',
        rejectionReason: rejectionReason,
        rejectedDate: new Date().toISOString(),
        rejectedBy: rejectedBy
      });

      // Send rejection email
      if (request.role === 'student') {
        await emailService.sendStudentRejectionEmail(
          request.email,
          request.displayName,
          rejectionReason
        );
      } else if (request.role === 'teacher') {
        await emailService.sendTeacherRejectionEmail(
          request.email,
          request.displayName,
          rejectionReason
        );
      }

      return {
        success: true,
        message: 'Request rejected successfully'
      };
    } catch (error) {
      throw new Error(`Failed to reject request: ${error.message}`);
    }
  }

  // Get student requests for teachers
  async getStudentRequestsForTeachers() {
    try {
      return await this.getPendingRequests('student');
    } catch (error) {
      throw new Error(`Failed to get student requests: ${error.message}`);
    }
  }

  // Get teacher requests for admin
  async getTeacherRequestsForAdmin() {
    try {
      return await this.getPendingRequests('teacher');
    } catch (error) {
      throw new Error(`Failed to get teacher requests: ${error.message}`);
    }
  }

  // Get all requests for admin
  async getAllRequestsForAdmin() {
    try {
      return await this.getPendingRequests();
    } catch (error) {
      throw new Error(`Failed to get all requests: ${error.message}`);
    }
  }

  // Check if email already has a pending request
  async checkPendingRequest(email) {
    try {
      const requests = await databaseService.getCollection('signup_requests', [
        { type: 'where', field: 'email', operator: '==', value: email },
        { type: 'where', field: 'status', operator: '==', value: 'pending' }
      ]);
      
      return requests.length > 0;
    } catch (error) {
      throw new Error(`Failed to check pending request: ${error.message}`);
    }
  }

  // Get request status by email
  async getRequestStatus(email) {
    try {
      const requests = await databaseService.getCollection('signup_requests', [
        { type: 'where', field: 'email', operator: '==', value: email },
        { type: 'orderBy', field: 'requestedAt', direction: 'desc' }
      ]);
      
      return requests.length > 0 ? requests[0] : null;
    } catch (error) {
      throw new Error(`Failed to get request status: ${error.message}`);
    }
  }

  // Send notifications about new request
  async notifyAboutNewRequest(role, requestData, requestId) {
    try {
      // Notify admin
      await emailService.sendAdminNotification(role, requestData);

      // If student request, also notify teachers
      if (role === 'student') {
        const { databaseService } = await import('../firebase/databaseService');
        const teachers = await databaseService.getUsersByRole('teacher');
        const teacherEmails = teachers.map(teacher => teacher.email);
        
        if (teacherEmails.length > 0) {
          await emailService.sendTeacherStudentRequestNotification(
            requestData,
            teacherEmails
          );
        }
      }
    } catch (error) {
      console.error('Failed to send notifications:', error);
      // Don't throw error - notification failure shouldn't break the request
    }
  }

  // Real-time listener for requests
  onRequestsChange(callback, role = null, status = 'pending') {
    try {
      const conditions = [
        { type: 'where', field: 'status', operator: '==', value: status },
        { type: 'orderBy', field: 'requestedAt', direction: 'desc' }
      ];

      if (role) {
        conditions.push({ type: 'where', field: 'role', operator: '==', value: role });
      }

      return databaseService.onCollectionChange('signup_requests', conditions, callback);
    } catch (error) {
      throw new Error(`Failed to set up request listener: ${error.message}`);
    }
  }

  // Get request statistics
  async getRequestStatistics() {
    try {
      const [pending, approved, rejected] = await Promise.all([
        this.getRequestsByStatus('pending'),
        this.getRequestsByStatus('approved'),
        this.getRequestsByStatus('rejected')
      ]);

      return {
        pending: pending.length,
        approved: approved.length,
        rejected: rejected.length,
        total: pending.length + approved.length + rejected.length
      };
    } catch (error) {
      throw new Error(`Failed to get request statistics: ${error.message}`);
    }
  }

  // Validate request data
  validateRequestData(userData) {
    const errors = [];
    
    if (!userData.email || !userData.email.includes('@')) {
      errors.push('Valid email is required');
    }
    
    if (!userData.password || userData.password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }
    
    if (!userData.displayName || userData.displayName.trim().length < 2) {
      errors.push('Display name must be at least 2 characters long');
    }
    
    if (!userData.role || !['student', 'teacher'].includes(userData.role)) {
      errors.push('Valid role (student or teacher) is required');
    }

    // Additional validation based on role
    if (userData.role === 'teacher' && !userData.qualifications) {
      errors.push('Qualifications are required for teacher applications');
    }

    return errors;
  }
}

const approvalService = new ApprovalService();
export default approvalService;
