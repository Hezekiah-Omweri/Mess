import React from 'react';
import { Outlet } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';

const ProtectedLayout: React.FC = () => {
  return (
    <Outlet />
  );
};

export default ProtectedLayout;