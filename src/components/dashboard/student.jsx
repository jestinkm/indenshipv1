import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AcademicCapIcon,
  ArrowRightOnRectangleIcon,
  BookOpenIcon,
  CalendarIcon,
  UserCircleIcon,
  CogIcon,
  ChartBarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import StudentNavigation from '../student/studentnavigation';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [activeSection, setActiveSection] = useState('welcome');
  const [stats, setStats] = useState({
    courses: 0,
    assignments: 0,
    completed: 0,
    pending: 0
  });

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData || userData.role !== 'student') {
      navigate('/');
      return;
    }
    setUser(userData);
    
    // Mock stats - in real app, fetch from database
    setStats({
      courses: 5,
      assignments: 12,
      completed: 8,
      pending: 4
    });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const menuItems = [
    {
      id: 'welcome',
      name: 'Dashboard',
      icon: ChartBarIcon,
      description: 'Overview of your academic progress'
    },
    {
      id: 'courses',
      name: 'My Courses',
      icon: BookOpenIcon,
      description: 'View and manage your enrolled courses'
    },
    {
      id: 'assignments',
      name: 'Assignments',
      icon: CalendarIcon,
      description: 'Track your assignments and deadlines'
    },
    {
      id: 'schedule',
      name: 'Schedule',
      icon: ClockIcon,
      description: 'View your class schedule'
    },
    {
      id: 'profile',
      name: 'Profile',
      icon: UserCircleIcon,
      description: 'Manage your personal information'
    },
    {
      id: 'settings',
      name: 'Settings',
      icon: CogIcon,
      description: 'Configure your account preferences'
    }
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'welcome':
        return (
          <div className="space-y-6">
            {/* Welcome Section */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-8 text-white mb-8">
              <h2 className="text-3xl font-bold mb-2">Welcome to Student Portal</h2>
              <p className="text-indigo-100 text-lg">Hello, {user?.displayName}!</p>
              <p className="text-indigo-200 mt-2">Use the navigation menu to access different sections of your student dashboard.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-blue-500">
                <div className="flex items-center">
                  <div className="p-3 bg-blue-100 rounded-full">
                    <BookOpenIcon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Courses</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.courses}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-green-500">
                <div className="flex items-center">
                  <div className="p-3 bg-green-100 rounded-full">
                    <CheckCircleIcon className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Completed</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.completed}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-yellow-500">
                <div className="flex items-center">
                  <div className="p-3 bg-yellow-100 rounded-full">
                    <CalendarIcon className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pending</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6 border-l-4 border-purple-500">
                <div className="flex items-center">
                  <div className="p-3 bg-purple-100 rounded-full">
                    <ChartBarIcon className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Assignments</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.assignments}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                <div className="flex items-center p-3 bg-green-50 rounded-lg">
                  <CheckCircleIcon className="h-5 w-5 text-green-600 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Assignment submitted: Math Homework</p>
                    <p className="text-xs text-gray-500">2 hours ago</p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-blue-50 rounded-lg">
                  <BookOpenIcon className="h-5 w-5 text-blue-600 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Enrolled in: Physics 101</p>
                    <p className="text-xs text-gray-500">Yesterday</p>
                  </div>
                </div>
                <div className="flex items-center p-3 bg-yellow-50 rounded-lg">
                  <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mr-3" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Assignment due: English Essay</p>
                    <p className="text-xs text-gray-500">Tomorrow</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'courses':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">My Courses</h2>
              <p className="text-gray-600 mb-6">View and manage your enrolled courses</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { name: 'Mathematics 101', instructor: 'Dr. Smith', progress: 75, grade: 'A' },
                  { name: 'Physics 201', instructor: 'Prof. Johnson', progress: 60, grade: 'B+' },
                  { name: 'English Literature', instructor: 'Ms. Davis', progress: 90, grade: 'A-' },
                  { name: 'Chemistry Lab', instructor: 'Dr. Brown', progress: 45, grade: 'C' },
                  { name: 'Computer Science', instructor: 'Mr. Wilson', progress: 85, grade: 'B' },
                  { name: 'History 101', instructor: 'Dr. Taylor', progress: 95, grade: 'A' }
                ].map((course, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-semibold text-gray-900">{course.name}</h3>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        course.grade.includes('A') ? 'bg-green-100 text-green-800' :
                        course.grade.includes('B') ? 'bg-blue-100 text-blue-800' :
                        course.grade.includes('C') ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {course.grade}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">Instructor: {course.instructor}</p>
                    
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{course.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            course.progress >= 80 ? 'bg-green-500' :
                            course.progress >= 60 ? 'bg-blue-500' :
                            course.progress >= 40 ? 'bg-yellow-500' :
                            'bg-red-500'
                          }`}
                          style={{ width: `${course.progress}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    <button className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 transition-colors">
                      View Course Details
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'assignments':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Assignments</h2>
              <p className="text-gray-600 mb-6">Track your assignments and deadlines</p>
              
              <div className="space-y-4">
                {[
                  { title: 'Math Homework - Chapter 5', course: 'Mathematics 101', dueDate: '2024-04-05', status: 'completed', grade: 'A' },
                  { title: 'Physics Lab Report', course: 'Physics 201', dueDate: '2024-04-07', status: 'pending', grade: null },
                  { title: 'English Essay - Shakespeare', course: 'English Literature', dueDate: '2024-04-08', status: 'in-progress', grade: null },
                  { title: 'Chemistry Quiz', course: 'Chemistry Lab', dueDate: '2024-04-10', status: 'pending', grade: null },
                  { title: 'Computer Science Project', course: 'Computer Science', dueDate: '2024-04-12', status: 'pending', grade: null }
                ].map((assignment, index) => (
                  <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900">{assignment.title}</h4>
                        <p className="text-sm text-gray-600">Course: {assignment.course}</p>
                        <div className="flex items-center mt-2">
                          <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-sm text-gray-500">Due: {assignment.dueDate}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end ml-4">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full mb-2 ${
                          assignment.status === 'completed' ? 'bg-green-100 text-green-800' :
                          assignment.status === 'in-progress' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {assignment.status === 'completed' ? 'Completed' :
                           assignment.status === 'in-progress' ? 'In Progress' :
                           'Pending'}
                        </span>
                        {assignment.grade && (
                          <span className="text-sm font-medium text-gray-900">Grade: {assignment.grade}</span>
                        )}
                        <button className="bg-indigo-600 text-white px-3 py-1 rounded text-sm hover:bg-indigo-700 transition-colors">
                          View Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'schedule':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Schedule</h2>
              <p className="text-gray-600 mb-6">View your class schedule</p>
              
              <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, index) => (
                  <div key={index} className="text-center">
                    <h3 className="font-semibold text-gray-900 mb-4 pb-2 border-b">{day}</h3>
                    <div className="space-y-2">
                      {index < 5 ? [
                        { time: '9:00 AM', subject: 'Mathematics 101', room: 'Room 201' },
                        { time: '10:00 AM', subject: 'Physics 201', room: 'Lab 305' },
                        { time: '11:00 AM', subject: 'English Literature', room: 'Room 102' },
                        { time: '2:00 PM', subject: 'Chemistry Lab', room: 'Lab 201' }
                      ].map((classItem, classIndex) => (
                        <div key={classIndex} className="bg-gray-50 rounded p-2 text-sm hover:bg-indigo-50 cursor-pointer">
                          <p className="font-medium text-gray-900">{classItem.time}</p>
                          <p className="text-gray-600">{classItem.subject}</p>
                          <p className="text-xs text-gray-500">{classItem.room}</p>
                        </div>
                      )) : (
                        <div className="text-gray-400 text-sm py-4">
                          Weekend
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'profile':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Profile</h2>
              <div className="flex items-center mb-6">
                <div className="h-20 w-20 rounded-full bg-indigo-100 flex items-center justify-center">
                  <UserCircleIcon className="h-12 w-12 text-indigo-600" />
                </div>
                <div className="ml-6">
                  <h3 className="text-xl font-semibold text-gray-900">{user?.displayName}</h3>
                  <p className="text-gray-600">{user?.email}</p>
                  <p className="text-sm text-gray-500">Student ID: {user?.uid || 'STU001'}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Personal Information</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm text-gray-500">Full Name:</span>
                      <p className="text-gray-900">{user?.displayName || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Email:</span>
                      <p className="text-gray-900">{user?.email || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Grade:</span>
                      <p className="text-gray-900">{user?.grade || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Section:</span>
                      <p className="text-gray-900">{user?.section || 'N/A'}</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Academic Information</h4>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm text-gray-500">Roll Number:</span>
                      <p className="text-gray-900">{user?.rollNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Enrollment Date:</span>
                      <p className="text-gray-900">{user?.signupDate ? new Date(user.signupDate).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Status:</span>
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Active</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                <button className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition-colors">
                  Edit Profile
                </button>
              </div>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Settings</h2>
              <p className="text-gray-600 mb-6">Configure your account preferences</p>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Notification Preferences</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span className="text-gray-700">Email notifications for assignments</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span className="text-gray-700">Email notifications for grades</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span className="text-gray-700">Email notifications for schedule changes</span>
                    </label>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Privacy Settings</h3>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span className="text-gray-700">Show profile to other students</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span className="text-gray-700">Show academic progress</span>
                    </label>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Account Settings</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                        <option>English</option>
                        <option>Spanish</option>
                        <option>French</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Time Zone</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                        <option>UTC-05:00 (Eastern Time)</option>
                        <option>UTC-06:00 (Central Time)</option>
                        <option>UTC-07:00 (Mountain Time)</option>
                        <option>UTC-08:00 (Pacific Time)</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6">
                  <button className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition-colors">
                    Save Settings
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <AcademicCapIcon className="h-8 w-8 text-indigo-600" />
              <h1 className="ml-3 text-xl font-semibold text-gray-900">Student Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <p className="font-medium text-gray-900">{user.displayName}</p>
                <p className="text-gray-500">{user.email}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
                <span className="text-indigo-600 font-medium">{user.displayName ? user.displayName.charAt(0) : 'S'}</span>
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Navigation</h3>
              <nav className="space-y-2">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-start p-3 rounded-lg transition-colors ${
                      activeSection === item.id
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <item.icon className="h-5 w-5 mr-3 flex-shrink-0" />
                    <div className="text-left">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-xs text-gray-500">{item.description}</p>
                    </div>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
