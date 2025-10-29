import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { getMe } from '../services/api'; // Import the specific function
import { Moment } from '../types'; // Import Moment type

export interface User {
  _id: string;
  name: string;
  username?: string;
  email: string;
  phone?: string;
  role: 'user' | 'creator' | 'admin';
  country?: string;
  avatar?: string;
  coverPhoto?: string;
  verified?: boolean;
  balance: number;
  moments?: Moment[]; // Temporarily changed to Moment[] for development
  stats?: { followers: number; following: number; likes: number; };
  following?: string[]; // Array of user IDs the user is following
  isSuspended?: boolean;
  isBanned?: boolean;
  createdAt: string;
  status?: 'online' | 'offline' | 'away';
  // Add other user properties as needed
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string) => Promise<void>;
  logout: () => void;
  updateUser: (updatedUser: Partial<User>) => void;
  toggleFollow: (targetUserId: string) => void;
  updateCreatorLikes: (creatorId: string, increment: boolean) => void;
  authStatus: 'PENDING' | 'AUTHENTICATED' | 'UNAUTHENTICATED';
  loading: boolean; // Add loading state
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [authStatus, setAuthStatus] = useState<'PENDING' | 'AUTHENTICATED' | 'UNAUTHENTICATED'>('PENDING');

  useEffect(() => {
    const abortController = new AbortController();

    const initializeAuth = async () => {
      let effectiveToken = token;

      if (!effectiveToken) {
        setUser(null);
        setAuthStatus('UNAUTHENTICATED');
        return;
      }
      try { // This block will now run with the dev token on the first load
        const data = await getMe({ signal: abortController.signal });
        setUser(data);
        setAuthStatus('AUTHENTICATED');
        console.log('AuthContext: User fetched successfully:', data);
      } catch (error: any) {
        if (error.name !== 'CanceledError') { // Don't log cancellation errors
          console.error('AuthContext: Failed to fetch user profile:', error.response?.data || error.message);
          localStorage.removeItem('token');
          setToken(null);
          setUser(null);
          setAuthStatus('UNAUTHENTICATED');
        }
      }
    };

    initializeAuth();

    // Cleanup function to abort the fetch request if the component unmounts
    return () => {
      abortController.abort();
    };
  }, [token]); // Re-run when token changes

  const login = async (newToken: string) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    console.log('AuthContext: Login called, token set:', newToken);
    // User profile will be fetched by the useEffect
  };

  const logout = React.useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setAuthStatus('UNAUTHENTICATED');
  }, []);

  const updateUser = (updatedUser: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...updatedUser } : null);
  };

  const toggleFollow = (targetUserId: string) => {
    setUser(prevUser => {
      if (!prevUser) return null;
      const isCurrentlyFollowing = prevUser.following?.includes(targetUserId);
      const newFollowing = isCurrentlyFollowing
        ? prevUser.following?.filter(id => id !== targetUserId)
        : [...(prevUser.following || []), targetUserId];
      
      return { ...prevUser, following: newFollowing };
    });
  };

  const updateCreatorLikes = (creatorId: string, increment: boolean) => {
    // This is a placeholder for a more robust global state management solution (like Redux or Zustand).
    // For now, this will trigger a re-fetch on components that depend on creator stats if they are designed to do so.
    // A more direct approach would be to update a global map of users/creators.
    // As a simple implementation, we can log this action. In a real app, you'd dispatch an action to your global store.
    console.log(`Updating likes for creator ${creatorId}. Increment: ${increment}`);
    // If you had a list of creators in a global state, you would update it here.
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, updateUser, toggleFollow, updateCreatorLikes, authStatus, loading: authStatus === 'PENDING' }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};