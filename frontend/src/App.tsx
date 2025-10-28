import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ChakraProvider, extendTheme } from '@chakra-ui/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CommentSystemProvider } from './context/CommentSystemContext';
import ChatProvider from './context/ChatProvider'; // Import the new theme

// Layout Components
import MainAppLayout from './pages/MainAppLayout';

// Pages
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import Home from './pages/Home';
import MomentsPage from './pages/MomentsPage';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/AdminDashboard';
import SingleMomentPage from './pages/SingleMomentPage'; // Import the new page
import CreatorDashboard from './pages/CreatorDashboard';
import ActivityPage from './pages/ActivityPage'; // Import the new ActivityPage
import ForgotPassword from './pages/ForgotPassword';
import LiveSetupPage from './pages/LiveSetupPage';
import ResetPassword from './pages/ResetPassword';
import UnauthorizedPage from './pages/UnauthorizedPage'; // Import the new 2FA page
import SettingsPage from './pages/SettingsPage'; // Import SettingsPage
import AccountSettingsPage from './pages/AccountSettingsPage';
import CreateMomentPage from './pages/CreateMomentPage';
import ShopHome from './pages/ShopHome';

// Components
import ProtectedRoute from './components/ProtectedRoute';
import FullScreenLoader from './components/FullScreenLoader';
import MomentMessages from './components/MomentMessages';
import theme from './theme';

const AppRoutes: React.FC = () => {
  const { loading } = useAuth();

  if (loading) {
    return <FullScreenLoader />;
  }

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Protected Routes */}
        <Route path="/" element={<ProtectedRoute><MainAppLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/chats" replace />} />
          <Route path="chats" element={<Home />} />
          <Route path="profile/me" element={<ProfilePage />} />
          <Route path="profile/:username" element={<ProfilePage />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="settings">
            <Route index element={<SettingsPage />} />
            <Route path="account" element={<AccountSettingsPage />} />
          </Route>
          <Route path="shop" element={<ShopHome />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/moments" element={<ProtectedRoute><MomentsPage /></ProtectedRoute>} />
        <Route path="/moments/:momentId" element={<ProtectedRoute><SingleMomentPage /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin-dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />

        {/* Creator Routes */}
        <Route path="/creator-dashboard" element={<ProtectedRoute allowedRoles={['creator', 'admin']}><CreatorDashboard /></ProtectedRoute>} />
        <Route path="/live-setup" element={<ProtectedRoute allowedRoles={['creator', 'admin']}><LiveSetupPage /></ProtectedRoute>} />
        <Route path="/create-moment" element={<ProtectedRoute allowedRoles={['creator', 'admin']}><CreateMomentPage /></ProtectedRoute>} />

        {/* Catch-all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <MomentMessages />
    </>
  );
};

// Create a single, top-level query client
const queryClient = new QueryClient();

const App: React.FC = () => {
  return (
    <ChakraProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <AuthProvider>
            <ChatProvider>
              <CommentSystemProvider>
                <AppRoutes />
              </CommentSystemProvider>
            </ChatProvider>
          </AuthProvider>
        </Router>
      </QueryClientProvider>
    </ChakraProvider>
  );
};

export default App;
