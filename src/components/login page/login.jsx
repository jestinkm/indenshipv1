import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserIcon, LockClosedIcon, AcademicCapIcon, UserGroupIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid';
import authService from '../../firebase/authService';
import '../../styles/animations.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'student'
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isAnimated, setIsAnimated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsAnimated(true);
    const timer = setTimeout(() => setIsAnimated(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // Simple validation
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      // Special handling for default admin
      if (formData.email === 'admin@signup-45375.com' && formData.password === 'Admin@123') {
        // Create default admin user object for immediate login
        const defaultAdmin = {
          uid: 'default-admin-uid',
          email: 'admin@signup-45375.com',
          displayName: 'System Administrator',
          role: 'admin',
          isActive: true
        };
        
        // Store in localStorage for session
        localStorage.setItem('user', JSON.stringify(defaultAdmin));
        
        // Redirect to admin dashboard
        navigate('/admin-dashboard');
        setLoading(false);
        return;
      }
      
      // Sign in with Firebase for other users
      const user = await authService.signIn(formData.email, formData.password);
      
      // Check if user role matches selected role
      if (user.role !== formData.role) {
        setError(`This account is registered as a ${user.role}, not a ${formData.role}`);
        setLoading(false);
        return;
      }
      
      // Store user info in localStorage
      localStorage.setItem('user', JSON.stringify(user));
      
      // Redirect to appropriate dashboard
      navigate(`/${user.role}-dashboard`);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Main Login Container */}
      <div className="relative min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className={`relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 transition-all duration-500 ${
          isAnimated ? 'transform scale-100 opacity-0' : 'transform scale-100 opacity-100'
        }`}>
          {/* Logo and Title */}
          <div className="text-center mb-8">
            <div className={`mx-auto h-20 w-20 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg transform transition-all duration-500 ${
              isAnimated ? 'rotate-180 scale-110' : 'rotate-0 scale-100'
            }`}>
              <AcademicCapIcon className="h-10 w-10 text-white" />
            </div>
            <h1 className={`mt-6 text-4xl font-extrabold text-transparent bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text transition-all duration-500 ${
              isAnimated ? 'translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
            }`}>
              Education Portal
            </h1>
            <p className="mt-2 text-lg text-gray-600">
              Welcome back! Please sign in to access your account.
            </p>
          </div>

          {/* Login Form */}
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="appearance-none rounded-lg relative block w-full px-3 py-3 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm transition-colors"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <LockClosedIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  className="appearance-none rounded-lg relative block w-full px-3 py-3 pl-10 pr-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm transition-colors"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                  ) : (
                    <EyeIcon className="h-5 w-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                Select Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['admin', 'teacher', 'student'].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setFormData({ ...formData, role })}
                    className={`py-3 px-4 border-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      formData.role === role
                        ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-indigo-600 shadow-lg transform scale-105'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:translate-x-1'
                    }`}
                  >
                    <div className="flex flex-col items-center">
                      {role === 'admin' && <UserGroupIcon className="h-6 w-6 mb-1" />}
                      {role === 'teacher' && <AcademicCapIcon className="h-6 w-6 mb-1" />}
                      {role === 'student' && <UserIcon className="h-6 w-6 mb-1" />}
                      <span className="capitalize font-medium">{role}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg relative text-sm">
                {error}
              </div>
            )}

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                  {loading ? (
                    <>
                      <div className="h-5 w-5 text-white animate-spin">
                        <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      </div>
                      <span className="ml-2">Signing in...</span>
                    </>
                  ) : (
                    <>
                      <LockClosedIcon className="h-5 w-5 text-white" />
                      <span className="ml-2">Sign in</span>
                    </>
                  )}
                </span>
              </button>
            </div>

            {/* Sign Up Link */}
            <div className="text-center">
              <p className="mt-4 text-sm text-gray-600">
                New to our platform?{' '}
                <Link to="/signup" className="font-medium text-indigo-600 hover:text-purple-600 transition-colors">
                  Create your account
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;