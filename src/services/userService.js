import databaseService from '../firebase/databaseService';
import authService from '../firebase/authService';
import backendEmailService from './backendEmailService';

class UserService {
  // Get current authenticated user
  async getCurrentUser() {
    try {
      return await authService.getCurrentUser();
    } catch (error) {
      throw new Error(`Failed to get current user: ${error.message}`);
    }
  }

  // Get user by ID
  async getUserById(userId) {
    try {
      return await databaseService.getDocument('users', userId);
    } catch (error) {
      throw new Error(`Failed to get user: ${error.message}`);
    }
  }

  // Get all users by role
  async getUsersByRole(role) {
    try {
      return await databaseService.getUsersByRole(role);
    } catch (error) {
      throw new Error(`Failed to get users by role: ${error.message}`);
    }
  }

  // Check if user exists and get their status
  async checkUserExists(email) {
    try {
      // First check Firestore for the user
      const users = await databaseService.getCollection('users', [
        { type: 'where', field: 'email', operator: '==', value: email }
      ]);
      
      if (users.length > 0) {
        const user = users[0];
        return {
          exists: true,
          user: user,
          status: user.isActive ? 'active' : user.isPendingApproval ? 'pending' : 'inactive'
        };
      }
      
      // If not in Firestore, the user might exist only in Firebase Auth
      // We'll handle this case in the createUser function with a better error message
      return { exists: false, user: null, status: 'auth_only' };
    } catch (error) {
      // If we can't check, assume user doesn't exist
      return { exists: false, user: null, status: null };
    }
  }

  // Create new user (with approval workflow for students and teachers)
  async createUser(userData) {
    try {
      // For students and teachers, create with pending approval status
      if ((userData.role === 'student' || userData.role === 'teacher') && !userData.isAdminCreated) {
        // Create auth user directly (for signup)
        const authUser = await authService.createUserDirect(
          userData.email,
          userData.password,
          userData.displayName,
        );
        
        console.log(' Auth user created:', authUser);
        
        // Create user document in Firestore with pending status
        const userDocData = {
          uid: authUser.uid,
          email: userData.email,
          displayName: userData.displayName,
          role: userData.role || 'student',
          // Only include student fields if role is student
          ...(userData.role === 'student' && {
            grade: userData.grade,
            section: userData.section,
            rollNumber: userData.rollNumber
          }),
          // Only include staff fields if role is teacher
          ...(userData.role === 'teacher' && {
            department: userData.department,
            position: userData.position,
            qualifications: userData.qualifications || '', // Default to empty string if undefined
            experience: userData.experience || '' // Default to empty string if undefined
          }),
          isActive: false, // Start as inactive until approved
          isPendingApproval: true, // Mark as pending approval
          signupDate: new Date().toISOString()
        };
        
        await databaseService.addDocument('users', userDocData);
        
        // Create approval request for admin
        await this.createApprovalRequest({
          userId: authUser.uid,
          displayName: userData.displayName,
          email: userData.email,
          // Include student-specific fields
          ...(userData.role === 'student' && {
            grade: userData.grade,
            section: userData.section,
            rollNumber: userData.rollNumber,
          }),
          // Include teacher-specific fields
          ...(userData.role === 'teacher' && {
            department: userData.department,
            position: userData.position,
            qualifications: userData.qualifications || '', // Default to empty string if undefined
            experience: userData.experience || '', // Default to empty string if undefined
          }),
          role: userData.role,
          requestDate: new Date().toISOString(),
          status: 'pending'
        });
        
        return authUser;
      } else {
        // Direct creation for admin-created users or other roles
        const authUser = await authService.createUserDirect(
          userData.email,
          userData.password,
          userData.displayName,
          userData.role || 'student',
          {
            // Only include student fields if role is student
            ...(userData.role === 'student' && {
              grade: userData.grade,
              section: userData.section,
              rollNumber: userData.rollNumber
            }),
            // Only include staff fields if role is teacher
            ...(userData.role === 'teacher' && {
              department: userData.department,
              position: userData.position
            }),
            isActive: true // Admin-created users are active immediately
          }
        );
        
        return authUser;
      }
    } catch (error) {
      // Handle specific Firebase Auth errors
      if (error.message && error.message.includes('email-already-in-use')) {
        throw new Error('This email address is already registered in Firebase Authentication. If you have an account, please try logging in. If you forgot your password, please contact the administrator to reset it.');
      } else if (error.message && error.message.includes('email already exists')) {
        throw new Error('This email address is already registered in Firebase Authentication. If you have an account, please try logging in. If you forgot your password, please contact the administrator to reset it.');
      } else if (error.message && error.message.includes('already in use')) {
        throw new Error('This email address is already registered in Firebase Authentication. If you have an account, please try logging in. If you forgot your password, please contact the administrator to reset it.');
      } else {
        throw new Error(`Failed to create user: ${error.message}`);
      }
    }
  }

  // Create approval request for admin
  async createApprovalRequest(requestData) {
    try {
      return await databaseService.addDocument('approvalRequests', requestData);
    } catch (error) {
      throw new Error(`Failed to create approval request: ${error.message}`);
    }
  }

  // Delete specific approval request
  async deleteApprovalRequest(requestId) {
    try {
      console.log('🗑️ Deleting approval request:', requestId);
      
      // Delete the approval request
      await databaseService.deleteDocument('approvalRequests', requestId);
      
      console.log('✅ Approval request deleted successfully');
      return { success: true, message: 'Approval request deleted successfully' };
    } catch (error) {
      console.error('❌ Failed to delete approval request:', error);
      throw new Error(`Failed to delete approval request: ${error.message}`);
    }
  }

  // Get all pending approval requests
  async getPendingApprovalRequests() {
    try {
      return await databaseService.getCollection('approvalRequests', [
        { type: 'where', field: 'status', operator: '==', value: 'pending' }
      ]);
    } catch (error) {
      console.error('❌ Failed to get pending approval requests:', error);
      throw new Error(`Failed to get pending approval requests: ${error.message}`);
    }
  }

  // Get all approval requests (pending, approved, rejected)
  async getAllApprovalRequests() {
    try {
      return await databaseService.getCollection('approvalRequests');
    } catch (error) {
      console.error('❌ Failed to get all approval requests:', error);
      throw new Error(`Failed to get all approval requests: ${error.message}`);
    }
  }

  // Approve student or teacher request
  async approveStudentRequest(requestId, userId) {
    try {
      // Update user to active
      await databaseService.updateDocument('users', userId, {
        isActive: true,
        isPendingApproval: false,
        approvedDate: new Date().toISOString()
      });
      
      // Update approval request status
      await databaseService.updateDocument('approvalRequests', requestId, {
        status: 'approved',
        approvedDate: new Date().toISOString()
      });
      
      console.log('✅ User approved successfully');
      return { success: true, message: 'User approved successfully' };
    } catch (error) {
      console.error('❌ Failed to approve request:', error);
      throw new Error(`Failed to approve request: ${error.message}`);
    }
  }

  // Reject student or teacher request
  async rejectStudentRequest(requestId, userId, reason) {
    try {
      // Delete the user account
      await authService.deleteUser(userId);

      // Update approval request
      await databaseService.updateDocument('approvalRequests', requestId, {
        status: 'rejected',
        rejectionReason: reason,
        rejectedDate: new Date().toISOString()
      });

      // Get user details for email
      const user = await this.getUserById(userId);
      
      // Send rejection email using backend service
      await backendEmailService.sendStudentRejectionEmail(user.email, user.displayName, reason);

      return true;
    } catch (error) {
      throw new Error(`Failed to reject student request: ${error.message}`);
    }
  }

  // Auto-send approval email (for automatic systems)
  async autoSendApprovalEmail(userId, triggerEvent = 'automatic') {
    try {
      console.log(`🔍 Auto-sending approval email for user: ${userId} (trigger: ${triggerEvent})`);
      
      // Get user data
      const user = await this.getUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      // Check if email was already sent
      if (user.emailSent) {
        console.log('📧 Email already sent to this user, skipping...');
        return { success: true, message: 'Email already sent', skipped: true };
      }
      
      // Check if user is active/approved
      if (!user.isActive) {
        console.log('⚠️ User is not active, not sending approval email');
        return { success: false, message: 'User not approved', skipped: true };
      }
      
      // Send approval email using backend service
      await backendEmailService.sendStudentApprovalEmail(user.email, user.displayName, 'System');
      
      // Update database to mark email as sent
      await this.updateUser(userId, { 
        emailSent: true, 
        emailSentDate: new Date().toISOString(),
        emailSentTrigger: triggerEvent
      });
      
      console.log('✅ Auto-approval email sent successfully to:', user.email);
      return { 
        success: true, 
        message: 'Approval email sent automatically',
        email: user.email,
        trigger: triggerEvent
      };
      
    } catch (error) {
      console.error('❌ Failed to auto-send approval email:', error);
      throw new Error(`Failed to auto-send approval email: ${error.message}`);
    }
  }

  // Auto-send rejection email
  async autoSendRejectionEmail(userId, reason, triggerEvent = 'automatic') {
    try {
      console.log(`🔍 Auto-sending rejection email for user: ${userId} (trigger: ${triggerEvent})`);
      
      // Get user data
      const user = await this.getUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      // Check if email was already sent
      if (user.emailSent) {
        console.log('📧 Email already sent to this user, skipping...');
        return { success: true, message: 'Email already sent', skipped: true };
      }
      
      // Send rejection email using backend service
      await backendEmailService.sendStudentRejectionEmail(user.email, user.displayName, reason);
      
      // Update database to mark email as sent
      await this.updateUser(userId, { 
        emailSent: true, 
        emailSentDate: new Date().toISOString(),
        emailSentTrigger: triggerEvent,
        rejectionReason: reason
      });
      
      console.log('✅ Auto-rejection email sent successfully to:', user.email);
      return { 
        success: true, 
        message: 'Rejection email sent automatically',
        email: user.email,
        trigger: triggerEvent,
        reason: reason
      };
      
    } catch (error) {
      console.error('❌ Failed to auto-send rejection email:', error);
      throw new Error(`Failed to auto-send rejection email: ${error.message}`);
    }
  }

  // Smart auto-send (checks conditions and sends appropriate email)
  async smartAutoSendEmail(userId, triggerEvent = 'automatic') {
    try {
      const user = await this.getUserById(userId);
      if (!user) {
        throw new Error('User not found');
      }
      
      // Skip if email already sent
      if (user.emailSent) {
        return { success: true, message: 'Email already sent', skipped: true };
      }
      
      // Send based on user status
      if (user.isActive) {
        return await this.autoSendApprovalEmail(userId, triggerEvent);
      } else {
        return await this.autoSendRejectionEmail(userId, 'Your account is not active. Please contact administrator.', triggerEvent);
      }
      
    } catch (error) {
      console.error('❌ Failed to smart auto-send email:', error);
      throw new Error(`Failed to smart auto-send email: ${error.message}`);
    }
  }
  async deleteUserCompletely(userId) {
    try {
      console.log('🔍 Starting complete user deletion for:', userId);
      
      // Step 1: Get user data from Firestore
      const userDoc = await databaseService.getDocument('users', userId);
      console.log('📋 User data found:', userDoc);
      
      // Step 2: Try to delete from Firebase Authentication
      let authDeleted = false;
      try {
        await authService.deleteUser(userId);
        console.log('✅ User deleted from Firebase Authentication');
        authDeleted = true;
      } catch (authError) {
        console.log('⚠️ Firebase Auth deletion failed:', authError.message);
        console.log('📋 Firebase Auth limitation: Client-side can only delete current user');
        console.log('🔧 Manual deletion required: Go to Firebase Console → Authentication → Users → Delete user');
        
        // Don't throw error, continue with Firestore deletion
        // Admin will need to manually delete from Firebase Console
      }
      
      // Step 3: Delete from Firestore
      await databaseService.deleteDocument('users', userId);
      console.log('✅ User deleted from Firestore');
      
      // Step 4: Delete any pending approval requests
      try {
        const approvalRequests = await databaseService.getCollection('approvalRequests', [
          { type: 'where', field: 'userId', operator: '==', value: userId }
        ]);
        
        for (const request of approvalRequests) {
          await databaseService.deleteDocument('approvalRequests', request.id);
          console.log('✅ Approval request deleted:', request.id);
        }
      } catch (approvalError) {
        console.log('⚠️ Approval request deletion failed:', approvalError.message);
      }
      
      // Step 5: Provide appropriate feedback
      if (authDeleted) {
        console.log('🎉 User completely deleted from system (including Firebase Auth)');
        return { 
          success: true, 
          message: 'User completely deleted from system (including Firebase Authentication)',
          authDeleted: true
        };
      } else {
        console.log('⚠️ User deleted from Firestore only. Manual Firebase Auth deletion required.');
        return { 
          success: true, 
          message: 'User deleted from Firestore. Please manually delete from Firebase Console → Authentication → Users',
          authDeleted: false,
          requiresManualAuthDeletion: true,
          userUid: userId
        };
      }
      
    } catch (error) {
      console.error('❌ Failed to delete user completely:', error);
      throw new Error(`Failed to delete user completely: ${error.message}`);
    }
  }

  // Find user by email and delete them (for admin use)
  async findAndDeleteUserByEmail(email) {
    try {
      console.log('🔍 Searching for user with email:', email);
      
      // Step 1: Find user in Firestore
      const users = await databaseService.getCollection('users', [
        { type: 'where', field: 'email', operator: '==', value: email }
      ]);
      
      if (users.length === 0) {
        throw new Error(`No user found with email: ${email}`);
      }
      
      const user = users[0];
      console.log('📋 User found:', user);
      
      // Step 2: Delete the user completely
      await this.deleteUserCompletely(user.id);
      
      return {
        success: true,
        message: `User ${email} has been completely deleted from Firebase Authentication and Firestore`,
        deletedUser: user
      };
      
    } catch (error) {
      console.error('❌ Failed to find and delete user:', error);
      throw new Error(`Failed to find and delete user: ${error.message}`);
    }
  }

  // Update user profile
  async updateUser(userId, updateData) {
    try {
      return await databaseService.updateDocument('users', userId, updateData);
    } catch (error) {
      throw new Error(`Failed to update user: ${error.message}`);
    }
  }

  // Deactivate user
  async deactivateUser(userId) {
    try {
      return await this.updateUser(userId, { isActive: false });
    } catch (error) {
      throw new Error(`Failed to deactivate user: ${error.message}`);
    }
  }

  // Activate user
  async activateUser(userId) {
    try {
      return await this.updateUser(userId, { isActive: true });
    } catch (error) {
      throw new Error(`Failed to activate user: ${error.message}`);
    }
  }

  // Delete user
  async deleteUser(userId) {
    try {
      return await databaseService.deleteDocument('users', userId);
    } catch (error) {
      throw new Error(`Failed to delete user: ${error.message}`);
    }
  }

  // Get students for a teacher
  async getTeacherStudents(teacherId) {
    try {
      // Get courses taught by this teacher
      const courses = await databaseService.getTeacherCourses(teacherId);
      
      // Get enrollments for these courses
      const studentIds = new Set();
      
      for (const course of courses) {
        const enrollments = await databaseService.getCollection('enrollments', [
          { type: 'where', field: 'courseId', operator: '==', value: course.id }
        ]);
        
        enrollments.forEach(enrollment => {
          studentIds.add(enrollment.studentId);
        });
      }
      
      // Get student details
      const students = [];
      for (const studentId of Array.from(studentIds)) {
        const student = await this.getUserById(studentId);
        if (student && student.isActive) {
          students.push(student);
        }
      }
      
      return students;
    } catch (error) {
      throw new Error(`Failed to get teacher students: ${error.message}`);
    }
  }

  // Get teachers for admin
  async getAllTeachers() {
    try {
      return await this.getUsersByRole('teacher');
    } catch (error) {
      throw new Error(`Failed to get all teachers: ${error.message}`);
    }
  }

  // Get students for admin
  async getAllStudents() {
    try {
      return await this.getUsersByRole('student');
    } catch (error) {
      throw new Error(`Failed to get all students: ${error.message}`);
    }
  }

  // Search users by name or email
  async searchUsers(query, role = null) {
    try {
      const conditions = [];
      
      if (role) {
        conditions.push({ type: 'where', field: 'role', operator: '==', value: role });
      }
      
      conditions.push({ type: 'where', field: 'isActive', operator: '==', value: true });
      
      const users = await databaseService.getCollection('users', conditions);
      
      // Filter by search query (client-side filtering since Firestore doesn't support full-text search)
      return users.filter(user => 
        user.displayName?.toLowerCase().includes(query.toLowerCase()) ||
        user.email?.toLowerCase().includes(query.toLowerCase())
      );
    } catch (error) {
      throw new Error(`Failed to search users: ${error.message}`);
    }
  }

  // Get user statistics
  async getUserStatistics(userId) {
    try {
      const user = await this.getUserById(userId);
      
      switch (user.role) {
        case 'admin':
          return await databaseService.getAdminStats();
        case 'teacher':
          return await databaseService.getTeacherStats(userId);
        case 'student':
          return await databaseService.getStudentStats(userId);
        default:
          throw new Error('Invalid user role');
      }
    } catch (error) {
      throw new Error(`Failed to get user statistics: ${error.message}`);
    }
  }

  // Monitor user changes in real-time
  onUserChange(userId, callback) {
    return databaseService.onDocumentChange('users', userId, callback);
  }

  // Monitor users by role changes in real-time
  onUsersByRoleChange(role, callback) {
    return databaseService.onCollectionChange('users', [
      { type: 'where', field: 'role', operator: '==', value: role },
      { type: 'where', field: 'isActive', operator: '==', value: true }
    ], callback);
  }

  // Validate user data
  validateUserData(userData) {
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
    
    if (!userData.role || !['admin', 'teacher', 'student'].includes(userData.role)) {
      errors.push('Valid role (admin, teacher, student) is required');
    }
    
    return errors;
  }
}

const userService = new UserService();
export default userService;
