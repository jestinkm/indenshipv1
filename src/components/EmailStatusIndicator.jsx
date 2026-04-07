import React, { useState, useEffect } from 'react';
import { CheckCircleIcon, XCircleIcon, ClockIcon } from '@heroicons/react/24/outline';

const EmailStatusIndicator = () => {
  const [emailStatus, setEmailStatus] = useState({
    lastEmail: null,
    status: 'idle', // idle, sending, success, failed
    message: ''
  });

  useEffect(() => {
    // Listen for email status updates
    const checkEmailStatus = () => {
      const logs = JSON.parse(localStorage.getItem('emailLogs') || '[]');
      if (logs.length > 0) {
        const lastLog = logs[0];
        setEmailStatus({
          lastEmail: lastLog.recipient,
          status: lastLog.status === 'delivered' ? 'success' : 'failed',
          message: lastLog.error || lastLog.note || 'Email sent successfully'
        });
      }
    };

    checkEmailStatus();
    const interval = setInterval(checkEmailStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = () => {
    switch (emailStatus.status) {
      case 'success':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <XCircleIcon className="h-5 w-5 text-red-500" />;
      case 'sending':
        return <ClockIcon className="h-5 w-5 text-yellow-500 animate-spin" />;
      default:
        return <ClockIcon className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = () => {
    switch (emailStatus.status) {
      case 'success':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'failed':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'sending':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (!emailStatus.lastEmail) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 bg-white rounded-lg shadow-lg p-4 border border-gray-200 max-w-sm">
      <div className="flex items-center space-x-3">
        {getStatusIcon()}
        <div>
          <div className="flex items-center space-x-2">
            <span className={`text-sm font-medium ${getStatusColor()}`}>
              {emailStatus.status === 'success' && '✅'}
              {emailStatus.status === 'failed' && '❌'}
              {emailStatus.status === 'sending' && '📧'}
            </span>
            <span className="text-sm text-gray-900">
              {emailStatus.lastEmail && `Email to ${emailStatus.lastEmail}`}
            </span>
          </div>
          <div className="text-xs text-gray-600 mt-1 max-w-xs">
            {emailStatus.message}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailStatusIndicator;
