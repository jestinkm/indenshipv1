import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  UserGroupIcon, 
  ArrowLeftIcon,
  MagnifyingGlassIcon,
  CheckCircleIcon,
  EyeIcon,
  ClockIcon,
  BellIcon,
  PlusIcon,
  AcademicCapIcon,
  ArrowRightOnRectangleIcon,
  BookOpenIcon,
  UsersIcon,
  CalendarIcon,
  CogIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import userService from '../../services/userService';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalClasses: 0,
    upcomingAssignments: 0,
    todaySchedule: 0
  });

  // Student Management State
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [studentSearchTerm, setStudentSearchTerm] = useState('');
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showEditStudentModal, setShowEditStudentModal] = useState(false);
  const [showDeleteStudentModal, setShowDeleteStudentModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentFormData, setStudentFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    grade: '',
    section: '',
    rollNumber: ''
  });
  const [showStudentSuccess, setShowStudentSuccess] = useState(false);
  const [studentSuccessMessage, setStudentSuccessMessage] = useState('');

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData || userData.role !== 'teacher') {
      navigate('/');
      return;
    }
    setUser(userData);
    fetchTeacherStats();
    fetchStudents();
  }, [navigate]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchStudents = async () => {
    try {
      console.log('🔍 Fetching students for teacher...');
      setStudentsLoading(true);
      
      // Direct Firebase query for students
      const q = query(collection(db, 'users'), where('role', '==', 'student'));
      const querySnapshot = await getDocs(q);
      const studentsData = [];
      querySnapshot.forEach((doc) => {
        const studentData = { id: doc.id, ...doc.data() };
        // Add mock performance data for demonstration
        studentData.performance = Math.floor(Math.random() * 30) + 70; // 70-100%
        studentsData.push(studentData);
      });
      
      console.log('🔥 Students loaded:', studentsData.length);
      setStudents(studentsData);
      setStudentsLoading(false);
      
    } catch (error) {
      console.error('❌ Failed to fetch students:', error);
      setStudents([]);
      setStudentsLoading(false);
    }
  };

  const fetchTeacherStats = async () => {
    try {
      // Mock data for demonstration - replace with actual API calls
      setStats({
        totalStudents: students.length,
        totalClasses: 6,
        upcomingAssignments: 12,
        todaySchedule: 5
      });
    } catch (error) {
      console.error('Failed to fetch teacher stats:', error);
    }
  };

  // Student Management Functions
  const filteredStudents = students.filter(student =>
    student.displayName.toLowerCase().includes(studentSearchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(studentSearchTerm.toLowerCase())
  );

  const handleViewStudentDetails = (student) => {
    alert(`Student Details:\n\nName: ${student.displayName}\nEmail: ${student.email}\nGrade: ${student.grade || 'N/A'}\nSection: ${student.section || 'N/A'}\nPerformance: ${student.performance || 75}%`);
  };

  const handleEditStudent = (student) => {
    setSelectedStudent(student);
    setStudentFormData({
      displayName: student.displayName || '',
      email: student.email || '',
      password: '',
      grade: student.grade || '',
      section: student.section || '',
      rollNumber: student.rollNumber || ''
    });
    setShowEditStudentModal(true);
  };

  const handleDeleteStudent = (student) => {
    setSelectedStudent(student);
    setShowDeleteStudentModal(true);
  };

  const handleAddStudent = () => { // eslint-disable-line no-unused-vars
    console.log('Add student clicked');
    // This would open a modal to add a new student
  };

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validate form data
      if (!studentFormData.displayName || !studentFormData.email || (!studentFormData.password && showAddStudentModal) || !studentFormData.grade || !studentFormData.section || !studentFormData.rollNumber) {
        setStudentSuccessMessage('Please fill in all required fields.');
        setShowStudentSuccess(true);
        setTimeout(() => setShowStudentSuccess(false), 3000);
        return;
      }
      
      if (showEditStudentModal && selectedStudent) {
        // Update existing student
        const updateData = {
          displayName: studentFormData.displayName,
          email: studentFormData.email,
          grade: studentFormData.grade || 'Not assigned',
          section: studentFormData.section || 'Not assigned',
          rollNumber: studentFormData.rollNumber || 'Not assigned'
        };
        await userService.updateUser(selectedStudent.id, updateData);
        setStudentSuccessMessage('Student updated successfully!');
        setShowStudentSuccess(true);
        setTimeout(() => setShowStudentSuccess(false), 3000);
      } else {
        // Add new student
        console.log('🚀 Adding student:', studentFormData);
        const studentData = {
          ...studentFormData,
          role: 'student'  // Explicitly set role to student
        };
        await userService.createUser(studentData);
        console.log('✅ Student added to Firebase successfully!');
        setStudentSuccessMessage('Student added successfully! The student can now login with their email and password.');
        setShowStudentSuccess(true);
        setTimeout(() => setShowStudentSuccess(false), 3000);
      }
      
      // Reset form and close modal
      setStudentFormData({
        displayName: '',
        email: '',
        password: '',
        grade: '',
        section: '',
        rollNumber: ''
      });
      setShowAddStudentModal(false);
      setShowEditStudentModal(false);
      setSelectedStudent(null);
      
      // Refresh data
      await fetchStudents();
      await fetchTeacherStats();
    } catch (error) {
      console.error('Error in student submit:', error);
      
      // Handle specific error messages
      if (error.message && error.message.includes('email-already-in-use')) {
        setStudentSuccessMessage('Error: An account with this email already exists. Please use a different email address.');
        setShowStudentSuccess(true);
        setTimeout(() => setShowStudentSuccess(false), 3000);
      } else if (error.message && error.message.includes('email already exists')) {
        setStudentSuccessMessage('Error: An account with this email already exists. Please use a different email address.');
        setShowStudentSuccess(true);
        setTimeout(() => setShowStudentSuccess(false), 3000);
      } else if (error.message && error.message.includes('already in use')) {
        setStudentSuccessMessage('Error: This email address is already in use. Please use a different email address.');
        setShowStudentSuccess(true);
        setTimeout(() => setShowStudentSuccess(false), 3000);
      } else {
        setStudentSuccessMessage(`Error: ${error.message || 'Failed to save student. Please try again.'}`);
        setShowStudentSuccess(true);
        setTimeout(() => setShowStudentSuccess(false), 3000);
      }
    }
  };

  const confirmDeleteStudent = async () => {
    if (!selectedStudent) return;
    
    try {
      await userService.deleteUser(selectedStudent.id);
      setStudents(students.filter(student => student.id !== selectedStudent.id));
      setShowDeleteStudentModal(false);
      setSelectedStudent(null);
      setStudentSuccessMessage(`Student "${selectedStudent.displayName}" has been successfully deleted!`);
      setShowStudentSuccess(true);
      setTimeout(() => setShowStudentSuccess(false), 3000);
      await fetchTeacherStats();
    } catch (error) {
      alert(`Error deleting student: ${error.message}`);
    }
  };

  const closeStudentModal = () => {
    setShowAddStudentModal(false);
    setShowEditStudentModal(false);
    setShowDeleteStudentModal(false);
    setSelectedStudent(null);
    setStudentFormData({
      displayName: '',
      email: '',
      password: '',
      grade: '',
      section: '',
      rollNumber: ''
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleNavigation = (view) => {
    setCurrentView(view.toLowerCase());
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
              <h1 className="ml-3 text-xl font-semibold text-gray-900">Teacher Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm">
                <p className="font-medium text-gray-900">{user.displayName}</p>
                <p className="text-gray-500">{user.email}</p>
              </div>
              <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
                <span className="text-indigo-600 font-medium">{user.displayName ? user.displayName.charAt(0) : 'T'}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-500 hover:text-gray-700"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5 rotate-180" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Sidebar Navigation */}
        <div className="flex">
          <div className="w-64 bg-gray-800 min-h-screen">
            <div className="p-4">
              <nav className="space-y-2">
                {[
                  { name: 'Dashboard', icon: AcademicCapIcon },
                  { name: 'My Classes', icon: BookOpenIcon },
                  { name: 'Students', icon: UsersIcon },
                  { name: 'Schedule', icon: CalendarIcon },
                  { name: 'Profile', icon: UserGroupIcon },
                  { name: 'Settings', icon: CogIcon }
                ].map((item) => (
                  <button
                    key={item.name}
                    onClick={() => handleNavigation(item.name)}
                    className={`w-full flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      currentView === item.name.toLowerCase()
                        ? 'bg-indigo-600 text-white'
                        : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                    }`}
                  >
                    <item.icon className="h-5 w-5 mr-3" />
                    {item.name}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1">
            <div className="p-8">
              {/* Welcome Section */}
              <div className="text-center mb-8">
                <AcademicCapIcon className="h-16 w-16 text-indigo-600 mx-auto mb-4" />
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">Welcome to Teacher Portal</h2>
                <p className="text-gray-600 mb-8">Use the navigation menu to access different sections of your teacher dashboard.</p>
              </div>

              {/* Dashboard Content Based on Current View */}
              {currentView === 'dashboard' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
                  {/* My Classes Card */}
                  <div className="bg-white p-6 rounded-lg shadow">
                    <BookOpenIcon className="h-8 w-8 text-blue-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">My Classes</h3>
                    <p className="text-gray-600 mb-4">Manage your classes and students</p>
                    <div className="text-3xl font-bold text-blue-600">{stats.totalClasses}</div>
                    <p className="text-sm text-gray-500">Total Classes</p>
                  </div>

                  {/* Students Card */}
                  <div className="bg-white p-6 rounded-lg shadow">
                    <UsersIcon className="h-8 w-8 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Students</h3>
                    <p className="text-gray-600 mb-4">View and manage your students</p>
                    <div className="text-3xl font-bold text-green-600">{stats.totalStudents}</div>
                    <p className="text-sm text-gray-500">Total Students</p>
                  </div>

                  {/* Schedule Card */}
                  <div className="bg-white p-6 rounded-lg shadow">
                    <CalendarIcon className="h-8 w-8 text-purple-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Schedule</h3>
                    <p className="text-gray-600 mb-4">View your teaching schedule</p>
                    <div className="text-3xl font-bold text-purple-600">{stats.todaySchedule}</div>
                    <p className="text-sm text-gray-500">Classes Today</p>
                  </div>

                  {/* Assignments Card */}
                  <div className="bg-white p-6 rounded-lg shadow">
                    <ClockIcon className="h-8 w-8 text-orange-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Assignments</h3>
                    <p className="text-gray-600 mb-4">Track your assignments and deadlines</p>
                    <div className="text-3xl font-bold text-orange-600">{stats.upcomingAssignments}</div>
                    <p className="text-sm text-gray-500">Upcoming</p>
                  </div>
                </div>
              )}

              {/* My Classes View */}
              {currentView === 'my classes' && (
                <div className="bg-white rounded-lg shadow">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">My Classes</h3>
                    <p className="text-gray-600 mb-4">Manage your classes and students</p>
                  </div>
                  <div className="p-6">
                    <div className="text-center text-gray-500">
                      <BookOpenIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Class Management</h3>
                      <p className="text-gray-600 mb-4">Class management features coming soon...</p>
                      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300">
                          <h4 className="font-medium text-gray-900 mb-2">Create New Class</h4>
                          <p className="text-sm text-gray-600 mb-4">Set up a new class with students</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300">
                          <h4 className="font-medium text-gray-900 mb-2">View Assignments</h4>
                          <p className="text-sm text-gray-600 mb-4">Manage assignments for your classes</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300">
                          <h4 className="font-medium text-gray-900 mb-2">Class Analytics</h4>
                          <p className="text-sm text-gray-600 mb-4">Track class performance and engagement</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Students View */}
              {currentView === 'students' && (
                <div className="bg-white rounded-lg shadow">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">Students</h3>
                        <p className="text-gray-600">View and manage your students</p>
                      </div>
                      <button
                        onClick={() => setShowAddStudentModal(true)}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      >
                        <PlusIcon className="h-4 w-4 mr-2" />
                        Add Student
                      </button>
                    </div>
                  </div>
                  <div className="p-6">
                    {/* Search Bar */}
                    <div className="mb-6">
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                          type="text"
                          placeholder="Search students by name or email..."
                          value={studentSearchTerm}
                          onChange={(e) => setStudentSearchTerm(e.target.value)}
                          className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                      </div>
                    </div>

                    {/* Student List */}
                    {studentsLoading ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                        <p className="mt-4 text-gray-500">Loading students...</p>
                      </div>
                    ) : filteredStudents.length === 0 ? (
                      <div className="text-center py-8">
                        <UsersIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No students found</h3>
                        <p className="text-gray-500">
                          {studentSearchTerm ? 'No students match your search criteria.' : 'No students available.'}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-white shadow overflow-hidden sm:rounded-md">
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
                                Grade
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Section
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Performance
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
                                  <div className="flex items-center">
                                    <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                                      <div 
                                        className="bg-green-600 h-2 rounded-full" 
                                        style={{ width: `${student.performance || 75}%` }}
                                      ></div>
                                    </div>
                                    <span className="text-xs text-gray-600">{student.performance || 75}%</span>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                  <div className="flex space-x-2">
                                    <button
                                      onClick={() => handleViewStudentDetails(student)}
                                      className="text-indigo-600 hover:text-indigo-900"
                                      title="View Details"
                                    >
                                      <EyeIcon className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => handleEditStudent(student)}
                                      className="text-yellow-600 hover:text-yellow-900"
                                      title="Edit Student"
                                    >
                                      <PencilIcon className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteStudent(student)}
                                      className="text-red-600 hover:text-red-900"
                                      title="Remove Student"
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
                  </div>
                </div>
              )}

              {/* Student Analytics View */}
              {currentView === 'student analytics' && (
                <div className="bg-white rounded-lg shadow">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Analytics</h3>
                    <p className="text-gray-600 mb-4">Track student performance and progress</p>
                  </div>
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                      <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 bg-blue-100 rounded-md p-3">
                            <UsersIcon className="h-6 w-6 text-blue-600" />
                          </div>
                          <div className="ml-5 w-0 flex-1">
                            <dl>
                              <dt className="text-sm font-medium text-gray-500 truncate">Total Students</dt>
                              <dd className="text-lg font-semibold text-gray-900">{students.length}</dd>
                            </dl>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 bg-green-100 rounded-md p-3">
                            <CheckCircleIcon className="h-6 w-6 text-green-600" />
                          </div>
                          <div className="ml-5 w-0 flex-1">
                            <dl>
                              <dt className="text-sm font-medium text-gray-500 truncate">Average Performance</dt>
                              <dd className="text-lg font-semibold text-gray-900">82%</dd>
                            </dl>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 bg-yellow-100 rounded-md p-3">
                            <ClockIcon className="h-6 w-6 text-yellow-600" />
                          </div>
                          <div className="ml-5 w-0 flex-1">
                            <dl>
                              <dt className="text-sm font-medium text-gray-500 truncate">Attendance Rate</dt>
                              <dd className="text-lg font-semibold text-gray-900">94%</dd>
                            </dl>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 bg-purple-100 rounded-md p-3">
                            <BookOpenIcon className="h-6 w-6 text-purple-600" />
                          </div>
                          <div className="ml-5 w-0 flex-1">
                            <dl>
                              <dt className="text-sm font-medium text-gray-500 truncate">Assignments Completed</dt>
                              <dd className="text-lg font-semibold text-gray-900">156</dd>
                            </dl>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Performance Chart */}
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                      <h4 className="text-lg font-medium text-gray-900 mb-4">Student Performance Overview</h4>
                      <div className="space-y-4">
                        {students.slice(0, 5).map((student) => (
                          <div key={student.id} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center">
                                <span className="text-indigo-600 font-medium text-xs">
                                  {student.displayName ? student.displayName.charAt(0) : 'S'}
                                </span>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-gray-900">{student.displayName}</p>
                                <p className="text-xs text-gray-500">{student.grade} - {student.section}</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <div className="flex-1 bg-gray-200 rounded-full h-2 w-32">
                                <div 
                                  className="bg-indigo-600 h-2 rounded-full" 
                                  style={{ width: `${student.performance || 75}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-gray-600">{student.performance || 75}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Schedule View */}
              {currentView === 'schedule' && (
                <div className="bg-white rounded-lg shadow">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Schedule</h3>
                    <p className="text-gray-600 mb-4">View your teaching schedule</p>
                  </div>
                  <div className="p-6">
                    <div className="text-center text-gray-500">
                      <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Teaching Schedule</h3>
                      <p className="text-gray-600 mb-4">Schedule management features coming soon...</p>
                      <div className="mt-6">
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                          <h4 className="font-medium text-gray-900 mb-4">Today's Schedule</h4>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                              <div>
                                <p className="font-medium text-blue-900">Mathematics - Grade 10A</p>
                                <p className="text-sm text-blue-600">8:00 AM - 9:30 AM</p>
                              </div>
                              <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded">In Progress</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                              <div>
                                <p className="font-medium text-green-900">Physics - Grade 11B</p>
                                <p className="text-sm text-green-600">10:00 AM - 11:00 AM</p>
                              </div>
                              <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">Completed</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-purple-50 rounded">
                              <div>
                                <p className="font-medium text-purple-900">Chemistry - Grade 9C</p>
                                <p className="text-sm text-purple-600">11:30 AM - 12:30 PM</p>
                              </div>
                              <span className="text-xs bg-purple-600 text-white px-2 py-1 rounded">Upcoming</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Profile View */}
              {currentView === 'profile' && (
                <div className="bg-white rounded-lg shadow">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Profile</h3>
                    <p className="text-gray-600 mb-4">Manage your teacher profile</p>
                  </div>
                  <div className="p-6">
                    <div className="text-center">
                      <UserGroupIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Teacher Profile</h3>
                      <p className="text-gray-600 mb-4">Profile management features coming soon...</p>
                      <div className="mt-6 max-w-md mx-auto">
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                          <div className="flex items-center space-x-4 mb-4">
                            <div className="h-16 w-16 rounded-full bg-indigo-100 flex items-center justify-center">
                              <span className="text-indigo-600 font-medium text-2xl">{user.displayName ? user.displayName.charAt(0) : 'T'}</span>
                            </div>
                            <div>
                              <h4 className="text-lg font-medium text-gray-900">{user.displayName}</h4>
                              <p className="text-sm text-gray-600">{user.email}</p>
                              <p className="text-sm text-gray-500">Teacher</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <h4 className="font-medium text-gray-900">Contact Information</h4>
                              <p className="text-sm text-gray-600">test1@gmail.com</p>
                              <p className="text-sm text-gray-500">+1 (555) 123-4567</p>
                            </div>
                            <div className="space-y-2">
                              <h4 className="font-medium text-gray-900">Department</h4>
                              <p className="text-sm text-gray-600">Computer Science</p>
                              <p className="text-sm text-gray-500">Senior Teacher</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Settings View */}
              {currentView === 'settings' && (
                <div className="bg-white rounded-lg shadow">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Settings</h3>
                    <p className="text-gray-600 mb-4">Manage your account settings</p>
                  </div>
                  <div className="p-6">
                    <div className="text-center">
                      <CogIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">Settings</h3>
                      <p className="text-gray-600 mb-4">Settings management features coming soon...</p>
                      <div className="mt-6 max-w-md mx-auto">
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                          <div className="space-y-4">
                            <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded cursor-pointer">
                              <div>
                                <h4 className="font-medium text-gray-900">Email Notifications</h4>
                                <p className="text-sm text-gray-600">Receive email updates</p>
                              </div>
                              <div className="relative inline-block w-10 h-6 bg-gray-200 rounded-full">
                                <div className="absolute top-1 left-1 w-4 h-4 bg-indigo-600 rounded-full"></div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded cursor-pointer">
                              <div>
                                <h4 className="font-medium text-gray-900">Privacy Settings</h4>
                                <p className="text-sm text-gray-600">Control your privacy</p>
                              </div>
                              <div className="relative inline-block w-10 h-6 bg-gray-200 rounded-full">
                                <div className="absolute top-1 left-1 w-4 h-4 bg-gray-400 rounded-full"></div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between p-3 hover:bg-gray-50 rounded cursor-pointer">
                              <div>
                                <h4 className="font-medium text-gray-900">Theme Preferences</h4>
                                <p className="text-sm text-gray-600">Customize your interface</p>
                              </div>
                              <div className="relative inline-block w-10 h-6 bg-gray-200 rounded-full">
                                <div className="absolute top-1 left-1 w-4 h-4 bg-gray-400 rounded-full"></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Student Success Message */}
      {showStudentSuccess && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
                <CheckCircleIcon className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900 mb-2">Success!</h3>
              <div className="mt-2 px-7 py-3">
                <p className="text-sm text-gray-600">{studentSuccessMessage}</p>
              </div>
              <div className="mt-4 px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => setShowStudentSuccess(false)}
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-indigo-100 mb-4">
                <PlusIcon className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">Add New Student</h3>
            </div>
            <form onSubmit={handleStudentSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="displayName" className="block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  type="text"
                  id="displayName"
                  name="displayName"
                  value={studentFormData.displayName}
                  onChange={(e) => setStudentFormData({...studentFormData, displayName: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                  value={studentFormData.email}
                  onChange={(e) => setStudentFormData({...studentFormData, email: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                  value={studentFormData.password}
                  onChange={(e) => setStudentFormData({...studentFormData, password: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                  value={studentFormData.grade}
                  onChange={(e) => setStudentFormData({...studentFormData, grade: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                  value={studentFormData.section}
                  onChange={(e) => setStudentFormData({...studentFormData, section: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                  value={studentFormData.rollNumber}
                  onChange={(e) => setStudentFormData({...studentFormData, rollNumber: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </form>

            <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={closeStudentModal}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={handleStudentSubmit}
              >
                Add Student
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {showEditStudentModal && selectedStudent && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
                <PencilIcon className="h-6 w-6 text-yellow-600" />
              </div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">Edit Student</h3>
            </div>
            <form onSubmit={handleStudentSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="displayName" className="block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  type="text"
                  id="displayName"
                  name="displayName"
                  value={studentFormData.displayName}
                  onChange={(e) => setStudentFormData({...studentFormData, displayName: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                  value={studentFormData.email}
                  onChange={(e) => setStudentFormData({...studentFormData, email: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                  value={studentFormData.grade}
                  onChange={(e) => setStudentFormData({...studentFormData, grade: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                  value={studentFormData.section}
                  onChange={(e) => setStudentFormData({...studentFormData, section: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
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
                  value={studentFormData.rollNumber}
                  onChange={(e) => setStudentFormData({...studentFormData, rollNumber: e.target.value})}
                  required
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </form>

            <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={closeStudentModal}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-yellow-600 text-base font-medium text-white hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={handleStudentSubmit}
              >
                Update Student
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Student Modal */}
      {showDeleteStudentModal && selectedStudent && (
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
                  This action cannot be undone. The student will be permanently removed from the system.
                </p>
              </div>
            </div>
            <div className="mt-4 px-4 py-3 bg-gray-50 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="button"
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={confirmDeleteStudent}
              >
                Delete
              </button>
              <button
                type="button"
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                onClick={closeStudentModal}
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

export default TeacherDashboard;
