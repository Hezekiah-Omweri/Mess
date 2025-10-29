import { useState, useEffect, useCallback } from 'react';
import { useChatState } from '../context/ChatProvider';
import { fetchChats as apiFetchChats } from '../services/api';
import { useApiRequest } from './useApiRequest';
import { useAuth } from './useAuth';

export const useChats = () => {
  const { user } = useAuth();
  const { setChats, fetchAgain } = useChatState();

  const { execute: fetchChats, loading } = useApiRequest(
    () => apiFetchChats(user!), // Pass the user to the fetch function
    {
      onSuccess: (data) => setChats(data),
      errorMessage: 'Failed to Load the chats'
    }
  );

  useEffect(() => {
    if (user) { // Only fetch chats if a user is logged in
      fetchChats();
    }
  }, [user, fetchAgain, fetchChats]);

  return { loading };
};