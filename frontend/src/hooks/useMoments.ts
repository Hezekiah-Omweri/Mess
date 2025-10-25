import { useState, useEffect, useRef, useCallback } from 'react';
import { useToast } from '@chakra-ui/react';
import { Moment } from '../types';
import { useApiRequest } from './useApiRequest';
import { getMoments, createMoment as apiCreateMoment, reportMoment } from '../services/api';
import { useChatState } from '../context/ChatProvider';

interface UseMomentsProps {
  filter?: string;
  search?: string;
  creatorId?: string;
}

export const useMoments = ({ filter, search, creatorId }: UseMomentsProps) => {
  const [moments, setMoments] = useState<Moment[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const { socket } = useChatState();

  const handleSuccess = useCallback((response: any, params: any) => {
    console.log('useMoments: API call successful. Response:', response);
    const { moments: newMoments, pagination } = response;
    setMoments((prev) => (params.page === 1 ? (newMoments || []) : [...prev, ...(newMoments || [])]));
    setHasMore(pagination.hasNext);
    setError(null);
  }, []);

  const handleError = useCallback((error: any) => {
    console.error('useMoments: API call failed. Error:', error);
    setError('Failed to fetch moments. Please try again later.');
    setHasMore(false);
  }, []);

  // This function needs to be stable. We wrap it in useCallback.
  const apiRequestFn = useCallback(
    (params: { page: number; filter?: string; search?: string; creatorId?: string }) => {
      const { page, filter, search, creatorId } = params;
      const limit = 5;
      return getMoments(page, limit, filter, search, creatorId);
    },
    [] // This function doesn't depend on any props/state, so the dependency array is empty.
  );

  const { execute: fetchMoments, loading } = useApiRequest(
    apiRequestFn,
    { onSuccess: handleSuccess, onError: handleError }
  );

  const { execute: createMoment, loading: isCreating } = useApiRequest(apiCreateMoment, {
    onSuccess: (response) => {
      // The useApiRequest hook passes the whole response, the data is in response.data
      const newMoment = response.data; 
      // Add the new moment to the top of the list
      setMoments(prev => [newMoment, ...prev]);
      toast({ title: 'Moment Created!', status: 'success', duration: 3000 });
    },
    errorMessage: 'Failed to create moment.'
  });

  useEffect(() => {
    console.log('useMoments: Fetching moments with params:', { filter, search, creatorId });
    setPage(1);
    setMoments([]);
    fetchMoments({ page: 1, filter, search, creatorId });
  }, [filter, search, creatorId, fetchMoments]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMoment = (newMoment: Moment) => {
      // Add the new moment to the top of the list if it's not already there
      setMoments((prevMoments) => {
        if (prevMoments.some(m => m._id === newMoment._id)) return prevMoments;
        return [newMoment, ...prevMoments];
      });
    };

    socket.on('new moment from followed creator', handleNewMoment);
    return () => { socket.off('new moment from followed creator', handleNewMoment); };
  }, [socket]);

  const loadMoreMoments = useCallback(() => {
    if (hasMore && !loading) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchMoments({ page: nextPage, filter, search, creatorId });
    }
  }, [hasMore, loading, page, filter, search, creatorId, fetchMoments]); // fetchMoments is now stable

  const observer = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    observer.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const videoElement = entry.target.querySelector('video');
          if (entry.isIntersecting) {
            videoElement?.play().catch(e => console.error("Autoplay was prevented:", e));
            const index = Number(entry.target.getAttribute('data-index'));
            
            if (moments.length > 0 && index >= moments.length - 3) {
              loadMoreMoments();
            }
          } else {
            videoElement?.pause();
          }
        });
      },
      { threshold: 0.5 } // Trigger when 50% of the card is visible
    );
    return () => observer.current?.disconnect();
  }, [loadMoreMoments, moments.length]);

  const cardRef = useCallback((node: HTMLDivElement | null) => {
    if (observer.current && node) observer.current.observe(node);
  }, []);

  return { moments, loading, error, cardRef, hasMore, createMoment, isCreating, refetch: () => fetchMoments({ page: 1, filter, search, creatorId }) };
};