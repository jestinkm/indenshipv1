import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  UserIcon, 
  LockClosedIcon, 
  AcademicCapIcon, 
  UserGroupIcon,
  EnvelopeIcon,
  ArrowLeftIcon
} from '@heroicons/react/24/outline';
import userService from '../../services/userService';

const SignupPage = () => {
  const navigate = useNavigate();
  const [signupType, setSignupType] = useState('student');
  const [formData, setFormData] = useState({
    displayName: '',
    email: '',
    password: '',
    confirmPassword: '',
    // Student fields
    grade: '',
    section: '',
    rollNumber: '',
    // Teacher fields
    qualifications: '', 
    experience: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validateForm = () => {
    const errors = [];

    if (!formData.displayName.trim()) {
      errors.push('Full name is required');
    }

    if (!formData.email.trim() || !formData.email.includes('@')) {
      errors.push('Valid email is required');
    }

    if (!formData.password || formData.password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }

    if (formData.password !== formData.confirmPassword) {
      errors.push('Passwords do not match');
    }

    if (signupType === 'student') {
      if (!formData.grade.trim()) {
        errors.push('Grade is required');
      }
      if (!formData.section.trim()) {
        errors.push('Section is required');
      }
      if (!formData.rollNumber.trim()) {
        errors.push('Roll number is required');
      }
    }

    if (signupType === 'teacher') {
      if (!formData.qualifications.trim()) {
        errors.push('Qualifications are required');
      }
      if (!formData.experience.trim()) {
        errors.push('Experience is required');
      }
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      setError(validationErrors.join(', '));
      return;
    }

    setLoading(true);

    try {
      // First check if user already exists
      const userCheck = await userService.checkUserExists(formData.email);
      
      if (userCheck.exists) {
        // User exists, show appropriate message based on status
        if (userCheck.status === 'active') {
          setError('This email address is already registered and active. Please try logging in instead.');
        } else if (userCheck.status === 'pending') {
          setError('Your signup request is already pending approval. You will receive an email when it is processed. Please check your email for updates.');
        } else {
          setError('This email address is already registered. Please contact the administrator for assistance.');
        }
        setLoading(false);
        return;
      }

      // User doesn't exist, proceed with signup
      let userData = {
        displayName: formData.displayName,
        email: formData.email,
        password: formData.password,
        role: signupType,
        isAdminCreated: false // This is a user signup, not admin-created
      };

      if (signupType === 'student') {
        // Add student-specific fields
        userData.grade = formData.grade;
        userData.section = formData.section;
        userData.rollNumber = formData.rollNumber;
      } else if (signupType === 'teacher') {
        // Add teacher-specific fields
        userData.qualifications = formData.qualifications;
        userData.experience = formData.experience;
      }

      const result = await userService.createUser(userData); // eslint-disable-line no-unused-vars
      
      if (signupType === 'student') {
        setSuccess('📧 Your signup request has been submitted! You will receive an email when your account is approved by the administrator.');
      } else {
        setSuccess('🎉 Your account has been created successfully! You can now login.');
      }

      // Reset form
      setFormData({
        displayName: '',
        email: '',
        password: '',
        confirmPassword: '',
        grade: '',
        section: '',
        rollNumber: '',
        qualifications: '',
        experience: ''
      });

      // Redirect after delay
      setTimeout(() => {
        navigate('/');
      }, 3000);

    } catch (error) {
      console.error('Signup error:', error);
      
      // Handle specific error messages
      if (error.message && error.message.includes('email-already-in-use')) {
        setError('This email address is already registered. If you have an account, please try logging in. If you forgot your password, please contact the administrator.');
      } else if (error.message && error.message.includes('email already exists')) {
        setError('This email address is already registered. If you have an account, please try logging in. If you forgot your password, please contact the administrator.');
      } else if (error.message && error.message.includes('already in use')) {
        setError('This email address is already registered. If you have an account, please try logging in. If you forgot your password, please contact the administrator.');
      } else {
        setError(error.message || 'Failed to create account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <Link
            to="/"
            className="flex items-center text-indigo-600 hover:text-indigo-800 mb-4"
          >
            <ArrowLeftIcon className="h-4 w-4 mr-1" />
            Back to Login
          </Link>
          
          <div className="mx-auto h-20 w-20 flex items-center justify-center rounded-full bg-indigo-100">
            <AcademicCapIcon className="h-12 w-12 text-indigo-600" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Sign Up for School Account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Join our learning community
          </p>
        </div>

        {/* Sign-up Type Selection */}
        <div className="bg-white p-4 rounded-lg shadow">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            I am a:
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSignupType('student')}
              className={`py-3 px-4 border rounded-lg text-sm font-medium transition-colors ${
                signupType === 'student'
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex flex-col items-center">
                <UserIcon className="h-6 w-6 mb-2" />
                <span>Student</span>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setSignupType('teacher')}
              className={`py-3 px-4 border rounded-lg text-sm font-medium transition-colors ${
                signupType === 'teacher'
                  ? 'bg-green-600 text-white border-green-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <div className="flex flex-col items-center">
                <AcademicCapIcon className="h-6 w-6 mb-2" />
                <span>Teacher</span>
              </div>
            </button>
          </div>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium text-gray-700">
                Full Name
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="displayName"
                  name="displayName"
                  type="text"
                  required
                  className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your full name"
                  value={formData.displayName}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email Address
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LockClosedIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Create a password (min 6 characters)"
                  value={formData.password}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                Confirm Password
              </label>
              <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LockClosedIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  required
                  className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Student-specific fields */}
            {signupType === 'student' && (
              <>
                <div>
                  <label htmlFor="grade" className="block text-sm font-medium text-gray-700">
                    Grade
                  </label>
                  <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <AcademicCapIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="grade"
                  name="grade"
                  type="text"
                  required
                  className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your grade (e.g., 10, 11, 12)"
                  value={formData.grade}
                  onChange={handleChange}
                />
              </div>
                </div>

                <div>
                  <label htmlFor="section" className="block text-sm font-medium text-gray-700">
                    Section
                  </label>
                  <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserGroupIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="section"
                  name="section"
                  type="text"
                  required
                  className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your section (e.g., A, B, C)"
                  value={formData.section}
                  onChange={handleChange}
                />
              </div>
                </div>

                <div>
                  <label htmlFor="rollNumber" className="block text-sm font-medium text-gray-700">
                    Roll Number
                  </label>
                  <div className="mt-1 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="rollNumber"
                  name="rollNumber"
                  type="text"
                  required
                  className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  placeholder="Enter your roll number"
                  value={formData.rollNumber}
                  onChange={handleChange}
                />
              </div>
                </div>
              </>
            )}

            {/* Teacher-specific fields */}
            {signupType === 'teacher' && (
              <>
                <div>
                  <label htmlFor="qualifications" className="block text-sm font-medium text-gray-700">
                    Qualifications
                  </label>
                  <textarea
                    id="qualifications"
                    name="qualifications"
                    rows={3}
                    required
                    className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Enter your educational qualifications and certifications"
                    value={formData.qualifications}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label htmlFor="experience" className="block text-sm font-medium text-gray-700">
                    Teaching Experience
                  </label>
                  <textarea
                    id="experience"
                    name="experience"
                    rows={3}
                    required
                    className="mt-1 appearance-none block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    placeholder="Describe your teaching experience and subjects you teach"
                    value={formData.experience}
                    onChange={handleChange}
                  />
                </div>
              </>
            )}
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative text-sm whitespace-pre-line">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded relative text-sm">
              {success}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Submitting Request...
                </span>
              ) : (
                'Submit Sign-up Request'
              )}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/" className="font-medium text-indigo-600 hover:text-indigo-500">
                Sign in here
              </Link>
            </p>
          </div>
        </form>

        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-blue-900 mb-2">Important Information:</h3>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Your sign-up request will be reviewed by our administration</li>
            <li>• You will receive an email notification once your request is processed</li>
            <li>• Approval typically takes 24-48 hours</li>
            <li>• Teachers: Please provide accurate qualification information</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
