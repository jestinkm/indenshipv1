import React, { useState, useEffect } from 'react';
import { EnvelopeIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

const EmailStatusButton = () => {
  const [emailCount, setEmailCount] = useState(0);
  const [lastStatus, setLastStatus] = useState('idle');

  useEffect(() => {
    const checkEmailStatus = () => {
      const logs = JSON.parse(localStorage.getItem('emailLogs') || '[]');
      setEmailCount(logs.length);
      
      if (logs.length > 0) {
        const lastLog = logs[0];
        setLastStatus(lastLog.status === 'delivered' ? 'success' : 'failed');
      }
    };

    checkEmailStatus();
    const interval = setInterval(checkEmailStatus, 3000);
    return () => clearInterval(interval);
  }, []);

  const openEmailDashboard = () => {
    // This would navigate to email dashboard when implemented
    alert(`Email Status:\n\n📧 Total Emails: ${emailCount}\n📊 Last Status: ${lastStatus}\n\n🎯 Full email dashboard coming soon!`);
  };

  return (
    <button
      onClick={openEmailDashboard}
      className="fixed bottom-4 right-4 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg shadow-lg flex items-center space-x-2 transition-colors duration-200"
    >
      <EnvelopeIcon className="h-5 w-5" />
      <span className="text-sm font-medium">
        Email Status ({emailCount})
      </span>
      {lastStatus === 'success' && (
        <CheckCircleIcon className="h-4 w-4 text-green-300" />
      )}
    </button>
  );
};

export default EmailStatusButton;
