import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UserGroupIcon, 
  BellIcon,
  ArrowLeftIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  EyeIcon,
  TrashIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import userService from '../../services/userService';
import EmailStatusButton from '../EmailStatusButton';

const ApprovalManagement = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAllRequests, setShowAllRequests] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [allRequests, setAllRequests] = useState([]);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData || userData.role !== 'admin') {
      navigate('/');
      return;
    }
    setUser(userData);
    fetchPendingRequests();
  }, [navigate]);

  const fetchPendingRequests = async () => {
    try {
      console.log('🔍 Fetching all approval requests...');
      setLoading(true);
      
      // Fetch both pending and rejected requests to show all teacher records
      const allRequests = await userService.getAllApprovalRequests();
      console.log('🔥 All requests loaded:', allRequests.length);
      setAllRequests(allRequests);
      
      // Filter based on toggle
      const requestsToShow = showAllRequests ? allRequests : allRequests.filter(request => request.status === 'pending');
      setPendingRequests(requestsToShow);
      setLoading(false);
    } catch (error) {
      console.error('❌ Failed to fetch approval requests:', error);
      setPendingRequests([]);
      setAllRequests([]);
      setLoading(false);
    }
  };

  const toggleShowAllRequests = () => {
    const newShowAll = !showAllRequests;
    setShowAllRequests(newShowAll);
    
    // Update displayed requests based on toggle
    const requestsToShow = newShowAll ? allRequests : allRequests.filter(request => request.status === 'pending');
    setPendingRequests(requestsToShow);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const filteredRequests = pendingRequests.filter(request =>
    request.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    request.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleViewDetails = (request) => {
    setSelectedRequest(request);
    setShowDetailsModal(true);
  };

  const handleApprove = async (request) => {
    try {
      console.log('✅ Approving student request:', request.displayName);
      
      // First send approval email
      console.log(`📧 Sending approval email to: ${request.email}`);
      const emailResponse = await fetch('http://localhost:5001/send-approval-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: request.email,
          studentName: request.displayName,
          approvedBy: JSON.parse(localStorage.getItem('user')).displayName,
          loginUrl: window.location.origin
        }),
      });

      const emailResult = await emailResponse.json();
      console.log(`📊 Email API Response:`, emailResult);

      // Log email status to localStorage for dashboard
      const emailLog = {
        timestamp: new Date().toISOString(),
        recipient: request.email,
        subject: 'Account Approved ✅',
        status: emailResult.success ? 'delivered' : 'failed',
        method: emailResult.method || 'unknown',
        messageId: emailResult.emailId || `fallback_${Date.now()}`,
        error: emailResult.error || null,
        note: emailResult.note || null
      };

      // Save to localStorage for email status dashboard
      const existingLogs = JSON.parse(localStorage.getItem('emailLogs') || '[]');
      existingLogs.unshift(emailLog);
      localStorage.setItem('emailLogs', JSON.stringify(existingLogs.slice(0, 100)));
      
      console.log(`📧 Email logged to dashboard:`, emailLog);

      // Then approve the student in database
      await userService.approveStudentRequest(request.id, request.userId);
      
      if (emailResult.success) {
        setSuccessMessage(`Student "${request.displayName}" has been approved and notified via email! 📧`);
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
      } else {
        setSuccessMessage(`Student "${request.displayName}" approved in system, but email failed. Check Email Status Dashboard for details. ⚠️`);
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 5000);
      }
      
      // Refresh the list
      await fetchPendingRequests();
    } catch (error) {
      console.error('Error approving request:', error);
      alert(`Error approving request: ${error.message}`);
    }
  };

  const handleReject = async (request) => {
    try {
      console.log('🚫 Rejecting student request:', request.email);
      const result = await userService.rejectStudentRequest(request.id, request.userId, 'Rejected by admin');
      
      if (result.success) {
        setSuccessMessage(`Request for "${request.displayName}" has been rejected successfully!`);
        setShowSuccessMessage(true);
        setTimeout(() => setShowSuccessMessage(false), 3000);
        
        // Refresh the list
        await fetchPendingRequests();
      } else {
        alert(`Error rejecting request: ${result.message}`);
      }
    } catch (error) {
      console.error('Error rejecting request:', error);
      alert(`Error rejecting request: ${error.message}`);
    }
  };

  const handleDeleteRequest = async (requestId) => {
    try {
      console.log('🗑️ Deleting approval request:', requestId);
      await userService.deleteApprovalRequest(requestId);
      
      setSuccessMessage('Approval request deleted successfully!');
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
      
      // Refresh the list
      await fetchPendingRequests();
    } catch (error) {
      console.error('Error deleting approval request:', error);
      alert(`Error deleting approval request: ${error.message}`);
    }
  };

  const handleDelete = (request) => {
    setSelectedRequest(request);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!selectedRequest) return;
    
    try {
      console.log('🗑️ Deleting user completely:', selectedRequest.email);
      const result = await userService.findAndDeleteUserByEmail(selectedRequest.email);
      
      if (result.requiresManualAuthDeletion) {
        // Show special message for manual Firebase Auth deletion
        setSuccessMessage(`User "${selectedRequest.email}" deleted from Firestore. Please manually delete from Firebase Console: Authentication → Users → Find ${selectedRequest.email} → Delete`);
      } else {
        setSuccessMessage(`User "${selectedRequest.email}" has been completely deleted from Firebase Authentication and Firestore!`);
      }
      
      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 5000); // Longer timeout for manual instructions
      
      // Close modal and refresh
      setShowDeleteModal(false);
      setSelectedRequest(null);
      await fetchPendingRequests();
    } catch (error) {
      console.error('Error deleting user:', error);
      alert(`Error deleting user: ${error.message}`);
    }
  };

  const closeModals = () => {
    setShowDetailsModal(false);
    setShowDeleteModal(false);
    setSelectedRequest(null);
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
              <BellIcon className="h-8 w-8 text-indigo-600" />
              <h1 className="ml-3 text-xl font-semibold text-gray-900">Student Approval Request Management</h1>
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
        {/* Search Bar */}
        <div className="mb-6">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search requests by name or email..."
              value={searchTerm}
              onChange={handleSearch}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <button
            onClick={toggleShowAllRequests}
            className={`ml-3 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              showAllRequests 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {showAllRequests ? 'Show Pending Only' : 'Show All Requests'}
          </button>
        </div>

        {/* Pending Requests List */}
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            <p className="mt-4 text-gray-500">Loading pending requests...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="text-center py-8">
            <BellIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Requests</h3>
            <p className="text-gray-500">
              {searchTerm ? 'No requests match your search criteria.' : 'No pending approval requests at this time.'}
            </p>
          </div>
        ) : (
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student/Teacher Details
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Grade/Section & Department/Position
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Request Date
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
                {filteredRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-indigo-600 font-medium">
                              {request.displayName ? request.displayName.charAt(0) : 'S'}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{request.displayName}</div>
                          <div className="text-sm text-gray-500">{request.email}</div>
                          {request.role === 'teacher' && (
                            <div className="text-xs text-gray-400 mt-1">
                              Qualifications: {request.qualifications || 'N/A'}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {request.role === 'teacher' ? (
                          <>
                            <div className="text-sm text-gray-500">Department: {request.department || 'N/A'}</div>
                            <div className="text-sm text-gray-500">Position: {request.position || 'N/A'}</div>
                          </>
                        ) : (
                          <>
                            <div className="text-sm text-gray-900">Grade {request.grade || 'N/A'}</div>
                            <div className="text-sm text-gray-500">Section {request.section || 'N/A'}</div>
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(request.requestDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        request.status === 'approved' ? 'bg-green-100 text-green-800' :
                        request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {request.status === 'pending' ? 'Pending' :
                         request.status === 'approved' ? 'Approved' :
                         request.status === 'rejected' ? 'Rejected' :
                         request.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleViewDetails(request)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="View Details"
                        >
                          <EyeIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleApprove(request)}
                          className="text-green-600 hover:text-green-900"
                          title="Approve"
                        >
                          <CheckCircleIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleReject(request)}
                          className="text-red-600 hover:text-red-900"
                          title="Reject"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRequest(request.id)}
                          className="text-red-600 hover:text-red-900 mr-2"
                          title="Delete Request Only"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(request)}
                          className="text-orange-600 hover:text-orange-900"
                          title="Delete Completely"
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
      </main>

      {/* Success Message */}
      {showSuccessMessage && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                <CheckCircleIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-2">Success!</h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-600">{successMessage}</p>
              </div>
              <div className="mt-4 px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => setShowSuccessMessage(false)}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-indigo-100 mb-4">
                <EyeIcon className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">Student Request Details</h3>
            </div>
            <div className="mt-4 px-7 py-3">
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Name:</span>
                  <span className="text-sm text-gray-900">{selectedRequest.displayName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Email:</span>
                  <span className="text-sm text-gray-900">{selectedRequest.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Grade:</span>
                  <span className="text-sm text-gray-900">{selectedRequest.grade || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Section:</span>
                  <span className="text-sm text-gray-900">{selectedRequest.section || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Roll Number:</span>
                  <span className="text-sm text-gray-900">{selectedRequest.rollNumber || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Request Date:</span>
                  <span className="text-sm text-gray-900">{new Date(selectedRequest.requestDate).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium text-gray-500">Status:</span>
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                    Pending
                  </span>
                </div>
              </div>
            </div>
            <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={closeModals}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      
      {/* Delete Modal */}
      {showDeleteModal && selectedRequest && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-orange-100 mb-4">
                <TrashIcon className="h-6 w-6 text-orange-600" />
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">Delete User Completely</h3>
              <div className="mt-2 px-7 py-3 bg-orange-50 rounded-md">
                <p className="text-sm text-orange-800">
                  Are you sure you want to completely delete <strong>{selectedRequest.displayName}</strong>?
                </p>
                <p className="text-sm text-orange-600 mt-2">
                  This action cannot be undone. The user will be permanently removed from both Firebase Authentication and Firestore.
                </p>
                <p className="text-sm text-orange-600 mt-2">
                  Email: {selectedRequest.email}
                </p>
              </div>
            </div>
            <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-orange-600 text-base font-medium text-white hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={confirmDelete}
              >
                Delete Completely
              </button>
              <button
                type="button"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={closeModals}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalManagement;
