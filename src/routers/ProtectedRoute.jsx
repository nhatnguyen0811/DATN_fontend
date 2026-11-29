import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import authService from '../services/authService';

export default function ProtectedRoute({ allowedRoles }) {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !authService.hasRole(allowedRoles)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
