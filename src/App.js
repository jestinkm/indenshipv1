import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/login page/login';
import SignupPage from './components/signup/SignupPage';
import AdminDashboard from './components/dashboard/admin';
import AddAdmin from './components/new member/AddAdmin';
import TeacherDashboard from './components/dashboard/teacher';
import StudentDashboard from './components/dashboard/student';
import StudentManage from './components/mangement/studentmangement';
import StaffManagement from './components/admin/staffmanage';
import ApprovalManagement from './components/mangement/approvalmanagement';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/add-admin" element={<AddAdmin />} />
          <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
          <Route path="/student-dashboard" element={<StudentDashboard />} />
          <Route path="/student-management" element={<StudentManage />} />
          <Route path="/staff-management" element={<StaffManagement />} />
          <Route path="/approval-management" element={<ApprovalManagement />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
