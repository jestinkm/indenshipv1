import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UserGroupIcon, 
  UsersIcon,
  ArrowLeftIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  PlusIcon,
  CheckCircleIcon,
  XCircleIcon
} from '@heroicons/react/24/outline';
import userService from '../../services/userService';
import approvalService from '../../services/approvalService';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';
import EmailStatusButton from '../EmailStatusButton';

const StudentManagement = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [students, setStudents] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]); // eslint-disable-line no-unused-vars
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    grade: '',
    section: '',
    rollNumber: ''
  });
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [showDeleteSuccess, setShowDeleteSuccess] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState('');

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData || userData.role !== 'admin') {
      navigate('/');
      return;
    }
    setUser(userData);
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      console.log('🔍 Fetching student data...');
      setLoading(true);
      
      // First try direct Firebase query
      console.log('🔥 Testing direct Firebase connection...');
      const q = query(collection(db, 'users'), where('role', '==', 'student'));
      const querySnapshot = await getDocs(q);
      const directStudents = [];
      querySnapshot.forEach((doc) => {
        directStudents.push({ id: doc.id, ...doc.data() });
      });
      
      console.log('� Direct Firebase query result:', directStudents);
      console.log('� Direct Firebase students count:', directStudents.length);
      
      // Set students directly from Firebase
      setStudents(directStudents);
      setLoading(false);
      
      if (directStudents.length > 0) {
        console.log('✅ Students loaded from Firebase:', directStudents.length);
      } else {
        console.log('❌ No students found in Firebase');
      }
      
    } catch (error) {
      console.error('❌ Failed to fetch data:', error);
      setStudents([]);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredStudents = students.filter(student =>
    student && student.displayName && student.email && (
      student.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const filteredPendingRequests = pendingRequests.filter(request =>
    request && request.displayName && request.email && (
      request.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleAddStudent = () => {
    setFormData({
      displayName: '',
      email: '',
      password: '',
      grade: '',
      section: '',
      rollNumber: ''
    });
    setShowAddModal(true);
  };

  const handleEditStudent = (student) => {
    setSelectedStudent(student);
    setFormData({
      displayName: student.displayName || '',
      email: student.email || '',
      grade: student.grade || '',
      section: student.section || '',
      rollNumber: student.rollNumber || ''
    });
    setShowEditModal(true);
  };

  const handleDeleteStudent = (student) => {
    setSelectedStudent(student);
    setShowDeleteModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate form data
      if (!formData.displayName || !formData.email || (!formData.password && showAddModal) || !formData.grade || !formData.section || !formData.rollNumber) {
        setSuccessMessage('Please fill in all required fields.');
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
        return;
      }
      
      if (showEditModal && selectedStudent) {
        // Update existing student
        const updateData = {
          displayName: formData.displayName,
          email: formData.email,
          grade: formData.grade || 'Not assigned',
          section: formData.section || 'Not assigned',
          rollNumber: formData.rollNumber || 'Not assigned'
        };
        await userService.updateUser(selectedStudent.id, updateData);
        setSuccessMessage('Student updated successfully!');
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
      } else {
        // Add new student
        console.log('🚀 Adding student:', formData);
        await userService.createUser(formData);
        console.log('✅ Student added to Firebase successfully!');
        setSuccessMessage('Student added successfully! The student can now login with their email and password.');
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
      }
      
      // Reset form and close modal
      setFormData({
        displayName: '',
        email: '',
        password: '',
        grade: '',
        section: '',
        rollNumber: ''
      });
      setShowAddModal(false);
      setShowEditModal(false);
      setSelectedStudent(null);
      
      // Refresh data
      await fetchData();
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      
      // Handle specific error messages
      if (error.message && error.message.includes('email-already-in-use')) {
        setSuccessMessage('Error: An account with this email already exists. Please use a different email address.');
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
      } else if (error.message && error.message.includes('email already exists')) {
        setSuccessMessage('Error: An account with this email already exists. Please use a different email address.');
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
      } else if (error.message && error.message.includes('already in use')) {
        setSuccessMessage('Error: This email address is already in use. Please use a different email address.');
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
      } else {
        setSuccessMessage(`Error: ${error.message || 'Failed to save student. Please try again.'}`);
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
      }
    }
  };

  const confirmDelete = async () => {
    if (!selectedStudent) return;
    
    try {
      await userService.deleteUser(selectedStudent.id);
      setStudents(students.filter(student => student.id !== selectedStudent.id));
      setShowDeleteModal(false);
      setSelectedStudent(null);
      setDeleteMessage(`Student "${selectedStudent.displayName}" has been successfully deleted!`);
      setShowDeleteSuccess(true);
      setTimeout(() => setShowDeleteSuccess(false), 3000);
    } catch (error) {
      alert(`Error deleting student: ${error.message}`);
    }
  };

  const handleApproveRequest = async (request, event) => {
    try {
      console.log(`🚀 === APPROVING STUDENT ===`);
      console.log(`📧 Email: ${request.email}`);
      console.log(`👤 Name: ${request.displayName}`);
      console.log(`🆔 ID: ${request.id}`);
      console.log(`⏰ Time: ${new Date().toISOString()}`);
      console.log(`================================\n`);

      // Show loading state
      const targetButton = event.target;
      const originalButtonText = targetButton.innerText;
      targetButton.innerText = 'Approving...';
      targetButton.disabled = true;

      // Call our enhanced email API
      const emailResponse = await fetch('http://localhost:5001/send-approval-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: request.email,
          studentName: request.displayName,
          approvedBy: user.displayName,
          loginUrl: window.location.origin
        }),
      });

      const result = await emailResponse.json();
      
      console.log(`📊 Email API Response:`, result);

      // Log email status to localStorage for dashboard
      const emailLog = {
        timestamp: new Date().toISOString(),
        recipient: request.email,
        subject: 'Account Approved ✅',
        status: result.success ? 'delivered' : 'failed',
        method: result.method || 'unknown',
        messageId: result.emailId || `fallback_${Date.now()}`,
        error: result.error || null,
        note: result.note || null
      };

      // Save to localStorage for email status dashboard
      const existingLogs = JSON.parse(localStorage.getItem('emailLogs') || '[]');
      existingLogs.unshift(emailLog);
      localStorage.setItem('emailLogs', JSON.stringify(existingLogs.slice(0, 100)));
      
      console.log(`📧 Email logged to dashboard:`, emailLog);

      if (result.success) {
        // Update approval status in database
        await approvalService.approveStudentRequest(request.id, user.displayName, 'admin');
        
        console.log(`✅ === APPROVAL SUCCESS ===`);
        console.log(`📧 Email sent via: ${result.method}`);
        console.log(`🆔 Message ID: ${result.emailId}`);
        console.log(`📊 Status: ${result.status}`);
        console.log(`⏰ Completed: ${result.timestamp}`);
        console.log(`================================\n`);

        // Show success message with details
        alert(`✅ Student Approved Successfully!\n\n📧 Email sent to: ${request.email}\n📊 Status: ${result.status}\n🔗 Method: ${result.method}\n🆔 ID: ${result.emailId}\n\n📊 Check Email Status Dashboard for details.`);
        
        await fetchData();
      } else {
        console.log(`⚠️ === APPROVAL PARTIAL ===`);
        console.log(`📧 Email failed: ${result.error}`);
        console.log(`🔄 Method used: ${result.method}`);
        console.log(`📝 Note: ${result.note}`);
        console.log(`================================\n`);

        // Still update approval status even if email failed
        await approvalService.approveStudentRequest(request.id, user.displayName, 'admin');
        
        alert(`⚠️ Student Approved (Email Issue)\n\n✅ Status: Approved in system\n❌ Email: ${result.error}\n📝 Check: ${result.note}\n\n📊 Check Email Status Dashboard for details.\n\nStudent can login but email notification failed.`);
        
        await fetchData();
      }

      // Restore button
      targetButton.innerText = originalButtonText;
      targetButton.disabled = false;

    } catch (error) {
      console.error('❌ === APPROVAL FAILED ===');
      console.error(`🚨 Error: ${error.message}`);
      console.error(`📊 Details:`, error);
      console.error(`⏰ Failed at: ${new Date().toISOString()}`);
      console.error(`================================\n`);

      alert(`❌ Approval Failed\n\n🚨 Error: ${error.message}\n\nPlease try again or check console for details.`);
      
      // Restore button if event exists
      if (event && event.target) {
        event.target.innerText = 'Approve';
        event.target.disabled = false;
      }
    }
  };

  const handleRejectRequest = async (requestId) => {
    const reason = prompt('Please enter rejection reason:');
    if (!reason) return;
    
    try {
      await approvalService.rejectRequest(requestId, reason, user.displayName);
      alert('Student request rejected successfully!');
      await fetchData();
    } catch (error) {
      console.error('Error rejecting request:', error);
    }
  };

  const closeModal = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setShowDeleteModal(false);
    setSelectedStudent(null);
    setFormData({
      displayName: '',
      email: '',
      password: '',
      grade: '',
      section: '',
      rollNumber: ''
    });
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <EmailStatusButton />
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/admin-dashboard')}
                className="flex items-center text-gray-500 hover:text-gray-700"
              >
                <ArrowLeftIcon className="h-5 w-5 mr-2" />
                Back to Dashboard
              </button>
              <UsersIcon className="h-8 w-8 text-indigo-600" />
              <h1 className="ml-3 text-xl font-semibold text-gray-900">Student Management</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <p className="font-medium text-gray-900">{user.displayName}</p>
                <p className="text-gray-500">{user.email}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
                <span className="text-indigo-600 font-medium">{user.displayName ? user.displayName.charAt(0) : 'A'}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-500 hover:text-gray-700"
              >
                <ArrowLeftIcon className="h-5 w-5 rotate-180" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Search and Add Button */}
        <div className="mb-6 flex justify-between items-center">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search students by name or email..."
              value={searchTerm}
              onChange={handleSearch}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div className="flex space-x-2">
            <button
              onClick={async () => {
                // Manual fetch test
                try {
                  console.log('🔄 Manual fetch triggered...');
                  setLoading(true);
                  await fetchData();
                  console.log('✅ Manual fetch completed');
                } catch (error) {
                  console.error('❌ Manual fetch error:', error);
                  alert(`Manual fetch error: ${error.message}`);
                } finally {
                  setLoading(false);
                }
              }}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Manual Fetch
            </button>
            <button
              onClick={async () => {
                // Direct Firebase test
                try {
                  console.log('🔥 Testing direct Firebase connection...');
                  const q = query(collection(db, 'users'), where('role', '==', 'student'));
                  const querySnapshot = await getDocs(q);
                  const directStudents = [];
                  querySnapshot.forEach((doc) => {
                    directStudents.push({ id: doc.id, ...doc.data() });
                  });
                  
                  console.log('🔥 Direct Firebase query result:', directStudents);
                  console.log('🔥 Direct Firebase students count:', directStudents.length);
                  
                  if (directStudents.length > 0) {
                    alert(`Direct Firebase found ${directStudents.length} students! Check console for details.`);
                    setStudents(directStudents);
                  } else {
                    alert('Direct Firebase found no students. Check Firebase rules and connection.');
                  }
                } catch (error) {
                  console.error('❌ Direct Firebase error:', error);
                  alert(`Direct Firebase error: ${error.message}`);
                }
              }}
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
            >
              Test Direct Firebase
            </button>
            <button
              onClick={handleAddStudent}
              className="ml-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <PlusIcon className="h-4 w-4 mr-2" />
              Add Student
            </button>
          </div>
        </div>

        {/* Pending Requests */}
        {filteredPendingRequests.length > 0 && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="text-lg font-medium text-yellow-800 mb-2">Pending Student Requests</h3>
            <div className="space-y-2">
              {filteredPendingRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between bg-white p-3 rounded-md">
                  <div>
                    <p className="font-medium text-gray-900">{request.displayName}</p>
                    <p className="text-sm text-gray-500">{request.email}</p>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={(e) => handleApproveRequest(request, e)}
                      className="text-green-600 hover:text-green-900"
                    >
                      <CheckCircleIcon className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleRejectRequest(request.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <XCircleIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Students List */}
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p className="mt-4 text-gray-500">Loading students...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-8">
            <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3>
            <p className="text-gray-500">
              {searchTerm ? 'No students match your search criteria.' : 'No students available.'}
            </p>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Grade
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Section
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Roll Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {student.uid || student.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {student.displayName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.grade || 'Not assigned'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.section || 'Not assigned'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.rollNumber || 'Not assigned'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        Active
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditStudent(student)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteStudent(student)}
                          className="text-red-600 hover:text-red-900"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Success Message */}
        {showSuccessMessage && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 max-w-sm mx-auto">
              <div className="flex items-center">
                <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center">
                  <div className="animate-ping rounded-full bg-green-100 text-green-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L9 19l7 7 7-7" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Success!</h3>
                  <p className="text-sm text-gray-600">{successMessage}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Success Message */}
        {showDeleteSuccess && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50 flex items-center justify-center">
            <div className="bg-white rounded-lg p-6 max-w-sm mx-auto">
              <div className="flex items-center">
                <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center">
                  <div className="animate-ping rounded-full bg-red-100 text-red-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l7 7 4-4m0 0a2 2 0 0 0-2 2" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Deleted!</h3>
                  <p className="text-sm text-gray-600">{deleteMessage}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add/Edit Modal */}
        {(showAddModal || showEditModal) && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3 text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-indigo-100 mb-4">
                  <UserGroupIcon className="h-6 w-6 text-indigo-600" />
                </div>
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  {showEditModal ? 'Edit Student' : 'Add New Student'}
                </h3>
              </div>
              <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="displayName" className="block text-sm font-medium text-gray-700">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="displayName"
                    name="displayName"
                    value={formData.displayName}
                    onChange={(e) => setFormData({...formData, displayName: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    Password
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required={showAddModal}
                    placeholder={showEditModal ? "Leave empty to keep current password" : "Enter password"}
                  />
                </div>
                <div>
                  <label htmlFor="grade" className="block text-sm font-medium text-gray-700">
                    Grade
                  </label>
                  <input
                    type="text"
                    id="grade"
                    name="grade"
                    value={formData.grade}
                    onChange={(e) => setFormData({...formData, grade: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="section" className="block text-sm font-medium text-gray-700">
                    Section
                  </label>
                  <input
                    type="text"
                    id="section"
                    name="section"
                    value={formData.section}
                    onChange={(e) => setFormData({...formData, section: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="rollNumber" className="block text-sm font-medium text-gray-700">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    id="rollNumber"
                    name="rollNumber"
                    value={formData.rollNumber}
                    onChange={(e) => setFormData({...formData, rollNumber: e.target.value})}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  />
                </div>
                <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                    onClick={closeModal}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    {showEditModal ? 'Update Student' : 'Add Student'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && selectedStudent && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
              <div className="mt-3 text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                  <TrashIcon className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg leading-6 font-medium text-gray-900">Delete Student</h3>
                <div className="mt-2 px-7 py-3 bg-red-50 rounded-md">
                  <p className="text-sm text-red-800">
                    Are you sure you want to delete <strong>{selectedStudent.displayName}</strong>?
                  </p>
                  <p className="text-sm text-red-600 mt-2">
                    This action cannot be undone. The student account will be permanently removed from the system.
                  </p>
                </div>
              </div>
              <div className="mt-4 px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={confirmDelete}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={closeModal}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentManagement;