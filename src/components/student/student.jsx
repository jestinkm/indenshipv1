import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  AcademicCapIcon,
  BookOpenIcon,
  CalendarIcon,
  UserGroupIcon,
  ArrowRightOnRectangleIcon,
  PlusIcon,
  PencilIcon,
  ClockIcon
} from '@heroicons/react/24/outline';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    enrolledCourses: 0,
    upcomingAssignments: 0,
    completedAssignments: 0,
    attendance: 0
  });

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (!userData || userData.role !== 'student') {
      navigate('/');
      return;
    }
    setUser(userData);
    // Mock data for student dashboard
    setStats({
      enrolledCourses: 6,
      upcomingAssignments: 8,
      completedAssignments: 24,
      attendance: 92
    });
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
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
        {/* Welcome Section */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="px-4 py-5 sm:p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Welcome back, {user.displayName}!</h2>
            <p className="text-gray-600">Here's your academic progress and upcoming activities.</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <BookOpenIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Enrolled Courses</dt>
                    <dd className="text-lg font-semibold text-gray-900">{stats.enrolledCourses}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <PencilIcon className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Upcoming Assignments</dt>
                    <dd className="text-lg font-semibold text-gray-900">{stats.upcomingAssignments}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <UserGroupIcon className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Completed Assignments</dt>
                    <dd className="text-lg font-semibold text-gray-900">{stats.completedAssignments}</dd>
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
                    <dt className="text-sm font-medium text-gray-500 truncate">Attendance Rate</dt>
                    <dd className="text-lg font-semibold text-gray-900">{stats.attendance}%</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enrolled Courses */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Enrolled Courses</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { name: 'Mathematics 101', instructor: 'Dr. Smith', progress: 75 },
                { name: 'Physics 201', instructor: 'Prof. Johnson', progress: 60 },
                { name: 'Chemistry Lab', instructor: 'Dr. Brown', progress: 90 },
                { name: 'English Literature', instructor: 'Ms. Davis', progress: 85 },
                { name: 'Computer Science', instructor: 'Mr. Wilson', progress: 70 },
                { name: 'Biology 101', instructor: 'Dr. Lee', progress: 95 }
              ].map((course, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-lg font-medium text-gray-900">{course.name}</h4>
                    <span className="text-sm text-gray-500">{course.progress}%</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">Instructor: {course.instructor}</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${course.progress}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Upcoming Assignments */}
        <div className="bg-white shadow rounded-lg mb-8">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Upcoming Assignments</h3>
            <div className="space-y-4">
              {[
                { title: 'Math Homework #5', dueDate: '2024-04-05', course: 'Mathematics 101', status: 'pending' },
                { title: 'Physics Lab Report', dueDate: '2024-04-06', course: 'Physics 201', status: 'pending' },
                { title: 'Chemistry Quiz', dueDate: '2024-04-07', course: 'Chemistry Lab', status: 'submitted' },
                { title: 'Essay Assignment', dueDate: '2024-04-08', course: 'English Literature', status: 'graded' }
              ].map((assignment, index) => (
                <div key={index} className="border-l-4 border-gray-200 pl-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{assignment.title}</p>
                      <p className="text-sm text-gray-500">Due: {assignment.dueDate} • {assignment.course}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        assignment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        assignment.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {assignment.status}
                      </span>
                      <button className="text-indigo-600 hover:text-indigo-900 text-sm font-medium">
                        {assignment.status === 'pending' ? 'Submit' : 'View'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Daily Schedule */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Today's Schedule</h3>
            <div className="space-y-4">
              {[
                { time: '9:00 AM - 10:00 AM', subject: 'Mathematics 101', room: 'Room 201' },
                { time: '10:30 AM - 12:00 PM', subject: 'Physics 201', room: 'Room 305' },
                { time: '1:00 PM - 2:30 PM', subject: 'Lunch Break', room: 'Cafeteria' },
                { time: '2:30 PM - 4:00 PM', subject: 'Chemistry Lab', room: 'Lab 102' }
              ].map((schedule, index) => (
                <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0">
                    <ClockIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  <div className="ml-4 flex-1">
                    <p className="text-sm font-medium text-gray-900">{schedule.subject}</p>
                    <p className="text-sm text-gray-500">{schedule.time} • {schedule.room}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;
