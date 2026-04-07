import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  HomeIcon,
  UserGroupIcon,
  AcademicCapIcon,
  BookOpenIcon,
  CalendarIcon,
  CogIcon,
  UsersIcon,
  ArrowRightOnRectangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  PlusIcon,
  ClockIcon,
  UserGroupIcon as UserGroupIconOutline,
  BellIcon
} from '@heroicons/react/24/outline';
import userService from '../../services/userService';
import approvalService from '../../services/approvalService';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalCourses: 0,
    totalClasses: 0
  });
  const [pendingRequests, setPendingRequests] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false); // eslint-disable-line no-unused-vars
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData || userData.role !== 'admin') {
      navigate('/');
      return;
    }
    setUser(userData);
    fetchStats();
    fetchPendingRequests();
    fetchAdmins();
  }, [navigate]);

  const fetchStats = async () => {
    try {
      const [students, teachers] = await Promise.all([
        userService.getUsersByRole('student'),
        userService.getUsersByRole('teacher')
      ]);
      
      setStats({
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalCourses: 12, // Mock data
        totalClasses: 8    // Mock data
      });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const fetchPendingRequests = async () => {
    try {
      const requests = await approvalService.getAllRequestsForAdmin();
      setPendingRequests(requests);
    } catch (error) {
      console.error('Failed to fetch pending requests:', error);
    }
  };

  const fetchAdmins = async () => {
    try {
      const adminUsers = await userService.getUsersByRole('admin');
      setAdmins(adminUsers);
    } catch (error) {
      console.error('Failed to fetch admins:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleMenuClick = (itemName) => {
    switch(itemName) {
      case 'Dashboard':
        setCurrentView('dashboard');
        break;
      case 'Add Admin':
        navigate('/add-admin');
        break;
      case 'Manage Admins':
        setCurrentView('manage-admins');
        break;
      case 'Student Approval Request':
        navigate('/approval-management');
        break;
      case 'Students':
        navigate('/student-management');
        break;
      case 'Teachers':
        navigate('/staff-management');
        break;
      case 'Courses':
        setCurrentView('courses');
        break;
      case 'Classes':
        setCurrentView('classes');
        break;
      case 'Settings':
        setCurrentView('settings');
        break;
      default:
        setCurrentView('dashboard');
    }
  };

  const handleAddAdmin = () => {
    setShowAddModal(true);
  };

  const handleManageAdmins = () => {
    setCurrentView('manage-admins');
  };

  const handleDeleteAdmin = (admin) => {
    setAdminToDelete(admin);
    setShowDeleteModal(true);
  };

  const confirmDeleteAdmin = async () => {
    if (!adminToDelete) return;
    
    try {
      await userService.deleteUser(adminToDelete.id);
      setAdmins(admins.filter(admin => admin.id !== adminToDelete.id));
      setShowDeleteModal(false);
      setAdminToDelete(null);
      alert('Admin user deleted successfully!');
    } catch (error) {
      alert(`Error deleting admin: ${error.message}`);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setAdminToDelete(null);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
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
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-gray-800 min-h-screen">
          <div className="p-4">
            <nav className="space-y-2">
              {[
                { name: 'Dashboard', icon: HomeIcon },
                { name: 'Add Admin', icon: PlusIcon },
                { name: 'Manage Admins', icon: UserGroupIcon },
                { name: 'Student Approval Request', icon: BellIcon },
                { name: 'Students', icon: UsersIcon },
                { name: 'Teachers', icon: AcademicCapIcon },
                { name: 'Courses', icon: BookOpenIcon },
                { name: 'Classes', icon: CalendarIcon },
                { name: 'Settings', icon: CogIcon }
              ].map((item) => (
                <button
                  key={item.name}
                  onClick={() => handleMenuClick(item.name)}
                  className={`w-full flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentView === item.name ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  <item.icon className="h-5 w-5 mr-3" />
                  {item.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Main Content */}
        <main className="flex-1">
          {currentView === 'dashboard' ? (
            <>
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <UsersIcon className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Total Students</dt>
                          <dd className="text-lg font-semibold text-gray-900">{stats.totalStudents}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <AcademicCapIcon className="h-6 w-6 text-green-600" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Total Teachers</dt>
                          <dd className="text-lg font-semibold text-gray-900">{stats.totalTeachers}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <BookOpenIcon className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Total Courses</dt>
                          <dd className="text-lg font-semibold text-gray-900">{stats.totalCourses}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                  <div className="p-5">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <CalendarIcon className="h-6 w-6 text-orange-600" />
                      </div>
                      <div className="ml-5 w-0 flex-1">
                        <dl>
                          <dt className="text-sm font-medium text-gray-500 truncate">Total Classes</dt>
                          <dd className="text-lg font-semibold text-gray-900">{stats.totalClasses}</dd>
                        </dl>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pending Requests Section */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Pending Approval Requests</h3>
                  {pendingRequests.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <ClockIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-lg font-medium">No pending requests</p>
                      <p className="text-sm">New sign-up requests will appear here</p>
                    </div>
                  ) : (
                    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Name
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Email
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Role
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Date
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Actions
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {pendingRequests.map((request) => (
                            <tr key={request.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                {request.displayName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {request.email}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                  request.role === 'student' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                                }`}>
                                  {request.role}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {new Date(request.requestedAt).toLocaleDateString()}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                <div className="flex space-x-2">
                                  <button
                                    onClick={() => console.log('Approve request:', request.id)}
                                    className="text-green-600 hover:text-green-900 font-medium"
                                  >
                                    <CheckCircleIcon className="h-4 w-4 inline mr-1" />
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => console.log('Reject request:', request.id)}
                                    className="text-red-600 hover:text-red-900 font-medium ml-2"
                                  >
                                    <XCircleIcon className="h-4 w-4 inline mr-1" />
                                    Reject
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Admin Management Section */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Admin Management</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="text-sm font-medium text-blue-900 mb-2">Quick Actions</h4>
                      <div className="space-y-2">
                        <button
                          onClick={handleAddAdmin}
                          className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <UserGroupIconOutline className="h-4 w-4 mr-2" />
                          Add New Admin
                        </button>
                        <button 
                          onClick={handleManageAdmins}
                          className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                        >
                          <UsersIcon className="h-4 w-4 mr-2" />
                          Manage Users
                        </button>
                      </div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="text-sm font-medium text-green-900 mb-2">System Overview</h4>
                      <div className="space-y-2 text-sm text-green-700">
                        <p>• Default Admin: admin@signup-45375.com</p>
                        <p>• Total Users: {stats.totalStudents + stats.totalTeachers}</p>
                        <p>• System Status: Active</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : currentView === 'manage-admins' ? (
            /* Manage Admins Section */
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">Manage Admin Users</h3>
                  <button
                    onClick={handleAddAdmin}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    <UserGroupIconOutline className="h-4 w-4 mr-2" />
                    Add New Admin
                  </button>
                </div>
                
                {admins.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium">No admin users found</p>
                    <p className="text-sm">Admin users will appear here once created</p>
                  </div>
                ) : (
                  <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Name
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Email
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Created
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {admins.map((admin) => (
                          <tr key={admin.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {admin.displayName}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {admin.email}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                                Admin
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(admin.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex space-x-2">
                                <button
                                  className="text-red-600 hover:text-red-900 font-medium"
                                  onClick={() => handleDeleteAdmin(admin)}
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : currentView === 'courses' ? (
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Courses Management</h3>
                <div className="text-center py-8 text-gray-500">
                  <BookOpenIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium">Courses Management</p>
                  <p className="text-sm">Course management features coming soon...</p>
                </div>
              </div>
            </div>
          ) : currentView === 'classes' ? (
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Classes Management</h3>
                <div className="text-center py-8 text-gray-500">
                  <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium">Classes Management</p>
                  <p className="text-sm">Class management features coming soon...</p>
                </div>
              </div>
            </div>
          ) : currentView === 'settings' ? (
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">System Settings</h3>
                <div className="text-center py-8 text-gray-500">
                  <CogIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium">System Settings</p>
                  <p className="text-sm">Settings management features coming soon...</p>
                </div>
              </div>
            </div>
          ) : null}
        </main>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && adminToDelete && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <UsersIcon className="h-6 w-6 text-red-600" />
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">Delete Admin User</h3>
              <div className="mt-2 px-7 py-3 bg-red-50 rounded-md">
                <p className="text-sm text-red-800">
                  Are you sure you want to delete <strong>{adminToDelete.name}</strong>?
                </p>
                <p className="text-sm text-red-600 mt-2">
                  This action cannot be undone. The admin user will be permanently removed from the system.
                </p>
              </div>
            </div>
            <div className="mt-4 px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={confirmDeleteAdmin}
              >
                Delete
              </button>
              <button
                type="button"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={cancelDelete}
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

export default AdminDashboard;
