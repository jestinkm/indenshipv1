import { 
  collection, 
  doc, 
  addDoc, 
  getDoc, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  limit,
  onSnapshot
} from 'firebase/firestore';
import { db } from './config';

class DatabaseService {
  // Generic CRUD operations
  
  // Add document to collection
  async addDocument(collectionName, data) {
    try {
      const docRef = await addDoc(collection(db, collectionName), {
        ...data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });
      return docRef.id;
    } catch (error) {
      throw new Error(`Failed to add document: ${error.message}`);
    }
  }

  // Get single document by ID
  async getDocument(collectionName, docId) {
    try {
      const docRef = doc(db, collectionName, docId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      } else {
        throw new Error('Document not found');
      }
    } catch (error) {
      throw new Error(`Failed to get document: ${error.message}`);
    }
  }

  // Update document
  async updateDocument(collectionName, docId, data) {
    try {
      const docRef = doc(db, collectionName, docId);
      await updateDoc(docRef, {
        ...data,
        updatedAt: new Date().toISOString()
      });
      return true;
    } catch (error) {
      throw new Error(`Failed to update document: ${error.message}`);
    }
  }

  // Delete document
  async deleteDocument(collectionName, docId) {
    try {
      const docRef = doc(db, collectionName, docId);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      throw new Error(`Failed to delete document: ${error.message}`);
    }
  }

  // Get all documents from collection
  async getCollection(collectionName, conditions = []) {
    try {
      console.log(`🔍 getCollection called for: ${collectionName}`, conditions);
      let q = collection(db, collectionName);
      
      // Apply conditions
      conditions.forEach(condition => {
        console.log(`🔧 Applying condition:`, condition);
        if (condition.type === 'where') {
          q = query(q, where(condition.field, condition.operator, condition.value));
        } else if (condition.type === 'orderBy') {
          q = query(q, orderBy(condition.field, condition.direction));
        } else if (condition.type === 'limit') {
          q = query(q, limit(condition.value));
        }
      });
      
      console.log(`🔥 Final query for ${collectionName}:`, q);
      const querySnapshot = await getDocs(q);
      const documents = [];
      
      console.log(`📊 Query snapshot size:`, querySnapshot.size);
      console.log(`📊 Query snapshot empty:`, querySnapshot.empty);
      
      querySnapshot.forEach((doc) => {
        documents.push({ id: doc.id, ...doc.data() });
      });
      
      console.log(`📋 Final documents for ${collectionName}:`, documents);
      console.log(`📋 Documents count:`, documents.length);
      
      return documents;
    } catch (error) {
      console.error(`❌ getCollection error for ${collectionName}:`, error);
      throw new Error(`Failed to get collection: ${error.message}`);
    }
  }

  // Real-time listener for document
  onDocumentChange(collectionName, docId, callback) {
    const docRef = doc(db, collectionName, docId);
    return onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        callback({ id: docSnap.id, ...docSnap.data() });
      } else {
        callback(null);
      }
    });
  }

  // Real-time listener for collection
  onCollectionChange(collectionName, conditions = [], callback) {
    let q = collection(db, collectionName);
    
    // Apply conditions
    conditions.forEach(condition => {
      if (condition.type === 'where') {
        q = query(q, where(condition.field, condition.operator, condition.value));
      } else if (condition.type === 'orderBy') {
        q = query(q, orderBy(condition.field, condition.direction));
      } else if (condition.type === 'limit') {
        q = query(q, limit(condition.value));
      }
    });
    
    return onSnapshot(q, (querySnapshot) => {
      const documents = [];
      querySnapshot.forEach((doc) => {
        documents.push({ id: doc.id, ...doc.data() });
      });
      callback(documents);
    });
  }

  // User-specific methods
  
  // Get user by email
  async getUserByEmail(email) {
    try {
      const users = await this.getCollection('users', [
        { type: 'where', field: 'email', operator: '==', value: email }
      ]);
      return users.length > 0 ? users[0] : null;
    } catch (error) {
      throw new Error(`Failed to get user by email: ${error.message}`);
    }
  }

  // Get users by role
  async getUsersByRole(role) {
    try {
      console.log(`🔍 getUsersByRole called with role: ${role}`);
      const result = await this.getCollection('users', [
        { type: 'where', field: 'role', operator: '==', value: role },
        { type: 'where', field: 'isActive', operator: '==', value: true }
      ]);
      console.log(`📊 getCollection result for role ${role}:`, result);
      console.log(`📊 Result type:`, typeof result);
      console.log(`📊 Result isArray:`, Array.isArray(result));
      console.log(`📊 Result length:`, result ? result.length : 'null/undefined');
      
      // Return the full array, not just the first element
      return result;
    } catch (error) {
      console.error(`❌ getUsersByRole error for role ${role}:`, error);
      throw new Error(`Failed to get users by role: ${error.message}`);
    }
  }

  // Course management
  
  // Get courses for teacher
  async getTeacherCourses(teacherId) {
    try {
      return await this.getCollection('courses', [
        { type: 'where', field: 'teacherId', operator: '==', value: teacherId }
      ]);
    } catch (error) {
      throw new Error(`Failed to get teacher courses: ${error.message}`);
    }
  }

  // Get courses for student
  async getStudentCourses(studentId) {
    try {
      return await this.getCollection('enrollments', [
        { type: 'where', field: 'studentId', operator: '==', value: studentId }
      ]);
    } catch (error) {
      throw new Error(`Failed to get student courses: ${error.message}`);
    }
  }

  // Assignment management
  
  // Get assignments for teacher
  async getTeacherAssignments(teacherId) {
    try {
      return await this.getCollection('assignments', [
        { type: 'where', field: 'teacherId', operator: '==', value: teacherId },
        { type: 'orderBy', field: 'createdAt', direction: 'desc' }
      ]);
    } catch (error) {
      throw new Error(`Failed to get teacher assignments: ${error.message}`);
    }
  }

  // Get assignments for student
  async getStudentAssignments(studentId) {
    try {
      return await this.getCollection('assignments', [
        { type: 'where', field: 'studentId', operator: '==', value: studentId },
        { type: 'orderBy', field: 'dueDate', direction: 'asc' }
      ]);
    } catch (error) {
      throw new Error(`Failed to get student assignments: ${error.message}`);
    }
  }

  // Statistics methods
  
  // Get admin statistics
  async getAdminStats() {
    try {
      const [students, teachers, courses, classes] = await Promise.all([
        this.getUsersByRole('student'),
        this.getUsersByRole('teacher'),
        this.getCollection('courses'),
        this.getCollection('classes')
      ]);
      
      return {
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalCourses: courses.length,
        totalClasses: classes.length
      };
    } catch (error) {
      throw new Error(`Failed to get admin stats: ${error.message}`);
    }
  }

  // Get teacher statistics
  async getTeacherStats(teacherId) {
    try {
      const [courses, assignments] = await Promise.all([
        this.getTeacherCourses(teacherId),
        this.getTeacherAssignments(teacherId)
      ]);
      
      // Count total students across all courses
      const totalStudents = courses.reduce((total, course) => {
        return total + (course.enrolledStudents || 0);
      }, 0);
      
      return {
        totalStudents,
        totalCourses: courses.length,
        pendingAssignments: assignments.filter(a => !a.completed).length,
        upcomingClasses: courses.filter(c => c.nextClass).length
      };
    } catch (error) {
      throw new Error(`Failed to get teacher stats: ${error.message}`);
    }
  }

  // Get student statistics
  async getStudentStats(studentId) {
    try {
      const [enrollments, assignments] = await Promise.all([
        this.getStudentCourses(studentId),
        this.getStudentAssignments(studentId)
      ]);
      
      const completedAssignments = assignments.filter(a => a.completed).length;
      const upcomingExams = assignments.filter(a => a.type === 'exam' && !a.completed).length;
      
      // Calculate average grade
      const gradedAssignments = assignments.filter(a => a.grade !== undefined);
      const averageGrade = gradedAssignments.length > 0 
        ? gradedAssignments.reduce((sum, a) => sum + a.grade, 0) / gradedAssignments.length 
        : 0;
      
      return {
        enrolledCourses: enrollments.length,
        completedAssignments,
        upcomingExams,
        averageGrade: Math.round(averageGrade * 10) / 10
      };
    } catch (error) {
      throw new Error(`Failed to get student stats: ${error.message}`);
    }
  }
}

const databaseService = new DatabaseService();
export default databaseService;
